# Hướng dẫn Deploy môi trường `dev` — Kiến trúc `Stage 1 · Lean Serverless Sandbox` (`us-east-1`)

Tài liệu hướng dẫn từng bước để triển khai **FinTrust AI** lên môi trường **`dev` (`Stage 1`)** theo sơ đồ [`fintrust-aws-arch-stage1-serverless.png`](fintrust-aws-arch-stage1-serverless.png), tối ưu chi phí cho kỳ chấm thi **MoMo TechDay 2026** (từ nay đến **11/12/2026**) mà vẫn đảm bảo chuẩn cô lập mạng Private VPC và sổ cái PostgreSQL ACID.

![Kiến trúc AWS Stage 1 — Lean Serverless Sandbox](fintrust-aws-arch-stage1-serverless.png)

---

## 1. Tổng quan chi phí & lý do thiết kế `Stage 1` (`us-east-1` · 15 ngày)

| Thành phần AWS | Cấu hình trong Terraform `dev` (`Stage 1`) | Chi phí ước tính (15 ngày) |
|---|---|---:|
| **Amazon CloudFront + S3 (OAC)** | `PriceClass_100`, HTTPS `*.cloudfront.net`, SPA function rewrite | ~\$0 *(Free Tier)* |
| **Amazon Cognito** | User Pool + SPA Client (`demo` / `linh`), không self-signup | \$0 *(Always Free ≤ 10k MAU)* |
| **API Gateway (HTTP API v2)** | Native Cognito JWT Authorizer + Throttling `10 req/s, burst 20` | ~\$0.01 |
| **AWS Lambda (Container ARM64)** | `fintrust-dev-api` (`1024 MB`) + `fintrust-dev-db-init` (`512 MB`) | \$0 *(Always Free Tier)* |
| **Private VPC + 1 VPC Endpoint** | Không IGW, không NAT GW (-\$18), **duy nhất 1 VPCE `bedrock-runtime` (AZ1)** | **~\$3.60** |
| **Amazon RDS PostgreSQL 16** | `db.t4g.micro` Single-AZ (AZ1), 20 GB GP3, mã hóa KMS + `rds.force_ssl=1` | **\$0** *(Free Tier)* / **~\$7.00** *(hết Free Tier)* |
| **Amazon Bedrock + Guardrails** | `us.amazon.nova-lite-v1:0` + `PROMPT_ATTACK=HIGH` (lưu lượng demo) | ~\$0.50–\$2.00 |
| **CloudWatch + CloudTrail + Budgets** | Log retention 14 ngày, 1 Management Trail, cảnh báo \$5 / \$10 / \$15 | \$0 *(Free Tier)* |
| **Tổng cộng (15 ngày)** | | **~\$4.5–\$6** *(Free Tier RDS)* / **~\$11.5–\$13** |

> **Tại sao `Stage 1` không cần NAT Gateway hay ECR/CloudWatch VPC Endpoint?**
> - **Lambda pull image từ ECR** và **đẩy log ra CloudWatch** qua control plane nội bộ của AWS (miễn phí, không đi qua VPC route table).
> - **API Gateway HTTP API v2** nằm ngoài VPC và xác thực chữ ký **Cognito JWT (JWKS)** *trước khi* gọi Lambda → Lambda không cần ra Internet để tải JWKS.
> - **RDS PostgreSQL** nằm cùng Private Subnet AZ1 với Lambda → nối thẳng nội bộ `:5432` (cấu hình sẵn DB Subnet Group 2 AZ để nâng cấp Multi-AZ ở `Stage 2` không cần dựng lại mạng).
> - **Bedrock Converse + ApplyGuardrail** đi qua **1 VPC Interface Endpoint `bedrock-runtime`** duy nhất trong AZ1.

---

## 2. Yêu cầu công cụ trên Windows (PowerShell)

Kiểm tra các công cụ cần có:
- `git`
- **Docker Desktop** (đang chạy, bật Buildx hỗ trợ `linux/arm64`)
- **AWS CLI v2**
- **Terraform >= 1.10** (`< 2.0`)

Nếu máy chưa cài `aws` hoặc `terraform`, cài nhanh bằng `winget` (mở lại PowerShell sau khi cài):

```powershell
winget install -e --id Amazon.AWSCLI
winget install -e --id Hashicorp.Terraform
```

Xác nhận đủ 4 công cụ:

```powershell
aws --version
terraform version
docker buildx version
git --version
```

---

## 3. Chuẩn bị tài khoản AWS (`us-east-1`)

1. **Không dùng Root access key**: tạo 1 IAM User triển khai (hoặc AWS SSO profile) trong AWS IAM Console có quyền quản trị tài nguyên dev (`VPC`, `RDS`, `Lambda`, `APIGateway`, `CloudFront`, `S3`, `ECR`, `Cognito`, `Bedrock`, `IAM`, `CloudWatch`, `CloudTrail`, `Budgets`).
2. Cấu hình AWS CLI:
   ```powershell
   aws configure
   # Default region name: us-east-1
   # Default output format: json
   ```
   Kiểm tra định danh:
   ```powershell
   aws sts get-caller-identity
   ```
3. **Kiểm tra Amazon Bedrock trong `us-east-1`**:
   - Vào AWS Console → **Amazon Bedrock** (`us-east-1`) → đảm bảo tài khoản có thể gọi model **`Amazon Nova Lite`** (`us.amazon.nova-lite-v1:0`).
   - Test nhanh từ CLI:
     ```powershell
     aws bedrock list-inference-profiles --region us-east-1 --query "inferenceProfileSummaries[?contains(inferenceProfileId,'nova-lite')].inferenceProfileId"
     ```

---

## 4. Chế độ xác thực trên nhánh `main` (Dual-Mode Auth)

Mã nguồn ứng dụng và hạ tầng đã được hợp nhất chung trên nhánh **`main`**. Script build xuất snapshot sạch từ `git archive` rồi đóng gói cùng `docker/Dockerfile.lambda` và `docker/lambda_handler.py`.

- **Chế độ A — Triển khai ngay lập tức với session cookie nội bộ hiện có**:
  - Đặt `enable_cognito_jwt_authorizer = false` trong `terraform/environments/dev/terraform.tfvars`.
  - Toàn bộ SPA, `/api/login`, `/api/inspect`, `/api/run`, `/api/wallet/reset` hoạt động ngay qua CloudFront HTTPS đồng nguồn mà không cần sửa code ứng dụng.
- **Chế độ B — Bật đầy đủ Native Cognito JWT Authorizer & Bedrock PrivateLink**:
  - Xem danh sách 5 điểm nối cấu hình nhẹ tại [`docs/app-integration-checklist.md`](app-integration-checklist.md) (tuyệt đối **không thay đổi Lõi AI**), giữ `enable_cognito_jwt_authorizer = true` và chạy `terraform apply`.

---

## 5. Cấu hình biến `terraform.tfvars`

```powershell
Copy-Item terraform\environments\dev\terraform.tfvars.example terraform\environments\dev\terraform.tfvars
```

Mở `terraform\environments\dev\terraform.tfvars` và chỉnh ít nhất 2 dòng:
- `budget_alert_emails = ["email-cua-ban@gmail.com"]` (nhận cảnh báo AWS Budgets ở mốc \$5 / \$10 / \$15).
- `demo_password = "FinTrustDemo!2026"` (hoặc mật khẩu mạnh >= 10 ký tự gồm chữ hoa, thường, số, ký tự đặc biệt).

*(File `*.tfvars` đã nằm trong `.gitignore` nên không bị lộ lên Git).*

---

## 6. Cách A — Deploy tự động 1 lệnh (Khuyến nghị)

Từ thư mục gốc repo:

```powershell
.\scripts\deploy-dev.ps1 -ImageTag v0.1.0 -DemoPassword "FinTrustDemo!2026"
```

Script tự động thực hiện đúng **6 pha chuẩn** để tránh lỗi *chicken-and-egg* (Lambda cần image có sẵn trên ECR trước khi `terraform apply` toàn bộ):
1. `terraform init` + `terraform validate` + `terraform apply -target=module.registry` (tạo ECR trước).
2. Export snapshot từ `git archive main` + ghép `Dockerfile.lambda` & `lambda_handler.py` → build `linux/arm64` (với `--provenance=false --sbom=false`) → push lên ECR.
3. Chạy `terraform apply` toàn bộ composition `Stage 1` (~6–8 phút do RDS PostgreSQL và CloudFront khởi tạo).
4. Gọi `fintrust-dev-db-init` Lambda trong Private VPC để khởi tạo bảng PostgreSQL & seed dữ liệu demo.
5. Chạy `seed-cognito-users.ps1` tạo sẵn tài khoản **`demo`** (`owner_demo`) và **`linh`** (`owner_linh`) ở trạng thái `CONFIRMED`.
6. Build React SPA qua container `node:22-bookworm-slim` (không cần cài Node trên máy host) → `aws s3 sync` vào S3 private → invalidate CloudFront `/*` → chạy `smoke-test-dev.ps1`.

---

## 7. Cách B — Deploy thủ công từng bước (chuẩn `-chdir` & `tfplan`)

### Bước 1: Format, khởi tạo, kiểm định & tạo ECR trước (`module.registry`)
```powershell
terraform fmt -recursive terraform
terraform -chdir=terraform/environments/dev init
terraform -chdir=terraform/environments/dev validate
terraform -chdir=terraform/environments/dev apply -target=module.registry
$ECR_URL = terraform -chdir=terraform/environments/dev output -raw ecr_repository_url
```

### Bước 2: Build & Push ARM64 Lambda Container Image lên ECR
```powershell
.\scripts\build-and-push-dev.ps1 -AppRef main -Region us-east-1 -ImageTag v0.1.0 -EcrRepoUrl $ECR_URL
```
> **Bắt buộc trên Docker Desktop Windows**: phải có `--provenance=false --sbom=false --platform linux/arm64` (đã tích hợp sẵn trong script). Nếu thiếu, AWS Lambda sẽ báo lỗi *image manifest media type not supported*.

### Bước 3: Triển khai toàn bộ hạ tầng `dev` (`Stage 1`)
```powershell
terraform -chdir=terraform/environments/dev plan -out=dev.tfplan
terraform -chdir=terraform/environments/dev apply dev.tfplan
terraform -chdir=terraform/environments/dev output inventory
```

### Bước 4: Khởi tạo Database PostgreSQL trong Private VPC
```powershell
$DB_INIT_FN = terraform -chdir=terraform/environments/dev output -raw lambda_db_init_function_name
aws lambda invoke --region us-east-1 --function-name $DB_INIT_FN --cli-binary-format raw-in-base64-out --payload '{"action":"init"}' db-init-out.json
Get-Content db-init-out.json
```

### Bước 5: Tạo tài khoản Cognito `demo` & `linh` cho BGK
```powershell
.\scripts\seed-cognito-users.ps1 -Region us-east-1 -Password "FinTrustDemo!2026"
```

### Bước 6: Build & Upload React SPA lên S3 (OAC) + Invalidate CloudFront
```powershell
.\scripts\build-and-push-dev.ps1 -AppRef main -Region us-east-1 -SkipBackend -DeployFrontend
```

### Bước 7: Smoke test & kiểm định hạ tầng
```powershell
.\scripts\smoke-test-dev.ps1 -Region us-east-1 -Password "FinTrustDemo!2026"
```
Xem thêm checklist kiểm định Zero-Trust (0 IGW/NAT, Default SG trống, S3 OAC) tại [`terraform/tests/README.md`](../terraform/tests/README.md).

---

## 8. Vận hành trong suốt kỳ chấm thi (`03/12 → 11/12/2026`)

### 8.1. Reset ví & hóa đơn demo giữa các lượt BGK chấm
Ngoài nút **Khôi phục số dư ban đầu** (`POST /api/wallet/reset`) ngay trên giao diện web `#/demo`, quản trị viên có thể reset toàn bộ 2 ví (`owner_demo`, `owner_linh`) từ AWS CLI qua Lambda nội bộ:

```powershell
$DB_INIT_FN = terraform -chdir=terraform/environments/dev output -raw lambda_db_init_function_name
aws lambda invoke --region us-east-1 --function-name $DB_INIT_FN --cli-binary-format raw-in-base64-out --payload '{"action":"reset_demo"}' reset-out.json
Get-Content reset-out.json
```

### 8.2. Cập nhật phiên bản code mới từ nhánh `main`
Vì ECR bật `image_tag_mutability = "IMMUTABLE"`, mỗi lần cập nhật code chỉ cần **tăng tag** (ví dụ `v0.1.0` → `v0.1.1`):

```powershell
.\scripts\build-and-push-dev.ps1 -AppRef main -Region us-east-1 -ImageTag v0.1.1 -DeployFrontend
terraform -chdir=terraform/environments/dev apply -var="lambda_image_tag=v0.1.1"
```

### 8.3. Xem Log trực tiếp (CloudWatch Logs)
```powershell
aws logs tail /aws/lambda/fintrust-dev-api --region us-east-1 --follow
aws logs tail /aws/apigateway/fintrust-dev-http-api --region us-east-1 --follow
```

---

## 9. Xử lý lỗi thường gặp (Troubleshooting)

| Triệu chứng | Nguyên nhân | Cách khắc phục |
|---|---|---|
| Lambda tạo lỗi `image manifest media type is not supported` | Docker Desktop mặc định tạo OCI attestation manifest | Đảm bảo build với `--provenance=false --sbom=false --platform linux/arm64` (dùng `scripts/build-and-push-dev.ps1`). |
| API trả `403 Forbidden` từ CloudFront `/api/*` | Forward `Host` header của CloudFront sang API Gateway | Module `edge` đã khóa sẵn `Managed-CachingDisabled` + `Managed-AllViewerExceptHostHeader` — không đổi sang `AllViewer`. |
| API trả `401 Unauthorized` dù đã login Cognito | Truyền nhầm hoặc thiếu `Authorization: Bearer <IdToken>` | Dùng **`IdToken`** (chứa `aud = client_id` và `custom:owner_id`) và đảm bảo `enable_cognito_jwt_authorizer` khớp với chế độ auth của backend. |
| Bedrock trả `AccessDeniedException` | Tài khoản chưa bật quyền truy cập model Nova Lite hoặc sai `bedrock_model_id` | Kiểm tra `us.amazon.nova-lite-v1:0` trong Amazon Bedrock Console (`us-east-1`) và IAM policy `fintrust-dev-bedrock-least-privilege`. |
| Lambda lạnh đầu tiên mất ~3–5 giây | Cold-start lần đầu nạp `scikit-learn` + `baseline.joblib` và gắn ENI VPC | Bình thường với Lambda Container Free Tier; các request tiếp theo < 80 ms. Trước giờ chấm chung kết 5 phút, gọi `GET /api/health` 1 lần để làm ấm, hoặc nâng lên `Stage 2` (ECS Fargate `0 cold-start`). |
| RDS báo `too many connections` | SQLAlchemy giữ pool lâu trên nhiều Lambda container | Bật `NullPool` khi `FINTRUST_DB_USE_NULLPOOL=true` theo mục 1 của [`app-integration-checklist.md`](app-integration-checklist.md). |

---

## 10. Dọn dẹp hạ tầng sau ngày `11/12/2026` (Đưa chi phí về \$0)

```powershell
.\scripts\destroy-dev.ps1
```

Kiểm tra lại trên AWS Billing & Cost Explorer sau 24 giờ để chắc chắn không còn RDS instance hay VPC Interface Endpoint nào chạy sót.
