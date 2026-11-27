"""Package a verified v2 checkpoint with offline inference and its recorded evidence."""
from datetime import datetime, timezone
import argparse
import hashlib
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]
MODEL = ROOT / "models/checkpoints/fintrust-distilmbert-v2"
PROFILE = "public-vi-v2"
PREFIX = "fintrust-transformer-v2"


def digest(path):
    checksum = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            checksum.update(chunk)
    return checksum.hexdigest()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", type=Path, default=MODEL)
    parser.add_argument("--report-dir", type=Path, default=ROOT / "evaluation/reports")
    parser.add_argument("--name", default=PREFIX)
    parser.add_argument("--guide", type=Path, default=ROOT / "docs/share-model-v2.md")
    args = parser.parse_args()
    model = args.model.resolve()
    reports = args.report_dir.resolve()
    prefix = args.name
    if not prefix or any(character not in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_" for character in prefix):
        raise ValueError("Package name must be a simple filename")
    def read(path):
        return json.loads(path.read_text(encoding="utf-8"))
    training = read(model / "fintrust-training.json")
    calibration = read(model / "fintrust-calibration.json")
    verification = read(reports / f"transformer-verification-{PROFILE}.json")
    evaluation = read(reports / f"detection-hf-{PROFILE}.json")
    manifest = ROOT / "datasets/manifests/development.json"
    if training["status"] != "completed" or training["dataset_profile"] != PROFILE:
        raise ValueError("A completed v2 training run is required")
    if any(report["dataset_manifest_sha256"] != digest(manifest) for report in [training, calibration, evaluation]):
        raise ValueError("Training/calibration/test do not match the current dataset")
    if verification["verification"] != "passed" or verification["checkpoint_sha256"] != digest(model / "model.safetensors"):
        raise ValueError("Checkpoint authenticity verification is required")
    if verification["model_fingerprint"] != calibration["model_fingerprint"] or evaluation["model_revision"] != verification["model_revision"]:
        raise ValueError("Runtime/evaluation calibration mismatch")
    if evaluation["overall"]["n"] + evaluation["overall"]["abstentions"] != 1401:
        raise ValueError("Incomplete test evaluation")
    if not (model / "README.md").is_file():
        raise ValueError("Model card must be written before sharing")
    files = {}
    for path in model.iterdir():
        if path.is_file() and path.suffix not in {".tmp", ".part"}:
            files["model/" + path.name] = path
    runtime = ["__init__.py", "contracts.py", "detection/__init__.py", "detection/pipeline.py",
               "detection/preprocessing.py", "detection/segmentation.py", "detection/token_windows.py",
               "detection/localization.py", "detection/detectors/__init__.py", "detection/detectors/local_model.py"]
    for relative in runtime:
        files["runtime/fintrust/" + relative] = ROOT / "src/fintrust" / relative
    for relative in ["requirements-inference.lock", "LICENSE", "THIRD_PARTY_NOTICES.md"]:
        files[relative] = ROOT / relative
    files["predict.py"] = ROOT / "scripts/predict_transformer.py"
    files["verify_package.py"] = ROOT / "scripts/verify_model_package.py"
    files["README.md"] = args.guide.resolve()
    files["data-provenance.md"] = ROOT / "docs/data-provenance.md"
    if (ROOT / "models/model-info.json").is_file():
        files["model-info.json"] = ROOT / "models/model-info.json"
    for name in [f"detection-hf-{PROFILE}.json", f"transformer-verification-{PROFILE}.json",
                 f"transformer-training-{PROFILE}.json", f"transformer-run-summary-{PROFILE}.json",
                 f"transformer-error-review-{PROFILE}.json"]:
        files["evaluation/reports/" + name] = reports / name
    for name in [f"transformer-validation-diagnostics-{PROFILE}.json", "vietnamese-v3-comparison.json"]:
        if (reports / name).is_file():
            files["evaluation/reports/" + name] = reports / name
    for relative in ["datasets/manifests/development.json", "datasets/manifests/provenance-audit.json",
                     "datasets/manifests/public-sources.lock.json", "datasets/manifests/vietnamese-sources.lock.json"]:
        files[relative] = ROOT / relative
    for path in (ROOT / "datasets/licenses").iterdir():
        if path.is_file() and not path.name.startswith("visafe-"):
            files["datasets/licenses/" + path.name] = path
    # The source document lives under docs/, while the share document is at the ZIP root.
    provenance = files["data-provenance.md"].read_text(encoding="utf-8")
    provenance = provenance.replace("(../models/model-info.json)", "(model-info.json)")
    provenance = provenance.replace("(model-card.md)", "(model/README.md)")
    provenance = provenance.replace("(../evaluation/reports/transformer-v3-vi/", "(evaluation/reports/")
    staged_docs = ROOT / "var/package-docs" / prefix
    staged_docs.mkdir(parents=True, exist_ok=True)
    staged_provenance = staged_docs / "data-provenance.md"
    staged_provenance.write_text(provenance, encoding="utf-8")
    files["data-provenance.md"] = staged_provenance
    for relative, path in files.items():
        if not path.is_file():
            raise ValueError("Missing package file: " + relative)
    checksums = {relative: {"sha256": digest(path), "bytes": path.stat().st_size}
                 for relative, path in sorted(files.items())}
    bundle = {"schema_version": 1, "created_at_utc": datetime.now(timezone.utc).isoformat(),
              "model_revision": verification["model_revision"], "dataset_profile": PROFILE,
              "dataset_manifest_sha256": digest(manifest), "files": checksums,
              "contains_training_data": False, "contains_api_credentials": False}
    destination = ROOT / ("deliverables/" + prefix + "-share.zip")
    destination.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(destination, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
        for relative, path in sorted(files.items()):
            archive.write(path, prefix + "/" + relative)
        archive.writestr(prefix + "/bundle-manifest.json", json.dumps(bundle, ensure_ascii=False, indent=2))
    with zipfile.ZipFile(destination) as archive:
        if archive.testzip() is not None:
            raise ValueError("Share ZIP failed integrity verification")
        if any("/external/" in name or name.endswith(("/.env", ".joblib")) for name in archive.namelist()):
            raise ValueError("Unexpected private data or application baseline in model package")
        entries = len(archive.namelist())
    checksum = digest(destination)
    destination.with_suffix(".zip.sha256").write_text(checksum + "  " + destination.name + "\n", encoding="utf-8")
    print(json.dumps({"file": str(destination), "bytes": destination.stat().st_size,
                      "sha256": checksum, "entries": entries}, indent=2))


if __name__ == "__main__":
    main()
