"""Validation-only operating point selection for an explicitly labeled detector."""
import math


def select_operating_threshold(labels, scores, fpr_budget=.01):
    if len(labels) != len(scores) or not scores or not 0 <= fpr_budget < 1:
        raise ValueError("Invalid threshold-selection input")
    if any(label not in (0, 1) for label in labels) or any(not math.isfinite(score) or not 0 <= score <= 1 for score in scores):
        raise ValueError("Invalid labels or scores")
    negatives = sum(label == 0 for label in labels)
    positives = sum(label == 1 for label in labels)
    if not negatives or not positives:
        raise ValueError("Validation requires both benign and attack examples")
    unique = sorted(set([0.0, 1.0, *scores]))
    candidates = {value for value in unique if value > 0} | {.5}
    candidates.update((left + right) / 2 for left, right in zip(unique, unique[1:]))
    best = None
    for threshold in candidates:
        tp = sum(label == 1 and score >= threshold for label, score in zip(labels, scores))
        fp = sum(label == 0 and score >= threshold for label, score in zip(labels, scores))
        if fp / negatives > fpr_budget:
            continue
        # Equal recall need not spend the entire false-positive budget. Prefer fewer false positives,
        # then a neutral .5 cutoff among operating points with identical predictions.
        criterion = (tp, -fp, -abs(threshold - .5), threshold)
        if best is None or criterion > best[0]:
            best = (criterion, threshold)
    if best is None:
        raise ValueError("No valid threshold satisfies the validation FPR budget")
    return best[1]
