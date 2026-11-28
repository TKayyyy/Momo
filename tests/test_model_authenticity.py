import json
import pytest
from fintrust.settings import Settings, ROOT
from fintrust.detection.detectors.baseline import BaselineDetector
from fintrust.verification import verify_baseline

def test_shipped_model_has_fitted_weights_and_real_inference():
    report = verify_baseline(Settings())
    assert report["verification"] == "passed"
    assert report["classifier_class"].endswith(".LogisticRegression")
    assert report["learned_coefficients"] == sum(
        item["learned_vocabulary_size"] for item in report["feature_extraction"])
    assert all(item["coverage"] == 1 and 0 <= item["score"] <= 1 for item in report["inference"])
    assert len({item["score"] for item in report["inference"]}) > 1

def test_tampered_artifact_is_rejected(tmp_path):
    original = json.loads((ROOT / "models/registry.json").read_text(encoding="utf-8"))
    original["file"] = "tampered.joblib"
    (tmp_path / "tampered.joblib").write_bytes(b"not the shipped model")
    registry = tmp_path / "registry.json"
    registry.write_text(json.dumps(original), encoding="utf-8")
    with pytest.raises(ValueError, match="checksum mismatch"):
        BaselineDetector(registry)
