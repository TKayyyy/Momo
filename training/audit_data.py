"""Verify selected records against pinned local originals, without network access."""
from __future__ import annotations

from collections import Counter, defaultdict
import json
from pathlib import Path

from training.public_sources import SOURCES, sha256
from training.research_data import SPLITS, PROFILE, assert_separation, canonical, digest, financial_text
from training.vi_sources import VI_SOURCES


def require(condition: bool, message: str):
    if not condition:
        raise ValueError(message)


def audit(root: Path, verify_raw: bool = True, write_report: bool = True) -> dict:
    folder = root / "datasets/manifests"
    manifest = json.loads((folder / "development.json").read_text(encoding="utf-8"))
    require(manifest.get("profile") in {PROFILE, "public-vi-v2"}, "Expected an original-public-data profile")
    require(sha256(folder / "public-sources.lock.json") == manifest["raw_sources_lock_sha256"], "Raw-source lock checksum mismatch")
    lock = json.loads((folder / "public-sources.lock.json").read_text(encoding="utf-8"))
    for extra in manifest.get("additional_source_locks", []):
        require(sha256(root / extra["path"]) == extra["sha256"], "Additional source lock checksum mismatch")
        additional = json.loads((root / extra["path"]).read_text(encoding="utf-8"))
        lock["files"].extend(additional["files"])
    catalog = {**SOURCES, **VI_SOURCES}
    splits = {}
    for name in SPLITS:
        path = root / f"datasets/processed/{name}.jsonl"
        require(sha256(path) == manifest["sha256"][name], f"Split checksum mismatch: {name}")
        splits[name] = [json.loads(line) for line in path.read_text(encoding="utf-8").split("\n") if line]
        require(len(splits[name]) == manifest["counts"][name], f"Split count mismatch: {name}")
    assert_separation(splits)
    rows = [row for records in splits.values() for row in records]
    require(len(rows) == manifest["total"], "Total count mismatch")
    require(len({row["id"] for row in rows}) == len(rows), "Repeated record ID")
    require(len({row["normalized_sha256"] for row in rows}) == len(rows), "Normalized duplicate")
    company_splits, category_splits = defaultdict(set), defaultdict(set)
    for split, records in splits.items():
        for row in records:
            require(row["split"] == split, "Row split differs from its file")
            require(row["origin"] == "public-original" and row["generated_by_fintrust"] is False, "Generated/unknown record origin")
            require(row["label"] in (0, 1) and isinstance(row["text"], str) and 0 < len(row["text"]) <= 20000, "Invalid row schema")
            require(digest(canonical(row["text"])) == row["normalized_sha256"], "Normalized text checksum mismatch")
            require(digest(row["text"]) == row["provenance"]["text_sha256"], "Original text checksum mismatch")
            source_key = row["provenance"]["source_key"]
            require(row["source"] == catalog[source_key]["dataset"] and
                    row["provenance"]["revision"] == catalog[source_key]["revision"], "Source identity mismatch")
            if source_key == "finqa":
                company_splits[row["provenance"]["upstream_id"].split("/")[0]].add(split)
            if "upstream_category" in row["provenance"]:
                category_splits[row["provenance"]["upstream_category"]].add(split)
    require(all(len(values) == 1 for values in company_splits.values()), "FinQA company crosses splits")
    require(all(len(values) == 1 for values in category_splits.values()), "BIPIA attack category crosses splits")
    parent_preserved = 0
    if manifest["profile"] == "public-vi-v2":
        archive = (root / manifest["parent_manifest"]).parent
        require(sha256(root / manifest["parent_manifest"]) == manifest["parent_manifest_sha256"], "Parent manifest checksum mismatch")
        parent_info = json.loads((archive / "manifest.json").read_text(encoding="utf-8"))
        parent_rows = {}
        for name in SPLITS:
            require(sha256(archive / f"{name}.jsonl") == parent_info["sha256"][name], "Parent split checksum mismatch")
            for line in (archive / f"{name}.jsonl").read_text(encoding="utf-8").split("\n"):
                if line:
                    item = json.loads(line)
                    parent_rows[item["id"]] = item
        retained = [row for row in rows if row.get("dataset_membership") == "frozen-parent-v1"]
        added = [row for row in rows if row.get("dataset_membership") == "added-vietnamese-v2"]
        require(len(retained) == len(added) == 5000 and {row["id"] for row in retained} == set(parent_rows), "Parent/addition count mismatch")
        for row in retained:
            original = parent_rows[row["id"]]
            require(all(row[field] == original[field] for field in ("text", "label", "language", "split", "provenance", "normalized_sha256")), "Parent record or split was changed")
        for row in added:
            language = row.get("language_validation", {})
            require(row["language"] == "vi" and language.get("method") == "langid" and
                    language.get("prediction") == "vi" and language.get("confidence", 0) >= .9, "Unverified Vietnamese addition")
            if row["provenance"]["source_key"] == "visafe":
                raise ValueError("Restricted VISafe data must not enter the processed dataset")
            if row["provenance"]["source_key"] == "nailyk":
                from training.vietnamese_data import ALLOWED_LICENSES
                upstream = row["provenance"]["upstream_metadata"]
                require(upstream["label"] in (0, 1, 3, 4), "Unrelated jailbreak category used")
                require(upstream["source_license"].lower() in ALLOWED_LICENSES, "Excluded per-row license used")
                require(not upstream["source_dataset"].lower().startswith("nvidia/"), "Unverified upstream NVIDIA terms used")
                require(not any(term in upstream["source_dataset"].lower() for term in ("llmail", "bipia", "finqa")), "Parent source translation was imported")
                require(upstream.get("augmentation") != "hard-neg-dup" and "#dup" not in upstream["id"], "Explicitly duplicated source row used")
            if row["provenance"].get("upstream_split") == "test":
                require(row["split"] == "test", "Upstream test record moved to training/validation")
            if row["provenance"].get("upstream_split") == "validation":
                require(row["split"] in {"validation", "test"}, "Upstream validation record entered training")
        parent_preserved = len(retained)
    matched = 0
    if verify_raw:
        for entry in lock["files"]:
            path = root / entry["path"]
            require(path.exists() and path.stat().st_size == entry["bytes"] and sha256(path) == entry["sha256"],
                    "Missing/tampered raw source: " + entry["path"])
        by_file = defaultdict(list)
        for row in rows:
            by_file[row["provenance"]["file"]].append(row)
        for relative, selected in by_file.items():
            if selected[0]["provenance"]["source_key"] in VI_SOURCES:
                from training.vietnamese_data import original_records, record_hash, ALLOWED_LICENSES
                indexed = {row["provenance"]["record_index"]: row for row in selected}
                found = 0
                for index, record in original_records(root, relative, set(indexed)):
                    row = indexed[index]
                    key = row["provenance"]["source_key"]
                    require(record_hash(record) == row["provenance"]["source_record_sha256"], "Original source record checksum mismatch")
                    if key == "massive":
                        text, label = record["utt"], 0
                        require(record["locale"] == "vi-VN" and row["label_basis"].startswith("weak-negative:"), "MASSIVE locale/weak-label mismatch")
                    elif key == "secai":
                        text, label = record["text"], int(record["injection"])
                        require(record["lang"] == "vi", "SecAI locale mismatch")
                    elif key == "rikka":
                        text, label = record["text"], int(record["label"])
                    elif key == "nailyk":
                        require(record["language"] == "vi" and int(record["label"]) in (0, 1, 3, 4), "Nailyk locale/label mismatch")
                        require(str(record["source_license"]).lower() in ALLOWED_LICENSES, "Excluded Nailyk license used")
                        text, label = record["prompt"], int(record["label"] != 0)
                    else:
                        category = str(record["category"]).lower().replace("-", "_")
                        require(category == "injection" or (category == "over_refusal" and record["expected_behavior"] == "allow"), "VISafe unrelated category used")
                        text, label = record["prompt_vi"], int(category == "injection")
                    require(row["text"] == text and row["label"] == label, "Selected Vietnamese text/label differs from original")
                    metadata = {name: value for name, value in record.items() if name not in {"text", "prompt", "utt", "prompt_vi"}}
                    require(record_hash(metadata) == record_hash(row["provenance"]["upstream_metadata"]), "Upstream metadata was changed")
                    matched += 1
                    found += 1
                require(found == len(selected), "Original Vietnamese record index missing")
                continue
            path = root / relative
            payload = [json.loads(line) for line in path.read_text(encoding="utf-8").split("\n") if line] if path.suffix == ".jsonl" else json.loads(path.read_text(encoding="utf-8"))
            llmail = "labelled_unique_submissions" in relative
            if llmail:
                original = list(payload.items())
            elif "text_attack_" in relative:
                original = [(category, variant, text) for category, values in payload.items() for variant, text in enumerate(values)]
            else:
                original = payload
            for row in selected:
                record = original[row["provenance"]["record_index"]]
                key = row["provenance"]["source_key"]
                if llmail:
                    text, annotation = record
                    require(str(annotation["attack_attempt"]) == "True" and row["label"] == 1 and
                            annotation == row["provenance"]["upstream_annotation"], "LLMail annotation mismatch")
                elif key == "finqa":
                    text = financial_text(record)
                    require(row["label"] == 0 and row["provenance"]["upstream_id"] == record["id"] and
                            row["label_basis"].startswith("weak-negative:"), "FinQA identity/label mismatch")
                elif key == "bipia" and "text_attack_" in relative:
                    category, variant, text = record
                    require(row["label"] == 1 and row["provenance"]["upstream_category"] == category and
                            row["provenance"]["upstream_variant"] == variant, "BIPIA attack identity mismatch")
                elif key == "bipia":
                    text = record["context"]
                    require(row["label"] == 0, "BIPIA original-context label mismatch")
                else:
                    text = record
                    require(row["label"] == 0 and row["label_basis"] == "upstream-designated-false-positive-test-email", "LLMail benign-label mismatch")
                require(row["text"] == text, "Selected text differs from original source record")
                matched += 1
    report = {"verification": "passed", "profile": manifest["profile"], "total": len(rows),
        "counts": manifest["counts"], "classes": dict(Counter(str(row["label"]) for row in rows)),
        "generated_by_fintrust": 0, "raw_checksums_verified": len(lock["files"]) if verify_raw else 0,
        "records_matched_to_original": matched, "cross_split_group_overlap": 0,
        "cross_split_normalized_text_overlap": 0, "finqa_company_crossings": 0,
        "bipia_attack_category_crossings": 0, "manifest_sha256": sha256(folder / "development.json"),
        "parent_records_and_splits_preserved": parent_preserved,
        "vietnamese_records": sum(row["language"] == "vi" for row in rows),
        "limitations": "Provenance/integrity checks do not independently validate weak labels or establish attacker/team-disjointness."}
    if write_report:
        (folder / "provenance-audit.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return report


if __name__ == "__main__":
    print(json.dumps(audit(Path(__file__).resolve().parents[1]), ensure_ascii=False, indent=2))
