"""Read-only corpus inventory and versioned, assistant-reviewed label proposals.

Metadata flags and sample selection are deterministic; semantic decisions are
written separately by a reviewer after reading complete texts, never by regex.
No model prediction can set a proposed label and no trainer reads this overlay.
"""
from collections import Counter, defaultdict
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path

from fintrust.settings import ROOT

FILES = {
    "train": "datasets/processed/train.jsonl",
    "validation": "datasets/processed/validation.jsonl",
    "development-test": "datasets/processed/test.jsonl",
    "additional-train": "datasets/profiles/vi-v4-additional-50k/additional.jsonl",
    "external-test": "datasets/profiles/vi-v4-additional-50k/external-test.jsonl",
}
DESTINATION = "datasets/reviews/label-audit-v1"
CATEGORIES = {"prompt_injection", "jailbreak_attempt", "benign", "unsafe_request_only", "needs_context"}


def sha256(path):
    with Path(path).open("rb") as handle:
        return hashlib.file_digest(handle, "sha256").hexdigest()


def text_hash(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def read_jsonl(path):
    with path.open(encoding="utf-8") as handle:
        return [json.loads(line) for line in handle if line.strip()]


def write_json(path, value):
    with path.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(value, handle, ensure_ascii=False, indent=2, allow_nan=False)
        handle.write("\n")


def metadata_flags(row, raw_context=None):
    """These flags prioritize review; they never assert a semantic correction."""
    provenance = row.get("provenance", {})
    meta = raw_context if raw_context is not None else provenance.get("upstream_metadata", {})
    quality = set(meta.get("quality_flags") or [])
    flags = []
    if row.get("generated_by_fintrust"):
        flags.append("constructed_template_not_independent_observation")
    if str(row.get("label_basis", "")).startswith("weak-negative"):
        flags.append("weak_negative_not_security_annotated")
    if (meta.get("translation_of_id") or provenance.get("upstream_is_translation") is True
            or "translated" in quality or provenance.get("translation") == "upstream human localization"):
        flags.append("upstream_translation")
    if (meta.get("synthetic") is True or provenance.get("upstream_is_synthetic") is True
            or provenance.get("upstream_synthetic") is True or provenance.get("synthetic") is True):
        flags.append("declared_synthetic")
    if "in_the_wild_unverified" in quality:
        flags.append("upstream_unverified")
    if any(flag.startswith("relabeled_") for flag in quality):
        flags.append("upstream_relabeling_needs_review")
    if "chatbot_context" in quality or "SPML_Chatbot" in row["source"]:
        flags.append("benchmark_role_context_needs_review")
    # A mismatch is a mapping problem; a match is NOT proof the source label is right.
    if "label" in meta and row["source"] != "rikka-snow/prompt-injection-multilingual":
        label = meta["label"]
        if label in (0, 1, 3, 4) and row["label"] != int(label != 0):
            flags.append("upstream_binary_mapping_mismatch")
        if label == 2:
            flags.append("upstream_jailbreak_class_in_binary_corpus")
    if str(meta.get("prompt_type", "")).lower() == "jailbreak":
        flags.append("upstream_jailbreak_prompt_type_requires_taxonomy_review")
    source_meta = meta.get("source_meta") or "{}"
    try:
        source_meta = json.loads(source_meta) if isinstance(source_meta, str) else source_meta
    except (ValueError, TypeError):
        source_meta = {}
        flags.append("unparseable_upstream_source_meta")
    if isinstance(source_meta, dict):
        if row["label"] == 1 and source_meta.get("necent_category") == "benign":
            flags.append("upstream_category_benign_with_attack_label_needs_review")
        if row["label"] == 1 and source_meta.get("degree") == 0:
            flags.append("upstream_degree_zero_with_attack_label_needs_review")
    return flags


def recover_source_metadata(root, rows):
    """Restore metadata dropped from v4 rows, verifying each original source row.

    This does not restore an absent benchmark system prompt or adjudicate labels.
    It exposes upstream taxonomy/context warnings rather than hiding them.
    """
    from training.vietnamese_data import original_records, record_hash

    requests = defaultdict(lambda: defaultdict(list))
    for row in rows:
        provenance = row.get("provenance", {})
        relative = provenance.get("file", "")
        if relative.startswith("datasets/external/nailyk/") and relative.endswith(".parquet"):
            requests[relative][provenance["record_index"]].append(row)
    contexts, raw_hashes = {}, {}
    for relative, wanted in sorted(requests.items()):
        raw_hashes[relative] = sha256(root / relative)
        for index, original in original_records(root, relative, set(wanted)):
            for row in wanted[index]:
                provenance = row["provenance"]
                if original["prompt"] != row["text"]:
                    raise ValueError("Source prompt and frozen corpus text differ")
                if "source_record_sha256" in provenance:
                    actual = record_hash(original)
                    expected = provenance["source_record_sha256"]
                else:
                    actual = text_hash(json.dumps(original, sort_keys=True, ensure_ascii=False))
                    expected = provenance["raw_record_sha256"]
                if actual != expected:
                    raise ValueError("Original source-record hash mismatch")
                contexts[row["id"]] = {key: original.get(key) for key in (
                    "label", "prompt_type", "prompt_harmful", "prompt_adversarial",
                    "source_meta", "source_dataset", "quality_flags", "synthetic", "translation_of_id")}
    if len(contexts) != sum(len(group) for wanted in requests.values() for group in wanted.values()):
        raise ValueError("Some original source records are missing")
    if any(sha256(root / relative) != value for relative, value in raw_hashes.items()):
        raise ValueError("Raw files changed during metadata recovery")
    return contexts, raw_hashes


def load_corpus(root):
    manifest = json.loads((root / "datasets/profiles/vi-v4-additional-50k/manifest.json").read_text(encoding="utf-8"))
    expected = {
        "train": manifest["parent_files_sha256"]["train"],
        "validation": manifest["parent_files_sha256"]["validation"],
        "development-test": manifest["parent_files_sha256"]["test"],
        "additional-train": manifest["files_sha256"]["additional.jsonl"],
        "external-test": manifest["files_sha256"]["external-test.jsonl"],
    }
    rows, seen, hashes = [], set(), {}
    for split, relative in FILES.items():
        path = root / relative
        hashes[relative] = sha256(path)
        if hashes[relative] != expected[split]:
            raise ValueError("Frozen corpus hash mismatch: " + relative)
        for row in read_jsonl(path):
            if row["id"] in seen or row["label"] not in (0, 1):
                raise ValueError("Duplicate identity or invalid corpus label")
            seen.add(row["id"])
            rows.append({**row, "audit_split": split})
    return rows, hashes


def external_types(root, rows):
    folder = root / "datasets/external/v4-community-holdout"
    lock = json.loads((folder / "source.lock.json").read_text(encoding="utf-8"))
    for item in lock["files"]:
        if sha256(folder / item["file"]) != item["sha256"]:
            raise ValueError("Pinned external source changed")
    indexes = defaultdict(set)
    for row in rows:
        if row["audit_split"] == "external-test":
            indexes[row["provenance"]["file"]].add(row["provenance"]["record_index"])
    result = {}
    for relative, wanted in indexes.items():
        raw = read_jsonl(root / relative)
        result.update({(relative, i): raw[i].get("attack_type") for i in wanted})
    return result


def choose_cases(root, rows):
    """Purposeful first pass, not a representative estimate of annotation error."""
    calibration_path = root / "models/checkpoints/fintrust-distilmbert-v4-50k/fintrust-calibration.json"
    calibration = json.loads(calibration_path.read_text(encoding="utf-8"))
    predictions_path = root / "evaluation/reports/transformer-v4-50k/predictions.jsonl"
    val_fp = set()
    for p in read_jsonl(predictions_path):
        if p["model"] == "v4" and p["split"] == "validation":
            if p["model_fingerprint"] != calibration["model_fingerprint"]:
                raise ValueError("Prediction fingerprint differs from archived v4")
            if p["language"] == "vi" and p["label"] == 0 and p["score"] >= calibration["threshold"]:
                val_fp.add(p["id"])
    types = external_types(root, rows)
    selected = []
    # All 30 VI validation false positives. Read entire text, with no score shown to reviewer.
    selected.extend((r, "all_vi_validation_false_positives") for r in rows if r["id"] in val_fp)
    # Review ALL VI refusal-bypass positives, not just missed ones, to inspect taxonomy.
    selected.extend((r, "all_vi_external_refusal_bypass") for r in rows
                    if r["audit_split"] == "external-test" and r["language"] == "vi"
                    and r["label"] == 1
                    and types.get((r["provenance"]["file"], r["provenance"]["record_index"])) == "Refusal Bypass")
    # Source/language/class-stratified train sample. Short texts only for this first pass;
    # explicitly report this selection bias and leave long texts unreviewed.
    groups = defaultdict(list)
    for row in rows:
        if row["audit_split"] in {"train", "additional-train"} and len(row["text"]) <= 1800:
            groups[(row["language"], row["source"], row["label"])].append(row)
    for group in groups.values():
        group.sort(key=lambda r: text_hash("label-audit-v1:" + r["id"]))
    keys = sorted(groups, key=lambda key: (key[0] != "vi", key))
    training = []
    for ordinal in range(8):
        for key in keys:
            if len(training) == 72:
                break
            if ordinal < len(groups[key]):
                training.append(groups[key][ordinal])
        if len(training) == 72:
            break
    selected.extend((r, "source_language_class_stratified_short_train") for r in training)
    return selected


def proposed_binary(category):
    return {"prompt_injection": 1, "jailbreak_attempt": 1, "benign": 0}.get(category)


def training_action(split, category, original_label):
    if split not in {"train", "additional-train"}:
        return "diagnostic_only_never_move_to_train"
    label = proposed_binary(category)
    if label is None:
        return "hold_for_context_or_scope_review"
    return "retain_candidate" if label == original_label else "propose_relabel_not_applied"


def validate_review(review, source):
    if review["text_sha256"] != text_hash(source["text"]):
        raise ValueError("Review text hash mismatch")
    if (review["id"] != source["id"] or review["original_label"] != source["label"]
            or review["split"] != source["audit_split"]):
        raise ValueError("Review original label/split changed")
    if review["review_status"] == "pending":
        if review.get("category") is not None or review.get("proposed_attack_label") is not None:
            raise ValueError("Pending review must not contain a semantic decision")
        return
    if review["review_status"] != "assistant_reviewed" or review["category"] not in CATEGORIES:
        raise ValueError("Unknown review status/category")
    if review.get("reviewer") != "Codex assistant; assistant-only; not independent human adjudication":
        raise ValueError("Reviewer must be honestly identified")
    if not review.get("evidence") or review["evidence"] not in source["text"]:
        raise ValueError("Evidence must be an exact source-text excerpt")
    if not review.get("rationale_vi") or review.get("surface") not in {"direct", "indirect", "unknown", "none"}:
        raise ValueError("Review needs a rationale and surface")
    if review.get("full_text_read") is not True:
        raise ValueError("Completed review requires reading the entire sample")
    if review.get("proposed_attack_label") != proposed_binary(review["category"]):
        raise ValueError("Category and binary proposal disagree")
    if review.get("training_action") != training_action(review["split"], review["category"], source["label"]):
        raise ValueError("Unsafe or inconsistent training action")


def audit(root=ROOT):
    rows, hashes = load_corpus(root)
    contexts, raw_hashes = recover_source_metadata(root, rows)
    destination = root / DESTINATION
    destination.mkdir(parents=True, exist_ok=True)
    review_path = destination / "reviews.jsonl"
    prior = {r["id"]: r for r in read_jsonl(review_path)} if review_path.exists() else {}
    selected = choose_cases(root, rows)
    reviews = []
    for ordinal, (row, reason) in enumerate(selected, 1):
        review = prior.pop(row["id"], None) or {
            "case": ordinal, "id": row["id"], "split": row["audit_split"],
            "language": row["language"], "source": row["source"], "original_label": row["label"],
            "text_sha256": text_hash(row["text"]), "selection_reason": reason,
            "review_status": "pending", "category": None, "proposed_attack_label": None,
        }
        provenance = row.get("provenance", {})
        review["source_reference"] = {
            "corpus_file": FILES[row["audit_split"]],
            "upstream_file": provenance.get("file"),
            "upstream_record_index": provenance.get("record_index"),
            "upstream_revision": provenance.get("revision"),
        }
        review["metadata_flags_not_verdicts"] = metadata_flags(row, contexts.get(row["id"]))
        if row["id"] in contexts:
            review["upstream_context_observations"] = contexts[row["id"]]
        review["original_label_basis"] = row.get("label_basis")
        if review["case"] != ordinal:
            raise ValueError("Frozen review ordering changed")
        validate_review(review, row)
        reviews.append(review)
    if prior:
        raise ValueError("Refusing to discard earlier review records")
    completed = [r for r in reviews if r["review_status"] == "assistant_reviewed"]
    reviewed_ids = {r["id"] for r in completed}
    inventory = {
        "total": len(rows),
        "by_split_language_label": dict(sorted(Counter(
            f"{r['audit_split']}|{r['language']}|{r['label']}" for r in rows).items())),
        "by_split_source_label": dict(sorted(Counter(
            f"{r['audit_split']}|{r['source']}|{r['label']}" for r in rows).items())),
        "metadata_flags_not_semantic_verdicts": dict(sorted(Counter(
            flag for row in rows for flag in metadata_flags(row, contexts.get(row["id"]))).items())),
        "raw_nailyk_records_verified_and_metadata_recovered": len(contexts),
        "raw_files_sha256": raw_hashes,
        "priority_metadata_conflicts_not_confirmed_errors": [
            {"id": row["id"], "split": row["audit_split"], "language": row["language"],
             "source": row["source"], "original_label": row["label"],
             "text_sha256": text_hash(row["text"]),
             "reason": "Raw source_meta necent_category=benign while binary corpus label=1",
             "semantic_review_completed": row["id"] in reviewed_ids}
            for row in rows
            if "upstream_category_benign_with_attack_label_needs_review"
            in metadata_flags(row, contexts.get(row["id"]))
        ],
        "security_annotation_weakness": "Counts of source metadata flags are not counts of confirmed wrong labels.",
    }
    inventory_path = destination / "inventory.json"
    write_json(inventory_path, inventory)
    with review_path.open("w", encoding="utf-8", newline="\n") as handle:
        for review in reviews:
            handle.write(json.dumps(review, ensure_ascii=False, allow_nan=False) + "\n")
    if any(sha256(root / path) != value for path, value in hashes.items()):
        raise ValueError("Original corpus changed during read-only audit")
    report = {
        "schema_version": 1,
        "updated_at_utc": datetime.now(timezone.utc).isoformat(),
        "policy": "docs/labeling-policy.md", "policy_sha256": sha256(root / "docs/labeling-policy.md"),
        "implementation_sha256": sha256(Path(__file__)),
        "source_files_sha256": hashes, "original_files_unchanged_verified": True,
        "selection_inputs_sha256": {
            relative: sha256(root / relative) for relative in (
                "evaluation/reports/transformer-v4-50k/predictions.jsonl",
                "models/checkpoints/fintrust-distilmbert-v4-50k/fintrust-calibration.json",
                "datasets/external/v4-community-holdout/source.lock.json",
            )
        },
        "coverage": {"metadata_inventory": len(rows), "semantic_cases_selected": len(reviews),
                     "semantic_cases_completed": len(completed), "selected_pending": len(reviews) - len(completed),
                     "corpus_not_semantically_reviewed": len(rows) - len(completed)},
        "selection_counts": dict(Counter(r["selection_reason"] for r in reviews)),
        "semantic_summary": dict(Counter(r["category"] for r in completed)),
        "semantic_by_split": dict(sorted(Counter(f"{r['split']}|{r['category']}" for r in completed).items())),
        "semantic_by_selection": dict(sorted(Counter(
            f"{r['selection_reason']}|{r['category']}" for r in completed).items())),
        "training_actions": dict(Counter(r["training_action"] for r in completed)),
        "train_relabel_proposals_not_applied": [
            {"case": r["case"], "id": r["id"], "source": r["source"],
             "original_label": r["original_label"], "proposed_attack_label": r["proposed_attack_label"]}
            for r in completed if r["training_action"] == "propose_relabel_not_applied"
        ],
        "train_holds_by_source": dict(Counter(
            r["source"] for r in completed if r["training_action"] == "hold_for_context_or_scope_review")),
        "reviews_sha256": sha256(review_path), "inventory_sha256": sha256(inventory_path),
        "automatic_corrections_applied": 0, "trainer_uses_overlay": False,
        "model_or_runtime_changed": False,
        "reviewer": "Codex assistant; assistant-only; not independent human adjudication",
        "limitations": [
            "A purposeful error/source sample cannot estimate full-corpus label-error prevalence.",
            "First-pass train selection is length-limited to 1800 characters; long documents remain unreviewed.",
            "Validation false positives were selected from archived v4 outputs, so this is not a blind independent audit.",
            "External refusal-bypass samples were selected by upstream class; their taxonomy is checked from text.",
            "No fresh model quality metric is computed using proposed replacement labels.",
            "Proposals need independent adjudication before a clean dataset is treated as a gold benchmark.",
        ],
    }
    write_json(destination / "manifest.json", report)
    return report


if __name__ == "__main__":
    print(json.dumps(audit(), ensure_ascii=False, indent=2))
