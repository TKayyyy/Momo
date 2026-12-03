# Module: `observability`

Tạo AWS CloudTrail và cảnh báo ngân sách AWS Budgets.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- `aws_s3_bucket`, `aws_s3_bucket_public_access_block`, `aws_s3_bucket_server_side_encryption_configuration`, `aws_s3_bucket_lifecycle_configuration`, `aws_s3_bucket_policy`: bucket S3 lưu log CloudTrail có mã hóa và tự xóa theo vòng đời.
- `aws_cloudtrail`: Management Trail theo dõi sự kiện API của tài khoản.
- `aws_budgets_budget`: cảnh báo chi phí khi đạt ngưỡng thực tế và dự báo hàng tháng.

## Requirements

| Name | Version |
| --- | --- |
| terraform | `>= 1.10, < 2.0` |
| [aws](https://registry.terraform.io/providers/hashicorp/aws/latest/docs) | `>= 6.0, < 7.0` |
| [random](https://registry.terraform.io/providers/hashicorp/random/latest/docs) | `>= 3.6, < 4.0` |

## Providers

| Name | Version |
| --- | --- |
| [aws](https://registry.terraform.io/providers/hashicorp/aws/latest/docs) | `>= 6.0, < 7.0` |
| [random](https://registry.terraform.io/providers/hashicorp/random/latest/docs) | `>= 3.6, < 4.0` |

## Modules

No modules.

## Resources

| Name | Type |
| --- | --- |
| [random_id](https://registry.terraform.io/providers/hashicorp/random/latest/docs/resources/id).`trail_suffix` | resource |
| [aws_s3_bucket](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket).`cloudtrail` | resource |
| [aws_s3_bucket_public_access_block](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_public_access_block).`cloudtrail` | resource |
| [aws_s3_bucket_lifecycle_configuration](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_lifecycle_configuration).`cloudtrail` | resource |
| [aws_s3_bucket_policy](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_policy).`cloudtrail` | resource |
| [aws_cloudtrail](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cloudtrail).`this` | resource |
| [aws_budgets_budget](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/budgets_budget).`monthly` | resource |
| [aws_iam_policy_document](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/data-sources/iam_policy_document).`cloudtrail` | data source |

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `name` | Name prefix for observability and FinOps resources | `string` | n/a | yes |
| `account_id` | AWS Account ID | `string` | n/a | yes |
| `enable_cloudtrail` | Provision single-region management-events CloudTrail (free tier eligible) | `bool` | `true` | no |
| `cloudtrail_retention_days` | Days before CloudTrail S3 log objects expire | `number` | `30` | no |
| `monthly_budget_usd` | Monthly AWS Budgets cap in USD | `number` | `15` | no |
| `budget_alert_emails` | Email list for AWS Budgets threshold notifications (empty list skips budget creation) | `list(string)` | `[]` | no |
| `force_destroy_bucket` | Allow destroying non-empty CloudTrail S3 bucket (true for dev, false for prod) | `bool` | `true` | no |
| `tags` | Common resource tags | `map(string)` | `{}` | no |

## Outputs

| Name | Description |
| --- | --- |
| `cloudtrail_arn` | CloudTrail ARN (null when disabled) |
| `cloudtrail_bucket_name` | CloudTrail S3 log bucket name (null when disabled) |
| `budget_name` | AWS Budgets resource name (null when no alert emails configured) |
