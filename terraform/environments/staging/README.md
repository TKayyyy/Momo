# Terraform Environment: `staging` → Kiến trúc `v1` (Zero-Trust PrivateLink Container)

> **Trạng thái**: Khung biến & cấu trúc chuẩn hóa sẵn sàng mở rộng sau khi nghiệm thu `dev` (`v3`). Xem sơ đồ chi tiết tại [`docs/fintrust-aws-arch-v1-production.png`](../../../docs/fintrust-aws-arch-v1-production.png) và hướng dẫn triển khai tại [`docs/deploy-staging-v1.md`](../../../docs/deploy-staging-v1.md).

## Thành phần composition mục tiêu (`v1`)
Tái sử dụng trực tiếp các module đã có dưới `terraform/modules/`:
- **`modules/network`** (`10.20.0.0/16`, `create_igw = true`, 2 Public + 2 Private Subnets, `enable_nat_gateway = false`).
- **`modules/vpc-endpoints`**: 5 Interface Endpoints (`ecr.api`, `ecr.dkr`, `secretsmanager`, `bedrock-runtime`, `logs`) + 1 Gateway Endpoint (`s3`).
- **`modules/security`** + **`modules/registry`** + **`modules/database`** (`multi_az = true`, `deletion_protection = true`) + **`modules/auth`** (`mfa_configuration = "OPTIONAL"`) + **`modules/ai`** + **`modules/edge`** (`web_acl_arn` + header `X-Origin-Verify`) + **`modules/observability`**.
- **Bổ sung 2 module chuyên biệt cho `v1`**: `modules/waf` (AWS WAF v2 `CLOUDFRONT`, `Count` cho `/api/run`) và `modules/ecs-fargate` (ALB + ECS Fargate Private Multi-AZ `0 cold-start` + Secrets Manager).
