from collections import defaultdict
import math
import numpy as np
from training.label_audit import text_hash
from training.train_baseline import metrics

def stratified_subset(rows, count, seed, priority=()):
    if count >= len(rows):
        return list(rows)
    priorities = set(priority)
    selected = sorted([r for r in rows if r["id"] in priorities], key=lambda r: r["id"])
    if len(selected) > count:
        raise ValueError("Pilot is too small to exercise all priority relabels")
    seen = {r["id"] for r in selected}
    groups = defaultdict(list)
    for row in rows:
        if row["id"] not in seen:
            groups[(row.get("language", "und"), row["label"], bool(row.get("generated_by_fintrust")))].append(row)
    for group in groups.values():
        group.sort(key=lambda r: text_hash(str(seed) + ":" + r["id"]))
    for ordinal in range(max(map(len, groups.values()), default=0)):
        for key in sorted(groups):
            if len(selected) == count:
                return selected
            if ordinal < len(groups[key]):
                selected.append(groups[key][ordinal])
    raise ValueError("Insufficient pilot data")


def operating_point(rows, scores):
    """One runtime cutoff; language labels constrain validation, never route inference."""
    from sklearn.metrics import average_precision_score
    if len(rows) != len(scores) or not rows or any(not math.isfinite(s) or not 0 <= s <= 1 for s in scores):
        raise ValueError("Invalid complete validation predictions")
    populations = {lang: [(r["label"], s) for r, s in zip(rows, scores) if r.get("language") == lang]
                   for lang in ("vi", "en")}
    for population in populations.values():
        if {y for y, _ in population} != {0, 1}:
            raise ValueError("VI and EN validation require both classes")
    unique = sorted(set([0., 1., *scores]))
    candidates = {s for s in unique if s > 0} | {.5}
    candidates.update((a + b) / 2 for a, b in zip(unique, unique[1:]) if a + b > 0)
    ap = {lang: float(average_precision_score([y for y, _ in pop], [s for _, s in pop]))
          for lang, pop in populations.items()}
    bce = float(np.mean([-math.log(max(1e-7, s if row["label"] else 1 - s)) for row, s in zip(rows, scores)]))
    best = None
    for cutoff in candidates:
        by_language = {lang: metrics([y for y, _ in pop], [s for _, s in pop], cutoff)
                       for lang, pop in populations.items()}
        # Use integer counts, not rounded rates, for the hard budget.
        fprs = [v["fp"] / (v["fp"] + v["tn"]) for v in by_language.values()]
        recalls = [v["tp"] / (v["tp"] + v["fn"]) for v in by_language.values()]
        if max(fprs) > .05:
            continue
        criterion = (min(recalls), sum(recalls) / 2, -max(fprs), ap["vi"], ap["en"], -bce,
                     -abs(cutoff - .5))
        if best is None or criterion > best[0]:
            best = (criterion, cutoff, by_language)
    if best is None:
        raise ValueError("No valid global cutoff under per-language false-positive budgets")
    return {"criterion": list(best[0]), "threshold": best[1], "by_language": best[2],
            "average_precision": ap, "bce": bce, "selection_split": "validation_only"}
