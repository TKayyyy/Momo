# Root Module: `environments/dev`

Root module triển khai môi trường sandbox serverless `dev` cho FinTrust AI tại `us-east-1`.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- Ghép nối 11 child module dưới `terraform/modules/` để dựng VPC chỉ có private subnet (không IGW, không NAT Gateway).
- Điều phối hạ tầng serverless gồm Amazon ECR (`module.registry`), Cognito (`module.auth`), Bedrock Guardrails (`module.ai`), Security Groups và IAM (`module.security`), Bedrock VPC Endpoint (`module.vpc_endpoints`), RDS PostgreSQL (`module.database`), API Gateway HTTP API v2 (`module.api_gateway`), CloudFront và S3 OAC (`module.edge`), ARM64 Lambda (`module.serverless_compute`), CloudTrail và AWS Budgets (`module.observability`).
- Lưu ý: toàn bộ tài nguyên hạ tầng nằm trong các child module; root module này chỉ khai báo 2 `data` source để đọc thông tin tài khoản AWS hiện tại và danh sách Availability Zones.

## Requirements

| Name | Version |
| --- | --- |
| terraform | `>= 1.10, < 2.0` |
| [aws](https://registry.terraform.io/providers/hashicorp/aws/latest/docs) | `~> 6.0` |
| [random](https://registry.terraform.io/providers/hashicorp/random/latest/docs) | `~> 3.6` |

## Providers

| Name | Version |
| --- | --- |
| [aws](https://registry.terraform.io/providers/hashicorp/aws/latest/docs) | `~> 6.0` |
| [random](https://registry.terraform.io/providers/hashicorp/random/latest/docs) | `~> 3.6` |

## Modules

| Name | Source | Version |
| --- | --- | --- |
| `network` | `../../modules/network` | n/a |
| `registry` | `../../modules/registry` | n/a |
| `auth` | `../../modules/auth` | n/a |
| `ai` | `../../modules/ai` | n/a |
| `security` | `../../modules/security` | n/a |
| `vpc_endpoints` | `../../modules/vpc-endpoints` | n/a |
| `database` | `../../modules/database` | n/a |
| `api_gateway` | `../../modules/api-gateway` | n/a |
| `edge` | `../../modules/edge` | n/a |
| `compute` | `../../modules/serverless-compute` | n/a |
| `observability` | `../../modules/observability` | n/a |

## Resources

| Name | Type |
| --- | --- |
| [aws_caller_identity](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/data-sources/caller_identity).`current` | data source |
| [aws_availability_zones](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/data-sources/availability_zones).`available` | data source |

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `project_name` | Short lowercase project identifier | `string` | `"fintrust"` | no |
| `environment` | Environment name (dev maps to Stage 1 · Lean Serverless Sandbox) | `string` | `"dev"` | no |
| `aws_region` | AWS region (us-east-1 recommended for lowest cost and full Bedrock Nova availability) | `string` | `"us-east-1"` | no |
| `vpc_cidr` | CIDR block for dev Private-only VPC | `string` | `"10.30.0.0/16"` | no |
| `private_subnet_cidrs` | Two private subnet CIDRs across AZ1 and AZ2 (AZ1 runs Lambda + RDS + VPCE; AZ2 satisfies RDS Subnet Group) | `list(string)` | `["10.30.1.0/24", "10.30.2.0/24"]` | no |
| `lambda_image_tag` | Immutable ARM64 container image tag pushed to ECR | `string` | `"v0.1.0"` | no |
| `lambda_memory_mb` | Memory in MB for FinTrust API Lambda | `number` | `1024` | no |
| `lambda_timeout_seconds` | Timeout in seconds for FinTrust API Lambda (HTTP API max is 30s) | `number` | `29` | no |
| `rds_instance_class` | RDS PostgreSQL instance class | `string` | `"db.t4g.micro"` | no |
| `rds_engine_version` | RDS PostgreSQL version | `string` | `"16"` | no |
| `rds_allocated_storage` | Initial GP3 storage in GB (20 GB fits RDS Free Tier) | `number` | `20` | no |
| `db_name` | PostgreSQL database name | `string` | `"fintrust"` | no |
| `db_username` | PostgreSQL master username | `string` | `"fintrust_admin"` | no |
| `demo_password` | Initial password seeded for demo/linh accounts | `string` | `"FinTrustDemo!2026"` | no |
| `enable_cognito_jwt_authorizer` | Enforce API Gateway Native Cognito JWT Authorizer on /api/{proxy+} (matches Stage 1 diagram) | `bool` | `true` | no |
| `bedrock_model_id` | Amazon Bedrock model / inference profile ID for isolated Planner và Reader contexts | `string` | `"us.amazon.nova-lite-v1:0"` | no |
| `api_throttle_rate_limit` | API Gateway steady-state requests/sec limit | `number` | `10` | no |
| `api_throttle_burst_limit` | API Gateway burst requests limit | `number` | `20` | no |
| `enable_cloudtrail` | Provision single-region management-events CloudTrail (free tier eligible) | `bool` | `true` | no |
| `monthly_budget_usd` | Monthly AWS Budgets alert cap in USD | `number` | `15` | no |
| `budget_alert_emails` | Email list for AWS Budgets alerts at $5 / $10 / $15 | `list(string)` | `[]` | no |
| `tags` | Additional user-supplied resource tags | `map(string)` | `{}` | no |

## Outputs

| Name | Description |
| --- | --- |
| `inventory` | Grouped summary of deployed dev (Stage 1) infrastructure resources |
| `cloudfront_url` | Public HTTPS URL of FinTrust AI dev |
| `cloudfront_distribution_id` | CloudFront distribution ID |
| `spa_bucket_name` | Private S3 bucket hosting React SPA |
| `api_gateway_endpoint` | API Gateway HTTP API v2 endpoint |
| `cognito_user_pool_id` | Cognito User Pool ID |
| `cognito_client_id` | Cognito SPA Client ID |
| `ecr_repository_url` | ECR repository URL for ARM64 Lambda container images |
| `lambda_api_function_name` | FinTrust API Lambda function name |
| `lambda_db_init_function_name` | FinTrust DB Init / Demo Reset Lambda function name |
| `rds_endpoint` | Private RDS PostgreSQL endpoint |
| `bedrock_guardrail_id` | Bedrock Guardrail ID |
| `bedrock_guardrail_version` | Bedrock Guardrail version |
