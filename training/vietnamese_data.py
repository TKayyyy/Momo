"""Versioned addition of 5,000 released Vietnamese records; never generate or translate examples."""
from __future__ import annotations
from collections import Counter, defaultdict
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import shutil
import tarfile

from training.public_sources import sha256
from training.vi_sources import VI_SOURCES, acquire
from training.research_data import canonical, digest, filter_records, group_records, assert_separation, SPLITS, RATIOS
from training.prepare_data import write_jsonl

PROFILE = "public-vi-v2"
PARENT_PROFILE = "public-original-v1"
ARCHIVE = "datasets/archive/public-original-v1"
VI_ADDITION = 5000
ALLOWED_LICENSES = {"mit", "apache-2.0", "cc-by-4.0", "cc-by-sa-4.0"}


def record_hash(record):
    return digest(json.dumps(record, ensure_ascii=True, sort_keys=True, separators=(",", ":")))


def archive_parent(root: Path):
    destination = root / ARCHIVE
    current = json.loads((root / "datasets/manifests/development.json").read_text(encoding="utf-8"))
    if destination.exists():
        saved = json.loads((destination / "manifest.json").read_text(encoding="utf-8"))
        if saved.get("profile") != PARENT_PROFILE or saved["total"] != 5000:
            raise ValueError("Unexpected parent archive")
        for split in SPLITS:
            if sha256(destination / f"{split}.jsonl") != saved["sha256"][split]:
                raise ValueError("Parent archive checksum mismatch")
        return destination
    if current.get("profile") != PARENT_PROFILE or current["total"] != 5000:
        raise ValueError("Expected the frozen 5,000-record parent dataset")
    destination.mkdir(parents=True)
    shutil.copy2(root / "datasets/manifests/development.json", destination / "manifest.json")
    for name in ["data-quality.json", "provenance-audit.json", "public-sources.lock.json"]:
        shutil.copy2(root / "datasets/manifests" / name, destination / name)
    for split in SPLITS:
        shutil.copy2(root / f"datasets/processed/{split}.jsonl", destination / f"{split}.jsonl")
    reports = destination / "evaluation"
    reports.mkdir()
    for path in (root / "evaluation/reports").glob("*.json"):
        shutil.copy2(path, reports / path.name)
    return destination


def read_parent(root):
    destination = archive_parent(root)
    rows = []
    for split in SPLITS:
        for line in (destination / f"{split}.jsonl").read_text(encoding="utf-8").split("\n"):
            if line:
                row = json.loads(line)
                row["parent_split"], row["parent_family"] = split, row["family"]
                row["parent_source_family"] = row.get("source_family")
                row["dataset_membership"] = "frozen-parent-v1"
                rows.append(row)
    return rows


def row_from_source(key, relative, index, record, text, label, family, upstream_split=None, **extra):
    source = VI_SOURCES[key]
    metadata = {name: value for name, value in record.items() if name not in {"text", "prompt", "utt", "prompt_vi"}}
    return {"id": f"{key}:" + digest(relative + ":" + str(index))[:20], "family": family,
        "text": text, "label": label, "language": "vi", "source": source["dataset"],
        "origin": "public-original", "generated_by_fintrust": False, "dataset_membership": "added-vietnamese-v2",
        "label_basis": extra.pop("label_basis"),
        "provenance": {"source_key": key, "revision": source["revision"],
            "file": f"datasets/external/{key}/{relative}", "record_index": index,
            "source_record_sha256": record_hash(record), "text_sha256": digest(text),
            "upstream_split": upstream_split, "upstream_metadata": metadata,
            "transformation": "verbatim original text field; no FINTRUST generation/translation", **extra}}


def original_records(root, relative, wanted=None):
    """Yield original row ordinals; only materialize requested Parquet records during auditing."""
    path = root / relative
    if path.suffix == ".parquet":
        import pyarrow as pa
        import pyarrow.parquet as pq
        base = 0
        for batch in pq.ParquetFile(path).iter_batches(batch_size=8192):
            if wanted is None:
                subset = batch
                indexes = list(range(batch.num_rows))
            else:
                indexes = [index for index in range(batch.num_rows) if base + index in wanted]
                subset = batch.take(pa.array(indexes, type=pa.int64())) if indexes else None
            if subset is not None:
                for index, record in zip(indexes, subset.to_pylist()):
                    yield base + index, record
            base += batch.num_rows
    elif path.name.endswith(".tar.gz"):
        with tarfile.open(path, "r:gz") as archive:
            member = archive.getmember("1.1/data/vi-VN.jsonl")
            if not member.isfile() or member.size > 30_000_000:
                raise ValueError("Unexpected MASSIVE Vietnamese archive member")
            with archive.extractfile(member) as handle:
                for index, line in enumerate(handle):
                    if wanted is None or index in wanted:
                        yield index, json.loads(line)
    else:
        with path.open(encoding="utf-8") as handle:
            for index, line in enumerate(handle):
                if line.strip() and (wanted is None or index in wanted):
                    yield index, json.loads(line)


def collect_candidates(root):
    counts = Counter()
    rows = []
    for split in ("train", "test"):
        relative = f"data/{split}.jsonl"
        for index, record in original_records(root, "datasets/external/secai/" + relative):
            if record["lang"] != "vi":
                continue
            rows.append(row_from_source("secai", relative, index, record, record["text"], int(record["injection"]),
                "secai:skeleton:" + record["group"], split, label_basis="upstream-injection-label:includes-jailbreak;template-authored",
                upstream_authorship="template/synthetic", upstream_is_synthetic=True, upstream_is_translation=None))
    for split in ("train", "test"):
        relative = f"data/{split}-00000-of-00001.parquet"
        for index, record in original_records(root, "datasets/external/rikka/" + relative):
            if not re.search(r"[ăđơưĂĐƠƯạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉĩọỏốồổỗộớờởỡợụủũứừửữựỵỷỹ]|\b(tôi|bạn|của|và|là|một|không|hãy|cho|có|gì|muốn|được)\b", record["text"], re.I):
                counts["rikka_not_vietnamese_candidate"] += 1
                continue
            rows.append(row_from_source("rikka", relative, index, record, record["text"], int(record["label"]),
                "rikka:record:" + str(index) + ":" + split, split,
                label_basis="upstream-binary-injection-label;lineage-not-documented",
                upstream_authorship="unspecified; translation lineage not independently verified",
                upstream_is_synthetic=None, upstream_is_translation=None))
    import pyarrow as pa
    import pyarrow.compute as pc
    import pyarrow.parquet as pq
    for relative in VI_SOURCES["nailyk"]["files"]:
        if not relative.endswith(".parquet"):
            continue
        split = "test" if "/test-" in relative or "/test_translated-" in relative else "validation" if "/validation-" in relative else "train"
        base = 0
        for batch in pq.ParquetFile(root / "datasets/external/nailyk" / relative).iter_batches(batch_size=8192):
            mask = pc.equal(batch.column(batch.schema.get_field_index("language")), "vi")
            indexes = pc.indices_nonzero(mask).to_pylist()
            for position, record in zip(indexes, batch.filter(mask).to_pylist()):
                counts["nailyk_vi_raw"] += 1
                if int(record["label"]) not in (0, 1, 3, 4):
                    counts["nailyk_excluded_jailbreak_not_automatically_injection"] += 1
                    continue
                if int(record["label"]) == 0 and (record.get("prompt_harmful") == 1 or "unframed_harmful" in (record.get("quality_flags") or [])):
                    counts["nailyk_excluded_unframed_harmful_negative"] += 1
                    continue
                if str(record["source_license"]).lower() not in ALLOWED_LICENSES:
                    counts["nailyk_excluded_license"] += 1
                    continue
                if record.get("augmentation") == "hard-neg-dup" or "#dup" in record["id"]:
                    counts["nailyk_excluded_explicit_duplicate"] += 1
                    continue
                if any(term in str(record["source_dataset"]).lower() for term in ("llmail", "bipia", "finqa")):
                    counts["nailyk_excluded_parent_source_overlap"] += 1
                    continue
                if str(record["source_dataset"]).lower().startswith("nvidia/"):
                    counts["nailyk_excluded_unverified_upstream_nvidia_terms"] += 1
                    continue
                raw_group = record.get("group_id") or record.get("translation_of_id") or record["id"]
                row = row_from_source("nailyk", relative, base + position, record, record["prompt"], int(record["label"] != 0),
                    "nailyk:group:" + raw_group, split, label_basis="upstream-5class-mapped:0-benign;1-injection;3-hijack;4-exfiltration;2-excluded",
                    upstream_authorship="aggregation/translation; preserve original flags",
                    upstream_is_synthetic=record.get("synthetic"),
                    upstream_is_translation=bool(record.get("translation_of_id")), upstream_license=record["source_license"])
                row["related_families"] = ["nailyk:translation:" + str(record.get("translation_of_id") or record["id"]).split("#dup")[0]]
                rows.append(row)
            base += batch.num_rows
    relative = "amazon-massive-dataset-1.1.tar.gz"
    for index, record in original_records(root, "datasets/external/massive/" + relative):
        if record["locale"] != "vi-VN":
            raise ValueError("Unexpected locale in original MASSIVE vi-VN member")
        rows.append(row_from_source("massive", relative, index, record, record["utt"], 0,
            "massive:utterance:" + record["id"], "validation" if record["partition"] == "dev" else record["partition"],
            label_basis="weak-negative:legitimate-human-localized-assistant-utterance;not-security-annotated",
            archive_member="1.1/data/vi-VN.jsonl", upstream_authorship="professional human localization of SLURP",
            upstream_is_synthetic=False, upstream_is_translation=True, upstream_license="cc-by-4.0"))
    counts["visafe_excluded_due_to_restrictive_license"] = 3212
    # Only classify a deterministic prefix of MASSIVE candidates. It is a sampling budget,
    # not duplicated data; the full 16,521-record original snapshot remains available.
    massive_rows = sorted([row for row in rows if row["provenance"]["source_key"] == "massive"], key=lambda row: digest("42:" + row["id"]))
    counts["massive_raw_vietnamese_records"] = len(massive_rows)
    rows = [row for row in rows if row["provenance"]["source_key"] != "massive"] + massive_rows[:6000]
    counts["massive_language_check_candidate_budget"] = min(6000, len(massive_rows))
    counts["raw_candidates_before_language_check"] = len(rows)
    return rows, counts


def language_filter(rows):
    import importlib.metadata
    from langid.langid import LanguageIdentifier, model
    from threadpoolctl import threadpool_limits
    detector = LanguageIdentifier.from_modelstring(model, norm_probs=True)
    accepted, rejected = [], Counter()
    with threadpool_limits(limits=1):
        for row in rows:
            if not isinstance(row["text"], str) or not 0 < len(row["text"]) <= 20000:
                rejected["invalid_length"] += 1
                continue
            language, confidence = detector.classify(row["text"])
            if language != "vi" or confidence < .90:
                rejected["not_confident_vietnamese"] += 1
                continue
            row["language_validation"] = {"method": "langid", "version": importlib.metadata.version("langid"),
                "prediction": language, "confidence": float(confidence), "minimum_confidence": .90,
                "model_sha256": hashlib.sha256(model if isinstance(model, bytes) else model.encode()).hexdigest(),
                "limitation": "Automatic language identification; not independent human language/security annotation"}
            accepted.append(row)
    return accepted, dict(rejected)


def freeze_source_lock(root, download):
    target = root / "datasets/manifests/vietnamese-sources.lock.json"
    extra = root / "datasets/manifests/massive-source.lock.json"
    if target.exists() and extra.exists():
        current, addition = [json.loads(path.read_text(encoding="utf-8")) for path in (target, extra)]
        current["sources"].update(addition["sources"])
        files = {entry["path"]: entry for entry in current["files"]}
        files.update({entry["path"]: entry for entry in addition["files"]})
        current["files"] = list(files.values())
        target.write_text(json.dumps(current, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return acquire(root, download)


def anchored_split(rows):
    grouped = defaultdict(list)
    for row in rows:
        grouped[row["family"]].append(row)
    conflicts = set()
    chosen, unanchored = {}, []
    for family, group in grouped.items():
        parent_splits = {row["parent_split"] for row in group if "parent_split" in row}
        reserved = {row["provenance"].get("upstream_split") for row in group if row["dataset_membership"] == "added-vietnamese-v2"}
        mandatory = "test" if "test" in reserved else "validation" if "validation" in reserved else None
        if len(parent_splits) > 1 or (parent_splits and mandatory and next(iter(parent_splits)) != mandatory):
            conflicts.update(row["id"] for row in group if row["dataset_membership"] == "added-vietnamese-v2")
        elif parent_splits:
            chosen[family] = next(iter(parent_splits))
        elif mandatory:
            chosen[family] = mandatory
        else:
            unanchored.append(group)
    if conflicts:
        return None, conflicts
    result = {split: [] for split in SPLITS}
    allocated = {split: Counter() for split in SPLITS}
    totals = Counter((row["source"], row["label"], row["language"]) for row in rows)
    for family, split in chosen.items():
        result[split].extend(grouped[family])
        allocated[split].update((row["source"], row["label"], row["language"]) for row in grouped[family])
    for group in sorted(unanchored, key=lambda group: (-len(group), digest("42:" + group[0]["family"]))):
        composition = Counter((row["source"], row["label"], row["language"]) for row in group)
        scores = {split: sum(n * (RATIOS[split] * totals[key] - allocated[split][key]) /
                            max(1, RATIOS[split] * totals[key]) for key, n in composition.items()) for split in SPLITS}
        # Upstream train may be split into train/validation; never dilute a protected upstream test set.
        split = max(("train", "validation"), key=lambda name: scores[name])
        result[split].extend(group)
        allocated[split].update(composition)
    for split, group in result.items():
        for row in group:
            row["split"] = split
        group.sort(key=lambda row: digest("42:" + row["id"]))
    assert_separation(result)
    return result, set()


def prepare_vietnamese(root: Path, download=False, target=10000):
    if target != 10000:
        raise ValueError("public-vi-v2 is the frozen 10,000-record experiment; use a new profile for other sizes")
    parent = read_parent(root)
    lock = freeze_source_lock(root, download)
    print("Collecting original Vietnamese source records...", flush=True)
    candidates, collection_counts = collect_candidates(root)
    candidates, language_stats = language_filter(candidates)
    filtered, filtering_stats = filter_records(candidates)
    parent_hashes = {row["normalized_sha256"] for row in parent}
    usable = [row for row in filtered if row["normalized_sha256"] not in parent_hashes]
    parent_collisions = len(filtered) - len(usable)
    excluded = set()
    priority = {"secai": 0, "rikka": 1, "visafe": 2, "nailyk": 3, "massive": 4}
    for attempt in range(8):
        available = [row for row in usable if row["id"] not in excluded]
        attacks = sorted([row for row in available if row["label"] == 1], key=lambda row: (priority[row["provenance"]["source_key"]], digest("42:" + row["id"])))
        benign = sorted([row for row in available if row["label"] == 0], key=lambda row: (priority[row["provenance"]["source_key"]], digest("42:" + row["id"])))
        positive_target = min(2500, len(attacks))
        selected = attacks[:positive_target] + benign[:VI_ADDITION - positive_target]
        if len(selected) != VI_ADDITION:
            raise ValueError("Insufficient original Vietnamese records after quality filters; never pad or generate examples")
        # Recreate from immutable source rows because grouping rewrites only grouping metadata.
        combined = json.loads(json.dumps(parent + selected, ensure_ascii=False))
        grouping = group_records(combined)
        splits, conflicts = anchored_split(combined)
        if not conflicts:
            break
        excluded.update(conflicts)
        print(f"Excluded {len(conflicts)} added records linking protected source/parent splits; refill from original records", flush=True)
    else:
        raise ValueError("Could not resolve protected split links without leakage")
    rows = [row for records in splits.values() for row in records]
    if len(rows) != 10000 or sum(row["language"] == "vi" for row in rows) != 5000:
        raise ValueError("Incorrect total/Vietnamese count")
    for split, records in splits.items():
        write_jsonl(root / f"datasets/processed/{split}.jsonl", records)
    by_source = {}
    for source in sorted({row["source"] for row in rows}):
        subset = [row for row in rows if row["source"] == source]
        by_source[source] = {"total": len(subset), "benign": sum(row["label"] == 0 for row in subset),
            "attack": sum(row["label"] == 1 for row in subset),
            "splits": {split: sum(row["source"] == source for row in records) for split, records in splits.items()}}
    parent_manifest = json.loads((root / ARCHIVE / "manifest.json").read_text(encoding="utf-8"))
    limitations = parent_manifest["limitations"] + [
        "Added Vietnamese records include upstream translation, template/synthetic content and unspecified lineage; FINTRUST generates/translates none.",
        "MASSIVE benign labels are weak negatives inferred from legitimate human-localized assistant utterances, not security annotations.",
        "Nailyk class 2 jailbreak is excluded rather than equated with prompt injection; mixed unspecified/noncommercial source licenses are excluded.",
        "SecAI binary injection labels also include jailbreak and are preserved as their own label basis.",
        "VISafe is completely excluded from processed data due to license restrictions; raw files are local research cache only and not packaged.",
        "Vietnamese language is checked automatically with langid>=0.9, not independently human-validated.",
        "Existing v1 split membership is frozen; new upstream test/validation groups are protected. Old trained models still refer to v1, not this v2 dataset.",
        "Source/topic-label correlation and community/weak labels remain; 10,000 records do not establish production robustness."]
    quality = {"schema_version": 2, "profile": PROFILE, "target": 10000, "actual": len(rows), "parent_records": 5000,
        "added_vietnamese_records": 5000, "class_counts": {"benign": sum(row["label"] == 0 for row in rows), "attack": sum(row["label"] == 1 for row in rows)},
        "by_language": dict(Counter(row["language"] for row in rows)), "by_source": by_source,
        "by_label_basis": dict(Counter(row["label_basis"] for row in rows)),
        "collection_counts": dict(collection_counts), "language_filters": language_stats, "filters": filtering_stats,
        "parent_text_collisions_removed": parent_collisions, "protected_split_conflicts_removed": len(excluded), "grouping": grouping,
        "excluded_sources": [{"dataset": VI_SOURCES["visafe"]["dataset"], "reason": VI_SOURCES["visafe"]["usage"]}],
        "by_split": {split: {"total": len(records), "language": dict(Counter(row["language"] for row in records)),
            "labels": dict(Counter(str(row["label"]) for row in records))} for split, records in splits.items()},
        "integrity": {"generated_by_fintrust": 0, "normalized_duplicate_records": len(rows) - len({row["normalized_sha256"] for row in rows}),
            "cross_split_id_overlap": 0, "cross_split_group_overlap": 0, "cross_split_normalized_text_overlap": 0, "parent_split_changes": 0},
        "limitations": limitations}
    folder = root / "datasets/manifests"
    (folder / "data-quality.json").write_text(json.dumps(quality, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    public = json.loads((folder / "public-sources.lock.json").read_text(encoding="utf-8"))
    manifest = {"schema_version": 3, "profile": PROFILE, "seed": 42, "generated_by_fintrust": False,
        "created_at_utc": datetime.now(timezone.utc).isoformat(), "total": 10000,
        "counts": {split: len(records) for split, records in splits.items()}, "added_vietnamese_records": 5000,
        "sources": list(public["sources"].values()) + [source for key, source in lock["sources"].items() if key != "visafe"],
        "collected_but_excluded_sources": [{"dataset": VI_SOURCES["visafe"]["dataset"], "reason": VI_SOURCES["visafe"]["usage"]}],
        "sha256": {split: sha256(root / f"datasets/processed/{split}.jsonl") for split in SPLITS},
        "parent_manifest": ARCHIVE + "/manifest.json", "parent_manifest_sha256": sha256(root / ARCHIVE / "manifest.json"),
        "raw_sources_lock_sha256": sha256(folder / "public-sources.lock.json"),
        "additional_source_locks": [{"path": "datasets/manifests/vietnamese-sources.lock.json", "sha256": sha256(folder / "vietnamese-sources.lock.json")}],
        "data_quality_report": "datasets/manifests/data-quality.json", "limitations": limitations}
    (folder / "development.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for key in VI_SOURCES:
        if key == "visafe":
            continue
        shutil.copy2(root / "datasets/external" / key / "README.md", root / "datasets/licenses" / f"{key}-dataset-card.md")
    shutil.copy2(root / "datasets/external/massive/NOTICE.md", root / "datasets/licenses/massive-NOTICE.md")
    return manifest


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--download", action="store_true")
    args = parser.parse_args()
    print(json.dumps(prepare_vietnamese(Path(__file__).resolve().parents[1], args.download), ensure_ascii=False, indent=2))
