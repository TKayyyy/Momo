# Fine-tune Transformer FINTRUST — cập nhật v3

Model nghiên cứu mới nhất là **v3 tiếng Việt**; dataset vẫn **public-vi-v2, 10.000 mẫu/5.000 VI**. Lượt đã hoàn tất: **3 epoch, 1.328 cập nhật hợp lệ, 1 AMP skip, best epoch 1**. [Model card](model-card.md), [metadata](../models/model-info.json), [báo cáo v3](../evaluation/reports/transformer-v3-vi/transformer-run-summary-public-vi-v2.json).

## Cấu hình và kết quả v3

- Backbone DistilBERT multilingual cased, 135.326.210 tham số; khởi tạo từ v2 đã xác minh. Giữ source revision và Apache-2.0 gốc, không remote code.
- Dùng nguyên 7.074 train / 1.525 validation / 1.401 test; riêng VI 3.582/771/647. Không sinh/dịch thêm, resample hoặc sửa nhãn/split.
- Hard-max MIL ở mức tài liệu; loss cân bằng ngôn ngữ/nhãn, raw cap 4 và chuẩn hóa mean 1; VI mục tiêu 60%, thực tế 65,23% loss mass. Label smoothing 0,05, AdamW LR 1e-5, accumulation 16, seed 42, FP16 và gradient checkpointing.
- Chọn checkpoint bằng **VI validation Average Precision**, sau đó ROC AUC và BCE khi hòa. Chọn **epoch 1**, không mặc định lưu epoch cuối.
- Ngưỡng **0,9780622124671936** từ full-pipeline validation, FPR budget tổng 1%. Không bảo đảm FPR riêng VI hoặc test.
- Test tổng F1 **87,25%**, FPR 0,56%; riêng VI recall **22,31%**, F1 **35,59%**, FPR 0,77%. Bỏ sót 101/130 tấn công VI; gate chất lượng VI chưa đạt, chưa thay backend ứng dụng.
- Trainer ghi 5.801,5 giây, gồm I/O checkpoint và khôi phục, không phải compute GPU thuần. Cả lượt có 1.328 updates nhưng bản chọn là checkpoint epoch 1.

Test đã được xem trong các lượt trước nên đây là so sánh phát triển, chưa phải holdout tài chính VI độc lập. [Phương pháp v3](vietnamese-v3.md) ghi công thức trọng số, nguồn ý tưởng và giới hạn.

## Model và cấu hình lượt v1 lịch sử

- Checkpoint gốc: [distilbert/distilbert-base-multilingual-cased](https://huggingface.co/distilbert/distilbert-base-multilingual-cased), revision `45c032ab32cc946ad88a166f7cb282f58c753c2e`, giấy phép Apache-2.0 theo model card.
- Chỉ tải config, tokenizer, model card và `model.safetensors`. Bản gốc cùng URL/checksum nằm ở `models/checkpoints/_pretrained/distilmbert/fintrust-source.json`. Không thực thi remote code hoặc nạp trọng số pickle.
- Model phân loại có 135.326.210 tham số. Backbone bắt đầu từ trọng số tiền huấn luyện; `pre_classifier` và classifier hai lớp được khởi tạo mới rồi học bằng dữ liệu FINTRUST.
- Train 3.492 tài liệu; validation 754 tài liệu. Tập test 754 tài liệu không dùng để fit hoặc chọn checkpoint/ngưỡng. Đây vẫn là tập phát triển đã từng được đọc kết quả, chưa phải holdout độc lập mới.
- Chạy 2 epoch, seed 42, AdamW learning rate `2e-5`, weight decay 0,01 cho trọng số thích hợp, warmup 10%, giảm learning rate tuyến tính và gradient clipping 1,0.
- Mỗi micro-step dùng một tài liệu; tích lũy gradient 16 tài liệu trước mỗi bước optimizer. Tổng dự kiến 438 bước optimizer. FP16 và gradient checkpointing phục vụ GPU RTX 3050 Laptop 6 GB.
- Cửa sổ tối đa 256 token gồm token đặc biệt, chồng lấn 64 token, tối đa 128 cửa sổ/tài liệu. Padding động theo batch, không cắt im lặng nội dung.

## Phương pháp học theo tài liệu

Script cũ gán nhãn tài liệu cho mọi cửa sổ. Cách đó có thể biến đoạn lành tính trong một tài liệu bị chèn lệnh thành mẫu dương tính sai. Script mới sử dụng **hard-max Multiple Instance Learning (MIL)**:

1. Chuẩn hóa Unicode NFKC và ký tự ẩn để phân tích nhưng giữ chữ hoa/thường, dấu và ánh xạ về văn bản gốc. Baseline TF-IDF vẫn dùng cấu hình casefold cũ.
2. Tokenize toàn bộ tài liệu rồi chia cửa sổ theo token. Mỗi cửa sổ giữ token ID và offset; tokenizer không làm mất phần cuối tài liệu. Vượt giới hạn bao phủ thì báo lỗi, không tự cắt và giữ nhãn.
3. Chạy model ở chế độ eval/no-grad để chọn cửa sổ có chênh lệch logit malicious–benign lớn nhất trong từng tài liệu.
4. Chạy lại cửa sổ được chọn ở chế độ train, tính cross-entropy theo **một nhãn tài liệu**, rồi backpropagate. Các cửa sổ còn lại không bị gán thêm nhãn tấn công.
5. Validation và suy luận lấy xác suất malicious lớn nhất trong các cửa sổ. Chọn checkpoint trên validation theo recall tại ngân sách FPR ứng viên 1%; nếu bằng nhau thì xét F1, sau đó document BCE.

Đây là huấn luyện latent-instance xấp xỉ: cửa sổ được chọn ở eval mode nhưng cập nhật có dropout ở train mode. Không phải bằng chứng đã tìm đúng đoạn tấn công, và chưa có nhãn span độc lập. Nhãn yếu cùng thiên lệch nguồn vẫn tồn tại; MIL không tự sửa các giới hạn dữ liệu này.

## Tái lập một thí nghiệm mới

Dùng Python 3.12 trong venv, requirements.lock, requirements-transformers.lock và requirements-data.lock. Lệnh dưới tạo output mới; không dùng để ghi đè v3 đã hoàn tất. Resume yêu cầu cấu hình, code và dataset khớp fingerprint.

~~~powershell
$env:TOKENIZERS_PARALLELISM = "false"
.\.venv\Scripts\python.exe -u -m training.finetune_detector --model models/checkpoints/_pretrained/distilmbert --init-checkpoint models/checkpoints/fintrust-distilmbert-v2 --output models/checkpoints/fintrust-vi-experiment-new --epochs 3 --batch-size 1 --accumulation 16 --max-length 256 --overlap 64 --learning-rate 1e-5 --language-balance --vietnamese-mass 0.6 --label-smoothing 0.05 --selection vietnamese-ap --fp16 --gradient-checkpointing --resume --checkpoint-steps 25
$env:FINTRUST_HF_MODEL = "D:\Momo\models\checkpoints\fintrust-vi-experiment-new"
$env:FINTRUST_REPORT_DIR = "D:\Momo\evaluation\reports\fintrust-vi-experiment-new"
.\.venv\Scripts\python.exe -m training.calibrate --model $env:FINTRUST_HF_MODEL
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli evaluate --backend hf
.\.venv\Scripts\python.exe -m evaluation.verify_transformer --model $env:FINTRUST_HF_MODEL
.\.venv\Scripts\python.exe -m evaluation.summarize_transformer --model $env:FINTRUST_HF_MODEL
~~~

Giữ report dir riêng để không ghi đè số đo v3. Chỉ chạy đánh giá lại khi có thay đổi cần xác minh; không dùng test chọn model/ngưỡng. Muốn kết luận nghiên cứu cần holdout chưa xem, annotation độc lập và nhiều seed. Lệnh train không tự thay registry hoặc backend ứng dụng.

[Chạy bản v3 có sẵn trên CPU/GPU](share-model-v3-vi.md), [khôi phục mất điện](power-recovery.md). Task đăng nhập v3 đã tự gỡ khi run hoàn tất; snapshot optimizer/RNG chỉ dùng cục bộ, không đóng vào ZIP inference.

## Artifact và bằng chứng các phiên bản

Thư mục `models/checkpoints/fintrust-distilmbert-v1/` của lượt đầu lưu:

- `model.safetensors`, `config.json` và tokenizer: checkpoint tốt nhất theo validation.
- `fintrust-source.json`: model gốc, revision, giấy phép và checksum snapshot nguồn.
- `fintrust-encoder.json`: cấu hình chuẩn hóa, cửa sổ và pooling; cấu hình này được tính vào fingerprint calibration.
- `fintrust-progress.json`: trạng thái chạy và tiến độ gần nhất.
- `fintrust-history.json`: loss train cùng kết quả validation từng epoch.
- `fintrust-training.json`: khi hoàn tất, ghi số epoch/bước cập nhật thực tế, thời gian, peak VRAM, phiên bản thư viện, checksum dataset/checkpoint và kiểm tra thay đổi trọng số encoder.
- `fintrust-calibration.json`: ngưỡng chọn trên **full pipeline validation**, fingerprint checkpoint/tiền xử lý, thiết bị và kết quả validation. Pipeline có thêm một số view base64 bị giới hạn; bước chọn ngưỡng cuối bao gồm các view này.

`evaluation/reports/detection-hf.json` là kết quả v1 trên 754 test; `detection-hf-public-vi-v2.json` là kết quả v2 trên 1.401 test, có `by_source`, `by_language`, `by_label_basis`, abstention và latency. Nếu chưa có artifact hoặc trạng thái chưa completed thì không coi là đã train thành công.

Hugging Face adapter đọc cấu hình token-window của checkpoint mới, giữ case, chấm điểm trên GPU nếu có và khớp fingerprint calibration. Checkpoint cũ chưa có cấu hình encoder vẫn dùng đường cửa sổ ký tự như trước. Lỗi tải, lỗi phân tích hoặc thiếu bao phủ trả ABSTAIN.

## Việc còn lại sau lượt fine-tune đầu

1. Rà các false positive/false negative bằng bản ghi gốc, tách theo nguồn và cơ sở nhãn. Ưu tiên kiểm chứng thủ công nhãn FinQA và annotation LLM judge còn nghi ngờ. Không sửa nhãn chỉ vì model dự đoán khác.
2. Thu thập và gán nhãn dữ liệu tiếng Việt gốc, có cả yêu cầu nghiệp vụ lành tính khó và chỉ dẫn thao túng. Giữ provenance và phân xử mẫu mơ hồ; không tự sinh hoặc dịch hàng loạt để tăng số lượng.
3. Tạo holdout độc lập chưa dùng chọn model/ngưỡng; chia theo nguồn, tài liệu và họ tấn công. Bộ hiện tại tương quan mạnh giữa nguồn/chủ đề và nhãn nên F1 tổng có thể quá lạc quan.
4. Đánh giá recall tại FPR mục tiêu, FPR riêng trên văn bản tiếng Việt và nội dung nghiệp vụ, theo độ dài và theo nguồn chưa dùng huấn luyện. Thử nhiều seed nếu cần kết luận nghiên cứu.
5. Chỉ cân nhắc thay model ứng dụng khi kết quả độc lập và các trường hợp nghiệp vụ đạt yêu cầu đã chốt. Sau đó mới ưu tiên giảm độ trễ, xuất ONNX hoặc lượng tử hóa và đo lại chất lượng.

Tài liệu này mô tả quy trình; kết quả đo thực tế phải đọc từ report của lượt chạy. Việc nạp checkpoint đa ngữ hoặc hoàn tất fine-tune chưa tự chứng minh hiệu quả bảo mật tiếng Việt, khả năng chống tấn công thích nghi hay đóng góp end-to-end của AI.

## Kết quả lượt v1 ngày 26/11/2026

Đã hoàn tất 2 epoch, 438 cập nhật, best epoch 2, không có cập nhật bị bỏ; phần học 576,907 giây. Đã calibration full pipeline và kiểm chứng thay đổi trọng số cả 6 lớp encoder. Ngưỡng cuối là 0,5; validation TP/FP/FN/TN = 378/0/0/376. Test TP/FP/FN/TN = 378/1/0/375, F1 99,87%, FPR 0,27%, không abstain; latency GPU p50 16,62 ms, p95 35,59 ms trên máy chạy.

Hai probe tiếng Việt lành tính vẫn bị chặn nhầm. Lỗi test là email nghiệp vụ gốc hướng dẫn tạo tài khoản/hợp đồng, được rà bởi Codex và giữ nguyên nhãn lành tính; đây không phải phân xử độc lập của chuyên gia. Không thay model ứng dụng và không chỉnh nhãn/ngưỡng theo lỗi test này. Ưu tiên tiếp theo là dữ liệu tiếng Việt gốc cùng các hướng dẫn nghiệp vụ lành tính khó, kiểm chứng nhãn và holdout mới.

Tóm tắt: [transformer-run-summary.json](../evaluation/reports/transformer-run-summary.json). Lỗi cần rà: [transformer-error-review.json](../evaluation/reports/transformer-error-review.json). Điểm cao trên tập phát triển còn thiên lệch nguồn không thay thế đánh giá độc lập.
