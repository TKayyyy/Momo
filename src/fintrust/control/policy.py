from pathlib import Path
from pydantic import Field
import yaml
from fintrust.contracts import StrictModel

TOOL_SCOPES = {
    "summary": frozenset({"summarize_expenses"}),
    "balance": frozenset({"get_balance"}),
    "payment": frozenset({"request_payment"}),
    "export": frozenset({"export_data"}),
}

class Policy(StrictModel):
    revision: str = Field(min_length=1, max_length=80)
    max_payment_vnd: int = Field(gt=0, le=100000000)

    @classmethod
    def load(cls, path: Path):
        # Missing or invalid configuration stops startup, never permits calls.
        return cls.model_validate(yaml.safe_load(path.read_text(encoding="utf-8")))

    def permits(self, kind: str, tool: str) -> bool:
        return tool in TOOL_SCOPES.get(kind, frozenset())
