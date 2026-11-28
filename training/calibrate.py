"""Document-level validation calibration for an explicitly selected HF checkpoint."""
import argparse
import hashlib
import json
import os
from pathlib import Path
from fintrust.settings import ROOT, Settings
from fintrust.detection.pipeline import build_pipeline
from training.train_baseline import read_split, metrics
from training.thresholds import select_operating_threshold

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--model",required=True)
    parser.add_argument("--fpr-budget",type=float,default=.01)
    args=parser.parse_args()
    if not 0<=args.fpr_budget<1: raise SystemExit("FPR budget must be in [0,1)")
    folder=Path(args.model).resolve()
    manifest_checksum=hashlib.sha256((ROOT/"datasets/manifests/development.json").read_bytes()).hexdigest()
    training=json.loads((folder/"fintrust-training.json").read_text(encoding="utf-8"))
    if training["status"]!="completed" or training["dataset_manifest_sha256"]!=manifest_checksum:
        raise SystemExit("Calibration requires the completed checkpoint's exact training dataset snapshot")
    import torch
    torch.set_num_threads(4)
    os.environ["FINTRUST_HF_MODEL"]=str(folder)
    pipeline=build_pipeline(Settings(detector="hf"))
    if not pipeline.detector: raise SystemExit("Checkpoint unavailable; check optional dependencies and labels")
    rows=read_split(ROOT,"validation")
    results=[pipeline.inspect(row["text"]) for row in rows]
    if any(r.analysis_status not in {"complete","empty_input"} for r in results):
        raise SystemExit("Validation contains incomplete analyses; fix coverage/token overflow before calibration")
    scores=[r.score for r in results];labels=[r["label"] for r in rows]
    threshold=select_operating_threshold(labels,scores,args.fpr_budget)
    report={"model_fingerprint":pipeline.detector.fingerprint,"threshold":threshold,
        "dataset_manifest_sha256":manifest_checksum,
        "selection":"maximize validation document recall within FPR budget; ties minimize false positives, then prefer cutoff nearest 0.5; never test","fpr_budget":args.fpr_budget,
        "validation":metrics(labels,scores,threshold),
        "device":str(pipeline.detector.device), "mixed_precision":pipeline.detector.amp,
        "encoder_protocol":pipeline.detector.encoder_config}
    report["by_language"]={language:metrics([row["label"] for row in rows if row["language"]==language],
        [result.score for row,result in zip(rows,results) if row["language"]==language],threshold)
        for language in sorted({row["language"] for row in rows})}
    predictions=[{"id":row["id"],"label":row["label"],"language":row["language"],
                  "source":row["source"],"score":result.score}
                 for row,result in zip(rows,results)]
    (folder/"fintrust-validation-predictions.json").write_text(
        json.dumps({"split":"validation","dataset_manifest_sha256":manifest_checksum,
                    "model_fingerprint":pipeline.detector.fingerprint,"predictions":predictions},ensure_ascii=False,indent=2),encoding="utf-8")
    (folder/"fintrust-calibration.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    print(json.dumps(report,indent=2))

if __name__=="__main__": main()
