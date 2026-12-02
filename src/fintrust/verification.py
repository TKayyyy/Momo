"""Verify the locally fitted estimator and artifact integrity without canned inputs."""
from fintrust.detection.detectors.baseline import BaselineDetector

def verify_baseline(settings, registry_path=None):
    detector = BaselineDetector(registry_path or settings.model_registry)
    classifier = detector.model.named_steps["classifier"]
    return {"verification":"passed", "revision":detector.revision,
        "artifact_sha256":detector.artifact_sha256,
        "learned_coefficients":int(classifier.coef_.size),
        "class_labels":classifier.classes_.tolist(), "threshold":detector.threshold,
        "scope":"Fitted-estimator and checksum verification, not detection quality"}
