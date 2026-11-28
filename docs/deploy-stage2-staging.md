# Hướng dẫn Deploy môi trường `staging` — Kiến trúc `Stage 2 · Zero-Trust Container Pre-Prod`

Tài liệu mô tả kiến trúc và lộ trình nâng cấp từ `dev` (`Stage 1`) lên **`staging` (`Stage 2`)** theo sơ đồ [`fintrust-aws-arch-stage2-container.png`](fintrust-aws-arch-stage2-container.png).

![Kiến trúc AWS Stage 2 — Zero-Trust Container Pre-Prod](fintrust-aws-arch-stage2-container.png)

---

## 1. Khác biệt chính so với `dev` (`Stage 1`)

| Hạng mục | `dev` (`Stage 1 · Lean Serverless`) | `staging` (`Stage 2 · Zero-Trust Container`) |
|---|---|---|
| **Compute** | AWS Lambda Container ARM64 (có cold-start) | **Amazon ECS on AWS Fargate** chạy 24/7 ở Private Subnet (**0 cold-start**, đủ RAM chạy trực tiếp **Transformer v3**) |
| **Edge Security** | API Gateway Throttling | **AWS WAF v2** gắn vào CloudFront (`Rate-limit`, `AWSManagedRulesCommonRuleSet`, riêng `/api/run` & `/api/inspect` đặt **`Count`** để giữ luồng kiểm thử Prompt Injection) + **ACM TLS 1.3** |
| **Ingress VPC** | API Gateway HTTP API v2 | **Application Load Balancer (ALB)** ở Public Subnet 2 AZ, khóa Security Group chỉ nhận AWS CloudFront Managed Prefix List & xác thực header bí mật `X-Origin-Verify` |
| **Network PrivateLink** | 1 VPCE (`bedrock-runtime`) | **5 VPC Interface Endpoints** (`ecr.api`, `ecr.dkr`, `secretsmanager`, `bedrock-runtime`, `logs`) + **S3 Gateway Endpoint** — tuyệt đối **0 NAT Gateway** |
| **Database** | RDS PostgreSQL Single-AZ (`db.t4g.micro`) | **RDS PostgreSQL Multi-AZ** + thông tin kết nối nạp động từ **AWS Secrets Manager** |
| **Auth trong Private VPC (`0 NAT GW`)** | API Gateway Native JWT Authorizer | **Offline RS256 JWKS Verify** ngay trong bộ nhớ ECS (`0.1 ms`): khóa công khai `COGNITO_JWKS_JSON` được nạp từ **AWS Secrets Manager qua PrivateLink VPCE (`8b`)** — container không cần đi ra Internet tới Cognito |
| **Chi phí ước tính (15 ngày)** | ~\$4.5–\$13 (`us-east-1`) | ~\$42–\$52 (`us-east-1`) · ~\$53–\$64 (`ap-southeast-1`) |

> **Nguyên tắc đồng nhất môi trường (Environment Parity) giữa `staging` và `prod`:**
> - **Giai đoạn MVP / Early Production**: cả `staging` và `prod` cùng vận hành trên kiến trúc container **`Stage 2`** (chỉ khác cấu hình tài nguyên và khóa bảo vệ xóa).
> - **Khi hệ thống mở rộng lên quy mô Ví điện tử `Stage 3` (`prod`)**: môi trường `staging` được bật đầy đủ các thành phần tương đương `Stage 3` (ECS + Outbox Worker + ElastiCache + RDS Proxy/Aurora + SageMaker Endpoint + SQS) nhưng thu nhỏ quy mô xuống 1 node / Serverless (`min=1`, `db.t4g.medium`) để đảm bảo **100% tính tương đồng trước khi phát hành (Pre-Release Parity)** mà không tốn chi phí HA dư thừa.

---

## 2. Xác thực Offline Cognito JWKS trong VPC không có NAT Gateway

Trong mạng Zero-Trust `0 NAT Gateway`, AWS Cognito User Pool (`cognito-idp.<region>.amazonaws.com`) không cung cấp VPC Interface Endpoint cho đường dẫn công khai `/.well-known/jwks.json`. Do đó, **`Stage 2` không bao giờ để ECS Fargate gọi trực tiếp ra Internet tới Cognito**:

1. Lúc triển khai (hoặc xoay khóa định kỳ), pipeline lưu bộ khóa công khai `jwks.json` của User Pool vào **AWS Secrets Manager** (`fintrust/staging/cognito-jwks`).
2. ECS Fargate nạp `COGNITO_JWKS_JSON` và `DATABASE_URL` thông qua **Secrets Manager VPC Interface Endpoint (`8b`)** hoàn toàn nội bộ.
3. Backend xác thực chữ ký RS256, `iss`, `aud`, `exp` và `custom:owner_id` ngay trong RAM với độ trễ **< 0.1 ms**, loại bỏ hoàn toàn phụ thuộc mạng ra ngoài VPC.

---

## 3. Composition Terraform cho `terraform/environments/staging/`

Thư mục [`terraform/environments/staging/`](../terraform/environments/staging/) đã chuẩn hóa sẵn `versions.tf`, `backend.tf`, `providers.tf`, `variables.tf` (`vpc_cidr = 10.20.0.0/16`) và `terraform.tfvars.example`. Giống `dev`, `staging/main.tf` là lớp composition mỏng tái sử dụng trực tiếp **9/11 module** sẵn có (`network`, `vpc-endpoints`, `security`, `registry`, `database`, `auth`, `ai`, `edge`, `observability`) và bổ sung 2 module container/biên mạng:

1. **`modules/waf`**: `aws_wafv2_web_acl` (scope `CLOUDFRONT`, `us-east-1`) với IP Rate Limit (`1000 req / 5 min`), giới hạn kích thước body, và rule override `Count` cho `/api/run` & `/api/inspect` → truyền `web_acl_arn` vào `modules/edge`.
2. **`modules/ecs-fargate`**: ALB (kiểm tra header `X-Origin-Verify` từ `modules/edge`) + ECS Cluster/Task Definition (`FARGATE`, `ARM64`, `512 CPU / 1024 MiB` cho `baseline` hoặc `1024 CPU / 4096 MiB` cho `Transformer v3`) + ECS Service Multi-AZ + Secrets Manager (`DATABASE_URL`, `COGNITO_JWKS_JSON`).

---

## 4. Quy trình promote từ `dev` (`Stage 1`) → `staging` (`Stage 2`)

1. Nghiệm thu tính năng trên `dev` (`Stage 1`) và gắn git tag bất biến trên nhánh `main` (ví dụ `v0.2.0`).
2. Build image container HTTP Server chuẩn từ `Dockerfile` gốc trên nhánh `main` (chạy `uvicorn` với `--proxy-headers`, port `8000`) và push lên ECR `fintrust-staging`.
3. Lưu `jwks.json` của Cognito User Pool vào Secrets Manager và chạy `terraform init && terraform plan -out=staging.tfplan && terraform apply staging.tfplan` trong `terraform/environments/staging/`.
4. Chạy khởi tạo / migration DB qua one-off ECS Task (`aws ecs run-task`) trong Private Subnet.
5. Sync bản build SPA lên S3 bucket `staging`, invalidate CloudFront và chạy bộ kiểm thử nghiệm thu:
   - Truy cập trực tiếp ALB DNS bị từ chối (`403` do thiếu `X-Origin-Verify` và khóa CloudFront Prefix List).
   - WAF ghi nhận metric `Count` trên `/api/run` nhưng không làm đứt kịch bản kiểm thử Prompt Injection của Lõi AI.
   - Giả lập failover RDS Multi-AZ không làm sai lệch số dư hoặc trạng thái sổ cái ACID.
