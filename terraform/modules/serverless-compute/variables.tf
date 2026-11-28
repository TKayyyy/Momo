variable "name" {
  description = "Name prefix for Lambda functions and routes"
  type        = string
}

variable "environment" {
  description = "Environment name passed to FINTRUST_ENV"
  type        = string
}

variable "aws_region" {
  description = "AWS region"
  type        = string
}

variable "image_uri" {
  description = "Full ECR image URI including immutable tag"
  type        = string
}

variable "subnet_ids" {
  description = "Private subnet IDs for Lambda ENIs (AZ1 for dev Stage 1)"
  type        = list(string)
}

variable "security_group_ids" {
  description = "Zero-trust Lambda security group IDs"
  type        = list(string)
}

variable "api_role_arn" {
  description = "IAM Role ARN for FinTrust API Lambda"
  type        = string
}

variable "db_init_role_arn" {
  description = "IAM Role ARN for FinTrust DB Init Lambda"
  type        = string
}

variable "api_memory_mb" {
  description = "Memory size (MB) for API Lambda"
  type        = number
  default     = 1024
}

variable "api_timeout_seconds" {
  description = "Timeout (seconds) for API Lambda"
  type        = number
  default     = 29
}

variable "database_url" {
  description = "SQLAlchemy PostgreSQL TLS connection URL"
  type        = string
  sensitive   = true
}

variable "demo_password" {
  description = "Initial password seeded for demo/linh"
  type        = string
  sensitive   = true
}

variable "allowed_origins" {
  description = "Allowed Origin header (CloudFront HTTPS URL)"
  type        = string
}

variable "cognito_user_pool_id" {
  description = "Cognito User Pool ID"
  type        = string
}

variable "cognito_client_id" {
  description = "Cognito App Client ID"
  type        = string
}

variable "enable_cognito_jwt_authorizer" {
  description = "Enforce API Gateway Native Cognito JWT Authorizer on /api/{proxy+}"
  type        = bool
  default     = true
}

variable "bedrock_model_id" {
  description = "Amazon Bedrock model / inference profile ID"
  type        = string
}

variable "bedrock_guardrail_id" {
  description = "Amazon Bedrock Guardrail ID"
  type        = string
}

variable "bedrock_guardrail_version" {
  description = "Amazon Bedrock Guardrail version"
  type        = string
}

variable "api_gateway_id" {
  description = "API Gateway HTTP API v2 ID"
  type        = string
}

variable "api_gateway_execution_arn" {
  description = "API Gateway execution ARN"
  type        = string
}

variable "api_gateway_authorizer_id" {
  description = "API Gateway Cognito JWT Authorizer ID"
  type        = string
}

variable "log_retention_days" {
  description = "CloudWatch log retention in days"
  type        = number
  default     = 14
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
