# Dữ liệu (`datasets`)

Lưu trữ các tập dữ liệu, hồ sơ nguồn gốc (provenance), manifest và giấy phép sử dụng.

- `external/`: snapshot nguyên gốc tải từ nguồn công khai (không đưa trực tiếp vào git đối với các tệp lớn, chỉ giữ khóa nguồn như `v7-piguard/source.lock.json`).
- `processed/`: dữ liệu đã chuẩn hóa và chia tập `train`, `validation`, `test` dùng cho huấn luyện và đánh giá.
- `profiles/`: manifest cho từng đợt dữ liệu mở rộng (`content-risk-v1`, `vi-v4-additional-50k`, `vi-v5-reviewed`, `vi-v6-public`, `v7-hard-negatives`).
- `manifests/`: tệp khóa nguồn, kiểm tra chất lượng và đối chiếu tương thích giữa model và dataset.
- `licenses/`: bản sao giấy phép gốc của các bộ dữ liệu công khai (CC BY 4.0, Apache-2.0, MIT).
- `archive/`: lưu trữ các snapshot cũ (ví dụ `development-v1`, `public-original-v1`), tách biệt khỏi bộ hiện hành.

Xem chi tiết quy trình xử lý và giới hạn nhãn tại [`docs/data-provenance.md`](../docs/data-provenance.md).
