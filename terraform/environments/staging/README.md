# Terraform Environment: `staging` → `Stage 2 · Zero-Trust Container Pre-Prod`

> **Trạng thái**: Khung biến & cấu trúc chuẩn hóa cho môi trường container pre-production sau khi nghiệm thu `dev` (`Stage 1`). Xem sơ đồ chi tiết tại [`docs/fintrust-aws-arch-stage2-container.png`](../../../docs/fintrust-aws-arch-stage2-container.png) và hướng dẫn triển khai tại [`docs/deploy-stage2-staging.md`](../../../docs/deploy-stage2-staging.md).

## Thành phần composition mục tiêu (`Stage 2`)
Tái sử dụng trực tiếp các module đã có dưới `terraform/modules/`:
- **`modules/network`** (`10.20.0.0/16`, `create_igw = true`, 2 Public + 2 Private Subnets, `enable_nat_gateway = false`).
- **`modules/vpc-endpoints`**: 5 Interface Endpoints (`ecr.api`, `ecr.dkr`, `secretsmanager`, `bedrock-runtime`, `logs`) + 1 Gateway Endpoint (`s3`).
- **`modules/security`** + **`modules/registry`** + **`modules/database`** (`multi_az = true`, `deletion_protection = true`) + **`modules/auth`** (`mfa_configuration = "OPTIONAL"`) + **`modules/ai`** + **`modules/edge`** (`web_acl_arn` + header `X-Origin-Verify`) + **`modules/observability`**.
- **2 module container/biên mạng của `Stage 2`**:
  - `modules/waf`: AWS WAF v2 `CLOUDFRONT`, đặt rule override `Count` cho `/api/run` & `/api/inspect` để bảo toàn luồng kiểm thử Prompt Injection.
  - `modules/ecs-fargate`: ALB + ECS Fargate Private Multi-AZ (`0 cold-start`) + **Offline Cognito JWKS Verify** nạp khóa công khai từ **Secrets Manager VPCE** (không cần NAT Gateway để gọi Cognito công cộng).
- **Chế độ đồng nhất môi trường (Stage 3 Parity Mode)**: Khi `prod` nâng lên `Stage 3`, `staging` bật chung topology của `Stage 3` (Aurora/RDS Proxy, ElastiCache, Outbox Worker, SQS, SageMaker Endpoint) ở quy mô single-node (`ecs_desired_count = 1`) để kiểm thử 1:1 trước mỗi đợt release.
