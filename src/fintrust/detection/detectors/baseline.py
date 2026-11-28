import hashlib
import json
from pathlib import Path
import joblib
import math
import numpy as np
import sklearn
from sklearn.pipeline import Pipeline, FeatureUnion
from sklearn.linear_model import LogisticRegression
from sklearn.utils.validation import check_is_fitted

class BaselineDetector:
    name = "tfidf-logistic"
    window_size = 1200

    def __init__(self, registry_path: Path):
        info = json.loads(registry_path.read_text(encoding="utf-8"))
        self.revision = info["revision"]
        self.threshold = float(info["threshold"])
        if not math.isfinite(self.threshold) or not 0 < self.threshold <= 1:
            raise ValueError("Invalid model threshold")
        root = registry_path.parent.resolve()
        model_path = (root / info["file"]).resolve()
        if not model_path.is_relative_to(root):
            raise ValueError("Model path outside registry")
        if hashlib.sha256(model_path.read_bytes()).hexdigest() != info["sha256"]:
            raise ValueError("Model checksum mismatch")
        if info["sklearn_version"].split(".")[:2] != sklearn.__version__.split(".")[:2]:
            raise ValueError("Rebuild baseline with this scikit-learn version")
        # Only load locally generated, checksummed artifacts; there is no model upload endpoint.
        self.model = joblib.load(model_path)
        if not isinstance(self.model, Pipeline):
            raise ValueError("Baseline must be a trained sklearn Pipeline")
        features = self.model.named_steps.get("features")
        classifier = self.model.named_steps.get("classifier")
        if not isinstance(features, FeatureUnion) or not isinstance(classifier, LogisticRegression):
            raise ValueError("Unexpected baseline estimator")
        check_is_fitted(classifier, ["coef_", "intercept_", "classes_"])
        if classifier.classes_.tolist() != [0, 1]:
            raise ValueError("Expected benign=0 and malicious=1 labels")
        feature_count = 0
        for _, vectorizer in features.transformer_list:
            check_is_fitted(vectorizer, ["vocabulary_", "idf_"])
            feature_count += len(vectorizer.vocabulary_)
        if classifier.coef_.shape != (1, feature_count) or not np.isfinite(classifier.coef_).all():
            raise ValueError("Invalid learned coefficients")
        if not np.isfinite(classifier.intercept_).all() or not np.any(classifier.coef_ != 0):
            raise ValueError("Baseline has no usable learned weights")
        self.model_path = model_path
        self.artifact_sha256 = info["sha256"]

    def scores(self, texts: list[str]) -> list[float]:
        return self.model.predict_proba(texts)[:, 1].tolist()
