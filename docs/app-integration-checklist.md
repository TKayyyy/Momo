# Checklist tích hợp trên nhánh code `main` cho hạ tầng `dev` (`v3`)

Nhánh `infra` không chứa mã nguồn ứng dụng. Để nhánh `main` (commit gốc `4e35318`) tận dụng trọn vẹn toàn bộ kiến trúc **`v3` Ultra-Lean Serverless** (và sẵn sàng nâng lên `v1`/`v0`) mà **tuyệt đối không thay đổi Lõi AI (`src/fintrust/detection/`, `baseline.joblib`, dataset)**, cần thực hiện 5 cập nhật nhỏ sau trên nhánh `main`:

---

## 1. Bật `NullPool` cho SQLAlchemy trên AWS Lambda (`src/fintrust/database.py`)
- **Lý do**: RDS `db.t4g.micro` chỉ có khoảng ~80 kết nối đồng thời. Lambda tạo nhiều microVM song song; nếu mỗi container giữ connection pool 5–10 kết nối nhàn rỗi sẽ nhanh chóng chạm ngưỡng.
- **Biến môi trường từ Terraform `dev`**: `FINTRUST_DB_USE_NULLPOOL=true`.
- **Thay đổi**: Khi `os.getenv("FINTRUST_DB_USE_NULLPOOL", "").lower() == "true"`, truyền `poolclass=NullPool` vào `create_engine(...)`.

## 2. Hỗ trợ định danh từ API Gateway Native Cognito JWT (`src/fintrust/interfaces/api.py`)
- **Lý do**: Ở `v3`, API Gateway HTTP API v2 xác thực chữ ký JWT bằng Cognito JWKS *trước khi* gọi Lambda và đính kèm claims đã xác thực vào `request.scope["aws.event"]["requestContext"]["authorizer"]["jwt"]["claims"]`.
- **Biến môi trường từ Terraform `dev`**: `FINTRUST_AUTH_MODE=cognito_apigw`.
- **Thay đổi**: Trong hàm `identity(request)`:
  - Nếu `FINTRUST_AUTH_MODE == "cognito_apigw"`: đọc `claims["custom:owner_id"]` (fallback ánh xạ `cognito:username` `demo → owner_demo`, `linh → owner_linh`), từ chối `401` nếu thiếu claim hợp lệ.
  - Giữ nguyên luồng cookie + CSRF khi chạy local (`FINTRUST_AUTH_MODE=session`).
  - Cho phép `Authorization` trong `CORSMiddleware(allow_headers=[..., "Authorization"])`.

## 3. Tích hợp Amazon Bedrock (`Converse` + `ApplyGuardrail` Lớp 2) trong `src/fintrust/adapters/agent.py`
- **Lý do**: Thay vì phụ thuộc Ollama local, dùng `boto3.client("bedrock-runtime")` qua IAM Role + PrivateLink VPC Endpoint (không API key).
- **Biến môi trường từ Terraform `dev`**:
  - `FINTRUST_LLM_PROVIDER=bedrock`
  - `FINTRUST_BEDROCK_REGION=us-east-1`
  - `FINTRUST_BEDROCK_MODEL_ID=us.amazon.nova-lite-v1:0`
  - `FINTRUST_BEDROCK_GUARDRAIL_ID` & `FINTRUST_BEDROCK_GUARDRAIL_VERSION`
- **Nguyên tắc bắt buộc**:
  - **Lõi AI 1 (`src/fintrust/detection/`)** vẫn là bộ định tuyến nội dung cốt lõi (`BENIGN` / `SUSPICIOUS` / `ABSTAIN`).
  - `ApplyGuardrail` của Bedrock chỉ đóng vai trò **Lớp 2 bổ trợ / bảng đối chứng (`GENSEC04-BP02`)**, tuyệt đối không thay thế mô hình ML tự huấn luyện.
  - Giữ nguyên kiến trúc **CaMeL 2 ngữ cảnh độc lập**: `Planner` chỉ thấy `kind + intent`, `Reader` chỉ thấy văn bản `BENIGN` và không được cấp bất kỳ tool nào.

## 4. Kết nối Cognito trên Frontend React (`apps/web/`)
- **Biến build-time do `scripts/build-and-push-dev.ps1` truyền sẵn**:
  - `VITE_AWS_REGION`
  - `VITE_COGNITO_USER_POOL_ID`
  - `VITE_COGNITO_CLIENT_ID`
- **Thay đổi**: Khi có `VITE_COGNITO_CLIENT_ID`, màn hình đăng nhập gọi trực tiếp Cognito `InitiateAuth` (`AuthFlow: "USER_PASSWORD_AUTH"` tới `https://cognito-idp.<region>.amazonaws.com/`), lưu `IdToken` trong bộ nhớ (hoặc `sessionStorage`), và gửi header `Authorization: Bearer <IdToken>` trên mọi lệnh `fetch('/api/...')`.

## 5. Nút / Endpoint Reset Demo cho BGK (Tùy chọn bổ sung)
- Hạ tầng `dev` đã có sẵn **`fintrust-dev-db-init` Lambda** hỗ trợ reset qua AWS CLI (`{"action": "reset_demo"}`).
- Khuyến nghị thêm nút **"Đặt lại ví & hóa đơn demo"** (`POST /api/demo/reset`, chỉ bật khi `FINTRUST_ENV == "dev"`) ngay trên giao diện web để BGK tự reset dữ liệu ngay trên trình duyệt mà không cần gọi CLI.
