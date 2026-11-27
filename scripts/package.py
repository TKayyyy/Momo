"""Build a reviewable source archive using an explicit allowlist, excluding local secrets/state."""
from pathlib import Path
import zipfile
import hashlib

ROOT=Path(__file__).resolve().parents[1]
FILES=["README.md","LICENSE","THIRD_PARTY_NOTICES.md","pyproject.toml","requirements.lock","requirements-transformers.lock","requirements-data.lock","requirements-inference.lock",".gitattributes",
       ".env.example",".gitignore",".dockerignore","Dockerfile","compose.yaml"]
FOLDERS=["src/fintrust","apps/web","configs","training","datasets/processed","datasets/manifests","datasets/archive",
         "datasets/licenses","models","evaluation","tests","docs","scripts","deploy",".github"]
SKIP={"node_modules","__pycache__",".pytest_cache","checkpoints",".venv"}

def main():
    destination=ROOT/"deliverables/fintrust-ai-source.zip"
    destination.parent.mkdir(parents=True,exist_ok=True)
    paths=[ROOT/name for name in FILES]
    for folder in FOLDERS:
        paths.extend(path for path in (ROOT/folder).rglob("*") if path.is_file()
            and not any(part in SKIP for part in path.relative_to(ROOT).parts)
            and not path.name.startswith("visafe-")
            and path.suffix not in {".pyc",".zip"})
    paths.extend([ROOT/"research/core-study.json",ROOT/"research/experiment-plan.json",
                  ROOT/"research/publication-audit.json",ROOT/"research/vietnamese-v3-protocol.json",
                  ROOT/"research/vietnamese-v3-code.lock.json",ROOT/"research/vietnamese-v3-resumable-code.lock.json"])
    paths.append(ROOT/"deliverables/README.md")
    with zipfile.ZipFile(destination,"w",zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(set(paths)):
            if path.is_file():
                archive.write(path,Path("fintrust-ai")/path.relative_to(ROOT))
    with zipfile.ZipFile(destination) as archive:
        assert archive.testzip() is None
        assert not any("/var/" in name or name.endswith("/.env") or "/node_modules/" in name for name in archive.namelist())
        count=len(archive.namelist())
    digest=hashlib.sha256(destination.read_bytes()).hexdigest()
    print(f"{destination}\nfiles={count}\nsha256={digest}")

if __name__=="__main__": main()
