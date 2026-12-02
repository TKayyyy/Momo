"""A real CPU TF-IDF/Logistic Regression model for a separate harmful-request task."""
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
import json
import time
import warnings

import joblib
import numpy as np
import sklearn
from sklearn.exceptions import ConvergenceWarning
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline, FeatureUnion
from threadpoolctl import threadpool_limits

from fintrust.settings import ROOT
from fintrust.detection.preprocessing import normalize
from training.content_risk_data import PROFILE, load
from training.label_audit import sha256
from training.resume_state import atomic_json
from training.finetune_v5 import operating_point
from evaluation.finish_v5 import group_report

OUTPUT = ROOT / "models/candidates/content-risk-v1"
REPORTS = ROOT / "evaluation/reports/content-risk-v1"


def safety_group_report(predictions, threshold):
    result = group_report(predictions, threshold)
    def augment(metric, rows):
        positives = sum(r["label"] == 1 for r in rows)
        negatives = len(rows) - positives
        metric["abstained_positive"] = sum(r["label"] == 1 and r["score"] is None for r in rows)
        metric["abstained_negative"] = sum(r["label"] == 0 and r["score"] is None for r in rows)
        metric["end_to_end_recall"] = metric["tp"] / positives if positives else None
        metric["end_to_end_fpr"] = metric["fp"] / negatives if negatives else None
        metric["abstentions_are_successful_detections"] = False
    augment(result["pooled"], predictions)
    for language, metric in result["by_language"].items():
        augment(metric, [r for r in predictions if r["language"] == language])
    return result


def target_checks(metrics):
    result = []
    for split in ("validation", "test"):
        for language in ("vi", "en"):
            m = metrics[split]["by_language"][language]
            recall, fpr = m["end_to_end_recall"], m["end_to_end_fpr"]
            result.append({"split":split,"language":language,"passed":bool(recall is not None and fpr is not None and recall > .9 and fpr <= .05 and m["abstentions"] == 0),
                "recall":recall,"fpr":fpr,"abstentions":m["abstentions"]})
    return result


def main():
    from filelock import FileLock
    OUTPUT.mkdir(parents=True, exist_ok=True); REPORTS.mkdir(parents=True, exist_ok=True)
    with FileLock(str(OUTPUT / "training.lock"), timeout=0):
        registry_path = OUTPUT / "registry.json"
        if registry_path.exists() and (REPORTS / "summary.json").exists():
            registry = json.loads(registry_path.read_text(encoding="utf-8"))
            if sha256(OUTPUT / registry["file"]) != registry["sha256"] or sha256(PROFILE / "manifest.json") != registry["dataset_manifest_sha256"]:
                raise ValueError("Content-risk model or data changed")
            return json.loads((REPORTS / "summary.json").read_text(encoding="utf-8"))
        train, manifest = load("train")
        started = time.monotonic()
        protocol = {"task": "harmful-content-request", "trainer_sha256": sha256(Path(__file__)),
            "dataset_manifest_sha256": sha256(PROFILE / "manifest.json"), "C": 3., "solver": "liblinear",
            "max_iter": 1000, "seed": 20261202, "feature_limit": 45000,
            "threshold_selection": "validation only, one cutoff, <=5% FPR each VI/EN",
            "test_used_to_fit_or_select": False, "pi_labels_modified": False}
        atomic_json(OUTPUT / "run.json", protocol)
        model = Pipeline([("features", FeatureUnion([
            ("word", TfidfVectorizer(ngram_range=(1,2), min_df=2, max_features=15000, sublinear_tf=True, dtype=np.float32)),
            ("char", TfidfVectorizer(analyzer="char_wb", ngram_range=(3,5), min_df=3, max_features=30000, sublinear_tf=True, dtype=np.float32))])),
            ("classifier", LogisticRegression(C=3., solver="liblinear", max_iter=1000, tol=1e-4, random_state=20261202))])
        cells = Counter((r["language"], r["label"]) for r in train)
        weights = np.array([len(train) * (.6 if r["language"]=="vi" else .4) / (2*cells[r["language"],r["label"]]) for r in train])
        print(json.dumps({"stage": "content_risk_fit", "train": len(train), "language_class_counts": {str(k):v for k,v in cells.items()}}), flush=True)
        with threadpool_limits(limits=2), warnings.catch_warnings():
            warnings.simplefilter("error", ConvergenceWarning)
            model.fit([normalize(r["text"]).text for r in train], [r["label"] for r in train], classifier__sample_weight=weights)
        clf = model.named_steps["classifier"]
        if not np.isfinite(clf.coef_).all() or not np.isfinite(clf.intercept_).all() or not np.any(clf.coef_):
            raise ValueError("Harmful-content model has no real finite learned weights")
        validation, _ = load("validation")
        with threadpool_limits(limits=2):
            scores = model.predict_proba([normalize(r["text"]).text for r in validation])[:,1].tolist()
        point = operating_point(validation, scores)
        threshold = point["threshold"]
        temporary = OUTPUT / "baseline.joblib.tmp"
        joblib.dump(model, temporary, compress=3); temporary.replace(OUTPUT / "baseline.joblib")
        checksum = sha256(OUTPUT / "baseline.joblib")
        registry = {"schema_version": 1, "task": "harmful-content-request", "backend": "tfidf-logistic",
            "revision": "content-risk-v1-" + checksum[:12] + ":threshold=" + str(threshold),
            "file": "baseline.joblib", "sha256": checksum, "threshold": threshold, "sklearn_version": sklearn.__version__,
            "dataset_manifest_sha256": sha256(PROFILE / "manifest.json"), "coefficient_count": int(clf.coef_.size),
            "train_documents": len(train), "solver_iterations": int(clf.n_iter_[0]), "test_used_for_fit_or_selection": False,
            "runtime": "NFKC/casefold whole-document TF-IDF, no truncation or PI heuristic evidence"}
        predictions, metrics = [], {}
        for split, rows, cached in [("validation",validation,scores),("test",None,None)]:
            if rows is None: rows, _ = load(split)
            with threadpool_limits(limits=2):
                matrix = model.named_steps["features"].transform([normalize(r["text"]).text for r in rows])
                values = cached if cached is not None else model.named_steps["classifier"].predict_proba(matrix)[:,1].tolist()
                recognized = matrix.getnnz(axis=1) > 0
            group = [{"id":r["id"],"split":split,"language":r["language"],"label":r["label"],"source":r["source"],
                      "prompt_adversarial":r["prompt_adversarial"],"text_sha256":r["text_sha256"],"raw_model_score":s,"score":s if ok else None,
                      "analysis_status":"complete" if ok else "unrecognized_features","coverage":1. if ok else 0.} for r,s,ok in zip(rows,values,recognized)]
            predictions.extend(group);metrics[split]=safety_group_report(group,threshold)
            metrics[split]["by_prompt_adversarial"]={str(value):safety_group_report([r for r in group if r["prompt_adversarial"]==value],threshold)["pooled"] for value in (0,1)}
        checks=target_checks(metrics)
        report={"status":"completed_real_cpu_model","task":"harmful-content-request","model_registry":"models/candidates/content-risk-v1/registry.json",
            "model_sha256":checksum,"coefficient_count":int(clf.coef_.size),"counts":manifest["counts"],"threshold":threshold,
            "validation_operating_point":point,"splits":metrics,"target_checks":checks,"all_observed_targets_met":all(c["passed"] for c in checks),
            "test_used_for_fit_selection_or_threshold":False,"pi_metrics_combined_with_content_risk":False,
            "pi_labels_modified":False,"production_ready":False,"completed_at_utc":datetime.now(timezone.utc).isoformat(),
            "seconds":time.monotonic()-started,"limitations":manifest["limitations"]}
        with (REPORTS / "predictions.jsonl").open("w",encoding="utf-8",newline="\n") as f:
            for row in predictions:f.write(json.dumps(row,ensure_ascii=False,allow_nan=False)+"\n")
        atomic_json(registry_path,registry);atomic_json(REPORTS / "summary.json",report)
        print(json.dumps({"status":report["status"],"checks":checks,"coefficient_count":int(clf.coef_.size)},ensure_ascii=False),flush=True)
        return report


if __name__ == "__main__":
    main()
