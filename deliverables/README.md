# Tệp tải xuống

GitHub lưu mã nguồn, dữ liệu đã xử lý và thông tin truy vết. Các tệp ZIP được phát hành trong [GitHub Release v3 VI research](https://github.com/TKayyyy/Momo/releases/tag/v3-vi-research).

| Tệp | Nội dung |
|---|---|
| [Model v3](https://github.com/TKayyyy/Momo/releases/download/v3-vi-research/fintrust-transformer-v3-vi-share.zip) | Trọng số safetensors, tokenizer, mã inference offline, giấy phép và báo cáo; khoảng 504 MB |
| [Checksum model](https://github.com/TKayyyy/Momo/releases/download/v3-vi-research/fintrust-transformer-v3-vi-share.zip.sha256) | SHA-256 kiểm tra gói model |
| [V2 dùng để khởi tạo](https://github.com/TKayyyy/Momo/releases/download/v3-vi-research/fintrust-transformer-v2-share.zip) | Artifact lịch sử để tái lập warm start v3; không phải model mới nhất |
| [Checksum V2](https://github.com/TKayyyy/Momo/releases/download/v3-vi-research/fintrust-transformer-v2-share.zip.sha256) | SHA-256 gói khởi tạo V2 |
| [Dataset 10.000 mẫu](https://github.com/TKayyyy/Momo/releases/download/v3-vi-research/fintrust-dataset-v2-10000.zip) | Train/validation/test, provenance, manifest và giấy phép |
| [Mã nguồn đóng gói](https://github.com/TKayyyy/Momo/releases/download/v3-vi-research/fintrust-ai-source.zip) | Mã nguồn và tài liệu, không gồm cache raw hoặc checkpoint lớn |

Model v3 là bản nghiên cứu. Trên 647 test tiếng Việt, recall 22,31%, F1 35,59%, FPR 0,77%; vẫn bỏ sót 101/130 tấn công. Không coi là model đã đạt chất lượng triển khai. Dataset public-vi-v2 giữ nguyên 10.000 mẫu, gồm 5.000 tiếng Việt.

Repo đang private; người tải cần có quyền truy cập repo. Có thể tự tạo lại ZIP bằng các script package trong source checkout. Không đưa .env, phiên đăng nhập, DB cục bộ hoặc cache nguồn bị hạn chế giấy phép lên GitHub.
