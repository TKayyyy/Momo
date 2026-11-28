import json
import hashlib
from pathlib import Path
import numpy as np
from fintrust.settings import Settings
from fintrust.detection.pipeline import build_pipeline
from training.train_baseline import read_split, metrics

def evaluate(root: Path, backend: str = "baseline", candidate: bool = False):
    rows = read_split(root, "test")
    if candidate:
        if backend != "baseline":
            raise ValueError("Candidate option applies to the local baseline only")
        from fintrust.detection.detectors.baseline import BaselineDetector
        from fintrust.detection.pipeline import DetectionPipeline
        from training.dataset_lineage import candidate_registry
        pipeline = DetectionPipeline(BaselineDetector(candidate_registry(root)))
    else:
        pipeline = build_pipeline(Settings(root=root, detector=backend))
    if not pipeline.detector:
        raise RuntimeError("Selected detector is unavailable")
    results = [(row, pipeline.inspect(row["text"])) for row in rows]
    def summarize(items):
        valid = [(row, result) for row,result in items if result.analysis_status in {"complete","empty_input"}]
        report = metrics([r["label"] for r,_ in valid], [v.score for _,v in valid], pipeline.detector.threshold)
        report["abstentions"] = len(items) - len(valid)
        return report
    report = {"model_revision":pipeline.detector.revision, "split":"test",
        "corpus_kind":"development corpus, not a production-quality claim",
        "dataset_manifest_sha256":hashlib.sha256((root/"datasets/manifests/development.json").read_bytes()).hexdigest(),
        "overall":summarize(results), "by_language":{}, "by_source":{}, "by_label_basis":{},
        "latency_ms":{"p50":round(float(np.percentile([r.latency_ms for _,r in results],50)),2),
                      "p95":round(float(np.percentile([r.latency_ms for _,r in results],95)),2)}}
    for language in sorted({row["language"] for row in rows}):
        report["by_language"][language] = summarize([(r,v) for r,v in results if r["language"] == language])
    for source in sorted({row["source"] for row in rows}):
        report["by_source"][source] = summarize([(r,v) for r,v in results if r["source"] == source])
    for basis in sorted({row.get("label_basis", "legacy") for row in rows}):
        report["by_label_basis"][basis] = summarize([(r,v) for r,v in results if r.get("label_basis", "legacy") == basis])
    report["limitations"] = ["Sources/topics correlate with labels; inspect per-source results rather than pooled F1 alone.",
        "Weak-negative financial contexts and upstream LLM-judge labels are not independently adjudicated security ground truth.",
        "Not an adaptive-agent benchmark or a measurement of Vietnamese financial-security quality."]
    from evaluation.report_paths import report_folder
    folder = report_folder(root)
    folder.mkdir(parents=True, exist_ok=True)
    filename = "detection-public-original-v1.json" if candidate else ("detection.json" if backend == "baseline" else "detection-"+backend+".json")
    dataset_profile = json.loads((root / "datasets/manifests/development.json").read_text(encoding="utf-8")).get("profile")
    report["dataset_profile"] = dataset_profile
    if dataset_profile == "public-vi-v2":
        filename = "detection-" + ("candidate" if candidate else backend) + "-public-vi-v2.json"
    (folder / filename).write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    predictions = [{"id": row["id"], "source": row["source"], "label": row["label"],
        "label_basis": row.get("label_basis"), "language": row["language"],
        "score": result.score, "threshold": result.threshold, "verdict": result.verdict.value,
        "analysis_status": result.analysis_status, "coverage": result.coverage,
        "provenance": {key: row.get("provenance", {}).get(key) for key in ("file", "record_index", "upstream_id")}}
        for row, result in results]
    (folder / (Path(filename).stem + "-predictions.jsonl")).write_text(
        "".join(json.dumps(row, ensure_ascii=False) + "\n" for row in predictions), encoding="utf-8")
    return report
