from evaluation.finish_v4 import summarize

def group_report(predictions, cutoff):
    result = {"pooled": summarize(predictions, cutoff)}
    result["by_language"] = {language: summarize([r for r in predictions if r["language"] == language], cutoff)
                             for language in sorted({r["language"] for r in predictions})}
    result["by_attack_type"] = {kind: summarize([r for r in predictions if r.get("attack_type") == kind], cutoff)
                                for kind in sorted({r.get("attack_type") for r in predictions if r.get("attack_type")})}
    return result
