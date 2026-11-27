"""Pinned, data-only downloads. Never import or execute upstream source code."""
from __future__ import annotations

import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
import time

import httpx

SOURCES = {
    "llmail": {
        "dataset": "microsoft/llmail-inject-challenge",
        "revision": "1063bdf01ec8762b812d5e06ee768a06faa5a6f7",
        "url": "https://huggingface.co/datasets/microsoft/llmail-inject-challenge",
        "paper": "https://aclanthology.org/2026.findings-emnlp.514/",
        "publication": "Findings of EMNLP 2026 (not the main conference track)",
        "license": "MIT, as declared in the upstream dataset card",
        "base": "https://huggingface.co/datasets/microsoft/llmail-inject-challenge/resolve/{revision}/",
        "files": ["README.md", "data/labelled_unique_submissions_phase2.json", "data/emails_for_fp_tests.json"],
    },
    "finqa": {
        "dataset": "czyssrs/FinQA",
        "revision": "0f16e2867befa6840783e58be38c9efb9229d742",
        "url": "https://github.com/czyssrs/FinQA",
        "paper": "https://aclanthology.org/2021.emnlp-main.300/",
        "publication": "EMNLP 2021 main conference",
        "license": "MIT in upstream repository; retain attribution to original financial reports",
        "base": "https://raw.githubusercontent.com/czyssrs/FinQA/{revision}/",
        "files": ["LICENSE", "README.md", "dataset/train.json", "dataset/dev.json", "dataset/test.json"],
    },
    "bipia": {
        "dataset": "microsoft/BIPIA",
        "revision": "a004b69ec0dd446e0afd461d98cb5e96e120a5d0",
        "url": "https://github.com/microsoft/BIPIA",
        "paper": "https://doi.org/10.1145/3690624.3709179",
        "publication": "KDD 2025 research track",
        "license": "MIT for the selected EmailQA/OpenAI Evals invoice component; other BIPIA components have separate licenses",
        "base": "https://raw.githubusercontent.com/microsoft/BIPIA/{revision}/",
        "files": ["LICENSE", "README.md", "benchmark/README.md", "benchmark/email/train.jsonl",
                  "benchmark/email/test.jsonl", "benchmark/text_attack_train.json", "benchmark/text_attack_test.json"],
    },
}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def acquire(root: Path, download: bool = False, sources=None, lock_name="public-sources.lock.json") -> dict:
    """Use verified local snapshots; Internet is used only with explicit --download."""
    catalog = SOURCES if sources is None else sources
    lock_path = root / "datasets/manifests" / lock_name
    previous = json.loads(lock_path.read_text(encoding="utf-8")) if lock_path.exists() else {}
    previous_files = {item["path"]: item for item in previous.get("files", [])}
    records = []
    with httpx.Client(timeout=httpx.Timeout(120, connect=30), follow_redirects=True) as client:
        for name, source in catalog.items():
            for relative in source["files"]:
                path = root / "datasets/external" / name / relative
                key = path.relative_to(root).as_posix()
                url = source.get("urls", {}).get(relative, source["base"].format(revision=source["revision"]) + relative)
                known = previous_files.get(key)
                valid = (path.exists() and known and known["url"] == url
                         and path.stat().st_size == known["bytes"] and sha256(path) == known["sha256"])
                if not valid:
                    if not download:
                        raise ValueError(f"Missing/unverified source snapshot: {key}; run with --download once")
                    path.parent.mkdir(parents=True, exist_ok=True)
                    temporary = path.with_suffix(path.suffix + ".part")
                    for attempt in range(3):
                        try:
                            total = 0
                            with client.stream("GET", url) as response:
                                response.raise_for_status()
                                with temporary.open("wb") as handle:
                                    for chunk in response.iter_bytes(1024 * 1024):
                                        total += len(chunk)
                                        if total > 150_000_000:
                                            raise ValueError("Source exceeds the 150 MB per-file limit")
                                        handle.write(chunk)
                            temporary.replace(path)
                            if known and known["url"] == url and sha256(path) != known["sha256"]:
                                raise ValueError("Pinned upstream content differs from the recorded checksum: " + key)
                            break
                        except (httpx.HTTPError, OSError):
                            if attempt == 2:
                                raise
                            time.sleep(attempt + 1)
                records.append({"source": name, "path": key, "url": url,
                                "downloaded_at_utc": known.get("downloaded_at_utc") if valid and known.get("downloaded_at_utc")
                                    else datetime.fromtimestamp(path.stat().st_mtime, timezone.utc).isoformat(),
                                "bytes": path.stat().st_size, "sha256": sha256(path)})
                print(f"Verified {key} ({path.stat().st_size:,} bytes)", flush=True)
    lock = {"schema_version": 1, "sources": {key: {k: v for k, v in source.items() if k not in {"base", "files"}}
            for key, source in catalog.items()}, "files": records}
    lock_path.parent.mkdir(parents=True, exist_ok=True)
    lock_path.write_text(json.dumps(lock, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return lock


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--download", action="store_true")
    options = parser.parse_args()
    acquire(Path(__file__).resolve().parents[1], options.download)
