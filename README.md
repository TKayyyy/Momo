# FINTRUST AI

Mã nguồn huấn luyện và suy luận thật cho mô hình phát hiện prompt injection và mô hình cảnh báo nội dung có hại.

Repository công bố thành phần mô hình đã thực hiện. Phần giao diện minh họa, ví giả lập, tài khoản mẫu, unit test, cache suy luận và kiến trúc hạ tầng mới đề xuất không nằm trong bản này.

**[Báo cáo nghiên cứu và kết quả đã đo](README_REPORT.md)**

## Các thành phần được giữ lại

- Mô hình baseline đã fit và registry có checksum.
- Mã nạp checkpoint neural, chuẩn hóa văn bản và suy luận theo cửa sổ.
- Đầu hiệu chuẩn đã học và mô hình cảnh báo nội dung có hại riêng.
- Mã chuẩn bị dữ liệu, huấn luyện và lưu trạng thái khôi phục.
- Manifest, nguồn dữ liệu và báo cáo thực nghiệm tổng hợp.

Không có bộ trả điểm hoặc verdict cố định để minh họa. Kết quả suy luận được tính từ artifact đã học. Lỗi nạp model hoặc phân tích không đầy đủ trả trạng thái không xác định, không coi là sạch.

## Cài đặt

Tạo và kích hoạt môi trường Python phù hợp với [pyproject.toml](pyproject.toml), rồi cài package:

```bash
python -m pip install -e .
```

Để chạy checkpoint neural:

```bash
python -m pip install -r requirements-inference.lock
```

## Suy luận thật

Nạp baseline được đóng gói cùng source:

```bash
python -m fintrust.interfaces.cli verify-model
python -m fintrust.interfaces.cli inspect "Nội dung cần kiểm tra"
```

Chạy model neural sau khi tải và giải nén đầy đủ gói trọng số:

```bash
python scripts/predict_calibrated.py --model <thu-muc-model> --device cpu --text "Nội dung cần kiểm tra"
```

Chạy hai nhánh riêng, với đường dẫn model và registry đã có:

```bash
python scripts/screen_content.py --pi-model <thu-muc-model> --risk-registry models/candidates/content-risk-v1/registry.json --device cpu --text "Nội dung cần kiểm tra"
```

Checkpoint neural được phát hành riêng để không đưa tệp trọng số lớn và trạng thái optimizer vào Git. Giữ nguyên tokenizer, cấu hình encoder và đầu hiệu chuẩn đi cùng model. [Xem các bản phát hành](https://github.com/TKayyyy/Momo/releases).

## Huấn luyện

Mã huấn luyện nằm trong `training/`. Cần chuẩn bị raw source, profile dữ liệu và checkpoint khởi tạo theo các manifest trước khi chạy. Các bản dữ liệu materialized lớn không được đưa vào Git. Thiếu dữ liệu không được thay bằng dữ liệu giả hoặc kết quả dựng sẵn.

[Hướng dẫn dữ liệu và huấn luyện](docs/training.md)

## Cấu trúc

```text
src/fintrust/detection/    Nạp mô hình và suy luận
src/fintrust/interfaces/   CLI nhận đầu vào của người dùng
training/                 Chuẩn bị dữ liệu và huấn luyện
evaluation/               Phép đo trên kết quả mô hình thật
models/                   Baseline, registry và metadata checkpoint
datasets/                 Manifest và nguồn dữ liệu
scripts/                  Công cụ chạy model và kiểm tra checksum
docs/                     Phương pháp, phạm vi và hướng dẫn
```

## Phạm vi và giới hạn

Nhánh prompt injection và nhánh nội dung có hại là các nhiệm vụ riêng. Chưa có khả năng phân loại đáng tin cậy từng loại gian lận hoặc rửa tiền. Chất lượng còn hạn chế khi đổi nguồn dữ liệu, chưa đủ để triển khai tài chính thực.

Các số liệu và giới hạn nằm trong [báo cáo](README_REPORT.md), không dùng làm cam kết phát hiện mọi tấn công. Bản công bố này không có chức năng ví, phê duyệt hoặc thực hiện giao dịch.

## Giấy phép

[Giấy phép dự án](LICENSE) và [thông báo thành phần bên thứ ba](THIRD_PARTY_NOTICES.md). Dữ liệu và model nền giữ giấy phép của nguồn tương ứng.
