"""Real, resumable hard-negative replay over the selected v6 neural weights."""
import argparse
from collections import Counter
from datetime import datetime, timezone
import gc
import hashlib
import importlib.metadata
import json
import math
from pathlib import Path
import shutil
import time
import zipfile

import numpy as np
from fintrust.settings import ROOT
from fintrust.detection.calibrated import FEATURES, features, probability
from training.prepare_v7 import PROFILE, load
from training.label_audit import read_jsonl, sha256, text_hash
from training.finetune_v6 import encode, encoder_samples, tensor_digest
from training.finetune_v5 import operating_point, stratified_subset
from training.finetune_v4 import score_documents, select_documents
from training.finetune_detector import window_batches
from training.resume_state import atomic_json, save_snapshot, load_snapshot, capture_rng, restore_rng
from training.train_baseline import metrics

CONFIG=ROOT/"configs/training-v7.json"


def weights(rows, scores, cfg):
    """Only TRAIN scores and metadata affect the weighted training loss."""
    if len(rows)!=len(scores) or any(not math.isfinite(s) or not 0<=s<=1 for s in scores):
        raise ValueError("Incomplete training-only mining scores")
    origins=Counter((r["language"],r["label"],r["source"]) for r in rows)
    source_counts=Counter((language,label) for language,label,_ in origins)
    values=[]
    for row,score in zip(rows,scores):
        language,label,source=row["language"],row["label"],row["source"]
        mass=cfg["language_mass"][language]*(cfg["benign_mass"] if label==0 else 1-cfg["benign_mass"])
        base=len(rows)*mass/(source_counts[language,label]*origins[language,label,source])
        hardness=1+cfg["hard_negative_strength"]*score if label==0 else 1+cfg["hard_positive_strength"]*(1-score)
        values.append(min(cfg["weight_cap"],base*hardness))
    values=np.array(values,dtype=float);values/=values.mean()
    cells={}
    for key in sorted({(r["language"],r["label"]) for r in rows}):
        mask=np.array([(r["language"],r["label"])==key for r in rows])
        cells[str(key)]={"n":int(mask.sum()),"loss_mass":float(values[mask].sum()/values.sum())}
    return values,{"method":"clipped language/class/source balance times training-only neural hardness; mean normalized",
        "training_only":True,"replacement_sampling":False,"cells":cells,
        "hard_negative_training_documents":sum(r["label"]==0 and s>=.5 for r,s in zip(rows,scores))}


def fit_head(rows,scores,cfg):
    from sklearn.preprocessing import StandardScaler
    from sklearn.linear_model import LogisticRegression
    from threadpoolctl import threadpool_limits
    x=np.array([features(s,r["text"]) for r,s in zip(rows,scores)])
    # Gold language balances fit loss only; runtime infers language from text.
    cells=Counter((r["language"],r["label"]) for r in rows)
    w=np.array([len(rows)*cfg["language_mass"][r["language"]]/(2*cells[r["language"],r["label"]]) for r in rows])
    w=np.minimum(w,16.);w/=w.mean()
    with threadpool_limits(limits=1):
        scaler=StandardScaler().fit(x[:,:5])
        classifier=LogisticRegression(C=cfg["calibration_logistic_C"],max_iter=2000,random_state=cfg["seed"])
        classifier.fit(scaler.transform(x[:,:5]),[r["label"] for r in rows],sample_weight=w)
    head={"features":FEATURES,"mean":[*scaler.mean_.tolist(),0.],"scale":[*scaler.scale_.tolist(),1.],
        "coef":[*classifier.coef_[0].tolist(),0.],"intercept":float(classifier.intercept_[0]),
        "model_fingerprint":"pending-runtime-verification","fit_split":"v7-calibration-only",
        "fit_count":len(rows),"gold_language_runtime_feature":False,"test_used_to_fit":False}
    predicted=[probability(list(v),head) for v in x]
    expected=classifier.predict_proba(scaler.transform(x[:,:5]))[:,1]
    if not np.allclose(predicted,expected,rtol=0,atol=1e-10):raise ValueError("Portable learned head mismatch")
    point=operating_point(rows,predicted)
    head.update(threshold=point["threshold"],operating_point=point)
    return head


def assessment(populations,raw_scores,head):
    from sklearn.metrics import average_precision_score
    groups={};recalls=[];fprs=[];aps=[];losses=[]
    for name,rows in populations.items():
        scores=[probability(features(s,r["text"]),head) for r,s in zip(rows,raw_scores[name])]
        groups[name]={}
        for language in ("vi","en"):
            pairs=[(r["label"],s) for r,s in zip(rows,scores) if r["language"]==language]
            if {p[0] for p in pairs}!={0,1}:raise ValueError("Development must contain both classes per language")
            y,p=zip(*pairs);m=metrics(y,p,head["threshold"])
            m["average_precision"]=float(average_precision_score(y,p));groups[name][language]=m
            recalls.append(m["tp"]/(m["tp"]+m["fn"]));fprs.append(m["fp"]/(m["fp"]+m["tn"]));aps.append(m["average_precision"])
        losses.extend(-math.log(max(1e-7,s if r["label"] else 1-s)) for r,s in zip(rows,scores))
    violations=[max(0.,fpr-.05) for fpr in fprs]
    return {"criterion":[-max(violations),-sum(violations),min(recalls),sum(recalls)/len(recalls),min(aps),-float(np.mean(losses))],
        "populations":groups,"threshold":head["threshold"],"selection_split":"original validation and v7 development only"}


def train(pilot=False):
    import torch
    import torch.nn.functional as F
    from transformers import AutoModelForSequenceClassification,AutoTokenizer,get_linear_schedule_with_warmup,set_seed
    from filelock import FileLock
    cfg=json.loads(CONFIG.read_text(encoding="utf-8"));initial=ROOT/cfg["initialization"]
    if cfg["effective_batch"]%cfg["batch_size"] or cfg["calibration_fpr_budget"]!=.05:
        raise ValueError("Protocol requires divisible accumulation and the fixed 5% CAL FPR budget")
    output=ROOT/"models/checkpoints"/("fintrust-mdeberta-v7-pilot" if pilot else "fintrust-mdeberta-v7")
    output.mkdir(parents=True,exist_ok=True)
    with FileLock(str(output/"training.lock"),timeout=0):
        populations,manifest=load()
        validation=read_jsonl(ROOT/"datasets/processed/validation.jsonl")
        if pilot:
            for name,limit in (("train",128),("calibration",128),("development",96)):
                populations[name]=stratified_subset(populations[name],limit,cfg["seed"])
            validation=stratified_subset(validation,96,cfg["seed"])
        training=populations["train"];calibration=populations["calibration"]
        development={"v7-development":populations["development"],"original-validation":validation}
        original=json.loads((initial/"fintrust-training.json").read_text(encoding="utf-8"))
        if sha256(initial/"model.safetensors")!=original["checkpoint_sha256"]:raise ValueError("Real v6 initialization changed")
        helpers=["training/finetune_v7.py","training/prepare_v7.py","training/finetune_v6.py","training/finetune_v5.py",
            "training/finetune_v4.py","training/finetune_detector.py","training/resume_state.py",
            "training/label_audit.py","training/train_baseline.py","training/prepare_v6.py","training/prepare_v5.py",
            "src/fintrust/detection/calibrated.py","src/fintrust/detection/fusion.py","src/fintrust/detection/token_windows.py",
            "src/fintrust/detection/pipeline.py","src/fintrust/detection/preprocessing.py","src/fintrust/detection/detectors/local_model.py"]
        spec={"pilot":pilot,"config_sha256":sha256(CONFIG),"manifest_sha256":sha256(PROFILE/"manifest.json"),
            "initial_weights_sha256":original["checkpoint_sha256"],"code_sha256":{p:sha256(ROOT/p) for p in helpers},
            "versions":{p:importlib.metadata.version(p) for p in ("torch","transformers","scikit-learn","numpy","langid")},
            "ids_sha256":{name:text_hash(json.dumps([r["id"] for r in rows])) for name,rows in {**populations,"original-validation":validation}.items()},
            "test_used_to_fit_select_or_set_cutoff":False}
        fingerprint=text_hash(json.dumps(spec,sort_keys=True));run_path=output/"fintrust-run.json"
        if run_path.exists() and json.loads(run_path.read_text(encoding="utf-8"))["run_fingerprint"]!=fingerprint:
            raise ValueError("V7 inputs changed; refuse resume")
        atomic_json(run_path,{**spec,"run_fingerprint":fingerprint})
        done=output/"fintrust-training.json"
        if done.exists():
            report=json.loads(done.read_text(encoding="utf-8"))
            if sha256(output/"model.safetensors")!=report["checkpoint_sha256"]:raise ValueError("Completed weights changed")
            return report
        if not torch.cuda.is_available() or not torch.cuda.is_bf16_supported():raise RuntimeError("Real CUDA BF16 required")
        if shutil.disk_usage(ROOT).free<12*1024**3:raise RuntimeError("Insufficient space for recoverable snapshots")
        archive=output/"training-source.zip"
        if not archive.exists():
            with zipfile.ZipFile(archive,"w",zipfile.ZIP_DEFLATED) as z:
                sources=sorted({p for folder in (ROOT/"training",ROOT/"evaluation",ROOT/"src/fintrust") for p in folder.rglob("*.py")})
                sources.extend(ROOT/name for name in ["configs/training-v7.json","datasets/profiles/v7-hard-negatives/manifest.json",
                    "research/v7-protocol.json","requirements-v6.lock","requirements-v6-inference.lock","docs/training.md","LICENSE"])
                for path in sources:z.write(path,path.relative_to(ROOT).as_posix())
                z.writestr("run.json",json.dumps(spec,ensure_ascii=False,indent=2))
        torch.set_num_threads(4);set_seed(cfg["seed"])
        tokenizer=AutoTokenizer.from_pretrained(initial,local_files_only=True,trust_remote_code=False,use_fast=True)
        tokenizer.model_max_length=10**9
        print(json.dumps({"stage":"v7_tokenizing","counts":{k:len(v) for k,v in populations.items()},"pilot":pilot}),flush=True)
        docs=encode(training,tokenizer,cfg);cal_docs=encode(calibration,tokenizer,cfg)
        dev_docs={name:encode(rows,tokenizer,cfg) for name,rows in development.items()}
        model=AutoModelForSequenceClassification.from_pretrained(initial,local_files_only=True,trust_remote_code=False,use_safetensors=True).to("cuda")
        for p in model.parameters():p.requires_grad_(False)
        first_layer=len(model.deberta.encoder.layer)-cfg["train_last_encoder_layers"]
        for layer in model.deberta.encoder.layer[first_layer:]:
            for p in layer.parameters():p.requires_grad_(True)
        for name,p in model.named_parameters():
            if name.startswith(("classifier.","pooler.")):p.requires_grad_(True)
        model.gradient_checkpointing_enable(gradient_checkpointing_kwargs={"use_reentrant":False})
        samples=encoder_samples(model);embedding_sha=tensor_digest(model.deberta.embeddings.word_embeddings.weight)
        mining=output/"fintrust-mining.json"
        if mining.exists():
            mined=json.loads(mining.read_text(encoding="utf-8"))
            if mined["run_fingerprint"]!=fingerprint or mined["ids"]!=[r["id"] for r in training]:raise ValueError("Training-only mining changed")
            scores=mined["scores"]
        else:
            print(json.dumps({"stage":"v7_train_only_mining","documents":len(docs)}),flush=True)
            scores=score_documents(model,docs,tokenizer,"cuda",cfg["inference_batch_size"],False)
            atomic_json(mining,{"run_fingerprint":fingerprint,"ids":[r["id"] for r in training],"scores":scores,
                "source":"initial v6 raw neural FP32; training only","test_or_development_used":False})
        sample_weights,weight_report=weights(training,scores,cfg)
        trainable=[p for p in model.parameters() if p.requires_grad]
        groups=[{"params":[p for n,p in model.named_parameters() if p.requires_grad and n.startswith("deberta.")],"lr":cfg["learning_rate"]},
            {"params":[p for n,p in model.named_parameters() if p.requires_grad and not n.startswith("deberta.")],"lr":cfg["classifier_learning_rate"]}]
        optimizer=torch.optim.AdamW(groups,weight_decay=cfg["weight_decay"])
        epochs=1 if pilot else cfg["epochs"]
        expected=math.ceil(len(training)/cfg["effective_batch"])*epochs
        scheduler=get_linear_schedule_with_warmup(optimizer,math.ceil(expected*cfg["warmup_fraction"]),expected)
        updates,epoch0,position0,resume_count=0,1,0,0
        history=[];best=None;best_epoch=None;seen=set();before=0.
        state,_=load_snapshot(output,fingerprint)
        if state is not None:
            model.load_state_dict(state["model"]);optimizer.load_state_dict(state["optimizer"]);scheduler.load_state_dict(state["scheduler"])
            for item in optimizer.state.values():
                for key,value in item.items():
                    if torch.is_tensor(value):item[key]=value.to("cuda")
            updates,epoch0,position0=state["updates"],state["epoch"],state["position"]
            history,best,best_epoch=state["history"],state["best"],state["best_epoch"]
            seen=set(state["seen"]);before=state["seconds"];resume_count=state["resume_count"]+1
            restore_rng(state["rng"])
        elif any((output/"resume").glob("state-*")):raise ValueError("No verified v7 snapshot; refuse restart")
        del state
        started=time.monotonic();torch.cuda.reset_peak_memory_stats()
        def assess_epoch(epoch):
            head=fit_head(calibration,score_documents(model,cal_docs,tokenizer,"cuda",cfg["inference_batch_size"],False),cfg)
            raw={name:score_documents(model,documents,tokenizer,"cuda",cfg["inference_batch_size"],False) for name,documents in dev_docs.items()}
            return assessment(development,raw,head),head
        def save(epoch,position):
            save_snapshot(output,{"model":model.state_dict(),"optimizer":optimizer.state_dict(),"scheduler":scheduler.state_dict(),
                "rng":capture_rng(),"updates":updates,"epoch":epoch,"position":position,"history":history,"best":best,
                "best_epoch":best_epoch,"seen":sorted(seen),"seconds":before+time.monotonic()-started,"resume_count":resume_count},fingerprint)
        if best is None:
            point,head=assess_epoch(0);best=point["criterion"];best_epoch=0;history.append({"epoch":0,**point})
            folder=output/"best/epoch-0";model.save_pretrained(folder,safe_serialization=True);atomic_json(folder/"head.json",head)
            print(json.dumps({"stage":"v7_epoch0_control",**point}),flush=True)
        optimizer.zero_grad(set_to_none=True)
        for epoch in range(epoch0,epochs+1):
            order=torch.randperm(len(training),generator=torch.Generator().manual_seed(cfg["seed"]+epoch)).tolist()
            start=position0 if epoch==epoch0 else 0
            if start%cfg["effective_batch"]:raise ValueError("Invalid v7 resume boundary")
            for position in range(start,len(order),cfg["batch_size"]):
                ids=order[position:position+cfg["batch_size"]]
                selected=select_documents(model,[docs[i] for i in ids],tokenizer,"cuda",cfg["inference_batch_size"],False)
                _,batch=next(window_batches(tokenizer,selected,"cuda",len(selected)))
                y=torch.tensor([training[i]["label"] for i in ids],device="cuda")
                w=torch.tensor(sample_weights[ids],dtype=torch.float32,device="cuda")
                model.train();denominator=min(cfg["effective_batch"],len(order)-(position//cfg["effective_batch"])*cfg["effective_batch"])
                with torch.autocast("cuda",dtype=torch.bfloat16):
                    loss=(F.cross_entropy(model(**batch).logits.float(),y,reduction="none",label_smoothing=cfg["label_smoothing"])*w).sum()/denominator
                if not torch.isfinite(loss):raise ValueError("Non-finite real loss")
                loss.backward();seen.update(training[i]["id"] for i in ids)
                end=min(len(order),position+cfg["batch_size"])
                if end%cfg["effective_batch"]==0 or end==len(order):
                    norm=torch.nn.utils.clip_grad_norm_(trainable,1.)
                    if not torch.isfinite(norm):raise ValueError("Non-finite BF16 gradients")
                    optimizer.step();scheduler.step();optimizer.zero_grad(set_to_none=True);updates+=1
                    if updates%cfg["snapshot_updates"]==0 and end<len(order):save(epoch,end)
                    if updates%25==0 or end==len(order):
                        progress={"stage":"training","epoch":epoch,"document":end,"documents_per_epoch":len(order),"updates":updates,"expected_updates":expected}
                        atomic_json(output/"fintrust-progress.json",progress);print(json.dumps(progress),flush=True)
            point,head=assess_epoch(epoch);history.append({"epoch":epoch,**point})
            if tuple(point["criterion"])>tuple(best):
                best,best_epoch=point["criterion"],epoch
                folder=output/"best"/f"epoch-{epoch}";model.save_pretrained(folder,safe_serialization=True);atomic_json(folder/"head.json",head)
            save(epoch+1,0)
            print(json.dumps({"stage":"v7_validation","epoch":epoch,"best_epoch":best_epoch,**point}),flush=True)
        changed=[n for n,v in encoder_samples(model).items() if v!=samples[n]]
        if updates!=expected or len(changed)!=cfg["train_last_encoder_layers"]:raise ValueError("Real v7 updates not verified")
        if tensor_digest(model.deberta.embeddings.word_embeddings.weight)!=embedding_sha:raise ValueError("Frozen embeddings changed")
        if any(not torch.isfinite(p).all().item() for p in model.parameters()):raise ValueError("Non-finite trained weights")
        parameter_count=sum(p.numel() for p in model.parameters());trainable_count=sum(p.numel() for p in trainable)
        peak=torch.cuda.max_memory_allocated()
        for name in ["model.safetensors","config.json"]:shutil.copy2(output/"best"/f"epoch-{best_epoch}"/name,output/name)
        for name in ["fintrust-encoder.json","fintrust-source.json","SOURCE_MODEL_CARD.md"]:shutil.copy2(initial/name,output/name)
        tokenizer.model_max_length=512;tokenizer.save_pretrained(output)
        atomic_json(output/"fintrust-score-calibration.json",json.loads((output/"best"/f"epoch-{best_epoch}"/"head.json").read_text(encoding="utf-8")))
        del model,optimizer,scheduler,groups,trainable,docs,cal_docs,dev_docs
        gc.collect();torch.cuda.empty_cache()
        from fintrust.detection.detectors.local_model import HuggingFaceDetector
        from fintrust.detection.pipeline import DetectionPipeline
        import os
        names=("FINTRUST_HF_MODEL","FINTRUST_HF_DEVICE","FINTRUST_HF_FP16","FINTRUST_HF_THRESHOLD")
        previous={n:os.environ.get(n) for n in names}
        try:
            os.environ.update(FINTRUST_HF_MODEL=str(output),FINTRUST_HF_DEVICE="cuda",FINTRUST_HF_FP16="false",FINTRUST_HF_THRESHOLD="0.5")
            detector=HuggingFaceDetector()
        finally:
            for n,value in previous.items():
                if value is None:os.environ.pop(n,None)
                else:os.environ[n]=value
        pipeline=DetectionPipeline(detector);raw=[]
        for row in calibration:
            result=pipeline.inspect(row["text"])
            if result.score is None or result.analysis_status!="complete" or result.coverage!=1:raise ValueError("Final runtime CAL incomplete")
            raw.append(result.score)
        head=fit_head(calibration,raw,cfg);head["model_fingerprint"]=detector.fingerprint
        atomic_json(output/"fintrust-score-calibration.json",head)
        selected_changed=[n for n,v in encoder_samples(detector.model).items() if v!=samples[n]]
        if len(selected_changed)!=(0 if best_epoch==0 else cfg["train_last_encoder_layers"]):raise ValueError("Selected weight proof failed")
        report={"status":"completed_real_training","pilot":pilot,"config_sha256":sha256(CONFIG),"manifest_sha256":sha256(PROFILE/"manifest.json"),
            "model":str(output.relative_to(ROOT)),"initial_weights_sha256":original["checkpoint_sha256"],"checkpoint_sha256":sha256(output/"model.safetensors"),
            "optimizer_updates":updates,"expected_updates":expected,"selected_epoch":best_epoch,"history":history,"counts":{k:len(v) for k,v in populations.items()},
            "parameters":parameter_count,"trainable_parameters":trainable_count,"trained_encoder_samples_changed":changed,"selected_encoder_samples_changed":selected_changed,
            "frozen_embedding_sha256":embedding_sha,"all_training_ids_seen":len(seen)==len(training),"unique_train_ids_seen":len(seen),"sampling_with_replacement":False,
            "weighting":weight_report,"threshold":head["threshold"],"model_fingerprint":detector.fingerprint,"peak_cuda_bytes":peak,"resume_count":resume_count,
            "training_seconds_including_io":before+time.monotonic()-started,"completed_at_utc":datetime.now(timezone.utc).isoformat(),
            "test_used_to_fit_select_or_set_cutoff":False,"pi_test_labels_changed":False,"application_activated":False,"production_ready":False}
        atomic_json(done,report);atomic_json(output/"fintrust-progress.json",{"stage":"completed","updates":updates,"selected_epoch":best_epoch})
        return report


if __name__=="__main__":
    parser=argparse.ArgumentParser();parser.add_argument("--pilot",action="store_true");args=parser.parse_args()
    print(json.dumps(train(args.pilot),ensure_ascii=False,indent=2),flush=True)
