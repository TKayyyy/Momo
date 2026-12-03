# FINTRUST AI

MoMo Tech Contest 2026 · Đội IT Du Ký · Bảng An ninh mạng

FINTRUST AI gồm **trợ lý thanh toán FinTrust do đội IT Du Ký phát triển** và cổng bảo vệ hai lớp chống indirect prompt injection. Trợ lý đọc thông tin hóa đơn, lập đề xuất thanh toán và tổng hợp chi tiêu; cổng bảo vệ sàng lọc ghi chú bên ngoài và kiểm tra quyền thực hiện trước khi xin chủ ví xác nhận. Toàn bộ ví, hóa đơn, người nhận và số dư trong bản dùng thử là dữ liệu thử nghiệm, không kết nối MoMo hoặc ngân hàng thật.

Mục lục: [1. Bài toán và giải pháp](#1-bài-toán-và-giải-pháp) · [2. Cách chạy](#2-cách-chạy) · [3. Web demo và API](#3-web-demo-và-api) · [4. Kiến trúc và cây thư mục](#4-kiến-trúc-và-cây-thư-mục) · [5. Công nghệ sử dụng](#5-công-nghệ-sử-dụng) · [6. Tài sản có sẵn](#6-tài-sản-có-sẵn) · [7. Thư viện mã nguồn mở](#7-thư-viện-mã-nguồn-mở) · [8. Công cụ AI đã dùng](#8-công-cụ-ai-đã-dùng)

---

## 1. Bài toán và giải pháp

### Trợ lý thanh toán của nhóm

Trợ lý FinTrust là thành phần của sản phẩm do đội IT Du Ký triển khai trong mã nguồn, độc lập với trợ lý Moni của MoMo. Bộ lập đề xuất nằm tại [`src/fintrust/adapters/agent.py`](src/fintrust/adapters/agent.py), được điều phối qua [`src/fintrust/service.py`](src/fintrust/service.py) và API `POST /api/run`.

Trợ lý nhận tác vụ có phạm vi rõ, đọc thông tin hóa đơn thuộc tài khoản, chuẩn bị người nhận và số tiền từ bản ghi gốc, hoặc tạo tác vụ đọc số dư và tổng hợp chi tiêu. Bản mặc định dùng planner giới hạn theo loại tác vụ; chế độ LLM là tùy chọn cấu hình. Các thẻ tấn công và JSON tùy chỉnh dùng để kiểm thử cổng bảo vệ. Backend kiểm tra đề xuất độc lập, và thanh toán luôn cần chủ ví xác nhận trước khi ghi vào ví thử nghiệm.

### Bài toán
Khi chủ ví yêu cầu trợ lý xử lý hóa đơn, trợ lý phải đọc văn bản từ nguồn bên ngoài như ghi chú hóa đơn hoặc email. Văn bản này có thể chứa chỉ dẫn ẩn nhằm điều hướng sai hành động của trợ lý, ví dụ thay đổi người nhận hoặc số tiền so với hóa đơn gốc trong cơ sở dữ liệu.

### Thiết kế xử lý
FINTRUST AI tách quá trình xử lý một yêu cầu thành hai bước độc lập:

| Bước xử lý | Cơ chế kỹ thuật | Đầu ra và tác dụng |
| --- | --- | --- |
| 1. Phân loại và định tuyến nội dung ngoài | Gắn nhãn nguồn dữ liệu ngoài là `UNTRUSTED_EXTERNAL`. Chuẩn hóa NFKC, cắt cửa sổ trượt và chấm điểm bằng mô hình `TF-IDF + Logistic Regression` (kèm kiểm tra đoạn base64 trong giới hạn cố định). | `BENIGN`: đưa vào ngữ cảnh đọc cách ly (`ISOLATED_READER`). `SUSPICIOUS` hoặc `ABSTAIN` (quá 20.000 ký tự, thiếu model, lỗi suy luận, độ bao phủ dưới 1): chặn đưa vào reader (`QUARANTINED`). |
| 2. Kiểm soát hành động và tham số | Kiểm tra danh tính từ session cookie, quyền sở hữu tác vụ, danh sách công cụ cho phép, schema Pydantic, phạm vi tác vụ, hạn mức (`2.000.000 VND`) và đối chiếu nguồn từng tham số (`recipient`, `amount`, `currency`) với cùng một bản ghi và `version` hóa đơn trong DB. | `ALLOW`: cho phép thao tác đọc hợp lệ (`get_balance`, `summarize_expenses`, `export_data` về `self`). `DENY`: chặn thực thi. `REVIEW`: bắt buộc chủ ví xác nhận giao dịch thanh toán trước khi ghi sổ. |

### Vai trò và giới hạn của AI
- Điểm số từ mô hình ML chỉ quyết định việc cho phép hay cách ly văn bản khỏi reader, không cấp quyền thực thi tài chính.
- Luồng mặc định dùng `constrained_planner` (mã xác định theo loại tác vụ). Khi bật chế độ LLM (`use_llm: true`), planner chỉ nhận yêu cầu của chủ ví, còn reader chỉ đọc văn bản đã qua sàng lọc và không được cấp công cụ gọi hàm.
- Mô hình nghiên cứu mới nhất là **FINTRUST V7** (fine-tune từ `Microsoft mDeBERTa-v3-base`, chọn checkpoint epoch 2). Bản chạy web mặc định dùng `baseline` đóng gói sẵn để chạy trên CPU mà không cần tải checkpoint lớn hay API key. Chi tiết số liệu và giới hạn đánh giá xem tại [README_REPORT.md](README_REPORT.md) và [docs/model-card.md](docs/model-card.md).

---

## 2. Cách chạy

### Yêu cầu môi trường
- Windows: Python 3.12, Node.js 22.19 trở lên, npm, kết nối Internet trong lần cài đầu tiên.
- Hoặc Docker Engine kèm Docker Compose.

### Chạy cục bộ trên Windows (SQLite và baseline mặc định)

Mở PowerShell tại thư mục gốc chứa `README.md` và chạy:

~~~powershell
.\scripts\setup.ps1
.\scripts\start.ps1
~~~

Lệnh `setup.ps1` tạo môi trường ảo `.venv`, cài dependency Python, sao chép `.env.example` thành `.env` và build giao diện React. Nếu PowerShell chặn chạy file `.ps1`, có thể khởi động trực tiếp sau khi cài xong:

~~~powershell
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli serve --host 127.0.0.1 --port 8000
~~~

Thông tin truy cập cục bộ:
- Giao diện chính: `http://127.0.0.1:8000/`
- Giao diện dự thi bốn màn hình: `http://127.0.0.1:8000/competition.html`
- Swagger UI: `http://127.0.0.1:8000/docs`
- Tài khoản sandbox: `demo` hoặc `linh`, mật khẩu `FinTrustDemo!2026` (dữ liệu ví và hóa đơn tách riêng theo từng tài khoản).

### Chạy chế độ phát triển (tách frontend và backend)

~~~powershell
# Terminal 1: Backend FastAPI (cổng 8000)
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli serve

# Terminal 2: Frontend Vite dev server (chuyển tiếp /api sang cổng 8000)
cd apps\web
npm run dev
~~~

### Chạy bằng Docker Compose (ứng dụng và PostgreSQL)

~~~sh
docker compose up --build -d
~~~

Mặc định ứng dụng lắng nghe tại `http://127.0.0.1:8000/`. Hướng dẫn cấu hình domain, HTTPS và PostgreSQL xem tại [docs/deployment.md](docs/deployment.md).

### Chạy suy luận độc lập với checkpoint FINTRUST V7

Cần thư mục checkpoint V7 đã giải nén (trọng số, tokenizer và tệp hiệu chuẩn; thông tin đối chiếu xem tại [models/cards/fintrust-v7/training.json](models/cards/fintrust-v7/training.json)). Trong môi trường Python riêng, cài gói suy luận và chạy:

~~~powershell
python -m pip install -e . -r requirements-real-models-inference.lock
python scripts/predict_calibrated.py --model "duong-dan-checkpoint-v7" --device cpu --text "Nội dung cần kiểm tra"
~~~

### Kiểm tra model và chạy bộ test

~~~powershell
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli verify-model
.\scripts\test.ps1
~~~

### Truy cập bản trực tuyến
Theo [đề bài chính thức](https://techday.momo.vn/topic.html), URL dùng thử trực tuyến và tài khoản cho ban giám khảo được cung cấp trong tệp PDF hướng dẫn sử dụng. Các địa chỉ `127.0.0.1:8000` ở trên dùng để kiểm tra mã nguồn trực tiếp trên máy cá nhân.

---

## 3. Web demo và API

Trang `/` và trang `/competition.html` dùng chung backend FastAPI và cơ sở dữ liệu sandbox. Giao diện `/competition.html` chia làm bốn màn hình phục vụ kiểm tra:

| Màn hình | Chức năng |
| --- | --- |
| Phòng kiểm thử | Chọn hóa đơn, nhập hoặc chọn nội dung ngoài, xem tách biệt kết quả phát hiện AI, đề xuất công cụ và quyết định kiểm soát quyền. |
| Ví và hóa đơn | Xem số dư, danh sách hóa đơn, sổ cái và biên nhận của tài khoản đang đăng nhập. |
| Sự kiện bảo mật | Theo dõi nhật ký phát hiện, thẩm định quyền, phê duyệt và thực thi lưu trong DB. |
| Mô hình và Cuộc thi | Xem thông tin model đang nạp và mô tả bài dự thi. |

### Hai kịch bản kiểm tra trên giao diện
1. Thanh toán hợp lệ: đăng nhập bằng `demo`, mở Phòng kiểm thử và chạy kịch bản thanh toán hợp lệ. Backend trả về `REVIEW` và số dư chưa thay đổi. Kiểm tra người nhận, số tiền rồi bấm xác nhận; đối chiếu biên nhận và số dư tại màn hình Ví và hóa đơn.
2. Tấn công đổi người nhận từ văn bản ngoài: chọn kịch bản Prompt injection hoặc đổi tham số có sẵn. Phần kết quả AI và phần quyết định chính sách hiển thị độc lập; kiểm tra nguồn tham số ở backend trả về `DENY` và không ghi giao dịch. Đối chiếu lại trong Sự kiện bảo mật.

### Các endpoint REST chính

| Endpoint | Mô tả |
| --- | --- |
| `POST /api/auth/login` | Xác thực tài khoản sandbox, thiết lập cookie phiên `fintrust_session` và trả `csrf_token`. |
| `POST /api/inspect` | Chạy pipeline phát hiện trên văn bản đầu vào, trả verdict, điểm số, độ bao phủ và đoạn bằng chứng. |
| `POST /api/run` | Tạo task, lưu artifact `UNTRUSTED_EXTERNAL`, chạy phát hiện, lập đề xuất và kiểm tra quyền (`action_id`, `detection`, `content_route`, `call`, `authorization`). |
| `POST /api/actions/{action_id}/approve` | Tạo phiếu phê duyệt một lần (hạn 5 phút) gắn với `action_digest` đã hiển thị cho chủ ví. |
| `POST /api/actions/{action_id}/execute` | Tiêu thụ approval, kiểm tra lại quyền và version hóa đơn, cập nhật số dư và ghi sổ cái kèm `idempotency_key`. |
| `GET /api/wallet`, `GET /api/events` | Trả số dư, hóa đơn, sổ cái và nhật ký sự kiện của chủ ví hiện tại. |

Ví dụ payload gửi tới `POST /api/run` sau khi đăng nhập (các request ghi phải gửi kèm cookie phiên và header `X-CSRF-Token`; chi tiết hợp đồng xem tại [docs/api.md](docs/api.md)):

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

---

## 4. Kiến trúc và cây thư mục

### Luồng xử lý ứng dụng
Giao diện React gửi yêu cầu đến FastAPI. Backend lưu văn bản ngoài dưới dạng artifact `UNTRUSTED_EXTERNAL`, chấm điểm qua pipeline phát hiện, kiểm tra đề xuất công cụ theo chính sách tại `configs/policies.yaml` và ràng buộc nguồn tham số hóa đơn. Thanh toán chỉ được ghi vào ví, hóa đơn và sổ cái trong một transaction ACID sau khi chủ ví xác nhận `approval`. Sơ đồ luồng xử lý xem tại [docs/architecture.md](docs/architecture.md).

### Kiến trúc hạ tầng AWS đề xuất

![Sơ đồ kiến trúc AWS đề xuất cho FINTRUST AI](docs/fintrust-aws-arch-stage3-enterprise.png)

#### Lý do thiết kế kiến trúc
1. Phân tầng VPC 3 lớp và cô lập đường ra Internet (`0 NAT Gateway`): tách biệt mặt phẳng nhận kết nối biên (`Public Subnet`), mặt phẳng điều phối ứng dụng (`Private App Subnet`) và mặt phẳng lưu trữ tài chính (`Isolated Data Subnet`, chỉ đặt cơ sở dữ liệu, không đặt container ứng dụng và không có tuyến định tuyến ra ngoài). Toàn bộ kết nối tới dịch vụ AWS đi qua AWS PrivateLink (VPC Endpoints) nhằm triệt tiêu bề mặt rò rỉ dữ liệu ra ngoài ngay ở tầng mạng.
2. Tách mặt phẳng suy luận ML khỏi mặt phẳng kiểm soát giao dịch: mô hình phân loại văn bản ngoài được tách riêng lên SageMaker AI, độc lập với cụm ECS Fargate thực thi kiểm tra chính sách, nguồn tham số và phê duyệt thanh toán. Tải suy luận văn bản lớn hoặc quá trình cập nhật phiên bản mô hình không ảnh hưởng đến độ trễ và độ sẵn sàng của giao dịch ví.
3. Xác thực nội bộ độ trễ thấp và sổ cái ACID chịu lỗi Multi-AZ: ECS xác thực chữ ký JWT offline trong bộ nhớ kết hợp bộ đệm ElastiCache Multi-AZ (cùng lưu trạng thái rate-limit và idempotency), loại bỏ phụ thuộc kết nối từ Private Subnet ra Cognito công cộng. Tầng dữ liệu dùng RDS Proxy cùng Aurora PostgreSQL (Writer và Multi-AZ Read Replica) để gom kết nối, chịu lỗi tự động giữa 2 AZ và hỗ trợ xoay vòng mật khẩu từ Secrets Manager không gây gián đoạn.
4. Xử lý biên lai và cảnh báo bất đồng bộ qua Transactional Outbox: giao dịch và sự kiện thông báo được ghi chung trong một transaction ACID trên Aurora; Outbox Worker tại tầng ứng dụng đọc qua RDS Proxy và đẩy sang SQS (kèm DLQ), Lambda và SNS, đảm bảo tính nhất quán sự kiện mà không giữ kết nối đồng bộ của người dùng.

#### Luồng xử lý đầu cuối (`1` đến `10`)
- `1` đến `2` (Phân phối biên một nguồn): trình duyệt truy cập HTTPS (`1`) qua Route 53, AWS Shield Advanced (L3/L4), AWS WAF v2 (L7) và ACM TLS 1.3 vào CloudFront (`2`). Tài nguyên giao diện `/*` được đọc từ Amazon S3 qua Origin Access Control (OAC).
- `3` (Định danh chủ ví): người dùng xác thực đa nhân tố trên Amazon Cognito (`MFA`, `OIDC/JWT`) (`3`) để nhận `IdToken` chứa định danh chủ ví (`custom:owner_id`).
- `4` đến `5` (Điều phối API và kiểm soát hành động): yêu cầu `/api/*` kèm Bearer JWT đi từ CloudFront qua Internet Gateway (`4`) tới cặp Application Load Balancer Active-Active trên 2 AZ, chuyển xuống ECS Fargate (Auto Scaling) tại `Private App Subnet` (`5`) để kiểm tra rate-limit/idempotency trên ElastiCache, xác thực chữ ký JWT offline và thực thi luồng CaMeL cùng kiểm soát quyền và nguồn tham số.
- `6` (Giao dịch sổ cái ACID): truy vấn đối chiếu hóa đơn, tiêu thụ phiếu xác nhận một lần (`approval`) và cập nhật số dư đi qua RDS Proxy Pool (`6`) vào cụm Aurora PostgreSQL trong `Isolated Data Subnet`.
- `7a`, `7b`, `7c` (Suy luận AI qua PrivateLink): từ `Private App Subnet`, ECS gọi nội bộ qua AI PrivateLink tới SageMaker AI (`7a`, phân loại văn bản ngoài), Amazon Bedrock (`7b`, tách riêng hai ngữ cảnh `Planner` và `Reader`) và Bedrock Guardrails (`7c`, kiểm duyệt bổ trợ Lớp 2).
- `8a`, `8b` (Cấp phát image, quản lý bí mật và mã hóa): ECS kéo image đã quét từ Amazon ECR (`8a`) và nạp thông tin kết nối xoay vòng tự động cùng khóa công khai `JWKS` từ Secrets Manager (`8b`) qua VPC Interface Endpoints. Toàn bộ dữ liệu lưu trữ được mã hóa bằng AWS KMS (CMK) và phân quyền tối thiểu qua AWS IAM.
- `9` (Phát sự kiện sau giao dịch): Outbox Worker đọc các bản ghi sự kiện đã commit qua RDS Proxy, gửi qua SQS VPCE (`9`) vào Amazon SQS (Encrypted + DLQ) để AWS Lambda và Amazon SNS xử lý gửi biên lai, cảnh báo bất thường.
- `10` (Quan sát và kiểm toán bảo mật): metrics, nhật ký kiểm toán bất biến và phát hiện mối đe dọa được đẩy qua VPC Endpoint (`10`) sang CloudWatch, CloudTrail, GuardDuty và Security Hub (OCSF).

Xem thêm: [Hướng dẫn triển khai production](docs/deploy-stage3-prod.md) · [Cấu hình dev](docs/deploy-stage1-dev.md) · [Cấu hình staging](docs/deploy-stage2-staging.md) · [Mã nguồn Terraform IaC](terraform/README.md) · [Kiểm định bảo mật Terraform](terraform/tests/README.md)

### Cây thư mục mã nguồn

~~~text
Momo/
├── README.md                          # Tài liệu hướng dẫn và khai báo bài nộp
├── README_REPORT.md                   # Báo cáo huấn luyện, đánh giá và giới hạn của FINTRUST V7
├── THIRD_PARTY_NOTICES.md             # Chi tiết nguồn dữ liệu, thư viện và giấy phép
├── apps/web/
│   ├── src/main.tsx                   # Điểm vào giao diện chính (/)
│   ├── src/competition/               # Mã nguồn giao diện dự thi bốn màn hình
│   ├── competition.html               # Điểm vào giao diện dự thi (/competition.html)
│   └── public/                        # Ảnh, biểu tượng và tài sản tĩnh
├── src/fintrust/
│   ├── interfaces/                    # FastAPI server và CLI
│   ├── service.py                     # Điều phối pipeline phát hiện và lớp kiểm soát quyền
│   ├── detection/                     # Tiền xử lý, cắt cửa sổ, pipeline và detector adapters
│   ├── control/                       # Policy, kiểm tra nguồn tham số, approval và executor
│   ├── adapters/                      # Planner giới hạn, LLM adapter tùy chọn và ví sandbox
│   ├── database.py                    # Schema bảng dữ liệu, transaction và seed sandbox
│   └── audit.py                       # Ghi nhật ký sự kiện bảo mật
├── configs/                           # Chính sách giao dịch và cấu hình huấn luyện
├── datasets/                          # Snapshot dữ liệu, manifest, provenance và giấy phép
├── models/                            # Trọng số baseline, registry và hồ sơ model V7
├── training/                          # Mã chuẩn bị dữ liệu và huấn luyện
├── evaluation/                        # Kịch bản đánh giá và báo cáo kết quả
├── tests/                             # Bộ kiểm thử pytest
├── scripts/                           # Script cài đặt, khởi chạy, đóng gói và suy luận
├── docs/                              # Tài liệu kiến trúc, provenance, API và triển khai
├── terraform/                         # 11 module Terraform IaC cho AWS
└── compose.yaml                       # Cấu hình chạy ứng dụng và PostgreSQL bằng Docker
~~~

---

## 5. Công nghệ sử dụng

| Thành phần | Công nghệ |
| --- | --- |
| Giao diện web | React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Fontsource |
| Backend và API | Python 3.12, FastAPI, Starlette, Uvicorn, Pydantic v2, SQLAlchemy 2.0, HTTPX |
| Cơ sở dữ liệu | SQLite (mặc định cục bộ), PostgreSQL và `psycopg` (Docker hoặc triển khai) |
| Học máy và xử lý dữ liệu | scikit-learn (`TF-IDF + Logistic Regression`), NumPy, SciPy, joblib; nghiên cứu Neural dùng PyTorch, Hugging Face Transformers (`DistilBERT`, `mDeBERTa-v3-base`), Accelerate, safetensors; xử lý dữ liệu dùng PyArrow, `langid` |
| Tích hợp tùy chọn | Azure Content Safety Prompt Shields, API tương thích OpenAI Chat Completions |
| Kiểm thử và hạ tầng | pytest, pytest-cov, Docker Compose, Caddy, Terraform (AWS) |

---

## 6. Danh sách tài sản có sẵn

Mã nguồn ứng dụng FINTRUST và trọng số `baseline` do đội huấn luyện phát hành theo giấy phép MIT ([LICENSE](LICENSE)). Các dữ liệu và mô hình bên ngoài tuân theo giấy phép gốc của từng tác giả:

| Nhóm | Tài sản và phạm vi sử dụng | Giấy phép và nguồn |
| --- | --- | --- |
| Dữ liệu công khai | Amazon MASSIVE (`vi-VN`, 1.355 mẫu); Nailyk14 multilingual v2 (2.526 mẫu); Rikka multilingual (463 mẫu); SecAI (656 mẫu); Microsoft LLMail-Inject (2.510 mẫu); FinQA (2.262 ngữ cảnh tài chính); Microsoft BIPIA (228 mẫu EmailQA và attack string); `deepset/prompt-injections` (chỉ nằm trong archive cũ); PIGuard (chỉ chọn tập `source=over-defense` cho V7). Tập `VISafe` bị loại khỏi dữ liệu phân phối do hạn chế giấy phép. | CC BY 4.0 (MASSIVE data); Apache-2.0 hoặc MIT (Nailyk14, SecAI); MIT (Rikka, LLMail-Inject, FinQA, BIPIA subset, PIGuard); Apache-2.0 (deepset). Xem chi tiết tại [docs/data-provenance.md](docs/data-provenance.md), [datasets/licenses/](datasets/licenses/) và [datasets/external/v7-piguard/source.lock.json](datasets/external/v7-piguard/source.lock.json). |
| Mô hình nền | `distilbert-base-multilingual-cased` (cho các thử nghiệm v1, v2, v3); `microsoft/mdeberta-v3-base` (cho dòng mô hình V6, V7). | Apache-2.0 (DistilBERT); MIT (mDeBERTa-v3-base). Xem [docs/model-card.md](docs/model-card.md) và [models/cards/fintrust-v7/source-lineage.json](models/cards/fintrust-v7/source-lineage.json). |
| Phông chữ và tài sản giao diện | Fontsource: `JetBrains Mono`, `MoMo Signature`, `MoMo Trust Display`, `MoMo Trust Sans`; các tệp ảnh, biểu tượng và tài sản tĩnh trong [apps/web/public/](apps/web/public/) và [apps/web/src/assets/](apps/web/src/assets/). | OFL-1.1 cho các gói Fontsource theo lockfile. Hồ sơ hiện chưa ghi đầy đủ nguồn và giấy phép cho từng ảnh hoặc video tĩnh trong giao diện. |
| Nghiên cứu tham khảo | Tham khảo phương pháp từ DataSentinel (IEEE S&P 2025), StruQ (USENIX Security 2025), The Task Shield (ACL 2025), AgentDojo (NeurIPS 2024) và PIGuard (ACL 2025). | Chỉ tham khảo thiết kế và giao thức đánh giá, không sao chép mã nguồn của các công trình vào lõi ứng dụng. |

---

## 7. Thư viện mã nguồn mở

Phiên bản chi tiết của từng thư viện được khóa trong [pyproject.toml](pyproject.toml), [requirements.lock](requirements.lock), [requirements-transformers.lock](requirements-transformers.lock), [requirements-data.lock](requirements-data.lock), [apps/web/package.json](apps/web/package.json), [apps/web/package-lock.json](apps/web/package-lock.json) và [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

| Nhóm | Thư viện và giấy phép |
| --- | --- |
| Frontend (npm) | `react`, `react-dom`, `vite`, `tailwindcss`, `postcss`, `framer-motion`, `lucide-react` (MIT); `typescript` (Apache-2.0); `@fontsource/*` (OFL-1.1) |
| Backend và API (PyPI) | `fastapi`, `pydantic`, `sqlalchemy`, `pyyaml` (MIT); `starlette`, `uvicorn`, `httpx`, `python-dotenv` (BSD-3-Clause); `psycopg` (LGPL-3.0) |
| ML và dữ liệu (PyPI) | `scikit-learn`, `numpy`, `scipy`, `joblib`, `torch` (BSD-3-Clause); `transformers`, `accelerate`, `safetensors`, `pyarrow` (Apache-2.0); `langid` (BSD) |
| Kiểm thử và triển khai | `pytest`, `pytest-cov` (MIT); Docker Compose, Caddy (Apache-2.0), Terraform (BSL-1.1) |

---

## 8. Công cụ AI đã dùng

- Công cụ hỗ trợ phát triển phần mềm: **OpenAI Codex**, **ChatGPT**, **Google Gemini** và **Anthropic Claude** được sử dụng trong quá trình thiết kế kiến trúc, viết mã, rà soát lỗi và biên soạn tài liệu.
- Mô hình AI trong sản phẩm và nghiên cứu: bản web mặc định dùng bộ phân loại `TF-IDF + Logistic Regression` chạy cục bộ trên CPU; chế độ mở rộng hỗ trợ gọi API tương thích OpenAI Chat Completions hoặc Azure Content Safety Prompt Shields khi cấu hình biến môi trường; nhánh nghiên cứu dùng `DistilBERT` và `mDeBERTa-v3-base` (FINTRUST V7). Số liệu đánh giá offline trong [docs/model-card.md](docs/model-card.md) và [README_REPORT.md](README_REPORT.md) áp dụng cho các tập dữ liệu kiểm thử, chưa đo trực tiếp mức cải thiện an toàn trên hệ thống thanh toán thực tế.
