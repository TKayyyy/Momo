# Terraform Environment: `prod` → `Stage 3 · Bank-Grade Enterprise HA`

> **Trạng thái**: Khung biến & đặc tả kiến trúc mục tiêu chuẩn ngân hàng số / ví điện tử (Bank-Grade Multi-AZ HA tại `ap-southeast-1`). Xem sơ đồ tại [`docs/fintrust-aws-arch-stage3-enterprise.png`](../../../docs/fintrust-aws-arch-stage3-enterprise.png) và hướng dẫn triển khai tại [`docs/deploy-stage3-prod.md`](../../../docs/deploy-stage3-prod.md).

## 6 nâng cấp cốt lõi từ `Stage 2` lên `Stage 3` (`prod`)
1. **3-Tier Multi-AZ VPC (`10.10.0.0/16`, `0 NAT Gateway`)**: Tách biệt hoàn toàn `Public Subnet` (ALB) → `Private App Subnet` (**ECS Fargate Auto Scaling** + **Outbox Worker** + **ElastiCache Multi-AZ** cho rate-limit/idempotency/JWKS cache) → `Isolated Data Subnet` (**chỉ chứa dữ liệu**: **Aurora PostgreSQL Writer + Multi-AZ Read Replica** + **RDS Proxy**).
2. **Tách riêng tầng ML Inference (`7a`)**: Triển khai **Lõi AI Transformer v3** trên **Amazon SageMaker AI Real-time Endpoint** đi qua AI PrivateLink song song với **Amazon Bedrock** (`7b`) và **Bedrock Guardrails** (`7c`).
3. **Event-Driven Transactional Outbox (`6` → `9`)**: **Outbox Worker** ở `Private App Subnet` đọc giao dịch đã commit từ Aurora thông qua **RDS Proxy** → đẩy qua **SQS VPCE** → **Amazon SQS (KMS Encrypted + DLQ)** → **AWS Lambda Async Notifier** → **Amazon SNS** (biên lai & cảnh báo bất thường).
4. **Edge Defense & Offline JWKS Auth**: **Route 53 DNS Health Check** + **AWS Shield Advanced** + **AWS WAF v2** + **CloudFront + ACM TLS 1.3** + **Cognito MFA (`ON`)** + xác thực chữ ký JWT offline từ **Secrets Manager (`8b`) / ElastiCache**.
5. **Cryptography & Key Rotation**: **AWS KMS CMK** mã hóa toàn bộ Aurora, ElastiCache, SQS, ECR, CloudWatch, S3 + **Secrets Manager Auto-Rotation** không gián đoạn nhờ RDS Proxy.
6. **Full SecOps**: **Amazon CloudWatch** + **AWS CloudTrail (Immutable Audit)** + **Amazon GuardDuty** + **AWS Security Hub (OCSF)**.
