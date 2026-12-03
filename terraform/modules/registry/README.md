# Module: `registry`

Tạo Amazon ECR repository private để lưu container image cho Lambda hoặc ECS.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- `aws_ecr_repository`: repository với tag `IMMUTABLE`, bật `scan_on_push` và mã hóa AES-256.
- `aws_ecr_lifecycle_policy`: chính sách giữ lại số lượng image mới nhất theo cấu hình.

## Requirements

| Name | Version |
| --- | --- |
| terraform | `>= 1.10, < 2.0` |
| [aws](https://registry.terraform.io/providers/hashicorp/aws/latest/docs) | `>= 6.0, < 7.0` |

## Providers

| Name | Version |
| --- | --- |
| [aws](https://registry.terraform.io/providers/hashicorp/aws/latest/docs) | `>= 6.0, < 7.0` |

## Modules

No modules.

## Resources

| Name | Type |
| --- | --- |
| [aws_ecr_repository](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/ecr_repository).`this` | resource |
| [aws_ecr_lifecycle_policy](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/ecr_lifecycle_policy).`this` | resource |

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `repository_name` | ECR repository name | `string` | n/a | yes |
| `image_tag_mutability` | Tag mutability setting (IMMUTABLE recommended) | `string` | `"IMMUTABLE"` | no |
| `max_image_count` | Maximum number of container images retained by lifecycle policy | `number` | `5` | no |
| `force_delete` | Allow destroying non-empty ECR repository (true for dev, false for prod) | `bool` | `false` | no |
| `tags` | Common resource tags | `map(string)` | `{}` | no |

## Outputs

| Name | Description |
| --- | --- |
| `repository_name` | ECR repository name |
| `repository_url` | ECR repository URI |
| `repository_arn` | ECR repository ARN |
