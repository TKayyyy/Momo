"""Training-only language/label loss weights; no resampling or label changes."""
from collections import Counter


def language_label_weights(rows, vietnamese_mass=.6, cap=4.0):
    if not rows or not 0 < vietnamese_mass < 1 or cap < 1:
        raise ValueError("Invalid balancing configuration")
    counts = Counter((row["language"], row["label"]) for row in rows)
    languages = sorted({language for language, _ in counts})
    if "vi" not in languages or len(languages) < 2:
        raise ValueError("Vietnamese balancing requires vi and another language")
    masses = {language: vietnamese_mass if language == "vi" else (1-vietnamese_mass)/(len(languages)-1)
              for language in languages}
    if any(counts[(language,label)] == 0 for language in languages for label in [0,1]):
        raise ValueError("Each language needs both classes for language-specific balancing")
    raw = {key: min(cap, len(rows)*masses[key[0]]/(2*count)) for key,count in counts.items()}
    mean = sum(raw[key]*count for key,count in counts.items())/len(rows)
    weights = {key: value/mean for key,value in raw.items()}
    return [weights[(row["language"],row["label"])] for row in rows], {
        "method": "clipped inverse language-label frequency, global mean normalized to one",
        "requested_vietnamese_mass": vietnamese_mass, "raw_weight_cap": cap,
        "cells": {f"{language}:{label}": {"count": count, "weight": weights[(language,label)],
                 "effective_mass": count*weights[(language,label)]/len(rows)}
                  for (language,label),count in sorted(counts.items())},
        "statistics_from": "train only", "resampled": False, "labels_changed": False}
