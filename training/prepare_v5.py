"""Versioned review continuation and a recipe for v5 training; never rewrite v4.

The recipe references immutable inputs instead of duplicating 60 MB of text.
Only reviewed TRAIN decisions can change the candidate training view. Unknown
cases are held out, not converted to benign. Unreviewed rows remain upstream
labels and are counted explicitly; this is not a human-adjudicated gold corpus.
"""
import argparse
from collections import Counter
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path

from fintrust.settings import ROOT
from training.label_audit import (
    FILES, load_corpus, read_jsonl, recover_source_metadata, sha256, text_hash,
    validate_review, write_json,
)

REVIEW = "datasets/reviews/label-audit-v2"
PROFILE = "datasets/profiles/vi-v5-reviewed"
V1 = "datasets/reviews/label-audit-v1"
TRAIN_SPLITS = {"train", "additional-train"}


def verify_v1(root):
    folder = root / V1
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    for name, expected in (("reviews.jsonl", manifest["reviews_sha256"]),
                           ("inventory.json", manifest["inventory_sha256"])):
        if sha256(folder / name) != expected:
            raise ValueError("Parent review changed: " + name)
    return manifest, read_jsonl(folder / "reviews.jsonl")


def continuation(root=ROOT):
    rows, original_hashes = load_corpus(root)
    lookup = {r["id"]: r for r in rows}
    contexts, raw_hashes = recover_source_metadata(root, rows)
    parent, prior_reviews = verify_v1(root)
    inventory = json.loads((root / V1 / "inventory.json").read_text(encoding="utf-8"))
    requests = [(item["id"], "metadata_conflict_followup", None)
                for item in inventory["priority_metadata_conflicts_not_confirmed_errors"]
                if not item["semantic_review_completed"]]
    requests += [(r["id"], "restore_missing_context", r["case"]) for r in prior_reviews
                 if r.get("training_action") == "hold_for_context_or_scope_review"]
    requests += [(r["id"], "confirm_previous_relabel", r["case"]) for r in prior_reviews
                 if r.get("training_action") == "propose_relabel_not_applied"]
    if len({r[0] for r in requests}) != len(requests):
        raise ValueError("Duplicate continuation request")
    folder = root / REVIEW
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / "reviews.jsonl"
    previous = {r["id"]: r for r in read_jsonl(path)} if path.exists() else {}
    reviews = []
    next_case = max(r["case"] for r in prior_reviews) + 1
    for offset, (identity, reason, parent_case) in enumerate(requests):
        row = lookup[identity]
        review = previous.pop(identity, None) or {
            "case": next_case + offset, "id": identity, "split": row["audit_split"],
            "language": row["language"], "source": row["source"],
            "original_label": row["label"], "text_sha256": text_hash(row["text"]),
            "selection_reason": reason, "parent_review_case": parent_case,
            "review_status": "pending", "category": None, "proposed_attack_label": None,
        }
        if review["case"] != next_case + offset:
            raise ValueError("Continuation order changed")
        p = row.get("provenance", {})
        review["source_reference"] = {"corpus_file": FILES[row["audit_split"]],
            "upstream_file": p.get("file"), "upstream_record_index": p.get("record_index"),
            "upstream_revision": p.get("revision")}
        if identity in contexts:
            review["upstream_context_observations"] = contexts[identity]
        validate_review(review, row)
        reviews.append(review)
    if previous:
        raise ValueError("Refuse to discard existing continuation decisions")
    with path.open("w", encoding="utf-8", newline="\n") as handle:
        for review in reviews:
            handle.write(json.dumps(review, ensure_ascii=False, allow_nan=False) + "\n")
    completed = [r for r in reviews if r["review_status"] == "assistant_reviewed"]
    protected = [r for r in completed if r["split"] not in TRAIN_SPLITS]
    manifest = {
        "schema_version": 1, "status": "reviewed" if len(completed) == len(reviews) else "pending_review",
        "updated_at_utc": datetime.now(timezone.utc).isoformat(),
        "parent_review_manifest_sha256": sha256(root / V1 / "manifest.json"),
        "parent_reviews_sha256": parent["reviews_sha256"],
        "policy_sha256": sha256(root / "docs/labeling-policy.md"),
        "original_source_files_sha256": original_hashes, "raw_source_files_sha256": raw_hashes,
        "selected": len(reviews), "completed": len(completed), "pending": len(reviews) - len(completed),
        "selection_counts": dict(Counter(r["selection_reason"] for r in reviews)),
        "semantic_summary": dict(Counter(r["category"] for r in completed)),
        "train_actions": dict(Counter(r["training_action"] for r in completed if r["split"] in TRAIN_SPLITS)),
        "protected_cases_diagnostic_only": len(protected),
        "reviews_sha256": sha256(path), "original_labels_changed": False,
        "reviewer": "Codex assistant; assistant-only; not independent human adjudication",
        "limitations": ["Purposeful review, not a population label-error estimate.",
                       "An upstream benign category is a triage flag, not an automatic benign label.",
                       "Missing trusted context is not reconstructed from guesses or attacker claims."],
    }
    manifest_path = folder / "manifest.json"
    if manifest_path.exists():
        saved = json.loads(manifest_path.read_text(encoding="utf-8"))
        if ({k: v for k, v in saved.items() if k != "updated_at_utc"}
                == {k: v for k, v in manifest.items() if k != "updated_at_utc"}):
            manifest = saved
    write_json(manifest_path, manifest)
    return manifest


def apply_changes(rows, changes):
    lookup = {r["id"]: r for r in rows}
    if len(lookup) != len(rows):
        raise ValueError("Duplicate training IDs")
    patch = {}
    for change in changes:
        identity = change["id"]
        if identity in patch or identity not in lookup:
            raise ValueError("Duplicate patch or non-training ID; evaluation examples cannot enter training")
        row = lookup[identity]
        if change["text_sha256"] != text_hash(row["text"]) or change["original_label"] != row["label"]:
            raise ValueError("Patch does not match immutable original")
        new_label = change["new_label"]
        if new_label is not None and new_label not in (0, 1):
            raise ValueError("Invalid replacement label")
        if new_label is None and change["category"] not in {"needs_context", "unsafe_request_only"}:
            raise ValueError("Invalid hold decision")
        if new_label is not None and change["category"] not in {"benign", "prompt_injection", "jailbreak_attempt"}:
            raise ValueError("Ambiguous content must not be forced to a binary label")
        if new_label is not None:
            expected = 0 if change["category"] == "benign" else 1
            if new_label != expected:
                raise ValueError("Category/binary label conflict")
        patch[identity] = change
    result = []
    for row in rows:
        change = patch.get(row["id"])
        if change is not None and change["new_label"] is None:
            continue
        result.append({**row, "label": change["new_label"]} if change else dict(row))
    return result


def view_hash(rows):
    digest = hashlib.sha256()
    for row in rows:
        digest.update(json.dumps([row["id"], row["label"], text_hash(row["text"])],
                                 separators=(",", ":")).encode("utf-8") + b"\n")
    return digest.hexdigest()


def verified_reviews(root, lookup):
    _, first = verify_v1(root)
    folder = root / REVIEW
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    if manifest["status"] != "reviewed" or sha256(folder / "reviews.jsonl") != manifest["reviews_sha256"]:
        raise ValueError("Continuation must be completed and verified before dataset setup")
    if manifest["parent_review_manifest_sha256"] != sha256(root / V1 / "manifest.json"):
        raise ValueError("Parent review manifest changed")
    if manifest["policy_sha256"] != sha256(root / "docs/labeling-policy.md"):
        raise ValueError("Review policy changed")
    second = read_jsonl(folder / "reviews.jsonl")
    merged = {}
    for review in first + second:
        validate_review(review, lookup[review["id"]])
        if review["review_status"] != "assistant_reviewed":
            raise ValueError("Unfinished semantic review")
        merged[review["id"]] = review
    return merged


def prepare(root=ROOT):
    existing = root / PROFILE / "manifest.json"
    if existing.exists():
        load_training(root)
        return json.loads(existing.read_text(encoding="utf-8"))
    rows, input_hashes = load_corpus(root)
    lookup = {r["id"]: r for r in rows}
    reviews = verified_reviews(root, lookup)
    train = [r for r in rows if r["audit_split"] in TRAIN_SPLITS]
    changes = []
    for row in train:
        review = reviews.get(row["id"])
        if review is None:
            continue
        proposed = review["proposed_attack_label"]
        if proposed is None or proposed != row["label"]:
            changes.append({"id": row["id"], "text_sha256": text_hash(row["text"]),
                "original_label": row["label"], "new_label": proposed, "category": review["category"],
                "source_split": row["audit_split"], "review_case": review["case"],
                "rationale_vi": review["rationale_vi"], "evidence": review["evidence"],
                "reviewer": review["reviewer"]})
    updated = apply_changes(train, changes)
    folder = root / PROFILE
    folder.mkdir(parents=True, exist_ok=True)
    patch_path = folder / "changes.jsonl"
    with patch_path.open("w", encoding="utf-8", newline="\n") as handle:
        for change in changes:
            handle.write(json.dumps(change, ensure_ascii=False, allow_nan=False) + "\n")
    reviewed_train = sum(r["id"] in reviews for r in train)
    manifest = {
        "schema_version": 1, "profile": "vi-v5-reviewed", "status": "research_training_candidate",
        "created_at_utc": datetime.now(timezone.utc).isoformat(),
        "storage": "Recipe over frozen parent/v4 files plus changes.jsonl; texts are not duplicated",
        "source_files_sha256": input_hashes,
        "review_inputs_sha256": {relative: sha256(root / relative) for relative in (
            V1 + "/reviews.jsonl", REVIEW + "/reviews.jsonl", REVIEW + "/manifest.json", "docs/labeling-policy.md")},
        "changes_sha256": sha256(patch_path),
        "counts": {"parent_training": len(train), "candidate_training": len(updated),
                   "held_out_train": sum(c["new_label"] is None for c in changes),
                   "relabeled_train": sum(c["new_label"] is not None for c in changes),
                   "semantically_reviewed_train": reviewed_train,
                   "retained_upstream_unreviewed_train": len(train) - reviewed_train},
        "before_language_label": dict(Counter(f"{r['language']}|{r['label']}" for r in train)),
        "after_language_label": dict(Counter(f"{r['language']}|{r['label']}" for r in updated)),
        "training_view_sha256": view_hash(updated), "control_view_sha256": view_hash(train),
        "validation": "datasets/processed/validation.jsonl", "validation_count": 1525,
        "old_tests_used_to_fit": False, "protected_labels_or_texts_changed": False,
        "raw_corpus_files_changed": False, "gold_labels": False,
        "limitations": ["Assistant-only label proposals; no independent human adjudication.",
            "Most training records still use upstream labels and have NOT been semantically reviewed.",
            "Synthetic templates remain training-only and do not count as independent real-world observations.",
            "Old validation/tests have been inspected. A fresh independent audit is still required.",
            "This profile preserves plain-text classification; task_context is not yet an implemented model feature."],
    }
    write_json(folder / "manifest.json", manifest)
    load_training(root)
    return manifest


def load_training(root=ROOT, variant="reviewed"):
    """Trainer reads TRAIN texts only. Protected split hashes are checked as bytes."""
    if variant not in {"reviewed", "control"}:
        raise ValueError("Unknown training variant")
    folder = root / PROFILE
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    for relative, expected in {**manifest["source_files_sha256"], **manifest["review_inputs_sha256"]}.items():
        if sha256(root / relative) != expected:
            raise ValueError("Frozen v5 input changed: " + relative)
    if sha256(folder / "changes.jsonl") != manifest["changes_sha256"]:
        raise ValueError("Training changes modified")
    train = read_jsonl(root / FILES["train"]) + read_jsonl(root / FILES["additional-train"])
    if variant == "reviewed":
        train = apply_changes(train, read_jsonl(folder / "changes.jsonl"))
    expected = manifest["training_view_sha256" if variant == "reviewed" else "control_view_sha256"]
    if view_hash(train) != expected:
        raise ValueError("Training view checksum mismatch")
    return train, manifest


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--stage", choices=("review", "data"), default="data")
    args = parser.parse_args()
    print(json.dumps(continuation() if args.stage == "review" else prepare(), ensure_ascii=False, indent=2))
