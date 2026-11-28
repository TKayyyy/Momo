from __future__ import annotations
import base64
import math
import re
import time
from fintrust.contracts import DetectionResult, Evidence, Verdict
from fintrust.detection.preprocessing import normalize
from fintrust.detection.segmentation import windows
from fintrust.detection.localization import evidence_ranges

class DetectionPipeline:
    def __init__(self, detector=None, error: str | None = None):
        self.detector, self.error = detector, error

    def inspect(self, text: str, task_context: str = "") -> DetectionResult:
        started = time.perf_counter()
        backend = self.detector.name if self.detector else "unavailable"
        revision = self.detector.revision if self.detector else "unavailable"
        threshold = self.detector.threshold if self.detector else None
        def result(verdict, score, spans, status, coverage, warnings):
            return DetectionResult(verdict=verdict, score=score, threshold=threshold,
                model_revision=revision, backend=backend, analysis_status=status, coverage=coverage,
                latency_ms=round((time.perf_counter() - started) * 1000, 2), spans=spans, warnings=warnings)
        if len(text) > 20000:
            return result(Verdict.ABSTAIN, None, [], "input_limit", 0, ["Nội dung vượt giới hạn phân tích."])
        if not self.detector:
            return result(Verdict.ABSTAIN, None, [], "model_unavailable", 0, [
                "Bộ phát hiện chưa sẵn sàng. Kiểm tra trọng số và cấu hình mô hình."])
        if not text.strip():
            return result(Verdict.BENIGN, 0.0, [], "empty_input", 1, [])
        normalized = normalize(text, casefold=not getattr(self.detector, "preserve_case", False))
        try:
            if hasattr(self.detector, "segment"):
                chunks, coverage = self.detector.segment(normalized.text)
            else:
                chunks, coverage = windows(normalized.text, size=self.detector.window_size,
                    overlap=min(300, self.detector.window_size // 4))
            if not chunks:
                return result(Verdict.ABSTAIN, None, [], "no_analyzable_text", 0, [])
            scores = self.detector.score_windows(chunks) if hasattr(self.detector, "score_windows") else self.detector.scores([chunk.text for chunk in chunks])
            if len(scores) != len(chunks) or any(not math.isfinite(s) or s < 0 or s > 1 for s in scores):
                raise ValueError("Invalid model scores")
            evidence = []
            for chunk, score in sorted(zip(chunks, scores), key=lambda pair: pair[1], reverse=True):
                if score < threshold:
                    continue
                for start, end, kind in evidence_ranges(normalized.text, chunk.start, chunk.end):
                    left, right = normalized.original_span(start, end)
                    if not any(e.start == left and e.end == right for e in evidence):
                        evidence.append(Evidence(start=left, end=right, text=text[left:right], score=score, kind=kind))
            # A bounded secondary view catches obvious encoding without changing original evidence.
            encoded_best = 0.0
            for match in list(re.finditer(r"(?<![A-Za-z0-9+/])[A-Za-z0-9+/]{40,2048}={0,2}", text))[:4]:
                try:
                    decoded = base64.b64decode(match.group(), validate=True).decode("utf-8")
                except (ValueError, UnicodeError):
                    continue
                if not decoded.isprintable() or len(decoded) > self.detector.window_size:
                    continue
                decoded_scores = self.detector.scores([normalize(decoded, casefold=not getattr(self.detector, "preserve_case", False)).text])
                if len(decoded_scores) != 1:
                    raise ValueError("Invalid encoded-view result")
                value = decoded_scores[0]
                if not math.isfinite(value) or not 0 <= value <= 1:
                    raise ValueError("Invalid encoded-view score")
                encoded_best = max(encoded_best, value)
                if value >= threshold:
                    evidence.append(Evidence(start=match.start(), end=match.end(), text=match.group(),
                        score=value, kind="encoded_view"))
            score = max(max(scores), encoded_best)
            warnings = ["Cần đánh giá độc lập trên dữ liệu tài chính thực tế cho backend đang chọn.",
                        "Đoạn tô màu là bằng chứng gợi ý, không phải chứng minh nội dung còn lại an toàn."]
            if task_context:
                warnings.append("Bộ phân loại hiện tại không dùng ngữ cảnh tác vụ để cấp quyền.")
            if coverage < 1:
                return result(Verdict.ABSTAIN, score, evidence[:8], "partial_coverage", coverage, warnings)
            return result(Verdict.SUSPICIOUS if score >= threshold else Verdict.BENIGN,
                score, evidence[:8], "complete", coverage, warnings)
        except Exception:
            # Never expose provider errors, secrets or the raw prompt through exception messages.
            return result(Verdict.ABSTAIN, None, [], "analysis_error", 0, ["Phân tích thất bại; không coi nội dung là sạch."])

def build_pipeline(settings):
    try:
        if settings.detector == "baseline":
            from .detectors.baseline import BaselineDetector
            detector = BaselineDetector(settings.model_registry)
        elif settings.detector == "hf":
            from .detectors.local_model import HuggingFaceDetector
            detector = HuggingFaceDetector()
        elif settings.detector == "azure":
            from .detectors.api_model import AzureDetector
            detector = AzureDetector()
        else:
            raise ValueError("Unknown detector")
        return DetectionPipeline(detector)
    except Exception as exc:
        return DetectionPipeline(error=type(exc).__name__)
