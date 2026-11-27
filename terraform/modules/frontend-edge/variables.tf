variable "name_prefix" {
  description = "Resource naming prefix (e.g., fintrust-dev)"
  type        = string
}

variable "aws_region" {
  description = "Primary AWS region (used in CSP connect-src for Cognito IDP)"
  type        = string
}

variable "bucket_name" {
  description = "Globally unique S3 bucket name for the React SPA static build"
  type        = string
}

variable "api_origin_domain_name" {
  description = "Domain name of the backend API origin (API Gateway HTTP API or ALB), without https://"
  type        = string
}

variable "api_origin_protocol_policy" {
  description = "Origin protocol policy for backend API (https-only for API GW/TLS ALB, http-only for HTTP ALB)"
  type        = string
  default     = "https-only"
}

variable "api_origin_custom_header_name" {
  description = "Optional custom header injected by CloudFront to verify origin requests (used with ALB in staging/prod)"
  type        = string
  default     = ""
}

variable "api_origin_custom_header_value" {
  description = "Optional custom header secret value sent to backend origin"
  type        = string
  default     = ""
  sensitive   = true
}

variable "price_class" {
  description = "CloudFront price class (PriceClass_100 for cheapest dev, PriceClass_200 for APAC/VN edge)"
  type        = string
  default     = "PriceClass_100"
}

variable "web_acl_arn" {
  description = "Optional AWS WAF v2 WebACL ARN (us-east-1) attached to CloudFront (null in dev v3)"
  type        = string
  default     = null
}

variable "force_destroy_bucket" {
  description = "Allow terraform destroy to delete non-empty SPA S3 bucket (true for dev, false for prod)"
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
