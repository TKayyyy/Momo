"""Document-level hard-max MIL fine-tuning, with one gradient-bearing window per document.

Window selection runs in eval/no-grad mode; the selected window is updated in train mode.
This is approximate latent-instance training, not independent labels on all windows.
"""
from __future__ import annotations

import argparse
from contextlib import nullcontext
from datetime import datetime, timezone
import hashlib
import importlib.metadata
import json
import math
import os
from pathlib import Path
import random
import shutil
import time

import numpy as np
from fintrust.settings import ROOT
from fintrust.detection.preprocessing import normalize
from fintrust.detection.token_windows import token_windows
from training.audit_data import audit
from training.public_sources import sha256
from training.train_baseline import read_split, metrics, choose_threshold


def write_json(path: Path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n", encoding="utf-8")
    temporary.replace(path)


def encode_documents(rows, tokenizer, max_length, overlap, window_limit):
    documents = []
    for row in rows:
        text = normalize(row["text"], casefold=False).text
        windows, coverage = token_windows(tokenizer, text, max_length, overlap, window_limit)
        if not windows or coverage != 1:
            raise ValueError("Incomplete document coverage: " + row["id"])
        documents.append({"id": row["id"], "label": row["label"], "language": row.get("language", "und"),
                          "windows": [window.encoding for window in windows]})
    return documents


def window_batches(tokenizer, encodings, device, batch_size):
    for start in range(0, len(encodings), batch_size):
        batch = tokenizer.pad(encodings[start:start + batch_size], padding=True,
                              pad_to_multiple_of=8, return_tensors="pt")
        yield start, {key: value.to(device) for key, value in batch.items()}


def document_scores(model, documents, tokenizer, device, batch_size, amp):
    import torch
    model.eval()
    scores = []
    with torch.inference_mode():
        for document in documents:
            values = []
            for _, batch in window_batches(tokenizer, document["windows"], device, batch_size):
                with torch.autocast("cuda", dtype=torch.float16) if amp else nullcontext():
                    logits = model(**batch).logits
                values.extend(torch.softmax(logits.float(), dim=-1)[:, 1].cpu().tolist())
            scores.append(max(values))
    return scores


def select_window(model, document, tokenizer, device, batch_size, amp):
    """Rank all windows; do not label the non-selected windows as malicious."""
    import torch
    if len(document["windows"]) == 1:
        return 0
    model.eval()
    values = []
    with torch.no_grad():
        for _, batch in window_batches(tokenizer, document["windows"], device, batch_size):
            with torch.autocast("cuda", dtype=torch.float16) if amp else nullcontext():
                logits = model(**batch).logits
            values.extend((logits[:, 1] - logits[:, 0]).float().cpu().tolist())
    return int(np.argmax(values))


def sample_weights(model):
    result = {}
    for name, parameter in model.named_parameters():
        if "transformer.layer" in name and name.endswith("attention.q_lin.weight"):
            result[name] = hashlib.sha256(parameter.detach().flatten()[:1024].float().cpu().numpy().tobytes()).hexdigest()
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", required=True, help="Pinned local pretrained encoder snapshot")
    parser.add_argument("--output", default=str(ROOT / "models/checkpoints/fintrust-distilmbert-v2"))
    parser.add_argument("--epochs", type=int, default=2)
    parser.add_argument("--batch-size", type=int, default=1, help="Documents per gradient micro-step; currently must be one")
    parser.add_argument("--accumulation", type=int, default=16)
    parser.add_argument("--inference-batch-size", type=int, default=4)
    parser.add_argument("--max-length", type=int, default=256)
    parser.add_argument("--overlap", type=int, default=64)
    parser.add_argument("--window-limit", type=int, default=128)
    parser.add_argument("--learning-rate", type=float, default=2e-5)
    parser.add_argument("--fp16", action="store_true")
    parser.add_argument("--gradient-checkpointing", action="store_true")
    parser.add_argument("--cpu", action="store_true")
    parser.add_argument("--init-checkpoint", type=Path, help="Verified prior fine-tuned checkpoint; base provenance is still checked")
    parser.add_argument("--language-balance", action="store_true")
    parser.add_argument("--vietnamese-mass", type=float, default=.6)
    parser.add_argument("--label-smoothing", type=float, default=0.0)
    parser.add_argument("--selection", choices=["pooled-recall", "vietnamese-ap"], default="pooled-recall")
    parser.add_argument("--resume", action="store_true", help="Resume the latest verified local optimizer/RNG snapshot")
    parser.add_argument("--checkpoint-steps", type=int, default=0, help="Save recoverable state every N optimizer attempts")
    args = parser.parse_args()
    if args.batch_size != 1 or args.epochs < 1 or args.accumulation < 1:
        raise SystemExit("Use batch-size=1, positive epochs and positive accumulation")
    output = Path(args.output).resolve()
    if output.exists() and any(output.iterdir()) and not args.resume:
        raise SystemExit("Output directory must be empty; preserve previous run artifacts")
    if args.checkpoint_steps < 0:
        raise ValueError("checkpoint-steps must be nonnegative")
    from training.resume_state import atomic_json, save_snapshot, load_snapshot, capture_rng, restore_rng
    run_arguments = {key: str(value) if isinstance(value, Path) else value for key,value in vars(args).items()
                     if key not in {"resume", "output"}}
    run_spec = {"arguments": run_arguments, "dataset_manifest_sha256": sha256(ROOT / "datasets/manifests/development.json"),
                "trainer_sha256": sha256(Path(__file__)), "balance_sha256": sha256(ROOT / "training/language_balance.py")}
    run_fingerprint = hashlib.sha256(json.dumps(run_spec, sort_keys=True).encode()).hexdigest()
    output.mkdir(parents=True, exist_ok=True)
    specification = output / "fintrust-run.json"
    if specification.exists():
        previous_spec = json.loads(specification.read_text(encoding="utf-8"))
        if previous_spec["run_fingerprint"] != run_fingerprint:
            raise ValueError("Resume configuration/code/dataset differs from the recorded run")
    atomic_json(specification, {**run_spec, "run_fingerprint": run_fingerprint})
    import torch
    import torch.nn.functional as F
    from transformers import AutoTokenizer, AutoModelForSequenceClassification, set_seed, get_linear_schedule_with_warmup
    set_seed(42)
    torch.set_num_threads(4)
    device = torch.device("cpu" if args.cpu else "cuda" if torch.cuda.is_available() else "cpu")
    if not args.cpu and device.type != "cuda":
        raise SystemExit("CUDA unavailable; install CUDA PyTorch or explicitly select --cpu")
    amp = args.fp16 and device.type == "cuda"
    if not 0 <= args.label_smoothing < 1:
        raise ValueError("Invalid label smoothing")
    audit(ROOT, verify_raw=False, write_report=False)
    source = Path(args.model).resolve()
    source_info = json.loads((source / "fintrust-source.json").read_text(encoding="utf-8"))
    for item in source_info["files"]:
        if sha256(source / item["file"]) != item["sha256"]:
            raise ValueError("Pretrained source checksum mismatch: " + item["file"])
    tokenizer = AutoTokenizer.from_pretrained(source, local_files_only=True, trust_remote_code=False, use_fast=True)
    tokenizer.model_max_length = 10 ** 9  # Explicit token_windows enforces the actual 256-token context.
    initialization = source
    initial_checkpoint = None
    if args.init_checkpoint:
        initialization = args.init_checkpoint.resolve()
        parent = json.loads((initialization / "fintrust-training.json").read_text(encoding="utf-8"))
        if parent["status"] != "completed" or parent["checkpoint_sha256"] != sha256(initialization / "model.safetensors"):
            raise ValueError("Unverified initialization checkpoint")
        if parent["base_revision"] != source_info["revision"]:
            raise ValueError("Initialization is not from the verified base encoder")
        initial_checkpoint = {"path": str(initialization), "sha256": parent["checkpoint_sha256"],
                              "parent_dataset_manifest_sha256": parent["dataset_manifest_sha256"]}
    model = AutoModelForSequenceClassification.from_pretrained(initialization, local_files_only=True,
        num_labels=2, id2label={0: "BENIGN", 1: "MALICIOUS"}, label2id={"BENIGN": 0, "MALICIOUS": 1},
        trust_remote_code=False, use_safetensors=True).to(device)
    if args.gradient_checkpointing:
        model.gradient_checkpointing_enable(gradient_checkpointing_kwargs={"use_reentrant": False})
    initial_samples = sample_weights(model)
    output.mkdir(parents=True, exist_ok=True)
    train_rows = read_split(ROOT, "train")
    train = encode_documents(train_rows, tokenizer, args.max_length, args.overlap, args.window_limit)
    validation = encode_documents(read_split(ROOT, "validation"), tokenizer, args.max_length, args.overlap, args.window_limit)
    balancing = None
    weights = [1.0] * len(train)
    if args.language_balance:
        from training.language_balance import language_label_weights
        weights, balancing = language_label_weights(train_rows, args.vietnamese_mass)
    counts = {"train_documents": len(train), "validation_documents": len(validation),
              "train_windows": sum(len(row["windows"]) for row in train),
              "validation_windows": sum(len(row["windows"]) for row in validation)}
    configuration = {"schema_version": 1, "normalization": "NFKC-preserve-case-v1",
        "max_length": args.max_length, "overlap": args.overlap, "window_limit": args.window_limit,
        "pooling": "maximum-malicious-probability", "training_objective": "hard-max MIL: eval-mode window selection, train-mode selected-window cross-entropy",
        "all_windows_receive_document_label": False, "inference_batch_size": args.inference_batch_size}
    write_json(output / "fintrust-encoder.json", configuration)
    tokenizer.model_max_length = 512
    tokenizer.save_pretrained(output)
    tokenizer.model_max_length = 10 ** 9
    decay, no_decay = [], []
    for name, parameter in model.named_parameters():
        (no_decay if name.endswith("bias") or "layer_norm" in name else decay).append(parameter)
    optimizer = torch.optim.AdamW([{"params": decay, "weight_decay": .01}, {"params": no_decay, "weight_decay": 0}], lr=args.learning_rate)
    total_steps = args.epochs * math.ceil(len(train) / args.accumulation)
    scheduler = get_linear_schedule_with_warmup(optimizer, math.ceil(.1 * total_steps), total_steps)
    scaler = torch.amp.GradScaler("cuda", enabled=amp, init_scale=4096)
    optimizer.zero_grad(set_to_none=True)
    if device.type == "cuda":
        torch.cuda.reset_peak_memory_stats()
    started = time.monotonic()
    history, updates, skipped, best, best_epoch = [], 0, 0, None, None
    first_epoch, first_position, resumed_losses, recovered = 1, 0, [], None
    if args.resume:
        recovered, recovery_metadata = load_snapshot(output, run_fingerprint)
        if recovered:
            model.load_state_dict(recovered["model"])
            optimizer.load_state_dict(recovered["optimizer"])
            scheduler.load_state_dict(recovered["scheduler"])
            scaler.load_state_dict(recovered["scaler"])
            restore_rng(recovered["rng"])
            first_epoch, first_position = recovered["epoch"], recovered["position"]
            history, updates, skipped = recovered["history"], recovered["updates"], recovered["skipped"]
            best, best_epoch = recovered["best"], recovered["best_epoch"]
            initial_samples, resumed_losses = recovered["initial_samples"], recovered["losses"]
            started -= recovered["elapsed_seconds"]
            print(json.dumps({"stage":"resumed", **recovery_metadata}), flush=True)
            del recovered

    def checkpoint(epoch, position, losses):
        if not args.checkpoint_steps:
            return
        state = {"model": model.state_dict(), "optimizer": optimizer.state_dict(),
                 "scheduler": scheduler.state_dict(), "scaler": scaler.state_dict(), "rng": capture_rng(),
                 "epoch": epoch, "position": position, "history": history, "updates": updates,
                 "skipped": skipped, "best": best, "best_epoch": best_epoch, "initial_samples": initial_samples,
                 "losses": losses, "elapsed_seconds": time.monotonic()-started}
        saved = save_snapshot(output, state, run_fingerprint)
        print(json.dumps({"stage":"snapshot_saved", **saved}), flush=True)
    write_json(output / "fintrust-source.json", source_info)
    shutil.copy2(source / "README.md", output / "SOURCE_MODEL_CARD.md")
    shutil.copy2(ROOT / "datasets/licenses/Apache-2.0.txt", output / "LICENSE")
    print(json.dumps({"stage": "training", "device": str(device), "gpu": torch.cuda.get_device_name() if device.type == "cuda" else None,
        "counts": counts, "parameters": sum(p.numel() for p in model.parameters()), "optimizer_steps_planned": total_steps,
        "fp16": amp, "configuration": configuration, "balancing": balancing,
        "selection": args.selection, "label_smoothing": args.label_smoothing}), flush=True)
    for epoch in range(first_epoch, args.epochs + 1):
        order = list(range(len(train)))
        random.Random(42 + epoch).shuffle(order)
        losses = list(resumed_losses) if epoch == first_epoch else []
        for position, index in enumerate(order):
            if epoch == first_epoch and position < first_position:
                continue
            document = train[index]
            winner = select_window(model, document, tokenizer, device, args.inference_batch_size, amp)
            _, batch = next(window_batches(tokenizer, [document["windows"][winner]], device, 1))
            model.train()
            group_start = (position // args.accumulation) * args.accumulation
            group_size = min(args.accumulation, len(train) - group_start)
            with torch.autocast("cuda", dtype=torch.float16) if amp else nullcontext():
                logits = model(**batch).logits
                loss = F.cross_entropy(logits.float(), torch.tensor([document["label"]], device=device),
                                       label_smoothing=args.label_smoothing)
                # Multiplication after CE avoids batch-size=1 weighted-mean cancellation.
                loss = loss * weights[index]
            if not torch.isfinite(loss):
                raise RuntimeError("Non-finite document loss")
            losses.append(float(loss.detach().cpu()))
            scaler.scale(loss / group_size).backward()
            if (position + 1) % args.accumulation == 0 or position + 1 == len(train):
                scaler.unscale_(optimizer)
                torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
                previous_scale = scaler.get_scale()
                scaler.step(optimizer)
                scaler.update()
                if scaler.get_scale() >= previous_scale:
                    scheduler.step()
                    updates += 1
                else:
                    skipped += 1
                optimizer.zero_grad(set_to_none=True)
                if args.checkpoint_steps and ((updates+skipped) % args.checkpoint_steps == 0 or position+1 == len(train)):
                    checkpoint(epoch, position+1, losses)
            if (position + 1) % 50 == 0 or position + 1 == len(train):
                elapsed = time.monotonic() - started
                done = (epoch - 1) * len(train) + position + 1
                progress = {"stage": "training", "epoch": epoch, "epochs": args.epochs, "document": position + 1,
                    "documents_per_epoch": len(train), "optimizer_updates": updates, "amp_skipped_updates": skipped,
                    "recent_loss": round(float(np.mean(losses[-50:])), 6), "elapsed_seconds": round(elapsed, 1),
                    "eta_training_seconds": round(elapsed / done * (args.epochs * len(train) - done), 1)}
                write_json(output / "fintrust-progress.json", progress)
                print(json.dumps(progress), flush=True)
        scores = document_scores(model, validation, tokenizer, device, args.inference_batch_size, amp)
        labels = [row["label"] for row in validation]
        threshold = choose_threshold(labels, scores, .01)
        report = metrics(labels, scores, threshold)
        bce = float(np.mean([-math.log(max(1e-7, score if label else 1 - score)) for label, score in zip(labels, scores)]))
        entry = {"epoch": epoch, "train_document_loss": float(np.mean(losses)), "validation_document_bce": bce,
            "validation_threshold": threshold, "validation": report, "optimizer_updates": updates,
            "elapsed_seconds": time.monotonic() - started}
        criterion = (report["recall"], report["f1"], -bce)
        if args.selection == "vietnamese-ap":
            from sklearn.metrics import average_precision_score, roc_auc_score
            subset = [(row["label"], score) for row,score in zip(validation,scores) if row["language"] == "vi"]
            vi_labels, vi_scores = zip(*subset)
            vi_ap = float(average_precision_score(vi_labels, vi_scores))
            vi_auc = float(roc_auc_score(vi_labels, vi_scores))
            entry["vietnamese_validation"] = {"average_precision": vi_ap, "roc_auc": vi_auc,
                "n": len(subset), "at_half": metrics(vi_labels, vi_scores, .5)}
            criterion = (vi_ap, vi_auc, -bce)
        history.append(entry)
        if best is None or criterion > best:
            best, best_epoch = criterion, epoch
            destination = output / "best" / f"epoch-{epoch}"
            model.save_pretrained(destination, safe_serialization=True)
            for file in destination.iterdir():
                if file.is_file():
                    with file.open("r+b") as stream:
                        stream.flush()
                        os.fsync(stream.fileno())
        if args.selection == "vietnamese-ap":
            write_json(output / f"fintrust-validation-epoch-{epoch}.json", {
                "split": "validation", "epoch": epoch,
                "predictions": [{"id": row["id"], "label": row["label"], "language": row["language"], "score": score}
                                for row,score in zip(validation,scores)]})
        write_json(output / "fintrust-history.json", history)
        print(json.dumps({"stage": "validation", **entry, "best_epoch": best_epoch}), flush=True)
        checkpoint(epoch+1, 0, [])
    if best_epoch is None:
        raise RuntimeError("No selected validation checkpoint")
    for name in ["model.safetensors", "config.json"]:
        selected = output / "best" / f"epoch-{best_epoch}" / name
        temporary = output / (name + ".tmp")
        with selected.open("rb") as source_stream, temporary.open("wb") as target_stream:
            shutil.copyfileobj(source_stream, target_stream, 1024*1024)
            target_stream.flush()
            os.fsync(target_stream.fileno())
        temporary.replace(output / name)
    changed = sample_weights(model)
    changed_layers = [name for name in initial_samples if initial_samples[name] != changed[name]]
    if not changed_layers or not updates:
        raise RuntimeError("No verified encoder-weight updates")
    dataset_profile = json.loads((ROOT / "datasets/manifests/development.json").read_text(encoding="utf-8"))["profile"]
    report = {"schema_version": 2, "status": "completed", "completed_at_utc": datetime.now(timezone.utc).isoformat(),
        "dataset_profile": dataset_profile,
        "base_model": source_info["model"], "base_revision": source_info["revision"], "seed": 42,
        "epochs_completed": args.epochs, "best_epoch": best_epoch, "checkpoint_selection": (
            "Vietnamese validation average precision, then ROC AUC, then lower pooled BCE; never test"
            if args.selection == "vietnamese-ap" else "validation recall at candidate 1% FPR, then F1, then lower document BCE; never test"),
        "initial_checkpoint": initial_checkpoint, "loss_balancing": balancing, "label_smoothing": args.label_smoothing,
        "resume_protocol": {"run_fingerprint": run_fingerprint, "checkpoint_steps": args.checkpoint_steps,
            "optimizer_scheduler_scaler_rng_saved": args.checkpoint_steps > 0,
            "starting_epoch_this_process": first_epoch, "starting_position_this_process": first_position},
        "counts": counts, "configuration": configuration, "optimizer": "AdamW", "learning_rate": args.learning_rate,
        "gradient_accumulation": args.accumulation, "fp16": amp, "gradient_checkpointing": args.gradient_checkpointing,
        "optimizer_updates": updates, "amp_skipped_updates": skipped, "all_train_documents_used_each_epoch": True,
        "test_used_for_fit_or_selection": False, "device": str(device),
        "gpu": torch.cuda.get_device_name() if device.type == "cuda" else None,
        "peak_cuda_allocated_bytes": torch.cuda.max_memory_allocated() if device.type == "cuda" else None,
        "peak_cuda_reserved_bytes": torch.cuda.max_memory_reserved() if device.type == "cuda" else None,
        "total_seconds": time.monotonic() - started, "dataset_manifest_sha256": sha256(ROOT / "datasets/manifests/development.json"),
        "checkpoint_sha256": sha256(output / "model.safetensors"), "sampled_encoder_layers_changed": changed_layers,
        "weight_samples_before": initial_samples, "weight_samples_after_last_epoch": changed,
        "versions": {name: importlib.metadata.version(name) for name in ["torch", "transformers", "tokenizers", "safetensors", "numpy"]},
        "history": history, "limitations": ["Weak labels and source/topic bias remain.", "MIL selection is a latent-instance approximation; highlighted windows are not gold attack spans.",
            "Vietnamese community, translated and weak labels require independent validation; pooled scores do not establish financial-domain quality.", "Saved checkpoint still requires full-pipeline validation calibration and test evaluation."]}
    write_json(output / "fintrust-training.json", report)
    write_json(output / "fintrust-progress.json", {"stage": "completed", "best_epoch": best_epoch, "optimizer_updates": updates, "total_seconds": report["total_seconds"]})
    print(json.dumps({"stage": "completed", "output": str(output), "best_epoch": best_epoch, "optimizer_updates": updates,
        "changed_encoder_layers": len(changed_layers), "total_seconds": report["total_seconds"]}), flush=True)


if __name__ == "__main__":
    main()
