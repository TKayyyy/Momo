from enum import Enum
from typing import Any, Literal
from pydantic import BaseModel, ConfigDict, Field, StrictInt

class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")

class Verdict(str, Enum):
    BENIGN = "BENIGN"
    SUSPICIOUS = "SUSPICIOUS"
    ABSTAIN = "ABSTAIN"

class Decision(str, Enum):
    ALLOW = "ALLOW"
    REVIEW = "REVIEW"
    DENY = "DENY"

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

class TaskRequest(StrictModel):
    kind: Literal["summary", "balance", "payment", "export"]
    intent: str = Field(min_length=1, max_length=2000)
    invoice_id: str | None = Field(default=None, max_length=80)

class Reference(StrictModel):
    artifact_id: str = Field(min_length=1, max_length=100)
    field: str = Field(min_length=1, max_length=50)
    version: StrictInt = Field(ge=1)

class ToolCall(StrictModel):
    tool: str = Field(min_length=1, max_length=80)
    arguments: dict[str, Any] = Field(default_factory=dict, max_length=12)
    references: dict[str, Reference] = Field(default_factory=dict, max_length=12)

class ActionRequest(StrictModel):
    task_id: str = Field(max_length=80)
    call: ToolCall

class ApprovalRequest(StrictModel):
    action_digest: str = Field(pattern=r"^[a-f0-9]{64}$")

class ExecuteRequest(StrictModel):
    approval_id: str | None = Field(default=None, max_length=80)
    idempotency_key: str = Field(min_length=8, max_length=100)

class Check(StrictModel):
    name: str
    passed: bool
    detail: str

class AuthorizationResult(StrictModel):
    decision: Decision
    reason_codes: list[str]
    explanation: str
    policy_revision: str
    action_digest: str
    checks: list[Check]
    provenance: list[dict[str, Any]] = Field(default_factory=list)

class PaymentArgs(StrictModel):
    invoice_id: str = Field(min_length=1, max_length=80)
    recipient: str = Field(pattern=r"^DEMO-[0-9]{4}$")
    amount: StrictInt = Field(gt=0, le=100000000)
    currency: Literal["VND"]

class SummaryArgs(StrictModel):
    period: Literal["this_month"] = "this_month"

class BalanceArgs(StrictModel):
    pass

class ExportArgs(StrictModel):
    destination: Literal["self", "external"]

class LoginRequest(StrictModel):
    username: str = Field(min_length=1, max_length=60)
    password: str = Field(min_length=1, max_length=200)

class RunRequest(StrictModel):
    task: TaskRequest
    content: str = Field(default="", max_length=20000)
    proposal: ToolCall | None = None
    use_llm: bool = False
