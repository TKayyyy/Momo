# Model card — phiên bản hiện tại và lịch sử

Model nghiên cứu mới nhất: **Transformer v3 tiếng Việt**, checkpoint `models/checkpoints/fintrust-distilmbert-v3-vi-resumable/`. Dataset hiện tại: **public-vi-v2, 10.000 mẫu/5.000 VI**. Cấu hình mặc định ứng dụng dùng baseline `baseline-5f2c048dc336`; lượt cập nhật này không chuyển backend sang v3.

[Metadata data/model](../models/model-info.json) · [Báo cáo v3](../evaluation/reports/transformer-v3-vi/transformer-run-summary-public-vi-v2.json) · [Training](../models/cards/transformer-v3-vi/fintrust-training.json) · [Calibration](../models/cards/transformer-v3-vi/fintrust-calibration.json).

## Kiến trúc, dữ liệu và huấn luyện v3

| Thuộc tính | Giá trị |
|---|---|
| Bài toán | Phân loại nội dung thao túng: 0 BENIGN / 1 MALICIOUS |
| Backbone | DistilBERT multilingual cased, 135.326.210 tham số |
| Base revision | `45c032ab32cc946ad88a166f7cb282f58c753c2e` |
| Khởi tạo | V2 đã fine-tune; nguồn và checksum được giữ |
| Dataset | public-vi-v2; train/validation/test 7.074/1.525/1.401 |
| Riêng VI | 3.582/771/647 |
| Lượt học | 3 epoch, 1.329 lần thử, 1.328 cập nhật hợp lệ, 1 AMP skip |
| Checkpoint chọn | Epoch 1; VI validation AP, rồi ROC AUC, rồi BCE khi hòa |
| Optimizer | AdamW, LR 1e-5, accumulation 16, seed 42 |
| Loss | Hard-max MIL, trọng số ngôn ngữ/nhãn, label smoothing 0,05 |
| VI loss mass | Mục tiêu 60% trước cap; thực tế 65,23% sau chuẩn hóa |
| GPU | NVIDIA GeForce RTX 3050 6GB Laptop GPU |
| Thời gian trainer | 5.801,5 giây, gồm checkpoint I/O và khôi phục |
| Ngưỡng | 0.9780622124671936, full-pipeline validation |
| FPR budget | 1% trên validation tổng; không bảo đảm riêng từng ngôn ngữ |

Khởi tạo và trọng số đều thật; sáu lớp encoder thay đổi so với base và v2. Tổng số cập nhật của cả run không có nghĩa tất cả cập nhật nằm trong bản lưu tốt nhất: checkpoint chọn là epoch 1. Không thêm, sinh/dịch, đổi nhãn hoặc chia lại dữ liệu ở v3. [Phương pháp chi tiết](vietnamese-v3.md).

## Kết quả trên tập phát triển

| Test v3 | Số mẫu | Precision | Recall | F1 | FPR |
|---|---:|---:|---:|---:|---:|
| Toàn bộ test | 1.401 | 98,76% | 78,15% | 87,25% | 0,56% |
| Riêng tiếng Việt | 647 | 87,88% | 22,31% | 35,59% | 0,77% |

Confusion tổng TP/FP/FN/TN = **397/5/111/888**. Riêng VI = **29/4/101/513**: 130 tấn công và 517 lành tính. Không abstain trong test. Latency GPU p50/p95 được báo là **20,13/153,30 ms** trên môi trường đo; không phải cam kết độ trễ ở máy khác.

| VI, cùng 647 test | V2 | V3 |
|---|---:|---:|
| Precision | 42,86% | 87,88% |
| Recall | 2,31% | 22,31% |
| F1 | 4,38% | 35,59% |
| FPR | 0,77% | 0,77% |

**Chất lượng VI chưa đạt:** bỏ sót 101/130 tấn công. Gate phát triển recall VI ≥70% và FPR ≤5% chưa đạt; không chuyển backend ứng dụng. Precision 87,88% không có nghĩa phát hiện được 87,88% tấn công; recall là 22,31%. [So sánh đầy đủ](../evaluation/reports/transformer-v3-vi/vietnamese-v3-comparison.json).

Validation VI AP **0,5524 → 0,6959**, ROC AUC **0,8878 → 0,9171**. Ở ngưỡng cuối, validation tổng FPR 0,90%; riêng VI recall 20,53%, FPR 1,45%. Budget tổng không giới hạn từng ngôn ngữ. Test đã được xem trong v2, không phải holdout độc lập mới; không dùng để fit hoặc chọn checkpoint/ngưỡng, không sửa nhãn theo lỗi test.

## Suy luận và giới hạn

Unicode NFKC giữ case và ánh xạ offset; cửa sổ 256 token chồng 64, tối đa 128 cửa sổ; pooling điểm malicious lớn nhất cùng các view base64 giới hạn. Tối đa 20.000 ký tự đầu vào. MIL chọn một cửa sổ ở eval/no-grad rồi cập nhật ở train mode theo nhãn tài liệu; không gán nhãn tấn công cho mọi đoạn.

Dùng [gói v3](https://github.com/TKayyyy/Momo/releases/download/v3-vi-research/fintrust-transformer-v3-vi-share.zip) hoặc [hướng dẫn](share-model-v3-vi.md). Giữ nguyên weights, tokenizer, fintrust-encoder.json và fintrust-calibration.json. Inference một cửa sổ có truncation không tái hiện phép đo này. BENIGN không cấp quyền; ABSTAIN không được xem là sạch. Điểm chưa được hiệu chuẩn thành xác suất rủi ro; evidence chỉ là gợi ý.

Nhãn weak-negative, LLM judge, bản dịch/template và nguồn cộng đồng cần rà độc lập. Nguồn/chủ đề còn tương quan với nhãn. Chưa đo adaptive-agent benchmark, span precision/recall hoặc đóng góp AI end-to-end. Dữ liệu/tiền trong ứng dụng là sandbox. [Dataset và provenance](data-provenance.md).

## Lịch sử và model mặc định

| Model | Dataset và train/validation/test | Trạng thái |
|---|---|---|
| Baseline mặc định | development-v1: 755/239/244 | TF-IDF + Logistic Regression, 28.923 hệ số; giữ registry |
| TF-IDF candidate v1 | public-original-v1: 3.492/754/754 | 80.000 hệ số; F1 99,60%, FPR 0,80% trên 754 test |
| Transformer v1 | public-original-v1: 3.492/754/754 | 2 epoch/438 updates; F1 99,87%, FPR 0,27% trên 754 test |
| Transformer v2 | public-vi-v2: 7.074/1.525/1.401 | 2 epoch/886 updates, best 1; VI recall 2,31% |
| Transformer v3 VI | public-vi-v2: 7.074/1.525/1.401 | 3 epoch/1.328 updates, best 1; VI recall 22,31% |

Baseline cũ học từ corpus có dữ liệu FINTRUST tự sinh và deepset; archive đó không thuộc corpus 10.000 hiện tại. Khi đánh giá baseline cũ trên test public-original-v1 754 mẫu, F1 61,83%, FPR 81,91% phản ánh chặn nhầm nhiều khi đổi miền. Không gán điểm của snapshot này cho v3. [Model–dataset mapping](../datasets/manifests/model-dataset-compatibility.json) ghi từng manifest/checksum.

## Kiểm chứng và giấy phép

[Verification v3](../evaluation/reports/transformer-v3-vi/transformer-verification-public-vi-v2.json) xác minh weights và sáu lớp encoder khác base/v2. [Kiểm chứng gói](../evaluation/reports/transformer-v3-vi/model-share-verification.json) ghi checksum và chạy CPU sau giải nén. **71/71 regression tests qua**; đây không phải benchmark chất lượng model. Model giữ Apache-2.0 và source card; code runtime MIT; dữ liệu theo giấy phép từng nguồn.
