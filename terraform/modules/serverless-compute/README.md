# Module: `serverless-compute`

Tạo các hàm ARM64 Lambda container (`api` và `db_init`) trong VPC và gắn route vào API Gateway.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- `aws_cloudwatch_log_group`: log group cho hai hàm Lambda.
- `aws_lambda_function`: hàm `api` (chạy FastAPI + Mangum + baseline ML) và `db_init` (khởi tạo DB và reset dữ liệu demo).
- `aws_apigatewayv2_integration`, `aws_apigatewayv2_route`, `aws_lambda_permission`: mở `GET /api/health`, `GET /api/meta` công khai và bảo vệ `ANY /api/{proxy+}` bằng JWT Authorizer.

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
| [aws_cloudwatch_log_group](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cloudwatch_log_group).`api` | resource |
| [aws_cloudwatch_log_group](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cloudwatch_log_group).`db_init` | resource |
| [aws_lambda_function](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/lambda_function).`api` | resource |
| [aws_lambda_function](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/lambda_function).`db_init` | resource |
| [aws_apigatewayv2_integration](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/apigatewayv2_integration).`api` | resource |
| [aws_apigatewayv2_route](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/apigatewayv2_route).`health` | resource |
| [aws_apigatewayv2_route](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/apigatewayv2_route).`meta` | resource |
| [aws_apigatewayv2_route](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/apigatewayv2_route).`api_proxy` | resource |
| [aws_lambda_permission](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/lambda_permission).`apigw` | resource |

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `name` | Name prefix for Lambda functions and routes | `string` | n/a | yes |
| `environment` | Environment name passed to FINTRUST_ENV | `string` | n/a | yes |
| `aws_region` | AWS region | `string` | n/a | yes |
| `image_uri` | Full ECR image URI including immutable tag | `string` | n/a | yes |
| `subnet_ids` | Private subnet IDs for Lambda ENIs (AZ1 for dev Stage 1) | `list(string)` | n/a | yes |
| `security_group_ids` | Zero-trust Lambda security group IDs | `list(string)` | n/a | yes |
| `api_role_arn` | IAM Role ARN for FinTrust API Lambda | `string` | n/a | yes |
| `db_init_role_arn` | IAM Role ARN for FinTrust DB Init Lambda | `string` | n/a | yes |
| `api_memory_mb` | Memory size (MB) for API Lambda | `number` | `1024` | no |
| `api_timeout_seconds` | Timeout (seconds) for API Lambda | `number` | `29` | no |
| `database_url` | SQLAlchemy PostgreSQL TLS connection URL | `string` | n/a | yes |
| `demo_password` | Initial password seeded for demo/linh | `string` | n/a | yes |
| `allowed_origins` | Allowed Origin header (CloudFront HTTPS URL) | `string` | n/a | yes |
| `cognito_user_pool_id` | Cognito User Pool ID | `string` | n/a | yes |
| `cognito_client_id` | Cognito App Client ID | `string` | n/a | yes |
| `enable_cognito_jwt_authorizer` | Enforce API Gateway Native Cognito JWT Authorizer on /api/{proxy+} | `bool` | `true` | no |
| `bedrock_model_id` | Amazon Bedrock model / inference profile ID | `string` | n/a | yes |
| `bedrock_guardrail_id` | Amazon Bedrock Guardrail ID | `string` | n/a | yes |
| `bedrock_guardrail_version` | Amazon Bedrock Guardrail version | `string` | n/a | yes |
| `api_gateway_id` | API Gateway HTTP API v2 ID | `string` | n/a | yes |
| `api_gateway_execution_arn` | API Gateway execution ARN | `string` | n/a | yes |
| `api_gateway_authorizer_id` | API Gateway Cognito JWT Authorizer ID | `string` | n/a | yes |
| `log_retention_days` | CloudWatch log retention in days | `number` | `14` | no |
| `tags` | Common resource tags | `map(string)` | `{}` | no |

## Outputs

| Name | Description |
| --- | --- |
| `api_function_name` | FinTrust API Lambda function name |
| `api_function_arn` | FinTrust API Lambda ARN |
| `db_init_function_name` | FinTrust DB Init / Reset Lambda function name |
| `db_init_function_arn` | FinTrust DB Init / Reset Lambda ARN |
