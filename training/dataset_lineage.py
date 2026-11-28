"""Resolve immutable dataset manifests without attributing older model results to new data."""
from pathlib import Path
from training.public_sources import sha256


def resolve_manifest(root: Path, checksum: str) -> Path:
    candidates = [root / "datasets/manifests/development.json", *(root / "datasets/archive").glob("*/manifest.json")]
    for path in candidates:
        if path.exists() and sha256(path) == checksum:
            return path
    raise ValueError("No current or archived dataset manifest matches the model's training checksum")


def candidate_registry(root: Path) -> Path:
    import json
    manifest = json.loads((root / "datasets/manifests/development.json").read_text(encoding="utf-8"))
    return root / "models/candidates" / manifest.get("profile", "public-original-v1") / "registry.json"
