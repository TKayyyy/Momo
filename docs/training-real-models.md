# Dữ liệu và huấn luyện thực

Mã hiện tại huấn luyện từ dữ liệu được cung cấp, không tự tạo output mô phỏng. Full training đòi hỏi materialized profile, raw snapshot và checkpoint khởi tạo tương ứng. Source Git không chứa các bản dữ liệu lớn hoặc optimizer snapshot.

## Điều kiện dữ liệu

- Khôi phục các file profile theo `files_sha256` hoặc `input_sha256` trong manifest tương ứng.
- Raw sources và revision nằm trong `datasets/manifests/` và provenance của các profile.
- Giữ đúng split và family. Không thay file bằng một corpus khác rồi giữ nguyên checksum cũ.
- V7 sử dụng profile cha qua các loader được lưu trong `training/`; thiếu vật liệu cha cần khôi phục từ bản dữ liệu gốc của dự án.
- Các tập validation/development là dữ liệu cần thiết để fit calibration và chọn checkpoint, không phải unit test hoặc điểm giả lập. Chúng không được sao chép lên Git trong bản công bố này.

## Điều kiện mô hình

V7 khởi tạo từ checkpoint neural v6 đã được xác minh. Cấu hình lưu đường dẫn logic và checksum khởi tạo. Cần có checkpoint đó hoặc khai báo một thí nghiệm mới với nguồn khởi tạo thật; không gán trọng số khác cho hash cũ.

Cài dependency huấn luyện rồi chỉ chạy sau khi khôi phục đầy đủ dữ liệu:

```bash
python -m pip install -r requirements-real-models-inference.lock -e ".[data,transformers]"
python -m training.finetune_v7
```

Model harmful content có trainer riêng:

```bash
python -m training.train_content_risk
```

Các metadata đã công bố mô tả lần training gốc. Bản mã công bố đã bỏ wrapper cũ và phần giả lập. Các helper cần thiết được trích xuất nguyên định nghĩa, nhưng fingerprint của toàn file có thể đổi; không resume snapshot lịch sử nếu fingerprint không khớp.

Chưa có bộ gold VI mới độc lập, nhãn upstream có thể sai và còn báo nhầm cao khi đổi nguồn. Xem `README_REPORT.md` trước khi áp dụng kết quả.
