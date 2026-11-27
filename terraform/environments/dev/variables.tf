variable "project_name" {
  description = "Short lowercase project identifier"
  type        = string
  default     = "fintrust"
}

variable "environment" {
  description = "Environment name (dev maps to v3 Ultra-Lean Serverless)"
  type        = string
  default     = "dev"
}

variable "aws_region" {
  description = "AWS region (us-east-1 recommended for lowest cost and full Bedrock Nova availability)"
  type        = string
  default     = "us-east-1"
}

variable "vpc_cidr" {
  description = "CIDR block for dev Private-only VPC"
  type        = string
  default     = "10.30.0.0/16"
}

variable "lambda_image_tag" {
  description = "Docker ARM64 image tag pushed to ECR (must exist in ECR before full apply)"
  type        = string
  default     = "v0.1.0"
}

variable "lambda_memory_mb" {
  description = "Memory in MB for FinTrust API Lambda (1024 MB gives fast baseline.joblib cold-start)"
  type        = number
  default     = 1024
}

variable "lambda_timeout_seconds" {
  description = "Timeout in seconds for FinTrust API Lambda (HTTP API max is 30s)"
  type        = number
  default     = 29
}

variable "rds_instance_class" {
  description = "RDS PostgreSQL instance class (db.t4g.micro is Free Tier eligible / cheapest)"
  type        = string
  default     = "db.t4g.micro"
}

variable "rds_engine_version" {
  description = "RDS PostgreSQL major/minor version"
  type        = string
  default     = "16"
}

variable "rds_allocated_storage" {
  description = "Initial GP3 storage in GB (20 GB fits AWS RDS Free Tier)"
  type        = number
  default     = 20
}

variable "db_name" {
  description = "PostgreSQL database name"
  type        = string
  default     = "fintrust"
}

variable "db_username" {
  description = "PostgreSQL master username"
  type        = string
  default     = "fintrust_admin"
}

variable "demo_password" {
  description = "Initial password seeded for demo/linh accounts (must satisfy Cognito password policy)"
  type        = string
  sensitive   = true
  default     = "FinTrustDemo!2026"
}

variable "enable_cognito_jwt_authorizer" {
  description = "Enforce API Gateway Native Cognito JWT Authorizer on /api/{proxy+} (matches v3 diagram)"
  type        = bool
  default     = true
}

variable "bedrock_model_id" {
  description = "Amazon Bedrock model/inference profile ID used by isolated Planner & Reader contexts"
  type        = string
  default     = "us.amazon.nova-lite-v1:0"
}

variable "api_throttle_rate_limit" {
  description = "API Gateway steady-state requests/sec limit (protects Bedrock spend without WAF)"
  type        = number
  default     = 10
}

variable "api_throttle_burst_limit" {
  description = "API Gateway burst requests limit"
  type        = number
  default     = 20
}

variable "enable_cloudtrail" {
  description = "Create a single-region management-events CloudTrail (free tier eligible)"
  type        = bool
  default     = true
}

variable "budget_alert_emails" {
  description = "Email list to receive AWS Budgets cost alerts at $5 / $10 / $15 (leave empty to skip)"
  type        = list(string)
  default     = []
}
