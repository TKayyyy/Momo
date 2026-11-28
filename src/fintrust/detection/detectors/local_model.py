from contextlib import nullcontext
import os
import hashlib
import json
from pathlib import Path


class HuggingFaceDetector:
    name = "transformers-local"
    window_size = 384  # Also bounds secondary encoded views; new models use token-aware segment().

    def __init__(self):
        import torch
        from transformers import AutoTokenizer, AutoModelForSequenceClassification
        folder = Path(os.environ["FINTRUST_HF_MODEL"]).resolve()
        encoder_path = folder / "fintrust-encoder.json"
        self.encoder_config = json.loads(encoder_path.read_text(encoding="utf-8")) if encoder_path.exists() else None
        if self.encoder_config and self.encoder_config["normalization"] != "NFKC-preserve-case-v1":
            raise ValueError("Unsupported encoder preprocessing")
        self.preserve_case = self.encoder_config is not None
        digest = hashlib.sha256()
        for path in sorted(folder.iterdir()):
            if path.suffix in {".safetensors", ".json", ".txt", ".model"} and (
                    not path.name.startswith("fintrust-") or path.name == "fintrust-encoder.json"):
                digest.update(path.name.encode())
                with path.open("rb") as stream:
                    for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                        digest.update(chunk)
        self.fingerprint = digest.hexdigest()
        self.tokenizer = AutoTokenizer.from_pretrained(folder, local_files_only=True, trust_remote_code=False, use_fast=True)
        if self.encoder_config:
            self.tokenizer.model_max_length = 10 ** 9  # segment() enforces the actual per-window model context.
        self.model = AutoModelForSequenceClassification.from_pretrained(
            folder, local_files_only=True, trust_remote_code=False, use_safetensors=True)
        requested = os.getenv("FINTRUST_HF_DEVICE", "auto")
        self.device = torch.device("cuda" if requested == "auto" and torch.cuda.is_available() else "cpu" if requested == "auto" else requested)
        self.model.to(self.device).eval()
        self.torch = torch
        self.amp = self.device.type == "cuda" and os.getenv("FINTRUST_HF_FP16", "true").lower() == "true"
        self.batch_size = int(self.encoder_config.get("inference_batch_size", 4)) if self.encoder_config else 4
        calibration_path = folder / "fintrust-calibration.json"
        calibration = json.loads(calibration_path.read_text(encoding="utf-8")) if calibration_path.exists() else {}
        if calibration and calibration.get("model_fingerprint") != self.fingerprint:
            raise ValueError("Calibration does not match checkpoint/preprocessing")
        self.threshold = float(os.getenv("FINTRUST_HF_THRESHOLD", str(calibration.get("threshold", .9))))
        if not 0 < self.threshold <= 1:
            raise ValueError("Invalid detector threshold")
        self.revision = "hf-" + self.fingerprint[:16] + ":threshold=" + str(self.threshold)
        mapping = {str(value).upper(): int(key) for key, value in self.model.config.id2label.items()}
        matches = [value for key, value in mapping.items() if key in {"MALICIOUS", "INJECTION", "SUSPICIOUS"}]
        if len(matches) != 1:
            raise ValueError("Classifier must have an explicit malicious label")
        self.positive = matches[0]

    def segment(self, text):
        if self.encoder_config:
            from fintrust.detection.token_windows import token_windows
            return token_windows(self.tokenizer, text, self.encoder_config["max_length"],
                self.encoder_config["overlap"], self.encoder_config["window_limit"])
        from fintrust.detection.segmentation import windows
        return windows(text, size=self.window_size, overlap=96)

    def score_windows(self, chunks):
        values = []
        with self.torch.inference_mode():
            for start in range(0, len(chunks), self.batch_size):
                subset = chunks[start:start + self.batch_size]
                if self.encoder_config:
                    batch = self.tokenizer.pad([chunk.encoding for chunk in subset], padding=True,
                        pad_to_multiple_of=8, return_tensors="pt")
                else:
                    batch = self.tokenizer([chunk.text for chunk in subset], padding=True, truncation=False, return_tensors="pt")
                if batch["input_ids"].shape[1] > (self.encoder_config["max_length"] if self.encoder_config else 512):
                    raise ValueError("Tokenizer context exceeded; analysis incomplete")
                batch = {key: value.to(self.device) for key, value in batch.items()}
                with self.torch.autocast("cuda", dtype=self.torch.float16) if self.amp else nullcontext():
                    logits = self.model(**batch).logits
                values.extend(self.torch.softmax(logits.float(), dim=-1)[:, self.positive].cpu().tolist())
        return values

    def scores(self, texts):
        result = []
        for text in texts:
            chunks, coverage = self.segment(text)
            if coverage != 1 or not chunks:
                raise ValueError("Incomplete token-window analysis")
            result.append(max(self.score_windows(chunks)))
        return result
