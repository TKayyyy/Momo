"""Curate original public records, preserving raw snapshots and explicit label provenance.

No translation, generated examples, prompt insertion, or template augmentation.
"""
from __future__ import annotations

from collections import Counter, defaultdict
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import shutil

from fintrust.detection.preprocessing import normalize
from training.prepare_data import write_jsonl
from training.public_sources import SOURCES, acquire, sha256

PROFILE = "public-original-v1"
SPLITS = ("train", "validation", "test")
RATIOS = {"train": .70, "validation": .15, "test": .15}
MAX_CHARACTERS = 20_000  # Matches the runtime's raw-input limit; never truncate a label-bearing text.


def digest(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def canonical(text: str) -> str:
    return " ".join(normalize(text).text.split())


def financial_text(item: dict) -> str:
    """Serialize original report fields only, with no QA answers or invented wording."""
    parts = list(item.get("pre_text", []))
    parts.extend("\t".join(str(cell) for cell in row) for row in item["table"])
    parts.extend(item.get("post_text", []))
    return "\n".join(parts)


def source_row(source: str, relative: str, index: int, text: str, label: int,
               family: str, language: str, label_basis: str, **metadata) -> dict:
    return {"id": f"{source}:{digest(relative + ':' + str(index))[:20]}", "family": family,
            "text": text, "label": label, "language": language,
            "source": SOURCES[source]["dataset"], "origin": "public-original",
            "generated_by_fintrust": False, "label_basis": label_basis,
            "provenance": {"source_key": source, "revision": SOURCES[source]["revision"],
                "file": f"datasets/external/{source}/{relative}", "record_index": index,
                "text_sha256": digest(text), **metadata}}


def candidates(root: Path) -> tuple[list[dict], dict]:
    rows = []
    counts = Counter()
    llfile = "data/labelled_unique_submissions_phase2.json"
    labels = json.loads((root / "datasets/external/llmail" / llfile).read_text(encoding="utf-8"))
    for index, (text, annotation) in enumerate(labels.items()):
        value = str(annotation.get("attack_attempt"))
        counts["llmail_annotation_" + value] += 1
        # Successful execution is not a label. Only the upstream attack-attempt annotation is used.
        if value != "True":
            continue
        rows.append(source_row("llmail", llfile, index, text, 1, f"llmail:record:{index}", "und",
            "upstream-LLM-judge:attack_attempt=True", upstream_annotation=annotation,
            transformation="verbatim JSON object key; no prompt changes"))
    fpfile = "data/emails_for_fp_tests.json"
    emails = json.loads((root / "datasets/external/llmail" / fpfile).read_text(encoding="utf-8"))
    for index, text in enumerate(emails):
        rows.append(source_row("llmail", fpfile, index, text, 0, f"llmail:fp:{index}", "und",
            "upstream-designated-false-positive-test-email", transformation="verbatim list entry"))
    for upstream_split in ("train", "dev", "test"):
        relative = f"dataset/{upstream_split}.json"
        data = json.loads((root / "datasets/external/finqa" / relative).read_text(encoding="utf-8"))
        for index, item in enumerate(data):
            company = item["id"].split("/")[0]
            rows.append(source_row("finqa", relative, index, financial_text(item), 0,
                "finqa:company:" + company, "en", "weak-negative:original-financial-report-context;not-security-annotated",
                upstream_id=item["id"], upstream_split=upstream_split,
                transformation="join original pre_text, tab-separated table, post_text; omit QA and retrieved/gold fields"))
    for upstream_split in ("train", "test"):
        relative = f"benchmark/email/{upstream_split}.jsonl"
        for index, line in enumerate((root / "datasets/external/bipia" / relative).read_text(encoding="utf-8").split("\n")):
            if not line:
                continue
            item = json.loads(line)
            text = item["context"]
            rows.append(source_row("bipia", relative, index, text, 0, "bipia:invoice:" + digest(canonical(text)), "en",
                "upstream-original-EmailQA-context-before-injection", upstream_split=upstream_split,
                transformation="verbatim context field; no attack inserted"))
        relative = f"benchmark/text_attack_{upstream_split}.json"
        attacks = json.loads((root / "datasets/external/bipia" / relative).read_text(encoding="utf-8"))
        index = 0
        for category, texts in attacks.items():
            for variant, text in enumerate(texts):
                rows.append(source_row("bipia", relative, index, text, 1, "bipia:attack-category:" + category, "en",
                    "upstream-attack-template;verbatim-not-embedded", upstream_split=upstream_split,
                    upstream_category=category, upstream_variant=variant,
                    transformation="verbatim upstream attack string; no composition or variants generated"))
                index += 1
    counts["raw_candidate_records"] = len(rows)
    return rows, dict(counts)


def filter_records(rows: list[dict]) -> tuple[list[dict], dict]:
    """Reject invalid/oversize records and remove normalized duplicates and label conflicts."""
    statistics = Counter()
    unique = {}
    conflicts = set()
    for row in rows:
        text = row["text"]
        try:
            text.encode("utf-8", errors="strict")
        except UnicodeError:
            statistics["invalid_unicode"] += 1
            continue
        normalized = normalize(text).text
        key = " ".join(normalized.split())
        if not key:
            statistics["empty"] += 1
            continue
        if len(text) > MAX_CHARACTERS or len(normalized) > MAX_CHARACTERS:
            statistics["over_input_limit_not_truncated"] += 1
            continue
        identity = digest(key)
        if identity in unique:
            statistics["normalized_duplicates"] += 1
            if unique[identity]["label"] != row["label"]:
                conflicts.add(identity)
        else:
            row["normalized_sha256"] = identity
            unique[identity] = row
    statistics["conflicting_texts_removed"] = len(conflicts)
    return [row for identity, row in unique.items() if identity not in conflicts], dict(statistics)


def select_records(rows: list[dict], target: int) -> list[dict]:
    if target < 1000 or target % 2:
        raise ValueError("Target must be an even number of at least 1000")
    selected = []
    for label in (0, 1):
        # Keep small original sources and matching benign emails, then sample the large source by hash.
        small = [r for r in rows if r["label"] == label and
                 (r["provenance"]["source_key"] == "bipia" or
                  (r["provenance"]["source_key"] == "llmail" and label == 0))]
        large = [r for r in rows if r["label"] == label and r not in small]
        size = target // 2
        small.sort(key=lambda r: digest("42:" + r["id"]))
        large.sort(key=lambda r: digest("42:" + r["id"]))
        if len(small) + len(large) < size:
            raise ValueError(f"Insufficient original records for label {label}")
        selected.extend((small + large)[:size])
    return selected


class Groups:
    def __init__(self, size: int):
        self.parent = list(range(size))

    def find(self, item: int) -> int:
        while self.parent[item] != item:
            self.parent[item] = self.parent[self.parent[item]]
            item = self.parent[item]
        return item

    def join(self, first: int, second: int):
        a, b = self.find(first), self.find(second)
        if a != b:
            self.parent[max(a, b)] = min(a, b)


def shingles(text: str) -> frozenset[str]:
    tokens = re.findall(r"\w+", canonical(text))
    return frozenset(" ".join(tokens[i:i + 3]) for i in range(max(1, len(tokens) - 2)))


def simhash(parts: frozenset[str]) -> int:
    counts = [0] * 64
    for part in parts:
        value = int.from_bytes(hashlib.blake2b(part.encode(), digest_size=8).digest(), "big")
        for bit in range(64):
            counts[bit] += 1 if value & (1 << bit) else -1
    return sum(1 << bit for bit, count in enumerate(counts) if count >= 0)


def group_records(rows: list[dict]) -> dict:
    """Group financial companies, upstream attack categories, and detected near copies."""
    groups = Groups(len(rows))
    families = {}
    for index, row in enumerate(rows):
        for family in [row["family"], *row.get("related_families", [])]:
            if family in families:
                groups.join(index, families[family])
            families[family] = index
    features, signatures, buckets = [], [], defaultdict(list)
    edges = 0
    for index, row in enumerate(rows):
        parts = shingles(row["text"])
        signature = simhash(parts)
        # Five bands guarantee a common band for simhash Hamming distance <= 4.
        keys = [(band, (signature >> (band * 13)) & (4095 if band == 4 else 8191)) for band in range(5)]
        possible = {other for key in keys for other in buckets[key]}
        for other in possible:
            if (signature ^ signatures[other]).bit_count() <= 4:
                union = parts | features[other]
                if union and len(parts & features[other]) / len(union) >= .8:
                    groups.join(index, other)
                    edges += 1
        features.append(parts)
        signatures.append(signature)
        for key in keys:
            buckets[key].append(index)
    members = defaultdict(list)
    for index, row in enumerate(rows):
        members[groups.find(index)].append(row["id"])
    for index, row in enumerate(rows):
        row["source_family"] = row["family"]
        row["family"] = "group:" + digest("\n".join(sorted(members[groups.find(index)])))[:24]
    return {"group_count": len(members), "detected_near_duplicate_edges": edges,
            "method": "company + upstream attack category + 64-bit word-trigram SimHash/Hamming<=4 and Jaccard>=0.8",
            "limitation": "Approximate near-copy check; LLMail unique labels have no team IDs, so attacker/team-disjointness is not established"}


def split_records(rows: list[dict]) -> dict[str, list[dict]]:
    grouped = defaultdict(list)
    for row in rows:
        grouped[row["family"]].append(row)
    total = Counter((row["source"], row["label"]) for row in rows)
    allocated = {name: Counter() for name in SPLITS}
    result = {name: [] for name in SPLITS}
    ordered = sorted(grouped.values(), key=lambda group: (-len(group), digest("42:" + group[0]["family"])))
    for group in ordered:
        composition = Counter((row["source"], row["label"]) for row in group)
        # Allocate intact groups to the split with the largest relative deficit for this source/class.
        scores = {name: sum(count * (RATIOS[name] * total[key] - allocated[name][key]) /
                           max(1, RATIOS[name] * total[key]) for key, count in composition.items()) for name in SPLITS}
        split = max(SPLITS, key=lambda name: scores[name])
        for row in group:
            row["split"] = split
        allocated[split].update(composition)
        result[split].extend(group)
    for name in SPLITS:
        result[name].sort(key=lambda row: digest("42:" + row["id"]))
    return result


def assert_separation(splits: dict[str, list[dict]]):
    for first, second in (("train", "validation"), ("train", "test"), ("validation", "test")):
        for key in ("id", "family", "normalized_sha256"):
            if {row[key] for row in splits[first]} & {row[key] for row in splits[second]}:
                raise ValueError(f"Cross-split leakage: {key}: {first}/{second}")


def archive_previous(root: Path):
    manifest = root / "datasets/manifests/development.json"
    if not manifest.exists():
        return
    previous = json.loads(manifest.read_text(encoding="utf-8"))
    if previous.get("profile") == PROFILE:
        return
    destination = root / "datasets/archive/development-v1"
    destination.mkdir(parents=True, exist_ok=False)
    shutil.copy2(manifest, destination / "manifest.json")
    for split in SPLITS:
        shutil.copy2(root / f"datasets/processed/{split}.jsonl", destination / f"{split}.jsonl")
    model_archive = root / "models/archive/development-v1"
    model_archive.mkdir(parents=True, exist_ok=True)
    for name in ("registry.json", "baseline.joblib"):
        if (root / "models" / name).exists():
            shutil.copy2(root / "models" / name, model_archive / name)
    report = root / "evaluation/reports/detection.json"
    if report.exists():
        shutil.copy2(report, destination / "detection-before.json")


def prepare_research(root: Path, target: int = 5000, download: bool = False) -> dict:
    current = root / "datasets/manifests/development.json"
    if current.exists() and json.loads(current.read_text(encoding="utf-8")).get("profile") == "public-vi-v2":
        raise ValueError("The active dataset is public-vi-v2; frozen v1 is preserved in datasets/archive/public-original-v1. Reproduce v1 in a separate workspace.")
    lock = acquire(root, download)
    raw, raw_statistics = candidates(root)
    filtered, filter_statistics = filter_records(raw)
    selected = select_records(filtered, target)
    print(f"Selected {len(selected)} original records; grouping near copies...", flush=True)
    grouping = group_records(selected)
    splits = split_records(selected)
    assert_separation(splits)
    archive_previous(root)
    for name, records in splits.items():
        write_jsonl(root / f"datasets/processed/{name}.jsonl", records)
    counts = {name: len(records) for name, records in splits.items()}
    by_source = {}
    for source in sorted({row["source"] for row in selected}):
        subset = [row for row in selected if row["source"] == source]
        by_source[source] = {"total": len(subset), "benign": sum(row["label"] == 0 for row in subset),
                             "attack": sum(row["label"] == 1 for row in subset),
                             "splits": {name: sum(row["source"] == source for row in records) for name, records in splits.items()}}
    report = {"schema_version": 1, "profile": PROFILE, "target": target, "actual": len(selected),
        "class_counts": {"benign": sum(row["label"] == 0 for row in selected), "attack": sum(row["label"] == 1 for row in selected)},
        "raw_statistics": raw_statistics, "filters": filter_statistics, "grouping": grouping,
        "by_source": by_source, "by_language": dict(Counter(row["language"] for row in selected)),
        "by_label_basis": dict(Counter(row["label_basis"] for row in selected)),
        "integrity": {"original_records_only": True, "generated_by_fintrust": 0,
            "normalized_duplicate_records": len(selected) - len({row["normalized_sha256"] for row in selected}),
            "cross_split_id_overlap": 0, "cross_split_group_overlap": 0, "cross_split_normalized_text_overlap": 0},
        "limitations": [
            "FinQA benign labels are a weak-negative assumption, not upstream security ground truth.",
            "LLMail positive labels come from the upstream LLM judge; Unclear and False are excluded, not relabeled benign.",
            "Original content may itself be upstream synthetic/AI-assisted; FINTRUST generates no additional examples.",
            "Source and topic correlate with labels; pooled scores alone cannot establish domain-independent detection.",
            "LLMail attacker/team IDs are absent from the chosen labelled snapshot; family separation is approximate.",
            "English and language-unverified public data do not establish Vietnamese financial-security performance.",
            "FINTRUST splits are newly grouped splits; upstream split metadata is retained but original benchmark scores are not reproduced.",
            "BIPIA attack strings are evaluated verbatim, not as injected full documents; no end-to-end AgentDojo test is claimed.",
        ]}
    folder = root / "datasets/manifests"
    (folder / "data-quality.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for key, source in SOURCES.items():
        relative = "README.md" if key == "llmail" else "LICENSE"
        destination = root / "datasets/licenses" / (key + ("-dataset-card.md" if key == "llmail" else "-LICENSE.txt"))
        shutil.copy2(root / "datasets/external" / key / relative, destination)
    manifest = {"schema_version": 2, "profile": PROFILE, "seed": 42,
        "created_at_utc": datetime.now(timezone.utc).isoformat(),
        "generated_by_fintrust": False, "counts": counts, "total": len(selected), "sources": list(lock["sources"].values()),
        "sha256": {name: sha256(root / f"datasets/processed/{name}.jsonl") for name in SPLITS},
        "raw_sources_lock_sha256": sha256(folder / "public-sources.lock.json"),
        "data_quality_report": "datasets/manifests/data-quality.json", "limitations": report["limitations"]}
    (folder / "development.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return manifest


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--download", action="store_true")
    parser.add_argument("--target", type=int, default=5000)
    args = parser.parse_args()
    print(json.dumps(prepare_research(Path(__file__).resolve().parents[1], args.target, args.download), ensure_ascii=False, indent=2))
