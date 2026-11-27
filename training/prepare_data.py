"""Original-public-data preparation entry point; no synthetic-data generator."""
import json
from pathlib import Path


def write_jsonl(path: Path, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows), encoding="utf-8")


def prepare(root: Path, include_public: bool = False, target: int = 10000):
    """Compatibility wrapper: include_public explicitly permits data-only downloads."""
    if target == 10000:
        from training.vietnamese_data import prepare_vietnamese
        return prepare_vietnamese(root, target=target, download=include_public)
    from training.research_data import prepare_research
    return prepare_research(root, target=target, download=include_public)
