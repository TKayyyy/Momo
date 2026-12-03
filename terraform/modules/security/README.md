# Module: `security`

Khóa default security group của VPC, tạo các security group và IAM role theo nguyên tắc quyền tối thiểu.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- `aws_default_security_group`: xóa toàn bộ rule ingress và egress mặc định của VPC.
- `aws_security_group` và `aws_vpc_security_group_*_rule`: tách riêng SG cho `lambda`, `rds` và `bedrock_vpce` với luồng cổng `5432` và `443`.
- `aws_iam_role`, `aws_iam_role_policy`, `aws_iam_role_policy_attachment`: tách role cho `lambda_api` (được gọi Bedrock/Guardrail) và `lambda_db_init` (chỉ có quyền VPC và CloudWatch Logs).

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
| [aws_default_security_group](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/default_security_group).`this` | resource |
| [aws_iam_role](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/iam_role).`lambda_api` | resource |
| [aws_iam_role_policy_attachment](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/iam_role_policy_attachment).`lambda_api_vpc` | resource |
| [aws_iam_role_policy](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/iam_role_policy).`lambda_api_bedrock` | resource |
| [aws_iam_role](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/iam_role).`lambda_db_init` | resource |
| [aws_iam_role_policy_attachment](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/iam_role_policy_attachment).`lambda_db_init_vpc` | resource |
| [aws_security_group](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/security_group).`lambda` | resource |
| [aws_security_group](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/security_group).`rds` | resource |
| [aws_security_group](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/security_group).`bedrock_vpce` | resource |
| [aws_vpc_security_group_egress_rule](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/vpc_security_group_egress_rule).`lambda_to_rds` | resource |
| [aws_vpc_security_group_ingress_rule](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/vpc_security_group_ingress_rule).`rds_from_lambda` | resource |
| [aws_vpc_security_group_egress_rule](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/vpc_security_group_egress_rule).`lambda_to_bedrock` | resource |
| [aws_vpc_security_group_ingress_rule](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/vpc_security_group_ingress_rule).`bedrock_from_lambda` | resource |
| [aws_iam_policy_document](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/data-sources/iam_policy_document).`lambda_assume` | data source |
| [aws_iam_policy_document](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/data-sources/iam_policy_document).`lambda_bedrock` | data source |

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `name` | Name prefix for security groups and IAM roles | `string` | n/a | yes |
| `aws_region` | AWS region (used to scope Bedrock inference-profile ARNs) | `string` | n/a | yes |
| `account_id` | AWS Account ID (used to scope least-privilege IAM resources) | `string` | n/a | yes |
| `vpc_id` | VPC ID where security groups and default-SG lockdown are applied | `string` | n/a | yes |
| `bedrock_guardrail_arn` | ARN of the FinTrust Bedrock Guardrail permitted for bedrock:ApplyGuardrail | `string` | n/a | yes |
| `tags` | Common resource tags | `map(string)` | `{}` | no |

## Outputs

| Name | Description |
| --- | --- |
| `default_security_group_id` | Locked-down VPC default security group ID (zero rules) |
| `lambda_security_group_id` | FinTrust Lambda zero-trust security group ID |
| `rds_security_group_id` | FinTrust RDS PostgreSQL security group ID |
| `bedrock_vpce_security_group_id` | Bedrock Runtime VPC Endpoint security group ID |
| `lambda_api_role_arn` | Least-privilege IAM Role ARN for FinTrust API Lambda |
| `lambda_db_init_role_arn` | Least-privilege IAM Role ARN for FinTrust DB Init Lambda |
