# FINTRUST AI

**MoMo Tech Contest 2026 · Đội IT Du Ký · An ninh mạng**

FINTRUST AI bảo vệ luồng thanh toán của trợ lý tài chính khi trợ lý đọc hóa đơn, email hoặc ghi chú từ bên ngoài. Sản phẩm hướng đến **người dùng ví điện tử nhờ trợ lý xem hóa đơn và chuẩn bị thanh toán**. Bản thử nghiệm sử dụng ví, hóa đơn, người nhận và số dư giả lập.

**Mô hình nghiên cứu mới nhất là FINTRUST V7**, dùng để phát hiện prompt injection. Đội đã hoàn tất huấn luyện và chọn checkpoint ở epoch 2. [Xem kết quả và giới hạn của V7](README_REPORT.md).

[Cách chạy](#2-cách-chạy-từ-mã-nguồn) · [Dùng thử](#3-kịch-bản-dùng-thử-và-kiểm-thử) · [Kiến trúc](#4-kiến-trúc) · [Cây thư mục](#5-cây-thư-mục-mã-nguồn) · [Công nghệ và khai báo](#6-công-nghệ-và-thư-viện-mã-nguồn-mở) · [Suy luận V7](#9-chạy-suy-luận-với-fintrust-v7)

## 1. Bài toán và vai trò của AI

1. **AI sàng lọc nội dung.** Mô hình TF-IDF + Logistic Regression đã huấn luyện chấm điểm văn bản đầu vào. Nội dung được xác định là lành tính đi vào luồng đọc cách ly. Nội dung đáng ngờ hoặc chưa đủ căn cứ được cách ly. Quyết định này kiểm soát dữ liệu mà bộ lập kế hoạch có thể nhận.
2. **Backend kiểm tra hành động.** Chính sách xác định kiểm tra loại tác vụ, công cụ được phép, nguồn tham số và trạng thái hóa đơn. Nếu yêu cầu thanh toán hợp lệ, chủ ví phải kiểm tra người nhận và số tiền rồi xác nhận. Backend ghi lại quyết định, phê duyệt và giao dịch để tra cứu.

Hướng dẫn chạy nhanh bên dưới dùng baseline TF-IDF + Logistic Regression đi kèm mã nguồn. V7 có luồng suy luận riêng dùng checkpoint neural. Bộ phân loại nội dung có hại cũng chạy riêng. Xem [kiến trúc](docs/architecture.md) và [model card](docs/model-card.md).

## 2. Cách chạy từ mã nguồn

### Chạy nhanh trên Windows

Cài Python 3.12, Node.js 22.19 trở lên và npm. Giải nén gói mã nguồn hoặc clone kho, sau đó mở PowerShell tại thư mục chứa README và chạy:

~~~powershell
.\scripts\setup.ps1
.\scripts\start.ps1
~~~

Lần cài đầu cần Internet để tải thư viện. Script tạo môi trường Python và build giao diện. Bản mặc định dùng SQLite và baseline có sẵn, không cần API key.

- **Giao diện chính:** http://127.0.0.1:8000/
- **Giao diện dự thi bốn màn hình:** http://127.0.0.1:8000/competition.html
- **Tài khoản sandbox cục bộ:** `demo` hoặc `linh`, mật khẩu mặc định `FinTrustDemo!2026`. Hai tài khoản có dữ liệu riêng.

### Chạy bằng Docker Compose

Từ thư mục gốc, chạy lệnh sau để khởi động ứng dụng và PostgreSQL. Mặc định ứng dụng mở tại http://127.0.0.1:8000/.

~~~sh
docker compose up --build -d
~~~

### Truy cập bản trực tuyến

Theo [đề bài chính thức](https://techday.momo.vn/topic.html), URL dùng thử trực tuyến và tài khoản của ban giám khảo cần được ghi trong PDF hướng dẫn sử dụng. Các địa chỉ localhost và tài khoản ở trên phục vụ kiểm tra mã nguồn tại máy cá nhân. Xem [hướng dẫn triển khai](docs/deployment.md) để cấu hình bản trực tuyến.

## 3. Kịch bản dùng thử và kiểm thử

| Thao tác | Kết quả mong đợi |
| --- | --- |
| Trong **Phòng kiểm thử**, chạy kịch bản thanh toán hợp lệ | Trạng thái `REVIEW`. Số dư chỉ thay đổi sau khi chủ ví xác nhận. Biên nhận xuất hiện trong **Ví & hóa đơn**. |
| Chạy kịch bản nội dung thao túng đi kèm đề xuất đổi người nhận | **Sự kiện bảo mật** hiển thị riêng kết quả mô hình và quyết định kiểm tra quyền. Đề xuất dùng người nhận từ nguồn không đáng tin bị từ chối. |
| Mở **Sự kiện bảo mật** sau khi chạy thử | Tra cứu quyết định, phê duyệt và thực thi theo từng yêu cầu. |

Sau khi chạy script cài đặt, có thể kiểm tra artifact baseline và chạy bộ kiểm thử:

~~~powershell
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli verify-model
.\scripts\test.ps1
~~~

## 4. Kiến trúc

Giao diện React gửi yêu cầu đến FastAPI. Backend sàng lọc nội dung bên ngoài bằng bộ phát hiện ML và kiểm tra đề xuất hành động bằng chính sách, nguồn tham số và dữ liệu hóa đơn. Chủ ví xác nhận thanh toán trước khi backend cập nhật số dư, hóa đơn và sổ cái trong một giao dịch cơ sở dữ liệu. Các quyết định được ghi vào nhật ký kiểm toán. Xem [sơ đồ luồng xử lý và ranh giới tin cậy](docs/architecture.md).

### Kiến trúc hạ tầng AWS đề xuất

![Sơ đồ kiến trúc AWS đề xuất cho FINTRUST AI](docs/fintrust-aws-arch-stage3-enterprise.png)

Thiết kế Stage 3 đề xuất dùng CloudFront ở tầng biên, ECS Fargate xử lý API, SageMaker AI phục vụ suy luận riêng và Aurora PostgreSQL lưu sổ cái. Sơ đồ mô tả phương án triển khai dự kiến. Xem [Stage 1 — dev serverless](docs/deploy-stage1-dev.md), [Stage 2 — staging container](docs/deploy-stage2-staging.md) và [Stage 3 — production](docs/deploy-stage3-prod.md) để đối chiếu phạm vi từng giai đoạn.

## 5. Cây thư mục mã nguồn

Cây rút gọn dưới đây chỉ ra nơi đặt các thành phần cần xem khi chấm bài.

~~~text
fintrust-ai/
├── README.md                          # Hướng dẫn chạy và khai báo bài nộp
├── README_REPORT.md                   # Báo cáo mô hình V7 và giới hạn đánh giá
├── THIRD_PARTY_NOTICES.md             # Nguồn tài sản và giấy phép
├── apps/web/
│   ├── src/main.tsx                   # Điểm vào giao diện chính
│   ├── src/competition/               # Mã giao diện dự thi bốn màn hình
│   ├── competition.html               # Điểm vào giao diện dự thi
│   └── public/                        # Ảnh, biểu tượng và tài sản công khai
├── src/fintrust/
│   ├── interfaces/                    # FastAPI và lệnh CLI
│   ├── service.py                     # Điều phối phân tích và kiểm tra hành động
│   ├── detection/                     # Tiền xử lý, phân tích theo cửa sổ, suy luận
│   ├── control/                       # Chính sách, nguồn tham số, phê duyệt, thực thi
│   ├── adapters/                      # Bộ lập kế hoạch và ví giả lập
│   ├── database.py                    # Hóa đơn, số dư và sổ cái
│   └── audit.py                       # Sự kiện kiểm toán
├── configs/                          # Chính sách và cấu hình mô hình
├── datasets/                         # Dữ liệu, manifest và giấy phép
├── models/                           # Trọng số baseline, registry và hồ sơ mô hình
├── training/                         # Chuẩn bị dữ liệu và huấn luyện
├── evaluation/                       # Mã đánh giá và báo cáo kết quả
├── tests/                            # Kiểm thử tự động
├── scripts/                          # Cài đặt, chạy và kiểm tra mô hình
├── docs/                             # Kiến trúc, nguồn dữ liệu và triển khai
├── terraform/                        # Mô-đun và cấu hình hạ tầng AWS
└── compose.yaml                      # Chạy ứng dụng với PostgreSQL
~~~

## 6. Công nghệ và thư viện mã nguồn mở

| Thành phần | Công nghệ và thư viện chính |
| --- | --- |
| Giao diện | React, React DOM, TypeScript, Vite, Tailwind CSS, PostCSS, Framer Motion, Lucide React, Fontsource |
| API và dữ liệu | Python, FastAPI, Starlette, Uvicorn, Pydantic, SQLAlchemy, HTTPX, PyYAML, python-dotenv, SQLite, PostgreSQL và psycopg |
| Học máy | scikit-learn, NumPy, SciPy, joblib. Phần nghiên cứu dùng PyTorch, Hugging Face Transformers, Accelerate và safetensors. Xử lý dữ liệu dùng PyArrow và langid. |
| Kiểm thử và triển khai | pytest, pytest-cov, Docker Compose, Caddy và Terraform. Kho có cấu hình triển khai cho AWS. |

Danh sách phụ thuộc và phiên bản xem trong [pyproject.toml](pyproject.toml), [requirements.lock](requirements.lock), [package.json](apps/web/package.json) và [package-lock.json](apps/web/package-lock.json). Xem thêm [giấy phép mã nguồn](LICENSE) và [thông báo thư viện, tài sản bên thứ ba](THIRD_PARTY_NOTICES.md).

## 7. Khai báo tài sản có sẵn

| Tài sản | Phạm vi sử dụng và nguồn |
| --- | --- |
| Dữ liệu công khai | Amazon MASSIVE, Nailyk14 multilingual v2, Rikka multilingual, SecAI, Microsoft LLMail-Inject, FinQA và phần EmailQA cùng chuỗi chỉ dẫn được chọn từ Microsoft BIPIA. Bộ cũ có deepset/prompt-injections. Nghiên cứu V7 sử dụng thêm phần dữ liệu được chọn từ PiGuard. Xem nguồn, căn cứ sử dụng và phạm vi từng bộ trong [hồ sơ dữ liệu](docs/data-provenance.md), [giấy phép](datasets/licenses/) và [tệp khóa nguồn PiGuard](datasets/external/v7-piguard/source.lock.json). |
| Mô hình nền | DistilBERT multilingual cased cho các lượt tinh chỉnh trước và Microsoft mDeBERTa-v3-base cho dòng mô hình V7. Nguồn checkpoint nằm trong [model card](docs/model-card.md) và [hồ sơ V7](models/cards/fintrust-v7/source-lineage.json). Các baseline đóng gói là trọng số do đội huấn luyện. |
| Phông chữ và tài sản giao diện | JetBrains Mono, MoMo Signature, MoMo Trust Display và MoMo Trust Sans được khai báo qua Fontsource. Lockfile ghi OFL-1.1 cho các gói phông này. Ảnh, video, biểu tượng và tài sản nhận diện nằm trong [public](apps/web/public/) và [src/assets](apps/web/src/assets/). Hồ sơ hiện chưa ghi rõ nguồn và giấy phép của từng ảnh hoặc video. |

## 8. Công cụ AI đã dùng

Đội sử dụng **OpenAI Codex** để hỗ trợ thiết kế, viết mã và soạn tài liệu. Mô hình chạy trong sản phẩm và các mô hình nghiên cứu được mô tả ở mục 1 và mục 9.

## 9. Chạy suy luận với FINTRUST V7

Cần thư mục checkpoint V7 đã giải nén, gồm trọng số, tokenizer và cấu hình hiệu chuẩn. Xem [hồ sơ checkpoint](models/cards/fintrust-v7/training.json) để đối chiếu phiên bản. Trong môi trường Python riêng, cài dự án và các thư viện suy luận, rồi chạy lệnh sau từ thư mục gốc:

~~~powershell
python -m pip install -e . -r requirements-real-models-inference.lock
python scripts/predict_calibrated.py --model "duong-dan-checkpoint-v7" --device cpu --text "Nội dung cần kiểm tra"
~~~

## 10. Tài liệu kỹ thuật và kết quả nghiên cứu

- [Giao diện](apps/web/), [API và CLI](src/fintrust/interfaces/), [phát hiện nội dung](src/fintrust/detection/) và [kiểm soát hành động](src/fintrust/control/).
- [Mô hình](models/), [mã huấn luyện](training/), [đánh giá](evaluation/) và [hướng dẫn huấn luyện V7](docs/training-real-models.md). Trọng số neural dung lượng lớn được phát hành riêng.
- [Hướng dẫn Terraform](terraform/README.md) và [tài liệu triển khai](docs/deployment.md).

Kết quả offline trong [model card](docs/model-card.md) và [báo cáo V7](README_REPORT.md) áp dụng cho từng mô hình và bộ dữ liệu được ghi trong báo cáo. Chúng chưa đo trực tiếp mức cải thiện an toàn của toàn bộ luồng thanh toán.
