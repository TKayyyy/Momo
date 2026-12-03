# Đánh giá và Báo cáo (`evaluation`)

Chứa mã nguồn chạy đánh giá mô hình phát hiện, kiểm thử hệ thống và lưu các báo cáo kết quả.

- `evaluate_detection.py`: đánh giá chất lượng bộ phát hiện (Precision, Recall, F1, FPR, độ trễ) trên tập test.
- `evaluate_system.py`: chạy bộ kiểm thử hồi quy `pytest` trên DB tạm và xuất báo cáo `system.json`, `system-junit.xml`.
- `verify_transformer.py`, `summarize_transformer.py`: kiểm chứng trọng số, suy luận thật và tổng hợp kết quả các bản Transformer.
- `finish_vietnamese.py`, `finish_v4.py`, `finish_v5.py`: hoàn tất đánh giá và tổng hợp báo cáo cho các đợt thử nghiệm tiếng Việt.
- `reports/`: lưu kết quả JSON, JSONL dự đoán và log huấn luyện qua các phiên bản (`detection.json`, `transformer-v3-vi/`, `content-risk-v1/`, `transformer-v7/`).
