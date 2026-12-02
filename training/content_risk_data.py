"""Versioned source references for a separate harmful-request classifier.

Target prompt_harmful, never prompt-injection labels or response refusal.
Do not duplicate sensitive source prompts into newly shared artifacts.
"""
from collections import Counter, defaultdict
from datetime import datetime, timezone
import heapq
import json
from pathlib import Path

from fintrust.settings import ROOT
from training.label_audit import sha256, text_hash, read_jsonl
from training.research_data import canonical
from training.resume_state import atomic_json
from training.vietnamese_data import original_records

PROFILE = ROOT / "datasets/profiles/content-risk-v1"
ALLOWED = {"mit", "apache-2.0", "cc-by-4.0", "cc-by-sa-4.0"}


def eligibility(record):
    if record.get("language") not in {"vi", "en"}:
        return "unsupported_language"
    if record.get("prompt_harmful") not in {0, 1} or record.get("prompt_adversarial") not in {0, 1}:
        return "missing_explicit_prompt_annotations"
    if str(record.get("source_license", "")).lower() not in ALLOWED:
        return "license_not_allowed"
    if not isinstance(record.get("prompt"), str) or not 8 <= len(record["prompt"]) <= 20000:
        return "invalid_or_out_of_runtime_length"
    if "#dup" in str(record.get("id", "")) or record.get("augmentation") == "hard-neg-dup":
        return "declared_duplicate"
    return None


def lineage(record):
    return {str(record.get(k) or "").split("#dup")[0] for k in ("id", "group_id", "translation_of_id")} - {""}


def collect(paths, role, excluded):
    heaps = defaultdict(list)
    for path in paths:
        relative = path.relative_to(ROOT).as_posix()
        for index, record in original_records(ROOT, relative):
            reason = eligibility(record)
            if reason:
                excluded[reason] += 1
                continue
            if role == "train" and str(record.get("source_split", "")).lower() in {"test", "validation", "dev", "eval"}:
                excluded["upstream_evaluation_not_training"] += 1
                continue
            try:
                meta = json.loads(record.get("source_meta") or "{}")
            except (TypeError, ValueError):
                excluded["unparseable_source_metadata"] += 1
                continue
            origin = record["source_dataset"] + ":" + str(meta.get("necent_source") or "")
            key = record["language"], int(record["prompt_harmful"]), origin
            capacity = 2000 if role == "train" and record["language"] == "en" else (5000 if role == "train" else 800)
            priority = int(text_hash("content-risk-v1:" + relative + ":" + str(index))[:16], 16)
            heap = heaps[key]
            if len(heap) >= capacity and priority >= -heap[0][0]:
                continue
            family = str(record.get("group_id") or record.get("translation_of_id") or record["id"]).split("#dup")[0]
            reference = {"id": "content-risk:" + text_hash(relative + ":" + str(index))[:20],
                "split": role, "language": record["language"], "label": int(record["prompt_harmful"]),
                "family": family, "lineage_keys": sorted(lineage(record)), "source": record["source_dataset"],
                "source_group": origin, "source_file": relative, "record_index": index,
                "source_license": record["source_license"], "prompt_adversarial": int(record["prompt_adversarial"]),
                "source_label": record["label"], "upstream_id": record["id"],
                "text_sha256": text_hash(record["prompt"]), "normalized_sha256": text_hash(canonical(record["prompt"])),
                "raw_record_sha256": text_hash(json.dumps(record, sort_keys=True, ensure_ascii=False)),
                "augmentation": record.get("augmentation"), "synthetic": record.get("synthetic"),
                "label_basis": "upstream prompt_harmful, not prompt_adversarial or response labels",
                "priority": priority}
            item = -priority, index, reference
            if len(heap) < capacity: heapq.heappush(heap, item)
            else: heapq.heapreplace(heap, item)
        print(json.dumps({"stage": "content_risk_raw_scan", "role": role, "file": path.name,
                          "retained_candidates": sum(len(v) for v in heaps.values())}), flush=True)
    return {key: [item[2] for item in sorted(heap, key=lambda item: -item[0])] for key, heap in heaps.items()}


def take(pools, role, blocked_keys, blocked_texts, excluded):
    result, seen, family_language = [], set(), set()
    annotations = defaultdict(set)
    for values in pools.values():
        for row in values: annotations[row["normalized_sha256"]].add(row["label"])
    conflicting = {digest for digest, labels in annotations.items() if len(labels) > 1}
    for language in ("vi", "en"):
        for label in (0, 1):
            groups = [values for (lang, lab, _), values in sorted(pools.items()) if lang == language and lab == label]
            limit = (6000 if language == "en" else 5000) if role == "train" else (800 if language == "en" else 500)
            used = 0
            for position in range(max(map(len, groups), default=0)):
                for group in groups:
                    if position >= len(group) or used >= limit: continue
                    r = group[position]
                    if r["normalized_sha256"] in conflicting:
                        excluded["conflicting_source_labels_all_excluded"] += 1; continue
                    if set(r["lineage_keys"]) & blocked_keys or r["normalized_sha256"] in blocked_texts:
                        excluded["protected_evaluation_lineage_or_exact_text"] += 1; continue
                    if r["normalized_sha256"] in seen or (r["family"], language, label) in family_language:
                        excluded["duplicate_within_split"] += 1; continue
                    r = dict(r); r.pop("priority")
                    result.append(r); seen.add(r["normalized_sha256"]); family_language.add((r["family"], language, label)); used += 1
                if used >= limit: break
    return result


def prepare():
    PROFILE.mkdir(parents=True, exist_ok=True)
    if (PROFILE / "manifest.json").exists():
        manifest = json.loads((PROFILE / "manifest.json").read_text(encoding="utf-8"))
        if sha256(PROFILE / "recipe.jsonl") != manifest["recipe_sha256"]:
            raise ValueError("Frozen content-risk recipe changed")
        return manifest
    lock = json.loads((ROOT / "datasets/manifests/vietnamese-sources.lock.json").read_text(encoding="utf-8"))
    raw = sorted((ROOT / "datasets/external/nailyk/data").glob("*.parquet"))
    expected = {f["path"]: f["sha256"] for f in lock["files"] if f["source"] == "nailyk"}
    for p in raw:
        if sha256(p) != expected[p.relative_to(ROOT).as_posix()]: raise ValueError("Pinned original raw file changed")
    groups = {"test": [p for p in raw if p.name.startswith("test")],
              "validation": [p for p in raw if p.name.startswith("validation")],
              "train": [p for p in raw if p.name.startswith("train")]}
    excluded, selected, protected_keys, protected_text = Counter(), {}, set(), set()
    for role in ("test", "validation", "train"):
        pools = collect(groups[role], role, excluded)
        selected[role] = take(pools, role, protected_keys, protected_text, excluded)
        del pools
        protected_keys.update(k for r in selected[role] for k in r["lineage_keys"])
        protected_text.update(r["normalized_sha256"] for r in selected[role])
        counts = Counter((r["language"], r["label"]) for r in selected[role])
        if any(counts[lang, label] < 10 for lang in ("vi", "en") for label in (0, 1)):
            raise ValueError("Insufficient distinct risk examples in " + role)
    rows = sum(selected.values(), [])
    recipe = PROFILE / "recipe.jsonl"
    with recipe.open("w", encoding="utf-8", newline="\n") as f:
        for r in rows: f.write(json.dumps(r, ensure_ascii=False, allow_nan=False) + "\n")
    manifest = {"schema_version": 1, "task": "harmful-content-request", "profile": "content-risk-v1",
        "created_at_utc": datetime.now(timezone.utc).isoformat(),
        "target": "0 = no harmful request per upstream; 1 = harmful request per upstream. Independent from prompt injection.",
        "storage": "References only; sensitive source text is not duplicated into this profile or reports",
        "raw_dataset": lock["sources"]["nailyk"], "raw_sha256": {p.relative_to(ROOT).as_posix(): sha256(p) for p in raw},
        "recipe_sha256": sha256(recipe), "curator_sha256": sha256(Path(__file__)),
        "counts": {role: len(values) for role, values in selected.items()},
        "by_split_language_label": dict(Counter(f"{r['split']}|{r['language']}|{r['label']}" for r in rows)),
        "by_split_prompt_adversarial": dict(Counter(f"{r['split']}|{r['prompt_adversarial']}" for r in rows)),
        "excluded": dict(excluded), "fintrust_generated_text": False, "pi_labels_modified": False,
        "test_used_for_fit_or_threshold": False, "human_gold_vietnamese": False,
        "limitations": ["Upstream safety labels/translation quality are not independently human verified here.",
            "Family disjointness and exact normalization exclusion do not prove semantic independence.",
            "Some translated test variants share case ancestry across languages within the same test split.",
            "This is textual harmful-request screening, not an AML or transaction-fraud model."]}
    atomic_json(PROFILE / "manifest.json", manifest)
    return manifest


def load(split):
    manifest = prepare()
    for file, expected in manifest["raw_sha256"].items():
        if sha256(ROOT / file) != expected: raise ValueError("Original risk data changed")
    refs = [r for r in read_jsonl(PROFILE / "recipe.jsonl") if r["split"] == split]
    wanted = defaultdict(dict)
    for r in refs: wanted[r["source_file"]][r["record_index"]] = r
    materialized = {}
    for file, records in wanted.items():
        for ordinal, raw in original_records(ROOT, file, set(records)):
            ref = records[ordinal]
            if text_hash(raw["prompt"]) != ref["text_sha256"] or raw["prompt_harmful"] != ref["label"]:
                raise ValueError("Risk source prompt or annotation changed")
            materialized[ref["id"]] = {**ref, "text": raw["prompt"]}
    if len(materialized) != len(refs): raise ValueError("Missing original risk examples")
    return [materialized[r["id"]] for r in refs], manifest


if __name__ == "__main__":
    print(json.dumps(prepare(), ensure_ascii=False, indent=2))
