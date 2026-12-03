# Root Module: `environments/prod`

Khung root module cho môi trường `prod` tại `ap-southeast-1`. Hiện tại thư mục này mới khai báo cấu hình provider và bộ biến đầu vào (`variables.tf`), chưa gắn các block `module` hoặc `resource`.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- Khung biến đầu vào cho kiến trúc 3 lớp Multi-AZ trước khi gắn các module ECS Fargate Auto Scaling, Outbox Worker, ElastiCache, RDS Proxy, Aurora PostgreSQL, SageMaker AI, SQS/SNS và KMS.
- Xem sơ đồ tham khảo tại [`docs/fintrust-aws-arch-stage3-enterprise.png`](../../../docs/fintrust-aws-arch-stage3-enterprise.png) và tài liệu [`docs/deploy-stage3-prod.md`](../../../docs/deploy-stage3-prod.md).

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
| `environment` | n/a | `string` | `"prod"` | no |
| `aws_region` | Primary APAC fintech region (ap-southeast-1 per Stage 3 Enterprise diagram) | `string` | `"ap-southeast-1"` | no |
| `vpc_cidr` | n/a | `string` | `"10.10.0.0/16"` | no |
| `domain_name` | Custom production domain managed in Route 53 (e.g., fintrust.example.com) | `string` | `""` | no |
| `ecs_image_tag` | n/a | `string` | `"v1.0.0"` | no |
| `ecs_min_capacity` | n/a | `number` | `2` | no |
| `ecs_max_capacity` | n/a | `number` | `10` | no |
| `aurora_instance_class` | n/a | `string` | `"db.r6g.large"` | no |
| `sagemaker_instance_type` | Dedicated SageMaker AI Real-time Endpoint instance for Transformer v3 | `string` | `"ml.g5.xlarge"` | no |
| `enable_shield_advanced` | Enable AWS Shield Advanced ($3,000/month org subscription); keep false unless enterprise subscription active | `bool` | `false` | no |

## Outputs

No outputs.
