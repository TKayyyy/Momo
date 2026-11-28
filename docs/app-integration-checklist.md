# Checklist tích hợp ứng dụng khi bật Cognito & Bedrock trên hạ tầng AWS (`Stage 1 → Stage 3`)

Kho mã nguồn đã hợp nhất đầy đủ ứng dụng (`src/`, `apps/web/`) và hạ tầng (`terraform/`, `docker/`, `scripts/`) trên nhánh **`main`**.

- **Chạy ngay ở chế độ mặc định (Session Auth + Self-trained ML Detector)**: Đặt `enable_cognito_jwt_authorizer = false` trong `terraform/environments/dev/terraform.tfvars` — toàn bộ ứng dụng chạy nguyên bản trên **`Stage 1 · Lean Serverless Sandbox`** mà không cần chỉnh code.
- **Khi bật đầy đủ Native Cognito JWT & Amazon Bedrock PrivateLink**: Thực hiện 5 điểm nối cấu hình dưới đây (tuyệt đối **giữ nguyên Lõi AI tự huấn luyện** tại `src/fintrust/detection/`, `models/baseline.joblib` và bộ dữ liệu kiểm chứng):

---

## 1. Bật `NullPool` cho SQLAlchemy trên AWS Lambda (`src/fintrust/database.py`)
- **Lý do**: Ở `Stage 1` (`dev`), RDS `db.t4g.micro` giới hạn ~80 kết nối đồng thời trong khi AWS Lambda có thể mở nhiều microVM song song. (Ở `Stage 3`, tầng **RDS Proxy** đảm nhiệm gom kết nối tự động).
- **Biến môi trường từ Terraform `dev`**: `FINTRUST_DB_USE_NULLPOOL=true`.
- **Cấu hình**: Khi `os.getenv("FINTRUST_DB_USE_NULLPOOL", "").lower() == "true"`, truyền `poolclass=NullPool` vào `create_engine(...)`.

## 2. Hỗ trợ xác thực Cognito JWT cho cả `Stage 1` (API Gateway) và `Stage 2/3` (Offline JWKS trên ECS)
- **Ở `Stage 1` (`FINTRUST_AUTH_MODE=cognito_apigw`)**: API Gateway HTTP API v2 xác thực chữ ký JWT bằng Cognito JWKS *trước khi* gọi Lambda và gắn claims đã xác thực vào `request.scope["aws.event"]["requestContext"]["authorizer"]["jwt"]["claims"]`.
- **Ở `Stage 2` & `Stage 3` (`FINTRUST_AUTH_MODE=cognito_offline_jwks`)**: Vì ECS Fargate nằm trong Private Subnet **`0 NAT Gateway`**, ứng dụng đọc bộ khóa công khai `COGNITO_JWKS_JSON` được nạp nội bộ từ **AWS Secrets Manager VPC Endpoint** và kiểm tra chữ ký RS256 ngay trong bộ nhớ (`< 0.1 ms`), không gọi HTTPS ra Cognito công cộng.
- ** Ánh xạ chủ ví**: Đọc `claims["custom:owner_id"]` (fallback `cognito:username`: `demo → owner_demo`, `linh → owner_linh`), từ chối `401` nếu thiếu claim hợp lệ, và giữ nguyên luồng cookie + CSRF khi `FINTRUST_AUTH_MODE=session`.

## 3. Kết nối Amazon Bedrock (`Converse` + `ApplyGuardrail` Lớp 2) trong `src/fintrust/adapters/agent.py`
- **Lý do**: Gọi `boto3.client("bedrock-runtime")` qua IAM Role + PrivateLink VPC Endpoint (`bedrock-runtime`), hoàn toàn không dùng static API key hay đi ra Internet.
- **Biến môi trường từ Terraform**:
  - `FINTRUST_LLM_PROVIDER=bedrock`
  - `FINTRUST_BEDROCK_REGION=us-east-1`
  - `FINTRUST_BEDROCK_MODEL_ID=us.amazon.nova-lite-v1:0`
  - `FINTRUST_BEDROCK_GUARDRAIL_ID` & `FINTRUST_BEDROCK_GUARDRAIL_VERSION`
- **Nguyên tắc kiến trúc bắt buộc**:
  - **Lõi AI 1 (`src/fintrust/detection/`)** luôn là tầng phân loại chính (`BENIGN` / `SUSPICIOUS` / `ABSTAIN`).
  - `ApplyGuardrail` của Bedrock chỉ đóng vai trò **hàng rào bổ trợ Lớp 2 (`GENSEC04-BP02`)**, không thay thế mô hình ML của dự án.
  - Giữ nguyên ranh giới **CaMeL 2 ngữ cảnh tách biệt**: `Planner` chỉ nhận yêu cầu chủ ví, `Reader` chỉ tóm tắt văn bản `BENIGN` và không có bất kỳ công cụ nào.

## 4. Đăng nhập Cognito trên Frontend React (`apps/web/`)
- **Biến build-time do `scripts/build-and-push-dev.ps1` truyền sẵn**:
  - `VITE_AWS_REGION`
  - `VITE_COGNITO_USER_POOL_ID`
  - `VITE_COGNITO_CLIENT_ID`
- **Cơ chế**: Khi có `VITE_COGNITO_CLIENT_ID`, trình duyệt gọi trực tiếp Cognito `InitiateAuth` (`USER_PASSWORD_AUTH` tới `https://cognito-idp.<region>.amazonaws.com/` — đã mở sẵn trong `connect-src` của CloudFront CSP), giữ `IdToken` trong bộ nhớ phiên và đính kèm `Authorization: Bearer <IdToken>` vào các lệnh gọi `/api/*`.

## 5. Khôi phục dữ liệu Demo giữa các lượt chấm *(Đã tích hợp sẵn)*
- Trên giao diện web (`#/demo`): đã có sẵn endpoint `POST /api/wallet/reset` giúp đặt lại số dư Ví Minh về `5.000.000đ` và mở lại toàn bộ hóa đơn ngay trên trình duyệt.
- Trên hạ tầng AWS (`Stage 1`): có thêm hàm **`fintrust-dev-db-init` Lambda** trong Private VPC hỗ trợ lệnh `{"action": "reset_demo"}` từ AWS CLI để khôi phục đồng thời cả hai ví `owner_demo` và `owner_linh`.
