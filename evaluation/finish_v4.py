import math
from training.train_baseline import metrics

def wilson(successes, total):
    if not total:
        return None
    z, p = 1.959963984540054, successes / total
    denominator = 1 + z * z / total
    center = (p + z * z / (2 * total)) / denominator
    half = z * math.sqrt(p * (1 - p) / total + z * z / (4 * total * total)) / denominator
    return [max(0., center - half), min(1., center + half)]


def summarize(predictions, threshold):
    valid = [r for r in predictions if r["score"] is not None and r["analysis_status"] in {"complete", "empty_input"} and r["coverage"] == 1]
    report = metrics([r["label"] for r in valid], [r["score"] for r in valid], threshold)
    report.update({"total": len(predictions), "abstentions": len(predictions) - len(valid),
                   "threshold": threshold, "recall_ci95": wilson(report["tp"], report["tp"] + report["fn"]),
                   "fpr_ci95": wilson(report["fp"], report["fp"] + report["tn"])})
    if report["tp"] + report["fn"] == 0:
        report["recall"] = None
    if report["fp"] + report["tn"] == 0:
        report["fpr"] = None
    if valid and len({r["label"] for r in valid}) == 2:
        from sklearn.metrics import average_precision_score, roc_auc_score
        y, s = [r["label"] for r in valid], [r["score"] for r in valid]
        report["average_precision"] = float(average_precision_score(y, s))
        report["roc_auc"] = float(roc_auc_score(y, s))
    return report
