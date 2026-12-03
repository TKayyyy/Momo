# Mô hình (`models`)

Lưu trữ trọng số baseline đóng gói sẵn, registry kiểm chứng checksum và hồ sơ các mô hình nghiên cứu.

- `baseline.joblib`: mô hình TF-IDF + Logistic Regression mặc định chạy trên CPU trong ứng dụng web.
- `registry.json`: metadata, phiên bản scikit-learn, ngưỡng và mã SHA-256 dùng để `verify-model` kiểm tra toàn vẹn.
- `model-info.json`: tổng hợp metadata giữa các phiên bản dataset và model.
- `candidates/`: lưu các mô hình thử nghiệm tách riêng khỏi bản mặc định (như `content-risk-v1`, `public-original-v1`).
- `cards/`: hồ sơ mô hình (`transformer-v3-vi`, `fintrust-v7` gồm `training.json`, `calibration.json`, `source-lineage.json`).
- `archive/`: lưu trữ các bản model cũ.
- `checkpoints/` (không đưa lên git): thư mục chứa trọng số neural dung lượng lớn khi tải hoặc huấn luyện cục bộ.
