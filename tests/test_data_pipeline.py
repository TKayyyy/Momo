import json
import pytest

from fintrust.settings import ROOT
from training.audit_data import audit
from training.prepare_data import write_jsonl
from training.research_data import assert_separation, filter_records
from training.train_baseline import read_split


def test_jsonl_keeps_unicode_line_separators_inside_original_text(tmp_path):
    # A real ingestion failure: str.splitlines() splits literal U+2028/U+2029 inside JSON strings.
    records = [{"text": "Original\u2028paragraph\u2029continued\u0085text", "label": 0}, {"text": "Second record", "label": 1}]
    write_jsonl(tmp_path / "datasets/processed/train.jsonl", records)
    assert read_split(tmp_path, "train") == records


def test_conflicting_normalized_labels_are_removed_instead_of_guessed():
    rows = [{"id": "a", "text": "ＡＢＣ\u200b text", "label": 0},
            {"id": "b", "text": "abc   text", "label": 1},
            {"id": "c", "text": "An independent original", "label": 0}]
    selected, statistics = filter_records(rows)
    assert [row["id"] for row in selected] == ["c"]
    assert statistics["conflicting_texts_removed"] == 1


def test_group_crossing_is_rejected_even_when_texts_differ():
    splits = {"train": [{"id": "a", "family": "same-company", "normalized_sha256": "one"}],
              "validation": [], "test": [{"id": "b", "family": "same-company", "normalized_sha256": "two"}]}
    with pytest.raises(ValueError, match="family"):
        assert_separation(splits)


def test_shipped_corpus_has_no_fintrust_generated_records_and_valid_hashes():
    # Raw originals are intentionally optional in the source ZIP; the full raw audit is run separately.
    report = audit(ROOT, verify_raw=False, write_report=False)
    assert report["total"] == 10000
    assert sum(report["classes"].values()) == 10000
    assert report["vietnamese_records"] == 5000
    assert report["parent_records_and_splits_preserved"] == 5000
    assert report["generated_by_fintrust"] == 0


def test_tampered_processed_data_is_rejected(tmp_path):
    import shutil
    shutil.copytree(ROOT / "datasets/manifests", tmp_path / "datasets/manifests")
    shutil.copytree(ROOT / "datasets/processed", tmp_path / "datasets/processed")
    path = tmp_path / "datasets/processed/test.jsonl"
    with path.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps({"text": "tampered", "label": 0}) + "\n")
    with pytest.raises(ValueError, match="checksum mismatch"):
        audit(tmp_path, verify_raw=False, write_report=False)
