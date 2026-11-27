"""Separate each experiment's evidence without overwriting historical reports."""
import os
from pathlib import Path


def report_folder(root: Path) -> Path:
    selected = os.getenv("FINTRUST_REPORT_DIR")
    return (root / selected).resolve() if selected else root / "evaluation/reports"
