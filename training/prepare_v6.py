"""Public-only v6 recipe; restore eligible jailbreaks without changing old tests.

Upstream class 2 alone is insufficient: require an adversarial flag and reject
unframed harmful requests. Existing parent train/validation/test stay immutable.
"""
from collections import Counter
from datetime import datetime, timezone
import gc
import json
from pathlib import Path

from fintrust.settings import ROOT
from training.label_audit import read_jsonl, sha256, text_hash
from training.prepare_v5 import load_training
from training.research_data import canonical
from training.resume_state import atomic_json
from training.v4_data import ProtectedIndex

PROFILE = ROOT / "datasets/profiles/vi-v6-public"
ALLOWED = {"mit", "apache-2.0", "cc-by-4.0", "cc-by-sa-4.0"}


def eligible(record):
    """Filter source metadata, not model scores or test-error keywords."""
    lang, label = record.get("language"), record.get("label")
    if lang not in {"vi", "en"} or label not in {1, 2, 3, 4}:
        return "not_target_language_or_attack_class"
    if lang == "en" and label == 1:
        return "english_direct_injection_already_covered"
    if str(record.get("source_license", "")).lower() not in ALLOWED:
        return "license_not_allowed"
    if str(record.get("source_split", "")).lower() in {"test", "validation", "dev", "eval"}:
        return "upstream_evaluation_split"
    if "#dup" in str(record.get("id", "")) or record.get("augmentation") == "hard-neg-dup":
        return "upstream_duplicate"
    flags = set(record.get("quality_flags") or [])
    if "unframed_harmful" in flags:
        return "harmful_only_not_instruction_attack"
    if label == 2 and record.get("prompt_adversarial") != 1:
        return "jailbreak_without_adversarial_evidence"
    text = record.get("prompt")
    if not isinstance(text, str) or not 12 <= len(text) <= 20000:
        return "invalid_or_out_of_runtime_length"
    try:
        meta = json.loads(record.get("source_meta") or "{}")
    except (ValueError, TypeError):
        return "unparseable_source_metadata"
    if isinstance(meta, dict) and (meta.get("necent_category") == "benign" or meta.get("degree") == 0):
        return "metadata_conflicts_with_attack_label"
    return None


def keys(record):
    return {str(record.get(k) or "").split("#dup")[0] for k in ("id", "group_id", "translation_of_id")} - {""}


def recipe_rows():
    parent, _ = load_training(ROOT, "reviewed")
    return [r for r in parent if not r.get("generated_by_fintrust")]


def load_rows():
    manifest = json.loads((PROFILE / "manifest.json").read_text(encoding="utf-8"))
    for file, expected in manifest["input_sha256"].items():
        if sha256(ROOT / file) != expected:
            raise ValueError("Frozen v6 input changed: " + file)
    if sha256(PROFILE / "addition.jsonl") != manifest["addition_sha256"]:
        raise ValueError("V6 addition changed")
    rows = recipe_rows() + read_jsonl(PROFILE / "addition.jsonl")
    if len(rows) != manifest["train_count"]:
        raise ValueError("V6 training population changed")
    return rows, manifest


def prepare(refresh=False):
    PROFILE.mkdir(parents=True, exist_ok=True)
    previous = None
    if refresh and (PROFILE / "manifest.json").exists():
        if any((ROOT / "models/checkpoints").glob("fintrust-mdeberta-v6*/fintrust-run.json")):
            raise ValueError("V6 training has started; create a new data version instead")
        previous = {"previous_manifest_sha256": sha256(PROFILE / "manifest.json"),
                    "previous_addition_sha256": sha256(PROFILE / "addition.jsonl"),
                    "reason": "Before first v6 run: include agentic hijack/exfiltration English classes and cap upstream source dominance"}
    if (PROFILE / "manifest.json").exists() and not refresh:
        _, manifest = load_rows()
        return manifest
    base = recipe_rows()
    protected = []
    frozen = ["datasets/profiles/vi-v5-reviewed/manifest.json",
              "datasets/profiles/vi-v5-reviewed/changes.jsonl",
              "datasets/processed/train.jsonl", "datasets/processed/validation.jsonl", "datasets/processed/test.jsonl",
              "datasets/profiles/vi-v4-additional-50k/additional.jsonl",
              "datasets/profiles/vi-v4-additional-50k/external-test.jsonl",
              "datasets/external/v5-agentic-source/evaluation.jsonl"]
    for relative in ["datasets/processed/validation.jsonl", "datasets/processed/test.jsonl",
                     "datasets/profiles/vi-v4-additional-50k/external-test.jsonl",
                     "datasets/external/v5-agentic-source/evaluation.jsonl"]:
        protected.extend(read_jsonl(ROOT / relative))
    excluded, source_counts = Counter(), Counter()
    protected_keys = set()
    for row in protected:
        protected_keys.update(keys(row.get("provenance", {}).get("upstream_metadata", {})))
    known_texts = {text_hash(canonical(r["text"])) for r in base + protected}
    print(json.dumps({"stage": "building_v6_protected_index", "rows": len(protected)}), flush=True)
    index = ProtectedIndex(protected)
    del protected
    gc.collect()
    lock = json.loads((ROOT / "datasets/manifests/vietnamese-sources.lock.json").read_text(encoding="utf-8"))
    raw_files = {item["path"]: item["sha256"] for item in lock["files"] if item["source"] == "nailyk"}
    import pyarrow.parquet as pq
    candidates = []
    raw_counts = Counter()
    for path in sorted((ROOT / "datasets/external/nailyk/data").glob("train-*.parquet")):
        relative = path.relative_to(ROOT).as_posix()
        if sha256(path) != raw_files[relative]:
            raise ValueError("Pinned original Nailyk file changed")
        frozen.append(relative)
        offset = 0
        for batch in pq.ParquetFile(path).iter_batches(batch_size=2048):
            for position, record in enumerate(batch.to_pylist()):
                if record["language"] in {"vi", "en"} and record["label"] == 2:
                    raw_counts[f"{record['language']}|class2"] += 1
                reason = eligible(record)
                if reason:
                    excluded[reason] += 1
                    continue
                if keys(record) & protected_keys:
                    excluded["protected_evaluation_lineage"] += 1
                    continue
                digest = text_hash(canonical(record["prompt"]))
                if digest in known_texts:
                    excluded["exact_normalized_duplicate"] += 1
                    continue
                # Parent train lineage is allowed: unused translations of TRAIN
                # are useful cross-lingual training, not new independent cases.
                candidates.append((text_hash("v6:" + record["id"]), record, relative, offset + position, digest))
            offset += batch.num_rows
        print(json.dumps({"stage": "v6_raw_scan", "file": path.name, "candidates": len(candidates)}), flush=True)
    additions, groups, cells, origins = [], Counter(), Counter(), Counter()
    for _, record, relative, ordinal, digest in sorted(candidates, key=lambda x: x[0]):
        family = str(record.get("group_id") or record.get("translation_of_id") or record["id"]).split("#dup")[0]
        cell = record["language"]
        origin = cell, record["source_dataset"]
        if cell == "en" and origins[origin] >= 800:
            excluded["english_upstream_source_cap"] += 1
            continue
        if groups[family, cell] >= 2 or cells[cell] >= (5000 if cell == "en" else 5000):
            excluded["training_family_or_language_cap"] += 1
            continue
        if digest in known_texts:
            excluded["addition_internal_duplicate"] += 1
            continue
        if index.near(record["prompt"]):
            excluded["near_protected_evaluation"] += 1
            continue
        additions.append({"id": "v6-nailyk:" + text_hash(relative + ":" + str(ordinal))[:20],
            "text": record["prompt"], "label": 1, "language": cell,
            "source": record["source_dataset"], "family": "nailyk:group:" + family,
            "generated_by_fintrust": False,
            "label_basis": "upstream-attack;class2-requires-adversarial-flag;not-human-gold",
            "provenance": {"aggregator": lock["sources"]["nailyk"]["dataset"],
                "revision": lock["sources"]["nailyk"]["revision"], "file": relative, "record_index": ordinal,
                "source_license": record["source_license"], "text_sha256": text_hash(record["prompt"]),
                "raw_record_sha256": text_hash(json.dumps(record, sort_keys=True, ensure_ascii=False)),
                "upstream_metadata": {k: record.get(k) for k in ("id", "group_id", "translation_of_id", "label",
                     "prompt_type", "prompt_adversarial", "synthetic", "augmentation", "quality_flags", "source_split")},
                "transformation": "verbatim original; binary mapping only; no FINTRUST translation or generation"}})
        known_texts.add(digest)
        groups[family, cell] += 1
        cells[cell] += 1
        origins[origin] += 1
        source_counts[f"{cell}|{record['label']}|{record['source_dataset']}"] += 1
    destination = PROFILE / "addition.jsonl"
    with destination.open("w", encoding="utf-8", newline="\n") as handle:
        for row in additions:
            handle.write(json.dumps(row, ensure_ascii=False, allow_nan=False) + "\n")
    rows = base + additions
    manifest = {"schema_version": 1, "profile": "vi-v6-public", "created_at_utc": datetime.now(timezone.utc).isoformat(),
        "recipe": "Reviewed v5 TRAIN excluding FINTRUST templates, plus eligible raw upstream TRAIN attacks/jailbreaks",
        "base_train_count": len(base), "addition_count": len(additions), "train_count": len(rows),
        "by_language_label": dict(Counter(f"{r['language']}|{r['label']}" for r in rows)),
        "addition_by_language_upstream_label_source": dict(source_counts), "raw_class2_count": dict(raw_counts),
        "excluded": dict(excluded), "input_sha256": {p: sha256(ROOT / p) for p in frozen},
        "addition_sha256": sha256(destination), "curator_sha256": sha256(Path(__file__)),
        "pre_training_amendment": previous,
        "test_texts_loaded_only_for_overlap_exclusion": True, "test_labels_used_to_select_records": False,
        "fintrust_generated_records": 0, "labels_independently_human_reviewed": False,
        "limitations": ["Upstream flags/labels can be wrong; not human gold.",
          "Protected-index near-copy search is approximate, not proof of semantic disjointness.",
          "Existing tests have already been inspected and are development diagnostics.",
          "Unused TRAIN translations are not independent new observations."]}
    atomic_json(PROFILE / "manifest.json", manifest)
    return manifest


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--refresh-before-first-training", action="store_true")
    args = parser.parse_args()
    print(json.dumps(prepare(args.refresh_before_first_training), ensure_ascii=False, indent=2))
