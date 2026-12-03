# Hạ tầng Terraform

Triển khai FinTrust AI lên AWS thông qua lớp cấu hình môi trường tại `terraform/environments/<env>` và 11 module dùng lại tại `terraform/modules/<domain>`.

## Cấu trúc và các môi trường

- `terraform/modules/`: chứa các module theo từng miền tài nguyên (`network`, `vpc-endpoints`, `security`, `registry`, `database`, `auth`, `ai`, `api-gateway`, `edge`, `serverless-compute`, `observability`), cố định phiên bản provider trong `versions.tf`.
- `terraform/environments/`: chỉ ghép nối các module qua `backend.tf`, `providers.tf`, `versions.tf`, `locals.tf`, `variables.tf`, `outputs.tf` và `main.tf`, không khai báo tài nguyên AWS thô:
  - `dev` (`us-east-1`): môi trường sandbox serverless gồm CloudFront, S3 OAC, HTTP API v2, ARM64 Lambda container, Single-AZ RDS và một Bedrock VPC endpoint.
  - `staging`: VPC 2 lớp Multi-AZ gồm WAF v2, ALB, ECS Fargate, xác thực JWKS offline qua Secrets Manager VPCE, Multi-AZ RDS và 5 Interface VPC endpoints. Có thể bật cấu hình giống `prod` ở quy mô single-node (`min=1`, `db.t4g.medium`).
  - `prod` (`ap-southeast-1`): VPC 3 lớp Multi-AZ gồm Shield Advanced, WAF v2, ECS Auto Scaling, Outbox Worker trong `Private App Subnet`, ElastiCache, RDS Proxy cùng Aurora PostgreSQL trong `Isolated Data Subnet`, SageMaker AI endpoint, SQS/DLQ/SNS và KMS CMK.

## Yêu cầu

- Terraform `>= 1.10, < 2.0`
- AWS CLI v2 đã cấu hình thông tin xác thực (`us-east-1` cho `dev`)
- Docker Desktop có `buildx` hỗ trợ `linux/arm64`

## Danh sách module

| Module | Chức năng |
| --- | --- |
| [network](modules/network/README.md) | Bọc `terraform-aws-modules/vpc/aws` (`v6.5.1`) để tạo VPC không dùng NAT Gateway cho `dev`, 2 lớp cho `staging` hoặc 3 lớp cho `prod`. |
| [vpc-endpoints](modules/vpc-endpoints/README.md) | Tạo các PrivateLink Interface và Gateway VPC endpoints (môi trường `dev` chỉ bật `bedrock-runtime`). |
| [security](modules/security/README.md) | Khóa default security group của VPC (`default-sg.tf`), tạo các security group và IAM role theo quyền tối thiểu. |
| [registry](modules/registry/README.md) | Tạo Amazon ECR repository private, bật quét image và chính sách giữ phiên bản. |
| [database](modules/database/README.md) | Tạo RDS PostgreSQL 16 trong subnet private, mã hóa KMS và bắt buộc TLS (`rds.force_ssl = 1`). |
| [auth](modules/auth/README.md) | Tạo Amazon Cognito User Pool và SPA App Client (`custom:owner_id`, cấu hình MFA). |
| [ai](modules/ai/README.md) | Tạo Amazon Bedrock Guardrails (`PROMPT_ATTACK = HIGH`, ẩn dữ liệu PII thanh toán). |
| [api-gateway](modules/api-gateway/README.md) | Tạo HTTP API v2, Cognito JWT Authorizer, giới hạn tần suất và access log định dạng JSON. |
| [edge](modules/edge/README.md) | Tạo S3 private (OAC) và CloudFront (rewrite route SPA cho `/*`, tắt cache và chuyển tiếp header cho `/api/*`). |
| [serverless-compute](modules/serverless-compute/README.md) | Tạo các hàm ARM64 Lambda container (`api` và `db_init`) và gắn route vào API Gateway. |
| [observability](modules/observability/README.md) | Tạo CloudTrail Management Trail (kèm vòng đời S3) và cảnh báo ngân sách AWS Budgets. |

## Quy trình triển khai (`dev`)

Chạy các lệnh sau từ thư mục gốc của repo với tham số `-chdir`:

### 1. Chuẩn bị tệp biến

```powershell
Copy-Item terraform/environments/dev/terraform.tfvars.example `
  terraform/environments/dev/terraform.tfvars
```

### 2. Định dạng, khởi tạo và kiểm tra cấu hình

```powershell
terraform fmt -recursive terraform
terraform -chdir=terraform/environments/dev init
terraform -chdir=terraform/environments/dev validate
```

### 3. Tạo ECR và đẩy image Lambda ARM64

```powershell
terraform -chdir=terraform/environments/dev apply -target=module.registry
$ECR = terraform -chdir=terraform/environments/dev output -raw ecr_repository_url
.\scripts\build-and-push-dev.ps1 -AppRef main -Region us-east-1 -ImageTag v0.1.0 -EcrRepoUrl $ECR
```

### 4. Xem trước plan và triển khai toàn bộ

```powershell
terraform -chdir=terraform/environments/dev plan -out=dev.tfplan
terraform -chdir=terraform/environments/dev apply dev.tfplan
```

### 5. Xem output và kiểm tra

```powershell
terraform -chdir=terraform/environments/dev output inventory
```

Xem các bước kiểm tra tại [hướng dẫn xác minh](tests/README.md) và tài liệu chi tiết tại [`docs/deploy-stage1-dev.md`](../docs/deploy-stage1-dev.md).

## State và tệp cục bộ

- Môi trường `dev` dùng local Terraform state (`backend.tf`) để thử nghiệm nhanh; cần giữ lại `terraform.tfstate` cho đến khi hủy hết tài nguyên.
- Chỉ commit `.terraform.lock.hcl` (sau khi chạy `init`) và `terraform.tfvars.example`.
- Không commit `.terraform/`, `*.tfstate*`, `*.tfplan` hoặc `terraform.tfvars`.

## Dọn dẹp tài nguyên

```powershell
terraform -chdir=terraform/environments/dev plan -destroy
terraform -chdir=terraform/environments/dev destroy
```
