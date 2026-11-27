# Chạy và chia sẻ FINTRUST Transformer v2

Gói `fintrust-transformer-v2-share.zip` chứa model đã fine-tune, tokenizer, pipeline suy luận và báo cáo; không chứa tập dữ liệu huấn luyện hoặc API key. Giải nén toàn bộ, vào thư mục `fintrust-transformer-v2` và đọc tiếp các lệnh dưới đây. Không cần thư mục D:\Momo của người huấn luyện.

**Đây là checkpoint phục vụ nghiên cứu, chất lượng tiếng Việt chưa đạt.** Ở ngưỡng validation đã chọn, test tiếng Việt chỉ phát hiện 3/130 tấn công (recall 2,31%, F1 4,38%), chặn nhầm 4/517 mẫu lành tính. F1 tổng 83,94% che khuất chênh lệch lớn giữa nguồn/ngôn ngữ. Model chưa được kích hoạt trong ứng dụng.

Chẩn đoán **validation**, không chỉnh theo test: ngưỡng 0,5 cho recall tiếng Việt 90,07% nhưng FPR 26,94%; cần cải thiện khả năng phân biệt/khái quát và rà nhãn, không chỉ thay ngưỡng. Gói giữ nguyên ngưỡng 0,9949148893356323, toàn bộ kết quả và các lỗi để người nhận tái hiện/cải thiện. Không dùng như một lớp chặn an ninh độc lập.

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
