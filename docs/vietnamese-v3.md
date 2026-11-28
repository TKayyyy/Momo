# Cải thiện tiếng Việt — Transformer v3

Giữ nguyên corpus public-vi-v2 (10.000 mẫu), không sinh/dịch thêm và không sửa nhãn. Train 7.074, validation 1.525, test 1.401. Dữ liệu và snapshot cũ được giữ nguyên.

V3 khởi tạo từ checkpoint v2 đã xác minh. Loss theo từng tài liệu được nhân trọng số nghịch tần suất từng cặp ngôn ngữ/nhãn, giới hạn trọng số thô 4 rồi chuẩn hóa trung bình bằng 1. Khối lượng mục tiêu của tiếng Việt là 60% trước giới hạn, chia đều hai nhãn. Cách nhân sau cross entropy tránh mất tác dụng trọng số ở micro-batch một tài liệu. Có label smoothing 0,05; AdamW LR 1e-5, accumulation 16, seed 42, 3 epoch.

Checkpoint chọn theo Average Precision tiếng Việt trên validation, rồi ROC AUC và BCE nếu hòa. Ngưỡng runtime vẫn chọn trên validation với cùng ngân sách FPR tổng 1% như v2. Không chỉnh theo test. Ý tưởng cân bằng nhãn riêng theo ngôn ngữ được điều chỉnh từ [Jung & Plas, Findings of EACL 2024](https://aclanthology.org/2024.findings-eacl.157/); không tuyên bố tái lập bài báo hoặc gán rank hội nghị chính cho Findings. Tham số loss theo [PyTorch 2.7](https://docs.pytorch.org/docs/2.7/generated/torch.nn.CrossEntropyLoss.html).

| Test tiếng Việt (647 mẫu) | v2 | v3 |
|---|---:|---:|
| Recall | 2.31% | 22.31% |
| F1 | 4.38% | 35.59% |
| FPR | 0.77% | 0.77% |

Kết quả đầy đủ và kiểm chứng trọng số trong [evaluation/reports/transformer-v3-vi](../evaluation/reports/transformer-v3-vi). Tập test là tập phát triển đã được xem ở v2, không phải holdout độc lập. Cần xem thêm nhãn yếu và thiên lệch nguồn.

Khôi phục khi mất điện: scripts/continue-vietnamese.ps1 dùng hai thế hệ snapshot có SHA-256 và ghi nguyên tử; lưu model, AdamW, scheduler, FP16 scaler, RNG, epoch/vị trí và lịch sử ở ranh giới cập nhật, không làm lại những bước đã lưu. Tác vụ/shortcut đăng nhập riêng được tự gỡ sau khi hoàn tất. Trạng thái ở var/vietnamese-training/job.json.

## Snapshot data/model đã đối chiếu

Dataset giữ nguyên public-vi-v2: 6.523 lành tính/3.477 tấn công; VI 4.023/977. Train/validation/test 7.074/1.525/1.401, riêng VI 3.582/771/647. [Nguồn gốc](data-provenance.md), [metadata](../models/model-info.json).

V3 chạy 3 epoch, 1.329 lần thử optimizer, 1.328 cập nhật hợp lệ và 1 AMP skip; bản chọn ở epoch 1. Label smoothing 0,05, AdamW LR 1e-5, accumulation 16, seed 42. Khối lượng VI mục tiêu 60% trước cap, thực tế 65,23% loss mass sau cap/chuẩn hóa. Thời gian trainer 5.801,5 giây có chi phí checkpoint I/O và khôi phục, không phải compute GPU thuần.

Ngưỡng 0,9780622124671936 giữ cùng FPR budget tổng 1% trên validation như v2. Test tổng precision/recall/F1 = 98,76%/78,15%/87,25%, FPR 0,56%. Riêng VI precision/recall/F1 = 87,88%/22,31%/35,59%, FPR 0,77%: 29 TP, 4 FP, 101 FN, 513 TN. Vẫn bỏ sót 101/130 tấn công; chưa đạt gate recall ≥70%/FPR ≤5%, chưa thay backend ứng dụng.

Validation VI AP 0,5524 → 0,6959; ROC AUC 0,8878 → 0,9171. Ở ngưỡng cuối validation tổng FPR 0,90%, riêng VI 1,45%; budget tổng không phải giới hạn từng ngôn ngữ. Dataset version v2 không thay đổi khi model lên v3. Nhãn yếu và source/topic bias còn tồn tại; test đã được xem trước, chưa phải holdout độc lập.
