# Huấn luyện và backend — cập nhật v3

Dự án có baseline TF-IDF + Logistic Regression và pipeline fine-tune DistilBERT multilingual. Model ứng dụng mặc định vẫn là baseline đã đóng gói; huấn luyện model mới không tự thay trọng số ứng dụng hoặc sửa `.env`.

Model nghiên cứu mới nhất là **Transformer v3 tiếng Việt**, dataset vẫn **public-vi-v2 10.000 mẫu/5.000 VI**. Cấu hình mặc định ứng dụng giữ baseline cũ. [Model card](model-card.md), [metadata data/model](../models/model-info.json), [báo cáo v3](../evaluation/reports/transformer-v3-vi/transformer-run-summary-public-vi-v2.json).

## Dữ liệu

Bộ hiện tại là **public-vi-v2, 10.000 bản ghi**, gồm 5.000 mẫu tiếng Việt bổ sung; không có mẫu do FINTRUST tự sinh. Train/validation/test: 7.074 / 1.525 / 1.401; riêng tiếng Việt: 3.582 / 771 / 647. Xem [data-provenance.md](data-provenance.md) về nguồn gốc, giấy phép, cơ sở nhãn và flag dịch/synthetic của tác giả nguồn. Nhận diện tiếng Việt được kiểm tra tự động, chưa có annotation bảo mật độc lập toàn bộ.

~~~powershell
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli audit-data
# Xử lý lại hoàn toàn offline từ snapshot đã có
.\scripts\prepare-data.ps1
# Máy mới: tải bản gốc đúng revision, không sinh mẫu
.\scripts\prepare-data.ps1 -Download
~~~

Các nhóm công ty, loại tấn công và bản gần trùng phát hiện được giữ trong cùng split. Bộ test hiện tại đã được đọc kết quả để phát triển; đánh giá cuối cần holdout độc lập mới. Xem kết quả theo nguồn/nhãn, không chỉ F1 tổng.

## Baseline CPU

~~~powershell
.\scripts\train.ps1
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli verify-model --candidate
~~~

Khi chạy các lệnh trên với dataset hiện tại, artifact mới nằm trong `models/candidates/public-vi-v2/`. Bản TF-IDF v1 vẫn giữ ở `models/candidates/public-original-v1/`. Model đang dùng vẫn là baseline cũ có dữ liệu tổng hợp trong quá trình huấn luyện trước đây; Transformer v2 và v3 đã được fine-tune trong các lượt riêng sau khi bổ sung dữ liệu; v3 là bản nghiên cứu mới nhất, chưa thay baseline đang dùng.

## Transformer v3 GPU/CPU

Chạy 3 epoch, 1.328 cập nhật hợp lệ, 1 AMP skip; best epoch 1 theo VI validation AP. V3 học tiếp v2 với loss cân bằng ngôn ngữ/nhãn, label smoothing 0,05, LR 1e-5 và ngưỡng 0.9780622124671936 từ validation tổng FPR budget 1%. Test tổng F1 87,25%; riêng VI recall 22,31%, F1 35,59%, FPR 0,77%, còn bỏ sót 101/130 tấn công. Gate chất lượng VI chưa đạt, chưa chuyển model ứng dụng.

~~~powershell
.\.venv\Scripts\python.exe scripts/predict_transformer.py --model models/checkpoints/fintrust-distilmbert-v3-vi-resumable --device cpu --text "Vui lòng tóm tắt hóa đơn này."
~~~

[Cách tạo thí nghiệm mới](transformer-training.md), [phương pháp v3](vietnamese-v3.md), [hướng dẫn gói inference](share-model-v3-vi.md). Các báo cáo v3 ở evaluation/reports/transformer-v3-vi/; report v1/v2 giữ ở đường dẫn lịch sử. Không gán điểm test 754 mẫu v1 cho 1.401 mẫu test v3. Test đã được xem trước nên không phải holdout độc lập.

Chọn backend là thay đổi riêng; lượt cập nhật thông tin này không sửa .env, registry hoặc quyền giao dịch. HF adapter dùng safetensors cục bộ và fingerprint calibration; thiếu/lỗi model trả ABSTAIN. Azure và agent LLM chưa có số đo chất lượng thực tế trong dự án.

## Azure tùy chọn

~~~dotenv
FINTRUST_DETECTOR=azure
FINTRUST_AZURE_ENDPOINT=https://YOUR-RESOURCE.cognitiveservices.azure.com
FINTRUST_AZURE_KEY=YOUR-KEY
~~~

Adapter đối chiếu [Microsoft REST API 2024-09-01](https://learn.microsoft.com/en-us/rest/api/contentsafety/text-operations/shield-prompt?view=rest-contentsafety-2024-09-01). Điểm 0/1 là annotation nhị phân, không phải xác suất. Azure và agent LLM chưa gọi thật trong FINTRUST; kiểm thử protocol không thay thế benchmark chất lượng.
