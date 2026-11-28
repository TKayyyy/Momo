import json
import pytest
from fintrust.settings import ROOT
from training.vietnamese_data import anchored_split
from training.dataset_lineage import resolve_manifest, candidate_registry


def minimal(identifier, family, parent=None, upstream="train"):
    row = {"id": identifier, "family": family, "normalized_sha256": identifier,
           "source": "source", "label": 0, "language": "vi",
           "dataset_membership": "frozen-parent-v1" if parent else "added-vietnamese-v2",
           "provenance": {"upstream_split": upstream}}
    if parent:
        row["parent_split"] = parent
    return row


def test_upstream_test_is_protected_even_when_related_new_train_rows_exist():
    rows = [minimal("a", "shared", upstream="test"), minimal("b", "shared", upstream="train")]
    splits, conflicts = anchored_split(rows)
    assert not conflicts and {row["id"] for row in splits["test"]} == {"a", "b"}
    assert not splits["train"]


def test_new_translation_link_cannot_move_parent_test_into_training():
    rows = [minimal("old-train", "shared", parent="train"), minimal("new-test", "shared", upstream="test")]
    splits, conflicts = anchored_split(rows)
    assert splits is None and conflicts == {"new-test"}
    rows = [minimal("old-test", "shared", parent="test"), minimal("new-train", "shared", upstream="train")]
    splits, conflicts = anchored_split(rows)
    assert not conflicts and {row["id"] for row in splits["test"]} == {"old-test", "new-train"}


def test_model_v1_still_resolves_its_frozen_training_dataset_after_upgrade():
    registry = json.loads((ROOT / "models/candidates/public-original-v1/registry.json").read_text(encoding="utf-8"))
    path = resolve_manifest(ROOT, registry["dataset_manifest_sha256"])
    assert path == ROOT / "datasets/archive/public-original-v1/manifest.json"
    assert candidate_registry(ROOT) == ROOT / "models/candidates/public-vi-v2/registry.json"


def test_unknown_training_manifest_is_rejected():
    with pytest.raises(ValueError, match="No current or archived"):
        resolve_manifest(ROOT, "0" * 64)
