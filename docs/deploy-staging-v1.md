# Hướng dẫn Deploy môi trường `staging` — Kiến trúc `v1` Zero-Trust PrivateLink Container

Tài liệu mô tả kiến trúc và lộ trình nâng cấp từ `dev` (`v3`) lên **`staging` (`v1`)** theo sơ đồ [`fintrust-aws-arch-v1-production.png`](fintrust-aws-arch-v1-production.png).

![Kiến trúc AWS v1 Zero-Trust PrivateLink](fintrust-aws-arch-v1-production.png)

---

## 1. Khác biệt chính so với `dev` (`v3`)

| Hạng mục | `dev` (`v3`) | `staging` (`v1`) |
|---|---|---|
| **Compute** | AWS Lambda Container ARM64 (có cold-start) | **Amazon ECS on AWS Fargate** chạy 24/7 ở Private Subnet (**0 cold-start**, hỗ trợ chạy cả **Transformer v3**) |
| **Edge Security** | API Gateway Throttling | **AWS WAF v2** gắn vào CloudFront (`Rate-limit`, `AWSManagedRulesCommonRuleSet`, riêng `/api/run` để **`Count`** để giữ demo Security Lab) + **ACM TLS 1.3** |
| **Ingress VPC** | API Gateway HTTP API v2 | **Application Load Balancer (ALB)** ở Public Subnet 2 AZ, khóa SG chỉ nhận AWS CloudFront prefix list & xác thực header `X-Origin-Verify` |
| **Network PrivateLink** | 1 VPCE (`bedrock-runtime`) | **5 VPC Interface Endpoints** (`ecr.api`, `ecr.dkr`, `secretsmanager`, `bedrock-runtime`, `logs`) + **S3 Gateway Endpoint** — vẫn **0 NAT Gateway** |
| **Database** | RDS PostgreSQL Single-AZ (`db.t4g.micro`) | **RDS PostgreSQL Multi-AZ** + mật khẩu nạp động từ **AWS Secrets Manager** |
| **Auth** | API Gateway JWT Authorizer | ECS Fargate tự xác thực chữ ký **Cognito JWKS** (hoặc Cognito ALB/JWT middleware) + MFA `OPTIONAL` |
| **Chi phí ước tính (15 ngày)** | ~\$4.5–\$13 (`us-east-1`) | ~\$42–\$52 (`us-east-1`) · ~\$53–\$64 (`ap-southeast-1`) |

---

## 2. Cấu trúc Terraform mục tiêu cho `terraform/environments/staging/`

Thư mục [`terraform/environments/staging/`](../terraform/environments/staging/) đã khởi tạo sẵn `versions.tf`, `variables.tf` (`vpc_cidr = 10.20.0.0/16`) và `terraform.tfvars.example`. Khi kích hoạt `staging`, chỉ cần tái sử dụng 3 module có sẵn và bổ sung các file sau:

1. **`network.tf`**: VPC `10.20.0.0/16` (2 Public Subnets cho ALB + 2 Private Subnets cho ECS/RDS), Internet Gateway cho Public Subnet, 5 Interface Endpoints + 1 S3 Gateway Endpoint.
2. **`waf.tf`**: `aws_wafv2_web_acl` (scope `CLOUDFRONT`, `us-east-1`) với IP Rate Limit (`1000 req / 5 min`), Bot/Size limit, và rule `Count` riêng cho `/api/run` & `/api/inspect`.
3. **`edge.tf`**: Gọi `module "frontend_edge"` truyền `web_acl_arn = aws_wafv2_web_acl.cloudfront.arn`, `api_origin_domain_name = aws_lb.main.dns_name`, `api_origin_custom_header_name = "X-Origin-Verify"`.
4. **`ecs.tf`**: ECS Cluster, Task Definition (`FARGATE`, `ARM64`, `512 CPU / 1024 MiB` cho `baseline` hoặc `1024 CPU / 4096 MiB` cho `Transformer v3`), ECS Service (`desired_count = 2`, healthcheck `/api/health`), ALB Listener rule kiểm tra `X-Origin-Verify`.
5. **`database.tf`**: RDS PostgreSQL Multi-AZ + `aws_secretsmanager_secret` lưu `FINTRUST_DATABASE_URL` nạp qua `secrets` trong ECS Task Definition.

---

## 3. Quy trình promote từ `dev` → `staging`

1. Nghiệm thu toàn bộ tính năng trên `dev` (`v3`) và gắn git tag trên nhánh `main` (ví dụ `v0.2.0`).
2. Build image container chuẩn HTTP Server từ `Dockerfile` gốc trên nhánh `main` (chạy `uvicorn` với `--proxy-headers --forwarded-allow-ips="*"`, port `8000`) và push lên ECR `fintrust-staging`.
3. Chạy `terraform init && terraform plan && terraform apply` trong `terraform/environments/staging/`.
4. Chạy Alembic migration / DB init qua one-off ECS Task (`aws ecs run-task`) trong Private Subnet.
5. Sync SPA build lên S3 bucket `staging`, invalidate CloudFront và chạy smoke test kiểm tra:
   - Truy cập trực tiếp ALB DNS bị từ chối (`403` do thiếu `X-Origin-Verify`).
   - WAF ghi nhận log `Count` trên `/api/run` nhưng không chặn payload test prompt injection.
   - Multi-AZ failover RDS không làm mất trạng thái sổ cái ACID.
