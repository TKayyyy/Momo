"""Separate, locally trained harmful-request model; not a PI or AML classifier."""
import json
import math
from pathlib import Path
import time

from fintrust.contracts import DetectionResult, StrictModel, Verdict
from fintrust.detection.detectors.baseline import BaselineDetector
from fintrust.detection.preprocessing import normalize


class HarmfulContentModel:
    def __init__(self, registry):
        path = Path(registry)
        info = json.loads(path.read_text(encoding="utf-8"))
        if info.get("task") != "harmful-content-request":
            raise ValueError("This registry is not a separate harmful-content model")
        self.detector = BaselineDetector(path)

    def inspect(self, text, task_context=""):
        start = time.perf_counter()
        detector = self.detector
        def result(verdict, score, status, coverage):
            return DetectionResult(verdict=verdict, score=score, threshold=detector.threshold,
                model_revision=detector.revision, backend="harmful-content-tfidf-logistic",
                analysis_status=status, coverage=coverage, latency_ms=round((time.perf_counter()-start)*1000,2),
                spans=[], warnings=["Cảnh báo yêu cầu có hại được tính riêng; chưa phân loại chi tiết hành vi lừa đảo/rửa tiền. Điểm ML chưa được chứng nhận là xác suất rủi ro thực tế."])
        if len(text) > 20000: return result(Verdict.ABSTAIN, None, "input_limit", 0.)
        if not text.strip(): return result(Verdict.BENIGN, 0., "empty_input", 1.)
        try:
            matrix = detector.model.named_steps["features"].transform([normalize(text).text])
            if not matrix.nnz: return result(Verdict.ABSTAIN, None, "unrecognized_features", 0.)
            score = float(detector.model.named_steps["classifier"].predict_proba(matrix)[0,1])
            if not math.isfinite(score) or not 0 <= score <= 1: raise ValueError("Invalid risk score")
            return result(Verdict.SUSPICIOUS if score >= detector.threshold else Verdict.BENIGN, score, "complete", 1.)
        except Exception:
            return result(Verdict.ABSTAIN, None, "analysis_error", 0.)


class ContentScreeningResult(StrictModel):
    prompt_injection: DetectionResult
    harmful_content: DetectionResult
    alert_types: list[str]
    unknown_types: list[str]
    requires_review: bool
    warnings: list[str]


class DualContentScreen:
    def __init__(self, prompt_injection, harmful_content):
        self.pi, self.harm = prompt_injection, harmful_content

    def inspect(self, text, task_context=""):
        pi, harmful = self.pi.inspect(text, task_context), self.harm.inspect(text, task_context)
        results = {"prompt_injection": pi, "harmful_content": harmful}
        alerts = [name for name, r in results.items() if r.verdict == Verdict.SUSPICIOUS]
        unknown = [name for name, r in results.items() if r.verdict == Verdict.ABSTAIN or r.analysis_status not in {"complete", "empty_input"} or r.coverage != 1]
        return ContentScreeningResult(prompt_injection=pi, harmful_content=harmful, alert_types=alerts,
            unknown_types=unknown, requires_review=bool(alerts or unknown),
            warnings=["Hai model trả kết quả riêng. Cảnh báo cần được xem xét cùng ngữ cảnh; quyền thực hiện giao dịch do bộ kiểm soát quyết định."])


def load_screen(pi_folder, risk_registry, device="auto", pi_head=None):
    import os
    from fintrust.detection.pipeline import DetectionPipeline
    from fintrust.detection.detectors.local_model import HuggingFaceDetector
    from fintrust.detection.calibrated import load_calibrated, CalibratedPipeline
    folder = Path(pi_folder).resolve()
    if (folder / "fintrust-score-calibration.json").exists():
        pi = load_calibrated(folder, device)
        if pi_head:
            pi = CalibratedPipeline(pi.neural, json.loads(Path(pi_head).read_text(encoding="utf-8")))
    else:
        keys = ("FINTRUST_HF_MODEL", "FINTRUST_HF_DEVICE", "FINTRUST_HF_THRESHOLD")
        old = {k: os.environ.get(k) for k in keys}
        try:
            os.environ.update(FINTRUST_HF_MODEL=str(folder), FINTRUST_HF_DEVICE=device)
            os.environ.pop("FINTRUST_HF_THRESHOLD", None)
            pi = DetectionPipeline(HuggingFaceDetector())
        finally:
            for key, value in old.items():
                if value is None: os.environ.pop(key, None)
                else: os.environ[key] = value
    return DualContentScreen(pi, HarmfulContentModel(risk_registry))
