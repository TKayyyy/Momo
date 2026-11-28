variable "name" {
  description = "Name prefix for API Gateway HTTP API v2"
  type        = string
}

variable "cognito_client_id" {
  description = "Cognito App Client ID (JWT audience)"
  type        = string
}

variable "cognito_issuer_url" {
  description = "Cognito OIDC Issuer URL"
  type        = string
}

variable "throttle_rate_limit" {
  description = "Steady-state requests/sec limit"
  type        = number
  default     = 10
}

variable "throttle_burst_limit" {
  description = "Burst requests limit"
  type        = number
  default     = 20
}

variable "log_retention_days" {
  description = "CloudWatch access log retention in days"
  type        = number
  default     = 14
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
