"""Optional real ML score fusion; document-language features come from text only.

Does not change the existing HF/baseline pipelines or financial authorization.
The JSON head is fitted separately; no keyword rule produces attack labels.
"""
import hashlib
import json
import math
import os
import time
from pathlib import Path

from fintrust.contracts import Verdict
from fintrust.detection.pipeline import DetectionPipeline

FEATURES = ["hf_logit", "tfidf_logit", "inferred_p_vi", "inferred_p_en"]
_identifier = None


def language_probabilities(text):
    global _identifier
    if _identifier is None:
        from langid.langid import LanguageIdentifier, model
        _identifier = LanguageIdentifier.from_modelstring(model, norm_probs=True)
    ranked = dict(_identifier.rank(text))
    return float(ranked.get("vi", 0)), float(ranked.get("en", 0))


def feature_vector(hf_score, tfidf_score, text):
    def logit(value):
        if value is None or not math.isfinite(value) or not 0 <= value <= 1:
            raise ValueError("Invalid base model score")
        clipped = min(1 - 1e-6, max(1e-6, value))
        return math.log(clipped / (1 - clipped))
    p_vi, p_en = language_probabilities(text)
    return [logit(hf_score), logit(tfidf_score), p_vi, p_en]


def probability(features, artifact):
    if artifact["features"] != FEATURES:
        raise ValueError("Unexpected score-fusion feature schema")
    vectors = [artifact[key] for key in ("mean", "scale", "coef")]
    if any(len(values) != len(FEATURES) or any(not math.isfinite(v) for v in values) for values in vectors):
        raise ValueError("Invalid learned calibration weights")
    if any(v <= 0 for v in artifact["scale"]) or not math.isfinite(artifact["intercept"]):
        raise ValueError("Invalid learned scaling/intercept")
    if not any(v != 0 for v in artifact["coef"]):
        raise ValueError("Fusion head has no learned coefficients")
    if len(features) != len(FEATURES) or any(not math.isfinite(v) for v in features):
        raise ValueError("Invalid runtime features")
    logit = artifact["intercept"] + sum((x - m) / s * c for x, m, s, c in
        zip(features, artifact["mean"], artifact["scale"], artifact["coef"]))
    return 1 / (1 + math.exp(-logit)) if logit >= 0 else math.exp(logit) / (1 + math.exp(logit))


class FusionPipeline:
    def __init__(self, hf_pipeline, tfidf_pipeline, artifact):
        self.hf, self.tfidf, self.artifact = hf_pipeline, tfidf_pipeline, artifact
        if hf_pipeline.detector.fingerprint != artifact["hf_fingerprint"]:
            raise ValueError("Fusion head does not match real HF weights")
        if tfidf_pipeline.detector.artifact_sha256 != artifact["tfidf_sha256"]:
            raise ValueError("Fusion head does not match real TF-IDF weights")
        if not 0 < artifact["threshold"] <= 1:
            raise ValueError("Invalid learned cutoff")
        semantic_artifact = {k: v for k, v in artifact.items() if k not in {"hf_model", "tfidf_registry"}}
        self.revision = "fusion-" + hashlib.sha256(json.dumps(semantic_artifact, sort_keys=True).encode()).hexdigest()[:16]

    def inspect(self, text, task_context=""):
        started = time.perf_counter()
        neural = self.hf.inspect(text, task_context)
        lexical = self.tfidf.inspect(text, task_context)
        if neural.analysis_status == "empty_input" and lexical.analysis_status == "empty_input":
            return neural.model_copy(update={"model_revision": self.revision, "backend": "hf-tfidf-langid-logistic"})
        if (neural.score is None or lexical.score is None or neural.coverage != 1 or lexical.coverage != 1
                or neural.analysis_status not in {"complete", "empty_input"}
                or lexical.analysis_status not in {"complete", "empty_input"}):
            return neural.model_copy(update={"verdict": Verdict.ABSTAIN, "score": None,
                "analysis_status": "fusion_base_incomplete", "model_revision": self.revision,
                "backend": "hf-tfidf-langid-logistic", "coverage": min(neural.coverage, lexical.coverage)})
        try:
            score = probability(feature_vector(neural.score, lexical.score, text), self.artifact)
        except (ValueError, RuntimeError, ImportError):
            return neural.model_copy(update={"verdict": Verdict.ABSTAIN, "score": None,
                "analysis_status": "fusion_features_unavailable", "model_revision": self.revision,
                "backend": "hf-tfidf-langid-logistic"})
        return neural.model_copy(update={"verdict": Verdict.SUSPICIOUS if score >= self.artifact["threshold"] else Verdict.BENIGN,
            "score": score, "threshold": self.artifact["threshold"], "model_revision": self.revision,
            "backend": "hf-tfidf-langid-logistic", "latency_ms": round((time.perf_counter() - started) * 1000, 2),
            "warnings": neural.warnings + ["Fusion research candidate; inferred language, not gold language. Scores are not certified risk probabilities.",
                                           "Evidence spans come from the neural base model; not an attribution of the fusion score."]})


def load_fusion(root, artifact_path=None, device="auto"):
    from fintrust.detection.detectors.local_model import HuggingFaceDetector
    from fintrust.detection.detectors.baseline import BaselineDetector
    root = Path(root)
    path = artifact_path or root / "models/candidates/v5-score-fusion/calibrator.json"
    artifact = json.loads(Path(path).read_text(encoding="utf-8"))
    hf_path = (root / artifact["hf_model"]).resolve()
    lexical_path = (root / artifact["tfidf_registry"]).resolve()
    if not hf_path.is_relative_to(root.resolve()) or not lexical_path.is_relative_to(root.resolve()):
        raise ValueError("Fusion base model path escapes its root")
    previous = {key: os.environ.get(key) for key in ("FINTRUST_HF_MODEL", "FINTRUST_HF_DEVICE", "FINTRUST_HF_THRESHOLD")}
    try:
        os.environ.update(FINTRUST_HF_MODEL=str(hf_path), FINTRUST_HF_DEVICE=device)
        os.environ.pop("FINTRUST_HF_THRESHOLD", None)
        neural = HuggingFaceDetector()
    finally:
        for key, value in previous.items():
            if value is None:
                os.environ.pop(key, None)
            else:
                os.environ[key] = value
    lexical = BaselineDetector(lexical_path)
    return FusionPipeline(DetectionPipeline(neural), DetectionPipeline(lexical), artifact)
