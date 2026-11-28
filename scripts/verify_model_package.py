"""Check the extracted share package against its per-file SHA-256 manifest."""
import hashlib
import json
from pathlib import Path


def main():
    root = Path(__file__).resolve().parent
    manifest = json.loads((root / "bundle-manifest.json").read_text(encoding="utf-8"))
    for relative, expected in manifest["files"].items():
        path = (root / relative).resolve()
        if not path.is_relative_to(root) or not path.is_file():
            raise SystemExit("Missing or invalid file: " + relative)
        checksum = hashlib.sha256()
        with path.open("rb") as stream:
            for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                checksum.update(chunk)
        if path.stat().st_size != expected["bytes"] or checksum.hexdigest() != expected["sha256"]:
            raise SystemExit("Checksum mismatch: " + relative)
    print(json.dumps({"verification": "passed", "files": len(manifest["files"]),
                      "model_revision": manifest["model_revision"]}, indent=2))


if __name__ == "__main__":
    main()
