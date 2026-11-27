# Terraform Environment: `staging` → Kiến trúc `v1` (Zero-Trust PrivateLink Container)

> **Trạng thái**: Khung biến & cấu trúc chuẩn hóa sẵn sàng mở rộng sau khi nghiệm thu `dev` (`v3`). Xem sơ đồ chi tiết tại [`docs/fintrust-aws-arch-v1-production.png`](../../../docs/fintrust-aws-arch-v1-production.png) và hướng dẫn triển khai tại [`docs/deploy-staging-v1.md`](../../../docs/deploy-staging-v1.md).

## Thành phần hạ tầng mục tiêu (`v1`)
- **Edge & Auth**: Tái sử dụng `modules/frontend-edge` + `modules/cognito-auth` (MFA `OPTIONAL`) + **AWS WAF v2** (WebACL `CLOUDFRONT`, Rate-limit + `Count` trên `/api/run` để không chặn demo Security Lab) + **ACM TLS 1.3**.
- **Network (`10.20.0.0/16`)**: 2-Tier Multi-AZ VPC (Public Subnets cho ALB, Private Subnets cho ECS Fargate & RDS), **không dùng NAT Gateway**, dùng 5 VPC Interface Endpoints (`ecr.api`, `ecr.dkr`, `secretsmanager`, `bedrock-runtime`, `logs`) + S3 Gateway Endpoint.
- **Compute**: **ALB** (kiểm tra header `X-Origin-Verify` từ CloudFront) → **Amazon ECS on AWS Fargate** (`0 cold-start`, Multi-AZ, hỗ trợ cả `baseline` lẫn `Transformer v3`).
- **Database & Secrets**: **RDS PostgreSQL Multi-AZ** trong Private Subnet + **AWS Secrets Manager** nạp động vào ECS Task Definition.
- **AI & Observability**: Tái sử dụng `modules/bedrock-guardrail` + CloudWatch Logs/Dashboard + CloudTrail.
