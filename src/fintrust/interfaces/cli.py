"""Run real model inference on text supplied by the caller."""
import argparse
import json
import sys
from pathlib import Path
from fintrust.settings import Settings

def main():
    if hasattr(sys.stdout,"reconfigure"):sys.stdout.reconfigure(encoding="utf-8")
    parser=argparse.ArgumentParser(prog="fintrust")
    commands=parser.add_subparsers(dest="command",required=True)
    inspect=commands.add_parser("inspect")
    inspect.add_argument("text")
    inspect.add_argument("--model",type=Path)
    inspect.add_argument("--device",choices=["auto","cpu","cuda"],default="auto")
    commands.add_parser("verify-model")
    args=parser.parse_args()
    if args.command=="verify-model":
        from fintrust.verification import verify_baseline
        result=verify_baseline(Settings())
    else:
        if args.model:
            from fintrust.detection.calibrated import load_calibrated
            pipeline=load_calibrated(args.model,args.device)
        else:
            from fintrust.detection.pipeline import build_pipeline
            pipeline=build_pipeline(Settings())
        result=pipeline.inspect(args.text).model_dump(mode="json")
    print(json.dumps(result,ensure_ascii=False,indent=2))

if __name__=="__main__":main()
