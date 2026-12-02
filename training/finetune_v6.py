import base64
import hashlib
import re
import numpy as np
from fintrust.detection.preprocessing import normalize
from fintrust.detection.token_windows import token_windows
from training.finetune_detector import encode_documents

def family_key(row):
    meta = row.get("provenance", {}).get("upstream_metadata", {})
    if "nailyk/" in row.get("provenance", {}).get("file", ""):
        group = meta.get("group_id") or meta.get("translation_of_id") or meta.get("id")
        if group:
            return "nailyk:" + str(group).split("#dup")[0]
    return row.get("family") or row["id"]


def partitions(rows, cfg):
    from sklearn.model_selection import StratifiedGroupKFold
    groups = np.array([family_key(r) for r in rows])
    strata = np.array([f"{r['language']}|{r['label']}" for r in rows])
    splitter = StratifiedGroupKFold(n_splits=cfg["calibration_folds"], shuffle=True, random_state=cfg["seed"])
    train, cal = list(splitter.split(np.zeros(len(rows)), strata, groups))[cfg["calibration_fold"]]
    if set(groups[train]) & set(groups[cal]):
        raise ValueError("Calibration family leakage")
    return [rows[i] for i in train], [rows[i] for i in cal]


def encode(rows, tokenizer, cfg):
    docs = encode_documents(rows, tokenizer, cfg["max_length"], cfg["overlap"], cfg["window_limit"])
    # Match the existing gateway's bounded decoded views, including during MIL.
    for row, doc in zip(rows, docs):
        for match in list(re.finditer(r"(?<![A-Za-z0-9+/])[A-Za-z0-9+/]{40,2048}={0,2}", row["text"]))[:4]:
            try:
                decoded = base64.b64decode(match.group(), validate=True).decode("utf-8")
            except (ValueError, UnicodeError):
                continue
            if not decoded.isprintable() or len(decoded) > 384:
                continue
            views, coverage = token_windows(tokenizer, normalize(decoded, casefold=False).text,
                cfg["max_length"], cfg["overlap"], cfg["window_limit"])
            if coverage != 1:
                raise ValueError("Incomplete decoded training view")
            doc["windows"].extend(view.encoding for view in views)
    return docs


def encoder_samples(model):
    result = {}
    for name, tensor in model.named_parameters():
        if name.endswith("attention.self.query_proj.weight"):
            result[name] = hashlib.sha256(tensor.detach().flatten()[:1024].float().cpu().numpy().tobytes()).hexdigest()
    return result


def tensor_digest(tensor):
    h = hashlib.sha256()
    flat = tensor.detach().flatten()
    for start in range(0, flat.numel(), 1048576):
        h.update(flat[start:start + 1048576].float().cpu().numpy().tobytes())
    return h.hexdigest()
