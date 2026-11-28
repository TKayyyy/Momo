# Terraform Environment: `prod` → Kiến trúc `v0` (Enterprise Fintech Production)

> **Trạng thái**: Khung biến & đặc tả kiến trúc chuẩn ngân hàng/ví điện tử (Bank-Grade Multi-AZ HA). Xem sơ đồ tại [`docs/fintrust-aws-arch-v0-enterprise.png`](../../../docs/fintrust-aws-arch-v0-enterprise.png) và hướng dẫn triển khai tại [`docs/deploy-prod-v0.md`](../../../docs/deploy-prod-v0.md).

## 6 nâng cấp cốt lõi từ `staging` (`v1`) lên `prod` (`v0`)
1. **3-Tier Multi-AZ VPC (`10.10.0.0/16`)**: Tách biệt hoàn toàn `Public Subnet` (ALB) → `Private App Subnet` (ECS Fargate Auto Scaling + **ElastiCache Multi-AZ** cho shared rate-limit/idempotency/JWKS cache) → `Isolated Data Subnet` (**Aurora PostgreSQL Writer + Multi-AZ Read Replica** + **RDS Proxy**).
2. **Tách riêng tầng ML Inference (`7a`)**: Triển khai **Lõi AI Transformer v3** trên **Amazon SageMaker AI Real-time Endpoint** đi qua AI PrivateLink song song với **Amazon Bedrock** (`7b`) và **Bedrock Guardrails** (`7c`).
3. **Event-Driven Transactional Outbox (`9`)**: Outbox Worker đọc giao dịch đã commit từ Aurora → **SQS VPCE** → **Amazon SQS (Encrypted + DLQ)** → **AWS Lambda Async Notifier** → **Amazon SNS** (biên lai & cảnh báo bất thường).
4. **Edge & Perimeter Defense**: **Route 53 DNS Failover** + **AWS Shield Advanced** + **AWS WAF v2** + **CloudFront + ACM TLS 1.3** + **Cognito MFA (`ON`)**.
5. **Cryptography & Key Rotation**: **AWS KMS CMK** mã hóa toàn bộ Aurora, SQS, ECR, CloudWatch, S3 + **Secrets Manager Auto-Rotation**.
6. **Full SecOps**: **Amazon CloudWatch** + **AWS CloudTrail (Immutable Audit)** + **Amazon GuardDuty** + **AWS Security Hub (OCSF)**.
