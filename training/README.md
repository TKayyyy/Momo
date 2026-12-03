# Chuẩn bị dữ liệu và Huấn luyện (`training`)

Chứa mã nguồn xử lý dữ liệu, huấn luyện model baseline và fine-tune các mô hình Transformer.

- Chuẩn bị dữ liệu và kiểm tra nguồn: `prepare_data.py`, `public_sources.py`, `vietnamese_data.py`, `vi_sources.py`, `v4_data.py`, `content_risk_data.py`, `prepare_v5.py`, `prepare_v6.py`, `prepare_v7.py`, `audit_data.py`, `dataset_lineage.py`, `label_audit.py`.
- Huấn luyện baseline: `train_baseline.py` (TF-IDF word/char n-gram kết hợp Logistic Regression), `train_content_risk.py`.
- Huấn luyện Transformer và hiệu chuẩn: `download_encoder.py`, `finetune_detector.py`, `finetune_v4.py`, `finetune_v5.py`, `finetune_v6.py`, `finetune_v7.py`, `language_balance.py`, `thresholds.py`, `calibrate.py`, `resume_state.py`.
