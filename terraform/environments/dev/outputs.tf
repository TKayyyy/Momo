output "cloudfront_url" {
  description = "Public HTTPS URL of FinTrust AI dev (share with judges)"
  value       = module.frontend_edge.cloudfront_url
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID for cache invalidation"
  value       = module.frontend_edge.distribution_id
}

output "spa_bucket_name" {
  description = "Private S3 bucket hosting React SPA static build"
  value       = module.frontend_edge.spa_bucket_name
}

output "api_gateway_endpoint" {
  description = "Direct API Gateway HTTP API v2 endpoint"
  value       = aws_apigatewayv2_api.http.api_endpoint
}

output "cognito_user_pool_id" {
  description = "Cognito User Pool ID"
  value       = module.cognito.user_pool_id
}

output "cognito_client_id" {
  description = "Cognito SPA App Client ID (used by frontend VITE_COGNITO_CLIENT_ID)"
  value       = module.cognito.client_id
}

output "cognito_issuer_url" {
  description = "Cognito OIDC Issuer URL"
  value       = module.cognito.issuer_url
}

output "ecr_repository_url" {
  description = "ECR repository URL for ARM64 Lambda container images"
  value       = aws_ecr_repository.fintrust.repository_url
}

output "lambda_api_function_name" {
  description = "FinTrust API Lambda function name"
  value       = aws_lambda_function.api.function_name
}

output "lambda_db_init_function_name" {
  description = "FinTrust DB Init / Reset Lambda function name"
  value       = aws_lambda_function.db_init.function_name
}

output "rds_endpoint" {
  description = "Private RDS PostgreSQL endpoint (accessible only inside Private VPC)"
  value       = aws_db_instance.postgres.endpoint
}

output "bedrock_guardrail_id" {
  description = "AWS Bedrock Guardrail ID"
  value       = module.bedrock_guardrail.guardrail_id
}

output "bedrock_guardrail_version" {
  description = "Published AWS Bedrock Guardrail version"
  value       = module.bedrock_guardrail.guardrail_version
}

output "bedrock_model_id" {
  description = "Configured Amazon Bedrock model / inference profile ID"
  value       = var.bedrock_model_id
}
