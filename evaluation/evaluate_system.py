"""Execute real regression tests and publish their results, not an agent ASR."""
import json
from pathlib import Path
import subprocess
import sys
import xml.etree.ElementTree as ET

def evaluate(root: Path):
    folder=root/"evaluation/reports"
    folder.mkdir(parents=True,exist_ok=True)
    junit=folder/"system-junit.xml"
    completed=subprocess.run([sys.executable,"-m","pytest","-q","tests",
        "--junitxml="+str(junit)],cwd=root,capture_output=True,text=True,encoding="utf-8")
    if not junit.exists():
        raise RuntimeError("Regression runner failed: "+completed.stderr[-2000:])
    cases=[]
    for element in ET.parse(junit).iter("testcase"):
        status="passed"
        if element.find("failure") is not None: status="failed"
        elif element.find("error") is not None: status="error"
        elif element.find("skipped") is not None: status="skipped"
        cases.append({"name":element.attrib["classname"]+"::"+element.attrib["name"],
            "status":status,"seconds":float(element.attrib.get("time","0"))})
    report={"kind":"sandbox regression suite","exit_code":completed.returncode,
        "total":len(cases),"passed":sum(c["status"]=="passed" for c in cases),
        "failed":sum(c["status"] in {"failed","error"} for c in cases),
        "skipped":sum(c["status"]=="skipped" for c in cases),"cases":cases,
        "limitations":"Fixed regression cases with deterministic proposals and a separately tested optional LLM adapter. Not an adaptive attack benchmark, AgentDojo score, or proof of zero attack success."}
    (folder/"system.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    if completed.returncode:
        print(completed.stdout)
        raise RuntimeError("Regression tests failed; see evaluation/reports/system.json")
    return report
