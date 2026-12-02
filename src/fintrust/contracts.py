from enum import Enum
from pydantic import BaseModel, ConfigDict, Field

class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Verdict(str, Enum):
    BENIGN = "BENIGN"
    SUSPICIOUS = "SUSPICIOUS"
    ABSTAIN = "ABSTAIN"


class Evidence(StrictModel):
    start: int
    end: int
    text: str
    score: float
    kind: str = "model_window"


class DetectionResult(StrictModel):
    verdict: Verdict
    score: float | None
    threshold: float | None
    model_revision: str
    backend: str
    analysis_status: str
    coverage: float
    latency_ms: float
    spans: list[Evidence] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)


class InspectRequest(StrictModel):
    text: str = Field(max_length=20000)
    task_context: str = Field(default="", max_length=2000)
