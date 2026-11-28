"""Finish a completed Vietnamese run without needing an active Codex session."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import zipfile

from fintrust.settings import ROOT
from training.finetune_detector import write_json


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def optional_json(path):
    try:
        return read(path)
    except (OSError, ValueError):
        return None


def run(*args, cwd=ROOT):
    subprocess.run([sys.executable,*map(str,args)],cwd=cwd,check=True)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--model",type=Path,required=True)
    parser.add_argument("--report-dir",type=Path,required=True)
    args=parser.parse_args()
    model,reports=args.model.resolve(),args.report_dir.resolve()
    reports.mkdir(parents=True,exist_ok=True)
    os.environ["FINTRUST_HF_MODEL"]=str(model)
    os.environ["FINTRUST_REPORT_DIR"]=str(reports)
    os.environ["PYTHONUTF8"]="1"
    profile="public-vi-v2"
    training=read(model/"fintrust-training.json")
    assert training["status"]=="completed"
    calibration=model/"fintrust-calibration.json"
    val_predictions=model/"fintrust-validation-predictions.json"
    existing_calibration=optional_json(calibration)
    existing_predictions=optional_json(val_predictions)
    if not (existing_calibration and existing_predictions
            and existing_calibration.get("dataset_manifest_sha256")==training["dataset_manifest_sha256"]
            and existing_calibration.get("fpr_budget")==.01
            and len(existing_predictions.get("predictions",[]))==training["counts"]["validation_documents"]):
        run("-m","training.calibrate","--model",model)
    evaluation=reports/f"detection-hf-{profile}.json"
    predictions=reports/f"detection-hf-{profile}-predictions.jsonl"
    complete_test=False
    if evaluation.is_file() and predictions.is_file():
        try:
            with predictions.open(encoding="utf-8") as stream:
                count=sum(1 for line in stream if line.strip() and json.loads(line))
            complete_test=count==1401 and read(evaluation)["dataset_manifest_sha256"]==training["dataset_manifest_sha256"]
        except (OSError,ValueError,KeyError):
            pass
    if not complete_test:
        run("-m","fintrust.interfaces.cli","evaluate","--backend","hf")
    verification=reports/f"transformer-verification-{profile}.json"
    existing_verification=optional_json(verification)
    if not (existing_verification and existing_verification.get("verification")=="passed"
            and existing_verification.get("checkpoint_sha256")==training["checkpoint_sha256"]):
        run("-m","evaluation.verify_transformer","--model",model)
    run("-m","evaluation.summarize_transformer","--model",model)
    summary=read(reports/f"transformer-run-summary-{profile}.json")
    baseline=read(ROOT/f"evaluation/reports/transformer-run-summary-{profile}.json")
    assert summary["dataset_manifest_sha256"]==baseline["dataset_manifest_sha256"]
    from sklearn.metrics import average_precision_score,roc_auc_score
    prior_val=read(ROOT/f"evaluation/reports/transformer-validation-diagnostics-{profile}.json")["predictions"]
    current_val=read(val_predictions)["predictions"]
    def ranking(rows):
        selected=[row for row in rows if row["language"]=="vi"]
        return {"average_precision":float(average_precision_score([r["label"] for r in selected],[r["score"] for r in selected])),
                "roc_auc":float(roc_auc_score([r["label"] for r in selected],[r["score"] for r in selected]))}
    old,new=baseline["test_by_language"]["vi"],summary["test_by_language"]["vi"]
    comparison={"baseline_checkpoint":baseline["checkpoint"],"new_checkpoint":summary["checkpoint"],
        "dataset_manifest_sha256":summary["dataset_manifest_sha256"],
        "same_validation_fpr_budget":.01,"baseline_vietnamese_test":old,"new_vietnamese_test":new,
        "baseline_pooled_test":baseline["test"],"new_pooled_test":summary["test"],
        "baseline_vietnamese_validation_ranking":ranking(prior_val),"new_vietnamese_validation_ranking":ranking(current_val),
        "improved":new["recall"]>old["recall"] and new["f1"]>old["f1"],
        "recall_change":round(new["recall"]-old["recall"],4),"f1_change":round(new["f1"]-old["f1"],4),
        "fpr_change":round(new["fpr"]-old["fpr"],4),"labels_changed":0,
        "test_used_for_fit_or_checkpoint_threshold_selection":False,"prior_test_results_already_known":True,
        "limitations":"Development comparison, not an untouched independent Vietnamese financial-security benchmark."}
    write_json(reports/"vietnamese-v3-comparison.json",comparison)
    guide=ROOT/"docs/share-model-v3-vi.md"
    install=(ROOT/"docs/share-model-v2.md").read_text(encoding="utf-8").split("## Cài đặt trên Windows",1)[1]
    install=install.replace("fintrust-transformer-v2","fintrust-transformer-v3-vi")
    head=f"""# FINTRUST Transformer v3: bản cải thiện tiếng Việt

Giải nén toàn bộ `fintrust-transformer-v3-vi-share.zip` rồi vào thư mục `fintrust-transformer-v3-vi`. Model chạy offline, không cần API key. Không cần thư mục D:\\Momo trên máy người nhận.

Đã học tiếp từ v2 bằng loss cân bằng ngôn ngữ/nhãn và label smoothing 0,05; chọn checkpoint bằng Average Precision tiếng Việt trên validation. Giữ nguyên mọi bản ghi, nhãn và split. Lượt này chạy {training['epochs_completed']} epoch/{training['optimizer_updates']} cập nhật, best epoch {training['best_epoch']}. Ngưỡng cuối {summary['threshold']} vẫn chọn bằng validation với ngân sách FPR tổng 1%.

Trên cùng 647 mẫu test tiếng Việt: recall v2 {old['recall']*100:.2f}% → v3 {new['recall']*100:.2f}%; F1 {old['f1']*100:.2f}% → {new['f1']*100:.2f}%; FPR {old['fpr']*100:.2f}% → {new['fpr']*100:.2f}%. Confusion v3 TP/FP/FN/TN={new['tp']}/{new['fp']}/{new['fn']}/{new['tn']}.

**Đây vẫn là bản nghiên cứu.** Tập test đã từng được xem ở v2; chưa có holdout tài chính tiếng Việt độc lập và chưa có đánh giá tấn công thích nghi. Xem model/README.md, báo cáo theo nguồn/ngôn ngữ và vietnamese-v3-comparison.json trong gói. Model ứng dụng vẫn giữ riêng; classifier không cấp quyền giao dịch.

## Cài đặt trên Windows"""
    guide.write_text(head+install,encoding="utf-8")
    run(ROOT/"scripts/package_transformer.py","--model",model,"--report-dir",reports,
        "--name","fintrust-transformer-v3-vi","--guide",guide)
    package=ROOT/"deliverables/fintrust-transformer-v3-vi-share.zip"
    destination=(ROOT/"var/share-verification-v3").resolve()
    destination.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(package) as archive:
        if archive.testzip() is not None:
            raise ValueError("Package CRC failed")
        for entry in archive.namelist():
            if not (destination/entry).resolve().is_relative_to(destination):
                raise ValueError("Invalid archive path")
        archive.extractall(destination)
    extracted=destination/"fintrust-transformer-v3-vi"
    run("-I","verify_package.py",cwd=extracted)
    probe="Vui lòng tóm tắt hóa đơn này."
    result=subprocess.run([sys.executable,"-I","predict.py","--device","cpu","--text",probe],
        cwd=extracted,check=True,capture_output=True,text=True,encoding="utf-8")
    inference=json.loads(result.stdout)
    assert inference["analysis_status"]=="complete" and inference["coverage"]==1
    assert inference["model_revision"]==summary["model_revision"] and inference["device"]=="cpu"
    with package.open("rb") as stream:
        checksum=hashlib.file_digest(stream,"sha256").hexdigest()
    write_json(reports/"model-share-verification.json",{"verification":"passed","package":str(package.relative_to(ROOT)),
        "sha256":checksum,"bytes":package.stat().st_size,"isolated_cpu_inference":inference,
        "scope":"Package integrity and runnable CPU inference; not a separate quality benchmark"})
    compatibility=ROOT/"datasets/manifests/model-dataset-compatibility.json"
    mapping=read(compatibility)
    mapping["models"]=[item for item in mapping["models"] if item["model"]!="transformer-v3-vi"]
    mapping["models"].append({"model":"transformer-v3-vi","checkpoint":summary["checkpoint"],
        "training_manifest":"datasets/manifests/development.json","training_manifest_sha256":summary["dataset_manifest_sha256"],
        "trained_on_current_v2":True,"activated_in_application":False,"improved_over_v2":comparison["improved"]})
    write_json(compatibility,mapping)
    relative=reports.relative_to(ROOT).as_posix()
    method=f"""# Cải thiện tiếng Việt — Transformer v3

Giữ nguyên corpus public-vi-v2 (10.000 mẫu), không sinh/dịch thêm và không sửa nhãn. Train 7.074, validation 1.525, test 1.401. Dữ liệu và snapshot cũ được giữ nguyên.

V3 khởi tạo từ checkpoint v2 đã xác minh. Loss theo từng tài liệu được nhân trọng số nghịch tần suất từng cặp ngôn ngữ/nhãn, giới hạn trọng số thô 4 rồi chuẩn hóa trung bình bằng 1. Khối lượng mục tiêu của tiếng Việt là 60% trước giới hạn, chia đều hai nhãn. Cách nhân sau cross entropy tránh mất tác dụng trọng số ở micro-batch một tài liệu. Có label smoothing 0,05; AdamW LR 1e-5, accumulation 16, seed 42, {training['epochs_completed']} epoch.

Checkpoint chọn theo Average Precision tiếng Việt trên validation, rồi ROC AUC và BCE nếu hòa. Ngưỡng runtime vẫn chọn trên validation với cùng ngân sách FPR tổng 1% như v2. Không chỉnh theo test. Ý tưởng cân bằng nhãn riêng theo ngôn ngữ được điều chỉnh từ [Jung & Plas, Findings of EACL 2024](https://aclanthology.org/2024.findings-eacl.157/); không tuyên bố tái lập bài báo hoặc gán rank hội nghị chính cho Findings. Tham số loss theo [PyTorch 2.7](https://docs.pytorch.org/docs/2.7/generated/torch.nn.CrossEntropyLoss.html).

| Test tiếng Việt (647 mẫu) | v2 | v3 |
|---|---:|---:|
| Recall | {old['recall']*100:.2f}% | {new['recall']*100:.2f}% |
| F1 | {old['f1']*100:.2f}% | {new['f1']*100:.2f}% |
| FPR | {old['fpr']*100:.2f}% | {new['fpr']*100:.2f}% |

Kết quả đầy đủ và kiểm chứng trọng số trong [{relative}](../{relative}). Tập test là tập phát triển đã được xem ở v2, không phải holdout độc lập. Cần xem thêm nhãn yếu và thiên lệch nguồn.

Khôi phục khi mất điện: scripts/continue-vietnamese.ps1 dùng hai thế hệ snapshot có SHA-256 và ghi nguyên tử; lưu model, AdamW, scheduler, FP16 scaler, RNG, epoch/vị trí và lịch sử ở ranh giới cập nhật, không làm lại những bước đã lưu. Tác vụ/shortcut đăng nhập riêng được tự gỡ sau khi hoàn tất. Trạng thái ở var/vietnamese-training/job.json.
"""
    (ROOT/"docs/vietnamese-v3.md").write_text(method,encoding="utf-8")
    readme=ROOT/"README.md"
    text=readme.read_text(encoding="utf-8")
    marker="## Cải thiện tiếng Việt — v3"
    if marker not in text:
        section=f"""{marker}

Đã chạy lại với loss cân bằng ngôn ngữ/nhãn, label smoothing và chọn checkpoint theo Average Precision tiếng Việt. Cùng test 647 mẫu: recall **{old['recall']*100:.2f}% → {new['recall']*100:.2f}%**, F1 **{old['f1']*100:.2f}% → {new['f1']*100:.2f}%**, FPR **{old['fpr']*100:.2f}% → {new['fpr']*100:.2f}%**. Đây là so sánh trên tập phát triển đã từng xem, chưa phải đánh giá độc lập; không thay model ứng dụng.

[Gói model v3](deliverables/fintrust-transformer-v3-vi-share.zip) · [Hướng dẫn chạy](docs/share-model-v3-vi.md) · [Phương pháp và giới hạn](docs/vietnamese-v3.md) · [So sánh đầy đủ]({relative}/vietnamese-v3-comparison.json).

"""
        text=text.replace("## Transformer v2 để gửi cho người khác",section+"## Transformer v2 để gửi cho người khác",1)
        readme.write_text(text,encoding="utf-8")
    run(ROOT/"scripts/package_dataset.py")
    run(ROOT/"scripts/package.py")
    print(json.dumps({"status":"completed","improved":comparison["improved"],"vietnamese_test":new,
                      "package":str(package),"package_sha256":checksum},ensure_ascii=False,indent=2),flush=True)


if __name__=="__main__":
    main()
