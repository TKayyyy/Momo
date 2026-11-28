"""Offline inference with the same calibrated FINTRUST pipeline used for evaluation."""
import argparse
import json
import os
from pathlib import Path
import sys


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    script_dir = Path(__file__).resolve().parent
    root = script_dir.parent if script_dir.name == "scripts" else script_dir
    default_model = root / "model" if (root / "model").is_dir() else root / "models/checkpoints/fintrust-distilmbert-v2"
    parser = argparse.ArgumentParser(description="FINTRUST prompt-injection detector; runs locally without an API key")
    parser.add_argument("--model", type=Path, default=default_model)
    parser.add_argument("--device", choices=["auto", "cpu", "cuda"], default="auto")
    inputs = parser.add_mutually_exclusive_group(required=True)
    inputs.add_argument("--text", help="Text to inspect")
    inputs.add_argument("--file", type=Path, help="UTF-8 text file to inspect")
    args = parser.parse_args()
    folder = args.model.resolve()
    required = ["model.safetensors", "config.json", "fintrust-encoder.json", "fintrust-calibration.json"]
    if any(not (folder / name).is_file() for name in required):
        parser.error("Model is incomplete; keep the complete model folder and its calibrated configuration together")
    runtime = root / "runtime" if (root / "runtime").is_dir() else root / "src"
    sys.path.insert(0, str(runtime))
    os.environ["FINTRUST_HF_MODEL"] = str(folder)
    os.environ["FINTRUST_HF_DEVICE"] = args.device
    os.environ["TOKENIZERS_PARALLELISM"] = "false"
    os.environ["HF_HUB_OFFLINE"] = "1"
    os.environ["TRANSFORMERS_OFFLINE"] = "1"
    # Always use the shipped validation-only threshold and recorded precision policy.
    os.environ.pop("FINTRUST_HF_THRESHOLD", None)
    os.environ["FINTRUST_HF_FP16"] = "true"
    import torch
    torch.set_num_threads(4)
    from fintrust.detection.detectors.local_model import HuggingFaceDetector
    from fintrust.detection.pipeline import DetectionPipeline
    try:
        detector = HuggingFaceDetector()
        text = args.file.read_text(encoding="utf-8-sig") if args.file else args.text
        result = DetectionPipeline(detector).inspect(text)
    except (OSError, ValueError, RuntimeError) as error:
        print(json.dumps({"verdict": "ABSTAIN", "analysis_status": "model_or_input_error",
                          "error_type": type(error).__name__}), file=sys.stderr)
        return 2
    print(json.dumps({**result.model_dump(mode="json"), "device": str(detector.device)}, ensure_ascii=False, indent=2))
    return 0 if result.analysis_status in {"complete", "empty_input"} else 2


if __name__ == "__main__":
    raise SystemExit(main())
