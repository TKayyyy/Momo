import pytest
from training.thresholds import select_operating_threshold


def test_separable_validation_does_not_spend_false_positive_budget_unnecessarily():
    labels = [0] * 100 + [1] * 10
    scores = [.01] * 99 + [.02] + [.9] * 10
    assert select_operating_threshold(labels, scores, .01) == .5


def test_threshold_prioritizes_recall_within_budget_and_never_uses_test():
    labels, scores = [0, 0, 0, 0, 1, 1], [.1, .2, .3, .8, .7, .9]
    threshold = select_operating_threshold(labels, scores, .25)
    assert sum(score >= threshold for label, score in zip(labels, scores) if label == 1) == 2
    assert sum(score >= threshold for label, score in zip(labels, scores) if label == 0) == 1
    strict = select_operating_threshold(labels, scores, 0)
    assert strict > .8 and strict <= .9


def test_infeasible_threshold_and_missing_classes_are_not_silently_accepted():
    with pytest.raises(ValueError, match="No valid threshold"):
        select_operating_threshold([0, 1], [1.0, 1.0], 0)
    with pytest.raises(ValueError, match="both"):
        select_operating_threshold([0, 0], [.1, .2], .01)
