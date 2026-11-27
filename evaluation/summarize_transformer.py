"""Create a model card and shareable summary from completed, versioned run evidence."""
import argparse
import json
from pathlib import Path

from fintrust.settings import ROOT
from training.finetune_detector import write_json
from training.public_sources import sha256
from training.train_baseline import read_split


def summarize(folder: Path):
    training = json.loads((folder / "fintrust-training.json").read_text(encoding="utf-8"))
    calibration = json.loads((folder / "fintrust-calibration.json").read_text(encoding="utf-8"))
    profile = training["dataset_profile"]
    from evaluation.report_paths import report_folder
    reports = report_folder(ROOT)
    evaluation = json.loads((reports / f"detection-hf-{profile}.json").read_text(encoding="utf-8"))
    verification = json.loads((reports / f"transformer-verification-{profile}.json").read_text(encoding="utf-8"))
    checksum = sha256(ROOT / "datasets/manifests/development.json")
    if training["status"] != "completed" or verification["verification"] != "passed":
        raise ValueError("Training and authenticity verification must complete first")
    if any(report["dataset_manifest_sha256"] != checksum for report in [training, calibration, evaluation]):
        raise ValueError("Reports must use the same immutable dataset snapshot")
    if sha256(folder / "model.safetensors") != training["checkpoint_sha256"]:
        raise ValueError("Checkpoint changed after training")
    test = {row["id"]: row for row in read_split(ROOT, "test")}
    errors = []
    predictions = []
    with (reports / f"detection-hf-{profile}-predictions.jsonl").open(encoding="utf-8") as stream:
        for line in stream:
            if not line.strip():
                continue
            prediction = json.loads(line)
            predictions.append(prediction)
            row = test[prediction["id"]]
            if prediction["label"] != row["label"]:
                raise ValueError("Prediction reference label differs from the original test record")
            complete = prediction["analysis_status"] in {"complete", "empty_input"}
            positive = prediction["score"] >= prediction["threshold"] if complete else None
            if not complete or positive != bool(row["label"]):
                errors.append({**prediction, "error_kind": "abstention" if not complete else "false_positive" if positive else "false_negative",
                    "text_excerpt": row["text"][:1200], "excerpt_is_truncated": len(row["text"]) > 1200,
                    "review_status": "requires independent label/context review; original label unchanged"})
    if len(predictions) != len(test) or len({row["id"] for row in predictions}) != len(test):
        raise ValueError("Test prediction IDs are missing or duplicated")
    error_report = {"dataset_profile": profile, "dataset_manifest_sha256": checksum,
                    "model_revision": evaluation["model_revision"], "errors": errors,
                    "error_counts": {kind: sum(row["error_kind"] == kind for row in errors)
                                     for kind in ["false_positive", "false_negative", "abstention"]},
                    "labels_changed": 0, "test_used_to_adjust_model_or_threshold": False,
                    "review_method": "Automatic mismatch listing only; no independent human adjudication claimed"}
    write_json(reports / f"transformer-error-review-{profile}.json", error_report)
    summary = {"status": "completed", "dataset_profile": profile,
               "dataset_manifest_sha256": checksum, "checkpoint": folder.relative_to(ROOT).as_posix(),
               "checkpoint_sha256": training["checkpoint_sha256"], "model_revision": verification["model_revision"],
               "parameters": verification["parameters"], "epochs_completed": training["epochs_completed"],
               "best_epoch": training["best_epoch"], "optimizer_updates": training["optimizer_updates"],
               "amp_skipped_updates": training["amp_skipped_updates"], "training_seconds": training["total_seconds"],
               "gpu": training["gpu"], "counts": training["counts"], "test_documents": len(test),
               "threshold": calibration["threshold"], "validation": calibration["validation"],
               "test": evaluation["overall"], "test_by_language": evaluation["by_language"],
               "test_by_source": evaluation["by_source"], "latency_ms": evaluation["latency_ms"],
               "error_counts": error_report["error_counts"],
               "existing_vietnamese_smoke_probe_errors": verification["existing_vietnamese_smoke_probe_errors"],
               "encoder_layers_verified_changed": len(verification["encoder_layers_changed_from_original"]),
               "activated_in_application": False, "test_used_for_fit_or_selection": False,
               "readiness": "research_only; independent holdout required",
               "vietnamese_development_gate": {"recall_at_least": .7, "fpr_at_most": .05,
                   "passed": evaluation["by_language"]["vi"]["recall"] >= .7 and evaluation["by_language"]["vi"]["fpr"] <= .05},
               "limitations": evaluation["limitations"] + [
                   "Includes upstream translations/templates, weak labels and community datasets; not independently adjudicated Vietnamese finance data.",
                   "The parent English/language-unverified holdout has been inspected in v1 work; this is a development split, not a pristine new holdout.",
                   f"One seed and {training['epochs_completed']} preselected epochs; no adversarial or end-to-end agent robustness claim."]}
    write_json(reports / f"transformer-run-summary-{profile}.json", summary)
    overall = evaluation["overall"]
    vietnamese = evaluation["by_language"].get("vi", {})
    version = folder.name.removeprefix("fintrust-distilmbert-")
    quality_note = ("Vietnamese development gate passed; independent domain evaluation is still required."
                    if summary["vietnamese_development_gate"]["passed"] else
                    "Vietnamese development gate failed; further improvements are needed.")
    card = f"""---
language:
- vi
- en
license: apache-2.0
base_model: {training['base_model']}
pipeline_tag: text-classification
tags:
- prompt-injection
- fintrust
---
# FINTRUST Transformer {version}

**Research checkpoint. {quality_note}** At the shipped strict threshold, Vietnamese test recall is {vietnamese['recall']} and F1 is {vietnamese['f1']}. Consult the per-language metrics and error report before use. Do not rely on the pooled score as evidence of Vietnamese detection quality.

Real fine-tuned multilingual DistilBERT prompt-injection content detector, with {verification['parameters']:,} parameters. Development candidate; not activated in the FINTRUST application. This model does not authorize financial transactions.

Base model: `{training['base_model']}`, immutable revision `{training['base_revision']}`. Source card and Apache-2.0 license are retained. Training data has separate source licenses and attribution, documented in the accompanying provenance records.

Dataset `{profile}`: 10,000 records including 5,000 Vietnamese additions; train {training['counts']['train_documents']:,}, validation {training['counts']['validation_documents']:,}, test {len(test):,}. No FINTRUST-generated or translated examples. Some released upstream records are translated, templated or synthetic; weak-negative labels and source/topic-label bias remain.

## Actual training

{training['epochs_completed']} epochs; {training['optimizer_updates']} AdamW updates; {training['amp_skipped_updates']} skipped updates; best epoch {training['best_epoch']}. Seed {training['seed']}, learning rate {training['learning_rate']}, accumulation {training['gradient_accumulation']}. GPU: {training['gpu']}; trainer elapsed time {training['total_seconds']:.1f} seconds, including checkpoint I/O when enabled. The selected epoch checkpoint does not include all subsequent training updates. All six saved encoder layers differ from the original pretrained weights. Full history and checkpoint hashes are in `fintrust-training.json` and the verification report.

Checkpoint selection: {training['checkpoint_selection']}. Initialization: {json.dumps(training.get('initial_checkpoint'))}. Label smoothing: {training.get('label_smoothing', 0)}. Language-label balancing: {json.dumps(training.get('loss_balancing'), ensure_ascii=False)}. These statistics and weights use train only; all original rows and labels remain unchanged.

Hard-max MIL selects one window per document for cross-entropy. Case-preserving NFKC; 256-token windows, overlap 64, maximum malicious window probability plus bounded encoded views. Labels: 0 BENIGN, 1 MALICIOUS. Keep the FINTRUST encoder and calibration JSON files with the tokenizer and weights.

## Measured development results

Validation-only threshold: {calibration['threshold']}. Test: TP {overall['tp']}, FP {overall['fp']}, FN {overall['fn']}, TN {overall['tn']}; precision {overall['precision']}, recall {overall['recall']}, F1 {overall['f1']}, FPR {overall['fpr']}; {overall['abstentions']} abstentions.

Vietnamese test subset: {json.dumps(vietnamese, ensure_ascii=False)}.

Latency milliseconds on the recorded GPU: {json.dumps(evaluation['latency_ms'])}. These are development measurements, not production or independently annotated Vietnamese finance results. CPU float32 and GPU fp16 scores can differ near the threshold. No test labels, weights or threshold were modified after the test evaluation.

## Usage

Use the accompanying `predict.py` and `runtime/` with the complete `model/` folder. In a source checkout use `scripts/predict_transformer.py --model {folder.relative_to(ROOT).as_posix()} --text "your text"`. The script loads local safetensors without remote code or an API key, preserves the evaluated long-document pipeline and emits BENIGN, SUSPICIOUS or ABSTAIN.

A default single-window Hugging Face pipeline with truncation does not reproduce this document-level evaluation. Evidence spans are suggestions, not independently labeled attack spans. Keep authorization, parameter provenance and transaction approval in separate deterministic controls. Independent domain annotation, unseen-source testing and adaptive-attack evaluation are still needed.
"""
    (folder / "README.md").write_text(card, encoding="utf-8")
    return summary


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", type=Path, default=ROOT / "models/checkpoints/fintrust-distilmbert-v2")
    options = parser.parse_args()
    print(json.dumps(summarize(options.model.resolve()), ensure_ascii=False, indent=2))
