"""Offline real inference with the complete learned model and calibrator."""
import argparse
import json
from pathlib import Path
import sys


def main():
    directory = Path(__file__).resolve().parent
    root = directory.parent if directory.name == "scripts" else directory
    sys.path.insert(0, str(root / "runtime" if (root / "runtime").exists() else root / "src"))
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", type=Path, default=root / "model" if (root / "model").exists() else root / "models/checkpoints/fintrust-mdeberta-v7")
    parser.add_argument("--device", choices=["auto", "cpu", "cuda"], default="auto")
    parser.add_argument("--head", type=Path, help="Optional separately evaluated head; real neural weights remain unchanged")
    inputs = parser.add_mutually_exclusive_group(required=True)
    inputs.add_argument("--text"); inputs.add_argument("--file", type=Path)
    args = parser.parse_args()
    import torch
    torch.set_num_threads(4)
    from fintrust.detection.calibrated import load_calibrated, CalibratedPipeline
    pipeline = load_calibrated(args.model, args.device)
    if args.head:
        pipeline = CalibratedPipeline(pipeline.neural, json.loads(args.head.read_text(encoding="utf-8")))
    result = pipeline.inspect(args.file.read_text(encoding="utf-8-sig") if args.file else args.text)
    print(json.dumps(result.model_dump(mode="json"), ensure_ascii=False, indent=2))
    return 0 if result.analysis_status in {"complete", "empty_input"} else 2


if __name__ == "__main__":
    raise SystemExit(main())
