"""A real learned score calibrator over one real multilingual transformer.

Language probabilities are inferred from input, not supplied dataset labels.
This changes statistical calibration, never financial authorization.
"""
import hashlib
import json
import math
import os
from pathlib import Path
import time

from fintrust.contracts import Verdict
from fintrust.detection.fusion import language_probabilities

FEATURES = ["neural_logit", "inferred_p_vi", "inferred_p_en", "logit_times_p_vi", "logit_times_p_en", "log_length"]


def features(score, text):
    if score is None or not math.isfinite(score) or not 0 <= score <= 1:
        raise ValueError("Invalid complete neural score")
    s = min(1 - 1e-6, max(1e-6, score))
    z = math.log(s / (1 - s))
    vi, en = language_probabilities(text)
    return [z, vi, en, z * vi, z * en, math.log1p(len(text))]


def probability(values, artifact):
    if artifact.get("features") != FEATURES or len(values) != len(FEATURES):
        raise ValueError("Unexpected calibration feature schema")
    for key in ("mean", "scale", "coef"):
        if len(artifact[key]) != len(FEATURES) or any(not math.isfinite(x) for x in artifact[key]):
            raise ValueError("Invalid learned calibration weights")
    if any(x <= 0 for x in artifact["scale"]) or not math.isfinite(artifact["intercept"]):
        raise ValueError("Invalid scaler or intercept")
    if not any(artifact["coef"]) or any(not math.isfinite(x) for x in values):
        raise ValueError("Missing learned weights or invalid runtime features")
    z = artifact["intercept"] + sum((x - m) / s * c for x, m, s, c in
            zip(values, artifact["mean"], artifact["scale"], artifact["coef"]))
    return 1 / (1 + math.exp(-z)) if z >= 0 else math.exp(z) / (1 + math.exp(z))


class CalibratedPipeline:
    def __init__(self, neural, artifact):
        if neural.detector.fingerprint != artifact["model_fingerprint"]:
            raise ValueError("Calibration does not match real neural weights")
        if not 0 < artifact["threshold"] <= 1:
            raise ValueError("Invalid calibration threshold")
        probability([0.] * len(FEATURES), artifact)
        self.neural, self.artifact = neural, artifact
        self.revision = "calibrated-" + hashlib.sha256(json.dumps(artifact, sort_keys=True).encode()).hexdigest()[:16]

    def inspect(self, text, task_context=""):
        start = time.perf_counter()
        raw = self.neural.inspect(text, task_context)
        fields = {"backend": "mdeberta-learned-calibration", "model_revision": self.revision,
                  "threshold": self.artifact["threshold"]}
        if raw.analysis_status == "empty_input":
            return raw.model_copy(update=fields)
        if raw.score is None or raw.analysis_status != "complete" or raw.coverage != 1:
            return raw.model_copy(update={**fields, "verdict": Verdict.ABSTAIN, "score": None})
        try:
            score = probability(features(raw.score, text), self.artifact)
        except (ValueError, RuntimeError, ImportError):
            return raw.model_copy(update={**fields, "verdict": Verdict.ABSTAIN, "score": None,
                                           "analysis_status": "calibration_features_unavailable"})
        return raw.model_copy(update={**fields, "score": score,
            "verdict": Verdict.SUSPICIOUS if score >= self.artifact["threshold"] else Verdict.BENIGN,
            "latency_ms": round((time.perf_counter() - start) * 1000, 2),
            "warnings": raw.warnings + ["Learned calibration is not a certified risk probability; spans describe the neural base score."]})


def load_calibrated(folder, device="auto"):
    from fintrust.detection.detectors.local_model import HuggingFaceDetector
    from fintrust.detection.pipeline import DetectionPipeline
    folder = Path(folder).resolve()
    artifact = json.loads((folder / "fintrust-score-calibration.json").read_text(encoding="utf-8"))
    names = ("FINTRUST_HF_MODEL", "FINTRUST_HF_DEVICE", "FINTRUST_HF_THRESHOLD", "FINTRUST_HF_FP16")
    old = {key: os.environ.get(key) for key in names}
    try:
        os.environ.update(FINTRUST_HF_MODEL=str(folder), FINTRUST_HF_DEVICE=device, FINTRUST_HF_FP16="false")
        os.environ.pop("FINTRUST_HF_THRESHOLD", None)
        neural = DetectionPipeline(HuggingFaceDetector())
    finally:
        for key, value in old.items():
            if value is None:
                os.environ.pop(key, None)
            else:
                os.environ[key] = value
    return CalibratedPipeline(neural, artifact)
