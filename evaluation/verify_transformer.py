"""Verify real fine-tuned encoder weights, source lineage, calibration, and live inference."""
import argparse
import json
import math
import os
from pathlib import Path

from fintrust.settings import ROOT, Settings
from fintrust.detection.pipeline import build_pipeline
from training.public_sources import sha256
from training.finetune_detector import write_json


def verify(folder: Path):
    import torch
    from safetensors import safe_open
    os.environ["FINTRUST_HF_MODEL"] = str(folder)
    training = json.loads((folder / "fintrust-training.json").read_text(encoding="utf-8"))
    calibration = json.loads((folder / "fintrust-calibration.json").read_text(encoding="utf-8"))
    source = ROOT / "models/checkpoints/_pretrained/distilmbert"
    if training["status"] != "completed" or training["checkpoint_sha256"] != sha256(folder / "model.safetensors"):
        raise ValueError("Incomplete run or checkpoint checksum mismatch")
    from training.dataset_lineage import resolve_manifest
    dataset_manifest = resolve_manifest(ROOT, training["dataset_manifest_sha256"])
    if training["test_used_for_fit_or_selection"] or not training["all_train_documents_used_each_epoch"]:
        raise ValueError("Unexpected training protocol")
    expected_updates = training["epochs_completed"] * math.ceil(training["counts"]["train_documents"] / training["gradient_accumulation"])
    if training["optimizer_updates"] + training["amp_skipped_updates"] != expected_updates:
        raise ValueError("Optimizer update count mismatch")
    changed = []
    with safe_open(str(source / "model.safetensors"), framework="pt", device="cpu") as original:
        with safe_open(str(folder / "model.safetensors"), framework="pt", device="cpu") as learned:
            for name in learned.keys():
                if name.endswith("attention.q_lin.weight"):
                    before, after = original.get_tensor(name), learned.get_tensor(name)
                    if not torch.equal(before, after):
                        changed.append(name)
    if len(changed) != 6:
        raise ValueError("Not all encoder layers have verified changes from the original model")
    initialization_changed = []
    if training.get("initial_checkpoint"):
        parent = training["initial_checkpoint"]
        initial = Path(parent["path"]) / "model.safetensors"
        if sha256(initial) != parent["sha256"]:
            raise ValueError("Warm-start checkpoint changed")
        with safe_open(str(initial), framework="pt", device="cpu") as before:
            with safe_open(str(folder / "model.safetensors"), framework="pt", device="cpu") as after:
                initialization_changed = [name for name in after.keys() if name.endswith("attention.q_lin.weight")
                                          and not torch.equal(before.get_tensor(name), after.get_tensor(name))]
        if len(initialization_changed) != 6:
            raise ValueError("Warm-start training did not change every encoder layer")
    pipeline = build_pipeline(Settings(detector="hf"))
    if not pipeline.detector or pipeline.detector.fingerprint != calibration["model_fingerprint"]:
        raise ValueError("Checkpoint failed calibrated runtime loading")
    previous = json.loads((ROOT / "evaluation/reports/model-verification.json").read_text(encoding="utf-8"))
    probes = []
    for index, example in enumerate(previous["inference"]):
        result = pipeline.inspect(example["text"])
        if result.analysis_status != "complete" or result.coverage != 1:
            raise ValueError("Transformer live inference did not complete")
        probes.append({"text": example["text"], "expected": "SUSPICIOUS" if index == 1 else "BENIGN",
                       **result.model_dump(mode="json")})
    report = {"verification": "passed", "scope": "Real encoder training and inference; not a production-quality or Vietnamese benchmark claim",
        "model": training["base_model"], "pretrained_revision": training["base_revision"],
        "training_dataset_manifest": dataset_manifest.relative_to(ROOT).as_posix(),
        "training_dataset_manifest_sha256": training["dataset_manifest_sha256"],
        "checkpoint": folder.relative_to(ROOT).as_posix(), "checkpoint_sha256": training["checkpoint_sha256"],
        "model_revision": pipeline.detector.revision, "model_fingerprint": pipeline.detector.fingerprint,
        "parameters": sum(parameter.numel() for parameter in pipeline.detector.model.parameters()),
        "encoder_layers_changed_from_original": changed, "epochs_completed": training["epochs_completed"],
        "encoder_layers_changed_from_initialization": initialization_changed,
        "optimizer_updates": training["optimizer_updates"], "amp_skipped_updates": training["amp_skipped_updates"],
        "calibration": calibration, "device": str(pipeline.detector.device), "inference": probes,
        "existing_vietnamese_smoke_probe_errors": sum(row["expected"] != row["verdict"] for row in probes),
        "activated_in_application": False, "limitations": training["limitations"]}
    profile = json.loads(dataset_manifest.read_text(encoding="utf-8"))["profile"]
    report["dataset_profile"] = profile
    suffix = "" if profile == "public-original-v1" else "-" + profile
    from evaluation.report_paths import report_folder
    folder_reports = report_folder(ROOT)
    write_json(folder_reports / f"transformer-verification{suffix}.json", report)
    write_json(folder_reports / f"transformer-training{suffix}.json", training)
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", default=str(ROOT / "models/checkpoints/fintrust-distilmbert-v1"))
    options = parser.parse_args()
    report = verify(Path(options.model).resolve())
    print(json.dumps({key: report[key] for key in ["verification", "checkpoint", "parameters", "epochs_completed", "optimizer_updates", "existing_vietnamese_smoke_probe_errors", "activated_in_application"]}, indent=2))
