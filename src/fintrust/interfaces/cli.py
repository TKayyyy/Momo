import argparse
import json
import sys
from pathlib import Path
from fintrust.settings import ROOT, Settings

def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(prog="fintrust")
    commands = parser.add_subparsers(dest="command", required=True)
    dataset = commands.add_parser("dataset")
    dataset.add_argument("--include-public", action="store_true", help="Legacy alias for --download; no generated data")
    dataset.add_argument("--download", action="store_true", help="Download pinned original source snapshots")
    dataset.add_argument("--target", type=int, default=10000)
    commands.add_parser("audit-data")
    commands.add_parser("train", help="Train an isolated candidate; keep the application model unchanged")
    verification = commands.add_parser("verify-model")
    verification.add_argument("--candidate", action="store_true")
    evaluation = commands.add_parser("evaluate")
    evaluation.add_argument("--backend", choices=["baseline","hf","azure"], default="baseline")
    evaluation.add_argument("--candidate", action="store_true")
    inspect = commands.add_parser("inspect")
    inspect.add_argument("text")
    serve = commands.add_parser("serve")
    serve.add_argument("--host", default="127.0.0.1")
    serve.add_argument("--port", type=int, default=8000)
    commands.add_parser("evaluate-system")
    args = parser.parse_args()
    # Source-checkout utilities are deliberately outside the runtime package.
    sys.path.insert(0, str(ROOT))
    if args.command == "dataset":
        if args.target == 10000:
            from training.vietnamese_data import prepare_vietnamese
            result = prepare_vietnamese(ROOT, args.download or args.include_public, args.target)
        else:
            from training.research_data import prepare_research
            result = prepare_research(ROOT, args.target, args.download or args.include_public)
    elif args.command == "audit-data":
        from training.audit_data import audit
        result = audit(ROOT)
    elif args.command == "train":
        from training.train_baseline import train
        result = train(ROOT)
    elif args.command == "verify-model":
        from fintrust.verification import verify_baseline
        from training.dataset_lineage import candidate_registry
        result = verify_baseline(Settings(), candidate_registry(ROOT) if args.candidate else None)
    elif args.command == "evaluate":
        from evaluation.evaluate_detection import evaluate
        result = evaluate(ROOT, args.backend, args.candidate)
    elif args.command == "evaluate-system":
        from evaluation.evaluate_system import evaluate
        result = evaluate(ROOT)
    elif args.command == "inspect":
        from fintrust.detection.pipeline import build_pipeline
        result = build_pipeline(Settings()).inspect(args.text).model_dump(mode="json")
    else:
        import uvicorn
        uvicorn.run("fintrust.interfaces.api:app", host=args.host, port=args.port)
        return
    print(json.dumps(result, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
