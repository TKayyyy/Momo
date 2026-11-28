from dataclasses import dataclass, field
from pathlib import Path
import os
from dotenv import load_dotenv

ROOT = Path(os.getenv("FINTRUST_ROOT", str(Path(__file__).resolve().parents[2]))).resolve()
load_dotenv(ROOT / ".env", override=False)

@dataclass
class Settings:
    root: Path = ROOT
    database_url: str = field(default_factory=lambda: os.getenv("FINTRUST_DATABASE_URL", "sqlite:///var/fintrust.db"))
    detector: str = field(default_factory=lambda: os.getenv("FINTRUST_DETECTOR", "baseline"))
    secure_cookies: bool = field(default_factory=lambda: os.getenv("FINTRUST_SECURE_COOKIES", "false").lower() == "true")
    demo_password: str = field(default_factory=lambda: os.getenv("FINTRUST_DEMO_PASSWORD", "FinTrustDemo!2026"))
    allowed_origins: tuple[str, ...] = field(default_factory=lambda: tuple(os.getenv(
        "FINTRUST_ALLOWED_ORIGINS",
        "http://127.0.0.1:8000,http://localhost:8000,http://localhost:5173,http://127.0.0.1:5173").split(",")))
    approval_ttl: int = 300
    session_ttl: int = 28800

    @property
    def model_registry(self) -> Path:
        return self.root / "models" / "registry.json"

    @property
    def frontend(self) -> Path:
        return self.root / "apps" / "web" / "dist"
