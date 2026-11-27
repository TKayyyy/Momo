"""Atomic local training snapshots, with a previous generation for power-loss recovery."""
import hashlib
import json
import os
from pathlib import Path


def sha256(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def atomic_json(path, value):
    temporary = path.with_suffix(path.suffix + ".tmp")
    with temporary.open("w", encoding="utf-8") as stream:
        json.dump(value, stream, ensure_ascii=False, indent=2, allow_nan=False)
        stream.flush()
        os.fsync(stream.fileno())
    temporary.replace(path)


def capture_rng():
    import random
    import numpy as np
    import torch
    numpy_state = np.random.get_state()
    return {"python": random.getstate(), "torch_cpu": torch.get_rng_state(),
            "torch_cuda": torch.cuda.get_rng_state_all() if torch.cuda.is_available() else [],
            "numpy": [numpy_state[0], torch.tensor(numpy_state[1].astype("int64")),
                      numpy_state[2], numpy_state[3], numpy_state[4]]}


def restore_rng(state):
    import random
    import numpy as np
    import torch
    random.setstate(state["python"])
    torch.set_rng_state(state["torch_cpu"])
    if state["torch_cuda"] and torch.cuda.is_available():
        torch.cuda.set_rng_state_all(state["torch_cuda"])
    value = state["numpy"]
    np.random.set_state((value[0], value[1].numpy().astype("uint32"), value[2], value[3], value[4]))


def save_snapshot(output: Path, state: dict, run_fingerprint: str):
    import torch
    folder = output / "resume"
    folder.mkdir(parents=True, exist_ok=True)
    # Include epoch/position because the epoch-complete state can have the same update count.
    name = f"state-{state['updates']:08d}-{state['epoch']:03d}-{state['position']:06d}"
    path = folder / (name + ".pt")
    temporary = path.with_suffix(".pt.tmp")
    with temporary.open("wb") as stream:
        torch.save(state, stream)
        stream.flush()
        os.fsync(stream.fileno())
    temporary.replace(path)
    metadata = {"schema_version": 1, "file": path.name, "sha256": sha256(path),
                "bytes": path.stat().st_size, "run_fingerprint": run_fingerprint,
                "epoch": state["epoch"], "position": state["position"], "updates": state["updates"]}
    atomic_json(folder / (name + ".json"), metadata)
    atomic_json(output / "fintrust-resume.json", metadata)
    # Remove only our older individual snapshot files; keep two verified generations.
    for old in sorted(folder.glob("state-*.json"), reverse=True)[2:]:
        tensor_file = old.with_suffix(".pt")
        if not old.resolve().is_relative_to(folder.resolve()) or not tensor_file.resolve().is_relative_to(folder.resolve()):
            raise ValueError("Unexpected resume file location")
        tensor_file.unlink(missing_ok=True)
        old.unlink()
    return metadata


def load_snapshot(output: Path, run_fingerprint: str):
    import torch
    folder = output / "resume"
    for metadata_path in sorted(folder.glob("state-*.json"), reverse=True):
        try:
            metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
            path = (folder / metadata["file"]).resolve()
            if not path.is_relative_to(folder.resolve()) or metadata["run_fingerprint"] != run_fingerprint:
                continue
            if not path.is_file() or path.stat().st_size != metadata["bytes"] or sha256(path) != metadata["sha256"]:
                continue
            # These files are created locally, and still loaded with the restricted tensor loader.
            return torch.load(path, map_location="cpu", weights_only=True), metadata
        except (OSError, ValueError, KeyError, json.JSONDecodeError):
            continue
    return None, None
