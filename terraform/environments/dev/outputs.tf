# Structured inventory overview (for quick inspection via `terraform output inventory`)
output "inventory" {
  description = "Grouped summary of deployed dev (Stage 1) infrastructure resources"
  value = {
    cloudfront_url             = module.edge.cloudfront_url
    cloudfront_distribution_id = module.edge.distribution_id
    spa_bucket_name            = module.edge.spa_bucket_name
    api_gateway_endpoint       = module.api_gateway.api_endpoint
    cognito_user_pool_id       = module.auth.user_pool_id
    cognito_client_id          = module.auth.client_id
    vpc_id                     = module.network.vpc_id
    private_subnet_ids         = module.network.private_subnet_ids
    default_security_group_id  = module.security.default_security_group_id
    lambda_security_group_id   = module.security.lambda_security_group_id
    rds_security_group_id      = module.security.rds_security_group_id
    bedrock_vpce_ids           = module.vpc_endpoints.interface_endpoint_ids
    ecr_repository_url         = module.registry.repository_url
    lambda_api_function_name   = module.compute.api_function_name
    lambda_db_init_name        = module.compute.db_init_function_name
    rds_endpoint               = module.database.endpoint
    bedrock_guardrail_id       = module.ai.guardrail_id
    bedrock_guardrail_version  = module.ai.guardrail_version
    cloudtrail_arn             = module.observability.cloudtrail_arn
    budget_name                = module.observability.budget_name
  }
}

# Flat scalar outputs for CLI scripts (`terraform output -raw <name>`)
output "cloudfront_url" {
  description = "Public HTTPS URL of FinTrust AI dev"
  value       = module.edge.cloudfront_url
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID"
  value       = module.edge.distribution_id
}

output "spa_bucket_name" {
  description = "Private S3 bucket hosting React SPA"
  value       = module.edge.spa_bucket_name
}

output "api_gateway_endpoint" {
  description = "API Gateway HTTP API v2 endpoint"
  value       = module.api_gateway.api_endpoint
}

output "cognito_user_pool_id" {
  description = "Cognito User Pool ID"
  value       = module.auth.user_pool_id
}

output "cognito_client_id" {
  description = "Cognito SPA Client ID"
  value       = module.auth.client_id
}

output "ecr_repository_url" {
  description = "ECR repository URL for ARM64 Lambda container images"
  value       = module.registry.repository_url
}

output "lambda_api_function_name" {
  description = "FinTrust API Lambda function name"
  value       = module.compute.api_function_name
}

output "lambda_db_init_function_name" {
  description = "FinTrust DB Init / Demo Reset Lambda function name"
  value       = module.compute.db_init_function_name
}

output "rds_endpoint" {
  description = "Private RDS PostgreSQL endpoint"
  value       = module.database.endpoint
}

output "bedrock_guardrail_id" {
  description = "Bedrock Guardrail ID"
  value       = module.ai.guardrail_id
}

output "bedrock_guardrail_version" {
  description = "Bedrock Guardrail version"
  value       = module.ai.guardrail_version
}
