# Module: `vpc-endpoints`

Tạo các AWS PrivateLink Interface và Gateway VPC Endpoints tách rời khỏi module mạng và bảo mật.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- `aws_vpc_endpoint` (`interface` và `gateway`): cho phép tài nguyên trong subnet private kết nối nội bộ tới các dịch vụ AWS như `bedrock-runtime`, `s3`, `ecr`, `secretsmanager` mà không đi qua Internet.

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
| [aws_vpc_endpoint](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/vpc_endpoint).`interface` | resource |
| [aws_vpc_endpoint](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/vpc_endpoint).`gateway` | resource |

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `name` | Name prefix for VPC endpoints | `string` | n/a | yes |
| `aws_region` | AWS region | `string` | n/a | yes |
| `vpc_id` | Target VPC ID | `string` | n/a | yes |
| `interface_endpoints` | Map of PrivateLink Interface VPC Endpoints (e.g., bedrock-runtime in dev; ecr/secrets/logs/bedrock in staging/prod) | `map(object({` | `{}` | no |
| `gateway_endpoints` | Map of Gateway VPC Endpoints (e.g., s3 in staging/prod) | `map(object({` | `{}` | no |
| `tags` | Common resource tags | `map(string)` | `{}` | no |

## Outputs

| Name | Description |
| --- | --- |
| `interface_endpoint_ids` | Map of Interface VPC Endpoint IDs |
| `gateway_endpoint_ids` | Map of Gateway VPC Endpoint IDs |
