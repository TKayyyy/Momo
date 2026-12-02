from dataclasses import dataclass, field
from pathlib import Path
import os
from dotenv import load_dotenv

ROOT = Path(os.getenv("FINTRUST_ROOT", str(Path(__file__).resolve().parents[2]))).resolve()
load_dotenv(ROOT / ".env", override=False)

@dataclass
class Settings:
    root: Path = ROOT
    detector: str = field(default_factory=lambda: os.getenv("FINTRUST_DETECTOR", "baseline"))

    @property
    def model_registry(self) -> Path:
        return self.root / "models/registry.json"
