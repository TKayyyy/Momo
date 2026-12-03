# Module: `api-gateway`

Tạo Amazon API Gateway HTTP API v2 kèm Cognito JWT Authorizer và access log trên CloudWatch.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- `aws_apigatewayv2_api`: API HTTP v2 nhận lưu lượng từ CloudFront.
- `aws_apigatewayv2_authorizer`: bộ xác thực JWT trỏ về Cognito User Pool.
- `aws_cloudwatch_log_group`: nhóm log lưu access log định dạng JSON.
- `aws_apigatewayv2_stage`: stage `$default` kèm cấu hình throttling và access log.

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
| [aws_cloudwatch_log_group](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cloudwatch_log_group).`access` | resource |
| [aws_apigatewayv2_api](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/apigatewayv2_api).`this` | resource |
| [aws_apigatewayv2_authorizer](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/apigatewayv2_authorizer).`cognito` | resource |
| [aws_apigatewayv2_stage](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/apigatewayv2_stage).`default` | resource |

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `name` | Name prefix for API Gateway HTTP API v2 | `string` | n/a | yes |
| `cognito_client_id` | Cognito App Client ID (JWT audience) | `string` | n/a | yes |
| `cognito_issuer_url` | Cognito OIDC Issuer URL | `string` | n/a | yes |
| `throttle_rate_limit` | Steady-state requests/sec limit | `number` | `10` | no |
| `throttle_burst_limit` | Burst requests limit | `number` | `20` | no |
| `log_retention_days` | CloudWatch access log retention in days | `number` | `14` | no |
| `tags` | Common resource tags | `map(string)` | `{}` | no |

## Outputs

| Name | Description |
| --- | --- |
| `api_id` | API Gateway HTTP API v2 ID |
| `api_endpoint` | HTTPS endpoint URL of API Gateway HTTP API |
| `api_domain_name` | Bare domain name (without https://) for CloudFront origin |
| `execution_arn` | Execution ARN used by Lambda invocation permissions |
| `authorizer_id` | Native Cognito JWT Authorizer ID |
