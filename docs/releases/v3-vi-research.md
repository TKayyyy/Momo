# FINTRUST — Vietnamese Transformer v3 (research)

Mã nguồn FINTRUST, dataset `public-vi-v2` và checkpoint nghiên cứu v3 được phát hành cùng thông tin truy vết và kết quả thực tế.

- Dataset: **10.000 mẫu**, gồm **5.000 tiếng Việt**; train/validation/test **7.074/1.525/1.401**. Giữ nguồn, revision, giấy phép và checksum. Không có mẫu do FINTRUST tự sinh trong corpus hiện tại; một số nguồn đã có bản dịch/template và nhãn yếu.
- Model: DistilBERT multilingual cased, **135.326.210 tham số**; học tiếp v2 bằng loss cân bằng ngôn ngữ/nhãn và label smoothing. Chạy 3 epoch, 1.328 cập nhật hợp lệ, 1 AMP skip; chọn checkpoint epoch 1 theo VI validation Average Precision.
- Cùng 647 test tiếng Việt: recall **2,31% → 22,31%**, F1 **4,38% → 35,59%**, FPR giữ **0,77%**. V3 phát hiện 29/130 tấn công, bỏ sót 101 và chặn nhầm 4/517 mẫu lành tính.

**Chất lượng VI chưa đạt để triển khai.** Đây là bản nghiên cứu trên tập phát triển đã từng được xem, chưa có holdout tài chính VI độc lập. Model chưa được chuyển vào backend mặc định; classifier không tự cấp quyền giao dịch. F1 tổng 87,25% không đại diện cho hiệu quả tiếng Việt.

## Các tệp kèm theo

- `fintrust-transformer-v3-vi-share.zip`: trọng số safetensors thật, tokenizer, pipeline offline, hướng dẫn, giấy phép và báo cáo; khoảng 504 MB. Người nhận có thể chạy CPU hoặc GPU, không cần API key. Đã giải nén và kiểm tra suy luận CPU.
- `fintrust-transformer-v3-vi-share.zip.sha256`: checksum model ZIP.
- `fintrust-transformer-v2-share.zip` và `.sha256`: artifact V2 lịch sử, cần khi tái lập checkpoint khởi tạo của V3; không phải bản model mới nhất.
- `fintrust-dataset-v2-10000.zip`: ba split đã xử lý, manifest/provenance và giấy phép. Raw cache đầy đủ không nằm trong ZIP; có script tải lại snapshot nguồn theo revision/checksum.
- `fintrust-ai-source.zip`: mã nguồn và tài liệu, không chứa checkpoint lớn, .env hoặc DB cục bộ. Baseline cũ và archive lịch sử được giữ riêng và ghi rõ nguồn dữ liệu.

Mã nguồn có 71/71 regression tests qua trên môi trường phát triển. Các test này không thay thế benchmark chất lượng model hoặc đánh giá an ninh độc lập. Xem README, docs/model-card.md, docs/data-provenance.md và evaluation/reports/transformer-v3-vi/ để đọc số liệu đầy đủ.
