variable "name" {
  description = "Name prefix for edge resources"
  type        = string
}

variable "aws_region" {
  description = "Primary AWS region (added to CSP connect-src for Cognito IDP)"
  type        = string
}

variable "api_origin_domain_name" {
  description = "Backend API origin domain (API Gateway HTTP API or ALB) without https://"
  type        = string
}

variable "api_origin_protocol_policy" {
  description = "Origin protocol policy for backend API (https-only or http-only)"
  type        = string
  default     = "https-only"
}

variable "api_origin_custom_header_name" {
  description = "Optional custom origin verification header (used with ALB in staging/prod)"
  type        = string
  default     = ""
}

variable "api_origin_custom_header_value" {
  description = "Optional custom origin header secret value"
  type        = string
  default     = ""
  sensitive   = true
}

variable "price_class" {
  description = "CloudFront price class (PriceClass_100 for dev, PriceClass_200 for APAC/VN)"
  type        = string
  default     = "PriceClass_100"
}

variable "web_acl_arn" {
  description = "Optional AWS WAF v2 WebACL ARN (null in dev Stage 1)"
  type        = string
  default     = null
}

variable "force_destroy_bucket" {
  description = "Allow destroying non-empty SPA S3 bucket (true for dev, false for prod)"
  type        = bool
  default     = true
}

variable "enable_versioning" {
  description = "Enable S3 versioning on SPA bucket"
  type        = bool
  default     = false
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
