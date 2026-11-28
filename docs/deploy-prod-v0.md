# Hướng dẫn Deploy môi trường `prod` — Kiến trúc `v0` Enterprise Fintech Production

Tài liệu đặc tả lộ trình mở rộng chuẩn ngân hàng / ví điện tử cho môi trường **`prod` (`v0`)** theo sơ đồ [`fintrust-aws-arch-v0-enterprise.png`](fintrust-aws-arch-v0-enterprise.png).

![Kiến trúc AWS v0 Enterprise Fintech Production](fintrust-aws-arch-v0-enterprise.png)

---

## 1. 6 nâng cấp kiến trúc từ `staging` (`v1`) lên `prod` (`v0`)

1. **VPC 3 tầng cô lập hoàn toàn (`10.10.0.0/16`, Multi-AZ `ap-southeast-1`)**:
   - `Public Subnet` (AZ1/AZ2): Application Load Balancer.
   - `Private App Subnet` (AZ1/AZ2): **ECS Fargate Auto Scaling** (Active-Active HA, `min=2`, `max=10`) + **Amazon ElastiCache (Valkey/Redis) Multi-AZ** lưu shared rate-limiting, idempotency cache và JWKS cache.
   - `Isolated Data Subnet` (AZ1/AZ2): **RDS Proxy** + **Amazon Aurora PostgreSQL** (Writer + Multi-AZ Read Replica) + **Outbox Worker** — tách biệt hoàn toàn route table khỏi tầng ứng dụng.
2. **Tách riêng tầng ML Inference (`7a`) sang Amazon SageMaker AI**:
   - Đưa mô hình **Lõi AI Transformer v3** (DistilBERT multilingual cased, 5.000 mẫu tiếng Việt) lên **SageMaker AI Real-time Endpoint** (`ml.g5.xlarge` hoặc CPU Graviton autoscaling) truy cập qua **AI PrivateLink** song song với **Amazon Bedrock** (`7b`) và **Bedrock Guardrails** (`7c`).
   - Cho phép auto-scale ML độc lập, canary rollout model mới mà không restart Control Plane thanh toán.
3. **Luồng thanh toán bất đồng bộ chuẩn Transactional Outbox (`9`)**:
   - Giao dịch đã commit vào sổ cái ACID Aurora → **Outbox Worker** đọc bảng outbox → đẩy qua **SQS VPC Endpoint** → **Amazon SQS (KMS Encrypted + Dead-Letter Queue)** → **AWS Lambda Async Notifier** → **Amazon SNS** (gửi biên lai & cảnh báo giao dịch bất thường).
4. **Phòng thủ biên mạng & định danh mức Enterprise**:
   - **Amazon Route 53** (DNS Failover + Health Check) + **AWS Shield Advanced** (DDoS L3/L4) + **AWS WAF v2** (L7) + **CloudFront + ACM TLS 1.3** + **Amazon Cognito MFA bắt buộc (`ON`)**.
5. **Mã hóa & quản lý khóa chuẩn tuân thủ tài chính**:
   - **AWS KMS Customer Managed Keys (CMK)** mã hóa toàn bộ Aurora, ElastiCache, SQS, ECR, S3, CloudWatch Logs.
   - **AWS Secrets Manager Auto-Rotation** xoay mật khẩu DB tự động không downtime nhờ **RDS Proxy**.
6. **Full SecOps & Compliance Audit (`10`)**:
   - **Amazon CloudWatch** (Metrics + SLO Alarms) + **AWS CloudTrail** (Multi-Region Immutable Audit Trail lưu S3 Object Lock) + **Amazon GuardDuty** (Runtime/VPC Threat Detection) + **AWS Security Hub** (chuẩn OCSF & AWS Foundational Security Best Practices).

---

## 2. Yêu cầu tiên quyết trước khi triển khai `prod` (`v0`)

1. **Remote State Terraform an toàn**: Dùng S3 bucket riêng (bật Versioning + KMS CMK + Block Public Access) kèm `use_lockfile = true` (Terraform >= 1.10) và tách AWS Account riêng cho `prod` (AWS Organizations / Landing Zone).
2. **CI/CD có phê duyệt 2 người (Four-Eyes Principle)**:
   - Không chạy `terraform apply` trực tiếp từ máy cá nhân lên `prod`.
   - Dùng GitHub Actions + **AWS OIDC Role** (không lưu static Access Key), bắt buộc `terraform plan` review + approval thủ công trước khi apply.
3. **Đóng gói artifact ML cho SageMaker**:
   - Xuất checkpoint `Transformer v3` (`model.tar.gz`) từ quy trình training có provenance audit lên S3 private (KMS CMK) → đăng ký trong **SageMaker Model Registry** với trạng thái `Approved`.
4. **Domain & TLS**:
   - Route 53 Hosted Zone + chứng chỉ **ACM** ở `us-east-1` (cho CloudFront) và `ap-southeast-1` (cho ALB).

---

## 3. Lộ trình triển khai & Kiểm định trước Go-Live

1. Hoàn thiện các file Terraform trong [`terraform/environments/prod/`](../terraform/environments/prod/) (hiện đã có sẵn `versions.tf`, `variables.tf` với `vpc_cidr = 10.10.0.0/16` và `terraform.tfvars.example`).
2. Triển khai theo thứ tự tầng (Layered Apply):
   - Tầng 1: KMS CMK + 3-Tier VPC + PrivateLink Endpoints (`ECR`, `Secrets`, `AI`, `SQS`, `Logs/SecOps`).
   - Tầng 2: Aurora PostgreSQL Cluster + RDS Proxy + ElastiCache Multi-AZ + SQS/DLQ/SNS.
   - Tầng 3: SageMaker AI Endpoint (`Transformer v3`) + Bedrock Guardrail + ECS Fargate Cluster & Outbox Worker.
   - Tầng 4: Route 53 + CloudFront + WAF v2 + Shield + Cognito MFA + GuardDuty/Security Hub.
3. **Kiểm định Production Readiness**:
   - Chaos / Failover test: ngắt 1 AZ → kiểm tra ALB/ECS Active-Active và Aurora failover < 30 giây qua RDS Proxy.
   - Load test tách biệt latency giữa Control Plane (ECS) và ML Inference (SageMaker).
   - Security audit: 0 findings mức `CRITICAL`/`HIGH` trên AWS Security Hub, toàn bộ kiểm thử hồi quy FinTrust (71/71 tests) PASS 100%.
