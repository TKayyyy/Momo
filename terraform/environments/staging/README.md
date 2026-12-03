# Root Module: `environments/staging`

Khung root module cho môi trường `staging` (container Multi-AZ trên ECS Fargate). Hiện tại thư mục này mới khai báo cấu hình provider và bộ biến đầu vào (`variables.tf`), chưa gắn các block `module` hoặc `resource`.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- Khung biến đầu vào cho cấu hình mạng, khu vực triển khai và thông số chạy trước khi gắn các module ECS Fargate, WAF, ALB, RDS Multi-AZ và VPC Endpoints.
- Xem sơ đồ tham khảo tại [`docs/fintrust-aws-arch-stage2-container.png`](../../../docs/fintrust-aws-arch-stage2-container.png) và tài liệu [`docs/deploy-stage2-staging.md`](../../../docs/deploy-stage2-staging.md).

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

No modules.

## Resources

No resources.

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `project_name` | n/a | `string` | `"fintrust"` | no |
| `environment` | n/a | `string` | `"staging"` | no |
| `aws_region` | Primary region for staging (us-east-1 recommended for single-region WAF+CloudFront; ap-southeast-1 for APAC) | `string` | `"us-east-1"` | no |
| `vpc_cidr` | n/a | `string` | `"10.20.0.0/16"` | no |
| `ecs_image_tag` | n/a | `string` | `"v0.1.0"` | no |
| `ecs_cpu` | Fargate task CPU units (512 = 0.5 vCPU, 1024 = 1 vCPU for Transformer v3) | `number` | `512` | no |
| `ecs_memory` | Fargate task memory in MiB (1024 for baseline, 2048-4096 for Transformer v3) | `number` | `1024` | no |
| `ecs_desired_count` | n/a | `number` | `2` | no |
| `rds_instance_class` | n/a | `string` | `"db.t4g.micro"` | no |
| `rds_multi_az` | n/a | `bool` | `true` | no |
| `bedrock_model_id` | n/a | `string` | `"us.amazon.nova-lite-v1:0"` | no |

## Outputs

No outputs.
