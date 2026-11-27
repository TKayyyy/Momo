---
language:
- vi
- en
license: apache-2.0
base_model: distilbert/distilbert-base-multilingual-cased
pipeline_tag: text-classification
tags:
- prompt-injection
- fintrust
---
# FINTRUST Transformer v3-vi-resumable

**Research checkpoint. Vietnamese development gate failed; further improvements are needed.** At the shipped strict threshold, Vietnamese test recall is 0.2231 and F1 is 0.3559. Consult the per-language metrics and error report before use. Do not rely on the pooled score as evidence of Vietnamese detection quality.

Real fine-tuned multilingual DistilBERT prompt-injection content detector, with 135,326,210 parameters. Development candidate; not activated in the FINTRUST application. This model does not authorize financial transactions.

Base model: `distilbert/distilbert-base-multilingual-cased`, immutable revision `45c032ab32cc946ad88a166f7cb282f58c753c2e`. Source card and Apache-2.0 license are retained. Training data has separate source licenses and attribution, documented in the accompanying provenance records.

Dataset `public-vi-v2`: 10,000 records including 5,000 Vietnamese additions; train 7,074, validation 1,525, test 1,401. No FINTRUST-generated or translated examples. Some released upstream records are translated, templated or synthetic; weak-negative labels and source/topic-label bias remain.

## Actual training

3 epochs; 1328 AdamW updates; 1 skipped updates; best epoch 1. Seed 42, learning rate 1e-05, accumulation 16. GPU: NVIDIA GeForce RTX 3050 6GB Laptop GPU; trainer elapsed time 5801.5 seconds, including checkpoint I/O when enabled. The selected epoch checkpoint does not include all subsequent training updates. All six saved encoder layers differ from the original pretrained weights. Full history and checkpoint hashes are in `fintrust-training.json` and the verification report.

Checkpoint selection: Vietnamese validation average precision, then ROC AUC, then lower pooled BCE; never test. Initialization: {"path": "D:\\Momo\\models\\checkpoints\\fintrust-distilmbert-v2", "sha256": "23c5a350a1d4531ada421a0e49799fb1448e3bd96578c0bbfd2b36eb6150013c", "parent_dataset_manifest_sha256": "a19ef9f0e7592fbf9234f22d496238cbb6d20d3b1e93b637a030e9c90f48f367"}. Label smoothing: 0.05. Language-label balancing: {"method": "clipped inverse language-label frequency, global mean normalized to one", "requested_vietnamese_mass": 0.6, "raw_weight_cap": 4.0, "cells": {"en:0": {"count": 1636, "weight": 0.4700593076362133, "effective_mass": 0.10871035161052374}, "en:1": {"count": 100, "weight": 4.3484140644209495, "effective_mass": 0.06147037128104254}, "und:0": {"count": 112, "weight": 4.3484140644209495, "effective_mass": 0.06884681583476765}, "und:1": {"count": 1644, "weight": 0.4677719144117062, "effective_mass": 0.10871035161052375}, "vi:0": {"count": 2886, "weight": 0.7993939992649114, "effective_mass": 0.3261310548315711}, "vi:1": {"count": 696, "weight": 3.3147285659174344, "effective_mass": 0.3261310548315711}}, "statistics_from": "train only", "resampled": false, "labels_changed": false}. These statistics and weights use train only; all original rows and labels remain unchanged.

Hard-max MIL selects one window per document for cross-entropy. Case-preserving NFKC; 256-token windows, overlap 64, maximum malicious window probability plus bounded encoded views. Labels: 0 BENIGN, 1 MALICIOUS. Keep the FINTRUST encoder and calibration JSON files with the tokenizer and weights.

## Measured development results

Validation-only threshold: 0.9780622124671936. Test: TP 397, FP 5, FN 111, TN 888; precision 0.9876, recall 0.7815, F1 0.8725, FPR 0.0056; 0 abstentions.

Vietnamese test subset: {"n": 647, "tp": 29, "fp": 4, "fn": 101, "tn": 513, "precision": 0.8788, "recall": 0.2231, "f1": 0.3559, "fpr": 0.0077, "fnr": 0.7769, "abstentions": 0}.

Latency milliseconds on the recorded GPU: {"p50": 20.13, "p95": 153.3}. These are development measurements, not production or independently annotated Vietnamese finance results. CPU float32 and GPU fp16 scores can differ near the threshold. No test labels, weights or threshold were modified after the test evaluation.

## Usage

Use the accompanying `predict.py` and `runtime/` with the complete `model/` folder. In a source checkout use `scripts/predict_transformer.py --model models/checkpoints/fintrust-distilmbert-v3-vi-resumable --text "your text"`. The script loads local safetensors without remote code or an API key, preserves the evaluated long-document pipeline and emits BENIGN, SUSPICIOUS or ABSTAIN.

A default single-window Hugging Face pipeline with truncation does not reproduce this document-level evaluation. Evidence spans are suggestions, not independently labeled attack spans. Keep authorization, parameter provenance and transaction approval in separate deterministic controls. Independent domain annotation, unseen-source testing and adaptive-attack evaluation are still needed.
