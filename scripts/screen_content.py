"""Offline screening with separate real prompt-injection and harmful-content models."""
import argparse
import json
from pathlib import Path
import sys


def main():
    if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
    directory = Path(__file__).resolve().parent
    root = directory.parent if directory.name == "scripts" else directory
    sys.path.insert(0, str(root / "runtime" if (root / "runtime").exists() else root / "src"))
    parser = argparse.ArgumentParser()
    parser.add_argument("--pi-model", type=Path, default=root / "model" if (root / "model").exists() else root / "models/checkpoints/fintrust-mdeberta-v7")
    parser.add_argument("--pi-head", type=Path)
    parser.add_argument("--risk-registry", type=Path, default=root / "risk-model/registry.json" if (root / "risk-model").exists() else root / "models/candidates/content-risk-v1/registry.json")
    parser.add_argument("--device", choices=["auto", "cpu", "cuda"], default="auto")
    inputs = parser.add_mutually_exclusive_group(required=True)
    inputs.add_argument("--text"); inputs.add_argument("--file", type=Path)
    args = parser.parse_args()
    import torch
    torch.set_num_threads(4)
    from fintrust.detection.content_risk import load_screen
    screen = load_screen(args.pi_model, args.risk_registry, args.device, args.pi_head)
    result = screen.inspect(args.file.read_text(encoding="utf-8-sig") if args.file else args.text)
    print(json.dumps(result.model_dump(mode="json"), ensure_ascii=False, indent=2))
    return 2 if result.unknown_types else 0


if __name__ == "__main__":
    raise SystemExit(main())
