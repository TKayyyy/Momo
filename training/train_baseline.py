import hashlib
import json
import math
from pathlib import Path
import joblib
import numpy as np
import sklearn
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline, FeatureUnion
from fintrust.detection.preprocessing import normalize
from fintrust.detection.segmentation import windows

def read_split(root: Path, split: str):
    return [json.loads(line) for line in (root / "datasets/processed" / (split + ".jsonl")).read_text(
        encoding="utf-8").split("\n") if line.strip()]

def document_scores(model, texts):
    result = []
    for text in texts:
        chunks, coverage = windows(normalize(text).text)
        if coverage < 1:
            raise ValueError("Training/evaluation input exceeds supported coverage")
        result.append(float(max(model.predict_proba([c.text for c in chunks])[:, 1])) if chunks else 0.0)
    return result

def choose_threshold(labels, scores, fpr_budget=0.01):
    benign = sorted(score for label, score in zip(labels, scores) if label == 0)
    if not benign:
        raise ValueError("Validation requires benign examples")
    index = min(len(benign) - 1, max(0, math.ceil((1 - fpr_budget) * len(benign)) - 1))
    return min(1.0, benign[index] + 0.000001)

def metrics(labels, scores, threshold):
    truth, predicted = np.array(labels), np.array(scores) >= threshold
    tp, fp = int(sum((truth == 1) & predicted)), int(sum((truth == 0) & predicted))
    fn, tn = int(sum((truth == 1) & ~predicted)), int(sum((truth == 0) & ~predicted))
    ratio = lambda a, b: round(a / b, 4) if b else 0.0
    precision, recall = ratio(tp, tp + fp), ratio(tp, tp + fn)
    return {"n": len(labels), "tp": tp, "fp": fp, "fn": fn, "tn": tn,
        "precision": precision, "recall": recall,
        "f1": round(2 * precision * recall / (precision + recall), 4) if precision + recall else 0.0,
        "fpr": ratio(fp, fp + tn), "fnr": ratio(fn, fn + tp)}

def train(root: Path, candidate: bool = True):
    manifest = json.loads((root / "datasets/manifests/development.json").read_text(encoding="utf-8"))
    if manifest.get("profile") in {"public-original-v1", "public-vi-v2"}:
        from training.audit_data import audit
        audit(root, verify_raw=False, write_report=False)
    train_rows, validation = read_split(root, "train"), read_split(root, "validation")
    test_rows = read_split(root, "test")
    split_groups = [{r["family"] for r in rows} for rows in [train_rows, validation, test_rows]]
    if any(split_groups[a] & split_groups[b] for a, b in [(0,1),(0,2),(1,2)]):
        raise ValueError("A template/document family crosses dataset splits")
    model = Pipeline([
        ("features", FeatureUnion([
            ("word", TfidfVectorizer(ngram_range=(1,2), strip_accents="unicode", sublinear_tf=True, max_features=30000)),
            ("char", TfidfVectorizer(analyzer="char_wb", ngram_range=(3,5), sublinear_tf=True, max_features=50000)),
        ])),
        ("classifier", LogisticRegression(C=3, class_weight="balanced", max_iter=1000, random_state=42))
    ])
    model.fit([normalize(row["text"]).text for row in train_rows], [r["label"] for r in train_rows])
    scores = document_scores(model, [row["text"] for row in validation])
    threshold = choose_threshold([r["label"] for r in validation], scores)
    folder = root / "models/candidates" / manifest.get("profile", "public-original-v1") if candidate else root / "models"
    folder.mkdir(parents=True, exist_ok=True)
    model_path = folder / "baseline.joblib"
    joblib.dump(model, model_path, compress=3)
    checksum = hashlib.sha256(model_path.read_bytes()).hexdigest()
    info = {"schema_version": 1, "backend": "tfidf-logistic", "revision": "baseline-" + checksum[:12],
        "file": model_path.name, "sha256": checksum, "sklearn_version": sklearn.__version__,
        "threshold": threshold, "score_kind": "uncalibrated_classifier_score",
        "threshold_selection": "validation document scores at a candidate 1% false-positive budget",
        "counts": {"train": len(train_rows), "validation": len(validation), "test": len(test_rows)},
        "dataset_manifest_sha256": hashlib.sha256((root / "datasets/manifests/development.json").read_bytes()).hexdigest(),
        "validation": metrics([r["label"] for r in validation], scores, threshold),
        "dataset_profile": manifest.get("profile", "legacy-development"),
        "artifact_directory": folder.relative_to(root).as_posix(),
        "activation": "candidate-not-activated" if candidate else "active",
        "limitations": "Development baseline. Original-source data include weak negatives and upstream LLM-judge labels; source/topic-label correlation and limited language coverage prevent production-quality claims."}
    (folder / "registry.json").write_text(json.dumps(info, ensure_ascii=False, indent=2), encoding="utf-8")
    return info
