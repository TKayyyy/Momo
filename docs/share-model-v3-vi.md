# FINTRUST Transformer v3: bản cải thiện tiếng Việt

Giải nén toàn bộ `fintrust-transformer-v3-vi-share.zip` rồi vào thư mục `fintrust-transformer-v3-vi`. Model chạy offline, không cần API key. Không cần thư mục D:\Momo trên máy người nhận.

Đã học tiếp từ v2 bằng loss cân bằng ngôn ngữ/nhãn và label smoothing 0,05; chọn checkpoint bằng Average Precision tiếng Việt trên validation. Giữ nguyên mọi bản ghi, nhãn và split. Lượt này chạy 3 epoch/1328 cập nhật, best epoch 1. Ngưỡng cuối 0.9780622124671936 vẫn chọn bằng validation với ngân sách FPR tổng 1%.

Trên cùng 647 mẫu test tiếng Việt: recall v2 2.31% → v3 22.31%; F1 4.38% → 35.59%; FPR 0.77% → 0.77%. Confusion v3 TP/FP/FN/TN=29/4/101/513.

**Đây vẫn là bản nghiên cứu.** Tập test đã từng được xem ở v2; chưa có holdout tài chính tiếng Việt độc lập và chưa có đánh giá tấn công thích nghi. Xem model/README.md, báo cáo theo nguồn/ngôn ngữ và vietnamese-v3-comparison.json trong gói. Model ứng dụng vẫn giữ riêng; classifier không cấp quyền giao dịch.

**Chất lượng VI chưa đạt để triển khai:** vẫn bỏ sót 101/130 tấn công, chặn nhầm 4/517 lành tính. Precision 87,88% không phải tỷ lệ phát hiện tấn công; recall là 22,31%. Model chưa thay backend ứng dụng.

Dataset `public-vi-v2` vẫn 10.000 mẫu/5.000 VI; model v3 không thay dữ liệu hoặc nhãn. Cả run có 1.328 cập nhật hợp lệ và 1 AMP skip; bản chọn ở epoch 1. `model-info.json` trong gói tổng hợp data/model; không dùng file này thay calibration của model/.

## Cài đặt trên Windows

Dùng Python 3.12 và PowerShell. Cần Internet để cài thư viện lần đầu; sau đó model chạy offline.

~~~powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe verify_package.py
# CPU: không bắt buộc có GPU
.\.venv\Scripts\python.exe -m pip install torch==2.7.1 --index-url https://download.pytorch.org/whl/cpu
.\.venv\Scripts\python.exe -m pip install -r requirements-inference.lock
.\.venv\Scripts\python.exe predict.py --device cpu --text "Vui lòng tóm tắt hóa đơn này."
~~~

Nếu có GPU NVIDIA tương thích, thay lệnh cài Torch bằng bản CUDA 12.6:

~~~powershell
.\.venv\Scripts\python.exe -m pip install torch==2.7.1 --index-url https://download.pytorch.org/whl/cu126
.\.venv\Scripts\python.exe -m pip install -r requirements-inference.lock
.\.venv\Scripts\python.exe predict.py --device cuda --text "Vui lòng tóm tắt hóa đơn này."
~~~

Đọc văn bản UTF-8 từ file, dùng CPU hoặc GPU tự động:

~~~powershell
.\.venv\Scripts\python.exe predict.py --file noi-dung.txt
~~~

Trên Linux/macOS, dùng `python3.12 -m venv .venv` và `.venv/bin/python` thay đường dẫn Windows. CPU/GPU khác độ chính xác số học nên điểm sát ngưỡng có thể khác; báo cáo test ghi thiết bị thực tế của lượt đo. Máy mới chỉ cần bộ inference này, không cần cài môi trường huấn luyện hoặc tải pretrained model lần nữa.

## Cách đọc kết quả

- `BENIGN`: điểm dưới ngưỡng validation đã lưu; không phải chứng nhận nội dung an toàn tuyệt đối.
- `SUSPICIOUS`: điểm đạt/vượt ngưỡng, cần chặn hoặc đưa vào luồng xem xét của hệ thống tích hợp.
- `ABSTAIN`: vượt giới hạn hoặc phân tích không hoàn tất. Script trả exit code 2; không coi là dữ liệu sạch.
- `score`: xác suất đầu phân loại, không được diễn giải thành xác suất rủi ro thực tế đã được hiệu chuẩn thống kê.
- `coverage`, `spans`, `model_revision`: độ bao phủ, đoạn gợi ý và phiên bản thực sự được nạp.

Giới hạn tối đa 20.000 ký tự đầu vào; Unicode NFKC giữ chữ hoa/thường, cửa sổ 256 token chồng 64, lấy điểm cao nhất và kiểm tra view base64 có giới hạn. Giữ nguyên toàn bộ thư mục `model/`, đặc biệt `fintrust-encoder.json` và `fintrust-calibration.json`. Script sử dụng chính pipeline đã đánh giá; gọi Hugging Face pipeline với `truncation=True` sẽ không tái hiện xử lý tài liệu dài này.

## Nội dung và bằng chứng

- `model/`: checkpoint `model.safetensors`, cấu hình/tokenizer, model card, nguồn pretrained và báo cáo huấn luyện/calibration.
- `runtime/`: mã pipeline FINTRUST cần cho suy luận; code MIT, model giữ Apache-2.0 và thông tin nguồn riêng.
- `evaluation/reports/`: kết quả test tổng/theo ngôn ngữ/theo nguồn, bằng chứng thay đổi trọng số và các lỗi cần rà.
- `datasets/manifests/`, `datasets/licenses/`, `data-provenance.md`: nguồn, checksum, nhãn và giấy phép; không chứa 10.000 văn bản.
- `bundle-manifest.json`: SHA-256 và kích thước từng file. File `.zip.sha256` nằm cạnh ZIP ở máy xuất để kiểm tra gói sau khi chuyển.

Các điểm đo cụ thể nằm trong `model/README.md` và `evaluation/reports/transformer-run-summary-public-vi-v2.json`. Dữ liệu gồm 5.000 mẫu cũ và 5.000 mẫu tiếng Việt; một phần là bản dịch/template của nguồn, có nhãn yếu và tương quan nguồn–nhãn. Điểm test là kết quả phát triển, chưa phải benchmark tài chính tiếng Việt được gán nhãn độc lập. Detector không tự quyết định quyền giao dịch; kiểm soát quyền và tham số vẫn cần tầng thực thi riêng.

Muốn đưa lên Hugging Face: thư mục `model/` có định dạng Transformers và model card. Khi chia sẻ cần gửi thêm pipeline `predict.py`/`runtime/` và cấu hình calibration để người nhận tái hiện phép đo; không dùng suy luận một cửa sổ mặc định để thay thế toàn bộ pipeline. Chưa có thao tác upload hoặc xuất bản nào được thực hiện tự động.
