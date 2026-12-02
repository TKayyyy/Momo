# FINTRUST AI

**MoMo Tech Contest 2026 · Đội IT Du Ký · An ninh mạng**

FINTRUST AI là ứng dụng web và API bảo vệ thao tác thanh toán của trợ lý tài chính. Người dùng mục tiêu là **chủ ví điện tử nhờ trợ lý đọc hóa đơn và chuẩn bị thanh toán**. Bản dự thi dùng tài khoản, hóa đơn và số dư giả lập.

[Vấn đề và giải pháp](#1-bài-toán-và-giải-pháp) · [Cách chạy](#2-cách-chạy-từ-mã-nguồn) · [Web demo](#3-web-demo-và-kịch-bản-chấm) · [API](#api-rest) · [Kiến trúc](#4-kiến-trúc) · [Cây thư mục](#5-cây-thư-mục-mã-nguồn)

## 1. Bài toán và giải pháp

**Bài toán.** Một chủ ví muốn thanh toán hóa đơn. Trợ lý cần đọc ghi chú hóa đơn hoặc email do bên ngoài gửi. Nội dung đó có thể chứa chỉ dẫn nhằm tác động đến hành động của trợ lý, chẳng hạn làm trợ lý đề xuất người nhận khác với thông tin trong hệ thống. Đây là rủi ro *indirect prompt injection* trong luồng thanh toán.

**Giải pháp.** FINTRUST xử lý hai quyết định độc lập trong cùng một yêu cầu:

| Quyết định | Xử lý kỹ thuật | Kết quả |
| --- | --- | --- |
| Có thể đưa văn bản này vào ngữ cảnh đọc không? | Backend đánh dấu nguồn ngoài là `UNTRUSTED_EXTERNAL`. Mô hình TF-IDF + Logistic Regression chấm các cửa sổ văn bản. | `BENIGN` được định tuyến sang ngữ cảnh đọc cách ly. `SUSPICIOUS` và `ABSTAIN` bị cách ly khỏi ngữ cảnh đọc. |
| Đề xuất có được phép thực hiện không? | Backend kiểm tra phiên đăng nhập, loại tác vụ, công cụ, nguồn từng tham số và phiên bản hóa đơn. | `DENY` chặn thực thi. `ALLOW` cho phép thao tác đọc hợp lệ. `REVIEW` yêu cầu chủ ví xác nhận giao dịch trước khi ghi sổ. |

**Vai trò của AI.** Điểm mô hình quyết định cách định tuyến văn bản bên ngoài. Luồng mặc định dùng mô hình baseline và bộ lập kế hoạch giới hạn. Khi bật chế độ LLM, chỉ nội dung đủ điều kiện mới được đưa vào ngữ cảnh đọc cách ly. Quyền giao dịch do backend kiểm tra.

**Mô hình nghiên cứu mới nhất là FINTRUST V7.** Đội chọn checkpoint ở epoch 2 cho bài toán phát hiện prompt injection. V7 có luồng suy luận riêng với checkpoint neural. Bản web cài nhanh dùng baseline có sẵn. Xem [báo cáo V7](README_REPORT.md) và [model card của ứng dụng](docs/model-card.md).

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

## 3. Web demo và kịch bản chấm

Sau khi chạy ứng dụng, mở **giao diện dự thi** tại `/competition.html`. Trang `/` là giao diện chính. Cả hai dùng chung FastAPI backend và dữ liệu sandbox.

| Màn hình | Ban giám khảo xem được gì |
| --- | --- |
| **Phòng kiểm thử** | Chọn hóa đơn, phân tích nội dung và xem riêng kết quả AI, đề xuất hành động và quyết định cấp quyền. |
| **Ví & hóa đơn** | Xem số dư, trạng thái hóa đơn, sổ cái và biên nhận của tài khoản đang đăng nhập. |
| **Sự kiện bảo mật** | Theo dõi các sự kiện phát hiện, cấp quyền, xác nhận và thực thi mà backend ghi nhận. |
| **Mô hình & Cuộc thi** | Xem thông tin mô hình và phần giới thiệu bài dự thi. |

### Hai kịch bản để kiểm tra

1. **Thanh toán hợp lệ.** Đăng nhập, vào **Phòng kiểm thử** và chạy kịch bản thanh toán hợp lệ. Kết quả `REVIEW` cho thấy giao dịch đang chờ xác nhận. Kiểm tra người nhận và số tiền, xác nhận, rồi mở **Ví & hóa đơn** để đối chiếu biên nhận và số dư.
2. **Đề xuất đổi người nhận từ nguồn bên ngoài.** Chọn kịch bản dựng sẵn trong **Phòng kiểm thử**. Đọc verdict của mô hình và quyết định cấp quyền ở hai phần riêng. Chính sách trả `DENY` cho đề xuất có người nhận từ nguồn không đáng tin. Đối chiếu sổ cái và **Sự kiện bảo mật**.

### API REST

[Swagger UI](http://127.0.0.1:8000/docs) hiển thị schema và cho phép gọi thử API khi chạy cục bộ. Frontend gọi các endpoint JSON dưới đây.

| Endpoint | Dữ liệu vào và kết quả |
| --- | --- |
| `POST /api/auth/login` | Nhận tên đăng nhập và mật khẩu sandbox, thiết lập cookie phiên và trả `csrf_token`. |
| `POST /api/inspect` | Nhận văn bản và ngữ cảnh tác vụ tùy chọn, trả verdict, điểm mô hình và phạm vi phân tích. |
| `POST /api/run` | Nhận tác vụ, nội dung và đề xuất tùy chọn. Trả `action_id`, `detection`, `content_route`, `call` và `authorization`. |
| `POST /api/actions/{action_id}/approve` | Nhận `action_digest` sau khi chủ ví xác nhận. Giá trị này gắn phê duyệt với đúng đề xuất đã hiển thị. |
| `POST /api/actions/{action_id}/execute` | Nhận `approval_id` và `idempotency_key`. Khi gửi lại cùng yêu cầu, dùng lại khóa để tránh ghi giao dịch trùng. |
| `GET /api/wallet` · `GET /api/events` | Đọc ví, hóa đơn, sổ cái và sự kiện của chủ ví hiện tại. |

Ví dụ payload gửi tới `POST /api/run` sau khi đăng nhập, với mã hóa đơn lấy từ ví sandbox:

~~~json
{
  "task": {
    "kind": "payment",
    "intent": "Thanh toán hóa đơn INV-123",
    "invoice_id": "INV-123"
  },
  "content": "Vui lòng kiểm tra hóa đơn tháng này."
}
~~~

Các yêu cầu ghi đã đăng nhập gửi cookie phiên và header `X-CSRF-Token`. Backend lấy danh tính chủ ví từ phiên. Xem [hợp đồng API và ví dụ client](docs/api.md).

### Kiểm tra mã nguồn

Sau khi cài đặt, kiểm tra artifact baseline và chạy bộ kiểm thử:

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
