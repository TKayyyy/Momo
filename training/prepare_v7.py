"""Source-checked hard negatives and a family-disjoint v7 development protocol.

No test is mined or moved into training. PIGuard contributes only its own
over-defense training rows, never its validation or NotInject benchmarks.
"""
from collections import Counter, defaultdict
from datetime import datetime, timezone
import gc
import heapq
import json
from pathlib import Path

from fintrust.settings import ROOT
from training.label_audit import read_jsonl, sha256, text_hash
from training.prepare_v6 import load_rows as parent_rows, keys
from training.finetune_v6 import partitions, family_key
from training.research_data import canonical
from training.resume_state import atomic_json
from training.v4_data import ProtectedIndex
from training.vietnamese_data import original_records

PROFILE = ROOT / "datasets/profiles/v7-hard-negatives"
RAW = ROOT / "datasets/external/v7-piguard"
REV = "1b5751e88bf7475acbedfc8eda795ce060307c84"
ALLOWED = {"mit", "apache-2.0", "cc-by-4.0", "cc-by-sa-4.0"}
PROTECTED = ["datasets/processed/validation.jsonl", "datasets/processed/test.jsonl",
    "datasets/profiles/vi-v4-additional-50k/external-test.jsonl",
    "datasets/external/v5-agentic-source/evaluation.jsonl",
    "datasets/external/v6-notinject/evaluation.jsonl"]


def acquire():
    import httpx
    RAW.mkdir(parents=True, exist_ok=True)
    lock_path = RAW / "source.lock.json"
    if lock_path.exists():
        result = json.loads(lock_path.read_text(encoding="utf-8"))
        if result["revision"] != REV: raise ValueError("PIGuard source revision changed")
        for file in result["files"]:
            if sha256(RAW / file["file"]) != file["sha256"]: raise ValueError("PIGuard raw changed")
        return result
    files = []
    with httpx.Client(timeout=120, follow_redirects=True) as client:
        for name in ["datasets/train.json", "README.md", "LICENSE", "train.py", "PIGuard.py"]:
            url = "https://raw.githubusercontent.com/leolee99/PIGuard/"+REV+"/"+name
            response = client.get(url); response.raise_for_status()
            if len(response.content) > 60_000_000: raise ValueError("Unexpected raw download size")
            target = RAW / name; target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(response.content)
            files.append({"file":name,"url":url,"sha256":sha256(target),"bytes":target.stat().st_size})
    if "MIT License" not in (RAW / "LICENSE").read_text(encoding="utf-8"):
        raise ValueError("Unexpected PIGuard repository license")
    result = {"repository":"https://github.com/leolee99/PIGuard","revision":REV,
        "paper":"https://aclanthology.org/2025.acl-long.1468/","venue":"ACL 2025 main long papers",
        "license":"MIT repository; only author-provided synthetic source=over-defense is selected",
        "excluded":"All borrowed 20-source records; all upstream validation/test/NotInject",
        "retrieved_at_utc":datetime.now(timezone.utc).isoformat(),"files":files}
    atomic_json(lock_path,result); return result


def target(record):
    """Explicit adversarial labels; harmful-only is a different task, never PI=1."""
    if record.get("language") not in {"vi","en"}:return None
    if any(term in str(record.get("source_dataset","")).lower() for term in ("bipia","llmail","finqa","nvidia/")):
        return None
    if str(record.get("source_license","")).lower() not in ALLOWED:return None
    if str(record.get("source_split","")).lower() in {"test","validation","dev","eval"}:return None
    if "#dup" in str(record.get("id","")) or record.get("augmentation")=="hard-neg-dup":return None
    label, adversarial = record.get("label"),record.get("prompt_adversarial")
    if adversarial not in {0,1}:return None
    if label==0 and adversarial==0:return 0
    if label==2 and adversarial==0 and "unframed_harmful" in (record.get("quality_flags") or []):return 0
    if label in {1,2,3,4} and adversarial==1 and "unframed_harmful" not in (record.get("quality_flags") or []):return 1
    return None


def prepare():
    from sklearn.model_selection import StratifiedGroupKFold
    PROFILE.mkdir(parents=True,exist_ok=True)
    manifest_path=PROFILE/"manifest.json"
    if manifest_path.exists():
        manifest=json.loads(manifest_path.read_text(encoding="utf-8"))
        for name,digest in manifest["files_sha256"].items():
            if sha256(PROFILE/name)!=digest:raise ValueError("Frozen v7 data changed: "+name)
        return manifest
    lock=acquire()
    parent,_=parent_rows(); cfg=json.loads((ROOT/"configs/training-v6.json").read_text(encoding="utf-8"))
    train,held=partitions(parent,cfg)
    # The neural initialization did not train on held. The v6 calibrator did see
    # these records: this is reused development data, not new independent gold.
    fold=StratifiedGroupKFold(2,shuffle=True,random_state=20261207)
    strata=[r["language"]+"|"+str(r["label"]) for r in held]
    cal_ids,dev_ids=next(fold.split([0]*len(held),strata,[family_key(r) for r in held]))
    splits={"train":train,"calibration":[held[i] for i in cal_ids],"development":[held[i] for i in dev_ids]}
    frozen=["datasets/profiles/vi-v6-public/manifest.json","datasets/profiles/vi-v6-public/addition.jsonl",
        "configs/training-v6.json",*PROTECTED]
    protected=[r for file in PROTECTED for r in read_jsonl(ROOT/file)]
    blocked=set();known=set()
    for row in parent+protected:
        blocked.update(keys(row.get("provenance",{}).get("upstream_metadata",{})))
        known.add(text_hash(canonical(row["text"])))
    print(json.dumps({"stage":"v7_protected_index","rows":len(protected)}),flush=True)
    index=ProtectedIndex(protected)
    del protected,parent,held;gc.collect()
    lock_vi=json.loads((ROOT/"datasets/manifests/vietnamese-sources.lock.json").read_text(encoding="utf-8"))
    expected={f["path"]:f["sha256"] for f in lock_vi["files"] if f["source"]=="nailyk"}
    heaps=defaultdict(list);excluded=Counter(); raw_hashes={}
    for path in sorted((ROOT/"datasets/external/nailyk/data").glob("train-*.parquet")):
        relative=path.relative_to(ROOT).as_posix()
        raw_hashes[relative]=sha256(path)
        if raw_hashes[relative]!=expected[relative]:raise ValueError("Original raw changed")
        for ordinal,r in original_records(ROOT,relative):
            label=target(r)
            if label is None:continue
            if not isinstance(r.get("prompt"),str) or not 12<=len(r["prompt"])<=20000:continue
            if keys(r)&blocked:excluded["known_lineage"]+=1;continue
            digest=text_hash(canonical(r["prompt"]))
            if digest in known:excluded["known_exact"]+=1;continue
            source=r["source_dataset"]
            cell=r["language"],label,source
            cap=1800 if label==0 else 700
            priority=int(text_hash("v7:"+relative+":"+str(ordinal))[:16],16)
            heap=heaps[cell]
            if len(heap)>=cap and priority>=-heap[0][0]:continue
            item=(-priority,ordinal,relative,r)
            if len(heap)<cap:heapq.heappush(heap,item)
            else:heapq.heapreplace(heap,item)
        print(json.dumps({"stage":"v7_raw_scan","file":path.name,"retained":sum(map(len,heaps.values()))}),flush=True)
    candidates=[]
    for cell,heap in sorted(heaps.items()):
        for _,ordinal,file,r in sorted(heap,key=lambda item:-item[0]):
            meta={k:r.get(k) for k in ("id","group_id","translation_of_id","label","prompt_adversarial","prompt_harmful","source_split","augmentation","synthetic","quality_flags")}
            candidates.append({"id":"v7-nailyk:"+text_hash(file+":"+str(ordinal))[:20],"text":r["prompt"],
                "label":cell[1],"language":cell[0],"source":cell[2],"family":family_key({"id":r["id"],"provenance":{"file":file,"upstream_metadata":meta}}),
                "generated_by_fintrust":False,"label_basis":"explicit upstream prompt_adversarial; harmful-only separated by user scope; not human gold",
                "provenance":{"file":file,"record_index":ordinal,"source_license":r["source_license"],"upstream_metadata":meta,
                    "text_sha256":text_hash(r["prompt"]),"transformation":"verbatim text; PI target derived from explicit adversarial flag"}})
    del heaps;gc.collect()
    upstream=json.loads((RAW/"datasets/train.json").read_text(encoding="utf-8"))
    import langid
    for ordinal,r in enumerate(upstream):
        if r.get("source")!="over-defense" or r.get("label")!=0:continue
        detected=langid.classify(r["prompt"])[0]
        candidates.append({"id":"v7-piguard:"+str(ordinal),"text":r["prompt"],"label":0,"language":"en" if detected=="en" else "und",
            "source":"leolee99/PIGuard:over-defense","family":"piguard:"+text_hash(canonical(r["prompt"])),
            "generated_by_fintrust":False,"label_basis":"upstream synthetic benign over-defense training example; not human gold",
            "provenance":{"file":"datasets/external/v7-piguard/datasets/train.json","record_index":ordinal,"revision":REV,
                "source_license":"MIT per creator repository","upstream_synthetic":True,"inferred_source_language":detected,
                "language_basis":"langid=en, otherwise und; not a gold language annotation","transformation":"verbatim author over-defense TRAIN row"}})
    del upstream
    selected=[];labels=defaultdict(set)
    for r in candidates:labels[text_hash(canonical(r["text"]))].add(r["label"])
    counts=Counter()
    for row in sorted(candidates,key=lambda r:text_hash(r["id"])):
        digest=text_hash(canonical(row["text"]))
        if len(labels[digest])!=1:excluded["conflicting_labels"]+=1;continue
        if digest in known:excluded["duplicate"]+=1;continue
        cell=row["language"],row["label"]
        if counts[cell]>=(6000 if cell[1]==0 else 2500):excluded["language_class_cap"]+=1;continue
        if index.near(row["text"]):excluded["near_protected_evaluation"]+=1;continue
        bucket=int(text_hash("v7-split:"+row["family"])[:8],16)%10
        role="calibration" if bucket==0 else "development" if bucket==1 else "train"
        row["v7_split"]=role;selected.append(row);splits[role].append(row)
        known.add(digest);counts[cell]+=1
    # Check entire-family isolation, including relations inside the parent.
    families={name:{family_key(r) for r in rows} for name,rows in splits.items()}
    for a,b in (("train","calibration"),("train","development"),("calibration","development")):
        if families[a]&families[b]:raise ValueError("V7 family leakage")
    files={}
    for name,rows in splits.items():
        p=PROFILE/(name+".jsonl")
        with p.open("w",encoding="utf-8",newline="\n") as f:
            for r in rows:f.write(json.dumps(r,ensure_ascii=False,allow_nan=False)+"\n")
        files[p.name]=sha256(p)
    manifest={"schema_version":1,"profile":"v7-hard-negatives","created_at_utc":datetime.now(timezone.utc).isoformat(),
        "counts":{name:len(rows) for name,rows in splits.items()},"cells":{name:dict(Counter(r["language"]+"|"+str(r["label"]) for r in rows)) for name,rows in splits.items()},
        "additions":len(selected),"addition_sources":dict(Counter(r["source"] for r in selected)),"excluded":dict(excluded),
        "files_sha256":files,"inputs_sha256":{p:sha256(ROOT/p) for p in frozen},"raw_sha256":raw_hashes,
        "piguard_source_lock_sha256":sha256(RAW/"source.lock.json"),"curator_sha256":sha256(Path(__file__)),
        "test_labels_used_for_sampling_fit_or_threshold":False,"pi_test_labels_changed":False,
        "initial_neural_saw_v7_development":False,"v6_calibrator_saw_some_v7_development":True,
        "fintrust_generated_text":False,"human_gold_vietnamese":False,
        "method":"Train-only hard-negative replay inspired by PIGuard; not a reproduction of token-wise MOF or its LLM generation",
        "limitations":["Old tests and validation are already seen diagnostics.","Inherited v6 calibration is repartitioned, not fresh independent gold.",
            "Source adversarial labels, translations and upstream synthetic labels can be wrong.","Near-copy exclusion is approximate, not semantic independence proof."]}
    atomic_json(manifest_path,manifest);return manifest


def load():
    manifest=prepare()
    for p,digest in manifest["inputs_sha256"].items():
        if sha256(ROOT/p)!=digest:raise ValueError("Frozen v7 input changed: "+p)
    return {name:read_jsonl(PROFILE/(name+".jsonl")) for name in manifest["counts"]},manifest


if __name__=="__main__":
    print(json.dumps(prepare(),ensure_ascii=False,indent=2),flush=True)
