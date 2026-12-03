# Module: `network`

Bọc module cộng đồng `terraform-aws-modules/vpc/aws` để tạo mạng VPC theo cấu hình `dev`, `staging` hoặc `prod` với 0 NAT Gateway.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- Child module `vpc` (`terraform-aws-modules/vpc/aws` phiên bản `6.5.1`): tạo VPC, các subnet (`private`, tùy chọn `public` và `database`), route table và Internet Gateway (khi bật `create_igw`).
- Module này không khai báo `resource` hoặc `data` trực tiếp mà ủy quyền toàn bộ cho child module `vpc`.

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

| Name | Source | Version |
| --- | --- | --- |
| `vpc` | `terraform-aws-modules/vpc/aws` | `6.5.1` |

## Resources

No resources.

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `name` | VPC and network resource name prefix | `string` | n/a | yes |
| `vpc_cidr` | Primary IPv4 CIDR block for the VPC | `string` | n/a | yes |
| `azs` | List of availability zones | `list(string)` | n/a | yes |
| `public_subnet_cidrs` | Public subnet CIDRs (empty list for private-only dev Stage 1; populated for staging Stage 2 / prod Stage 3) | `list(string)` | `[]` | no |
| `private_subnet_cidrs` | Private application subnet CIDRs | `list(string)` | n/a | yes |
| `database_subnet_cidrs` | Isolated database subnet CIDRs (used in 3-tier prod Stage 3; empty in dev Stage 1) | `list(string)` | `[]` | no |
| `create_igw` | Whether to create an Internet Gateway (false for private-only dev Stage 1; true for staging/prod) | `bool` | `false` | no |
| `enable_nat_gateway` | Whether to provision NAT Gateways (false across Stage 1/2/3 because PrivateLink VPC Endpoints are used) | `bool` | `false` | no |
| `tags` | Common resource tags | `map(string)` | `{}` | no |

## Outputs

| Name | Description |
| --- | --- |
| `vpc_id` | VPC ID |
| `vpc_cidr_block` | Primary VPC CIDR block |
| `public_subnet_ids` | List of public subnet IDs |
| `private_subnet_ids` | List of private subnet IDs |
| `database_subnet_ids` | List of isolated database subnet IDs |
| `private_route_table_ids` | List of private route table IDs (used when attaching Gateway VPC Endpoints in staging/prod) |
| `internet_gateway_id` | Internet Gateway ID (null when create_igw = false) |
