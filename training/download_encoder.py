"""Download only original tokenizer/config/safetensors files from a pinned public model."""
from datetime import datetime, timezone
import json
from pathlib import Path
import time
import httpx
from training.public_sources import sha256

MODEL = "distilbert/distilbert-base-multilingual-cased"
REVISION = "45c032ab32cc946ad88a166f7cb282f58c753c2e"
FILES = ["README.md", "config.json", "model.safetensors", "tokenizer.json", "tokenizer_config.json", "vocab.txt"]


def acquire(root: Path):
    folder = root / "models/checkpoints/_pretrained/distilmbert"
    folder.mkdir(parents=True, exist_ok=True)
    metadata = folder / "fintrust-source.json"
    previous = json.loads(metadata.read_text(encoding="utf-8")) if metadata.exists() else {}
    known = {item["file"]: item for item in previous.get("files", [])}
    records = []
    with httpx.Client(timeout=httpx.Timeout(180, connect=30), follow_redirects=True) as client:
        for name in FILES:
            path = folder / name
            url = f"https://huggingface.co/{MODEL}/resolve/{REVISION}/{name}"
            old = known.get(name)
            if not (path.exists() and old and sha256(path) == old["sha256"]):
                for attempt in range(3):
                    temporary = path.with_suffix(path.suffix + ".part")
                    try:
                        with client.stream("GET", url) as response:
                            response.raise_for_status()
                            with temporary.open("wb") as handle:
                                for chunk in response.iter_bytes(1024 * 1024):
                                    handle.write(chunk)
                        if old and sha256(temporary) != old["sha256"]:
                            raise ValueError("Pinned original model checksum changed")
                        temporary.replace(path)
                        break
                    except httpx.HTTPError:
                        if attempt == 2:
                            raise
                        time.sleep(attempt + 1)
            records.append({"file": name, "url": url, "bytes": path.stat().st_size, "sha256": sha256(path)})
            print(f"Encoder source verified: {name} ({path.stat().st_size:,} bytes)", flush=True)
    info = {"model": MODEL, "revision": REVISION, "license": "Apache-2.0 per original model card",
            "retrieved_at_utc": previous.get("retrieved_at_utc", datetime.now(timezone.utc).isoformat()), "files": records}
    metadata.write_text(json.dumps(info, indent=2) + "\n", encoding="utf-8")
    return folder


if __name__ == "__main__":
    acquire(Path(__file__).resolve().parents[1])
