# Module: `auth`

Tạo Amazon Cognito User Pool và SPA App Client công khai để xác thực chủ ví.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- `aws_cognito_user_pool`: User Pool kèm chính sách mật khẩu, thuộc tính tùy chỉnh `owner_id` và cấu hình MFA theo môi trường.
- `aws_cognito_user_pool_client`: App Client công khai cho SPA (`generate_secret = false`) hỗ trợ `USER_PASSWORD_AUTH` và `USER_SRP_AUTH`.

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
| [aws_cognito_user_pool](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cognito_user_pool).`this` | resource |
| [aws_cognito_user_pool_client](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cognito_user_pool_client).`spa` | resource |

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `name` | Name prefix for Cognito resources | `string` | n/a | yes |
| `aws_region` | AWS region | `string` | n/a | yes |
| `admin_create_only` | Disable public self-signup so only provisioned accounts (demo/linh) can sign in | `bool` | `true` | no |
| `mfa_configuration` | Cognito MFA mode: OFF (dev), OPTIONAL (staging), ON (prod) | `string` | `"OFF"` | no |
| `deletion_protection` | Enable Cognito deletion protection (false for dev, true for prod) | `bool` | `false` | no |
| `tags` | Common resource tags | `map(string)` | `{}` | no |

## Outputs

| Name | Description |
| --- | --- |
| `user_pool_id` | Cognito User Pool ID |
| `user_pool_arn` | Cognito User Pool ARN |
| `client_id` | Cognito SPA App Client ID |
| `issuer_url` | OIDC Issuer URL for JWT verification |
