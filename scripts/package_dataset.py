"""Package only the 10,000 active records, provenance metadata and dataset notices."""
from pathlib import Path
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def main():
    manifest = json.loads((ROOT / "datasets/manifests/development.json").read_text(encoding="utf-8"))
    audit = json.loads((ROOT / "datasets/manifests/provenance-audit.json").read_text(encoding="utf-8"))
    if manifest["profile"] != "public-vi-v2" or manifest["total"] != 10000 or audit["records_matched_to_original"] != 10000:
        raise ValueError("Expected the verified 10,000-record Vietnamese expansion")
    files = []
    for folder in ["datasets/processed", "datasets/manifests", "datasets/licenses"]:
        files.extend(path for path in (ROOT / folder).glob("*") if path.is_file() and not path.name.startswith("visafe-"))
    files.extend([ROOT / "docs/data-provenance.md", ROOT / "requirements-data.lock"])
    destination = ROOT / "deliverables/fintrust-dataset-v2-10000.zip"
    destination.parent.mkdir(parents=True, exist_ok=True)
    summary = ("FINTRUST public-vi-v2: exactly 10,000 active records; 5,000 Vietnamese additions.\n"
        "Train/validation/test: 7,074 / 1,525 / 1,401. Benign/attack: 6,523 / 3,477.\n"
        "No FINTRUST-generated examples. Upstream translation/synthetic flags and weak labels are retained.\n"
        "See docs/data-provenance.md and per-record provenance for source, license, labels and limitations.\n"
        "This archive contains the curated records and metadata, not raw source caches, historical parent splits or model weights.\n"
        "For the full raw-record audit use the complete D:/Momo project, which retains source snapshots and the frozen v1 archive.\n"
        "VISafe is excluded due to license restrictions. Training is separate; see model-dataset-compatibility.json for models trained after collection.\n")
    with zipfile.ZipFile(destination, "w", zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("README.txt", summary)
        for path in sorted(set(files)):
            archive.write(path, path.relative_to(ROOT))
    with zipfile.ZipFile(destination) as archive:
        if archive.testzip() is not None:
            raise ValueError("Dataset ZIP failed integrity verification")
        total = sum(len([line for line in archive.read(f"datasets/processed/{split}.jsonl").decode("utf-8").split("\n") if line]) for split in ["train", "validation", "test"])
        if total != 10000 or any("datasets/external/" in name or name.startswith("models/") for name in archive.namelist()):
            raise ValueError("Unexpected package contents")
    checksum = hashlib.sha256(destination.read_bytes()).hexdigest()
    print(json.dumps({"file": str(destination), "records": total, "bytes": destination.stat().st_size, "sha256": checksum}, indent=2))


if __name__ == "__main__":
    main()
