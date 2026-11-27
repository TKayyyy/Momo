variable "name_prefix" {
  description = "Resource naming prefix (e.g., fintrust-dev)"
  type        = string
}

variable "aws_region" {
  description = "AWS region where the Cognito User Pool is deployed"
  type        = string
}

variable "admin_create_only" {
  description = "Disable public self-signup so only provisioned accounts (demo/linh) can sign in"
  type        = bool
  default     = true
}

variable "mfa_configuration" {
  description = "Cognito MFA mode: OFF (dev), OPTIONAL (staging), ON (prod)"
  type        = string
  default     = "OFF"

  validation {
    condition     = contains(["OFF", "OPTIONAL", "ON"], var.mfa_configuration)
    error_message = "mfa_configuration must be one of OFF, OPTIONAL, ON."
  }
}

variable "deletion_protection" {
  description = "Enable Cognito deletion protection (false for dev, true for prod)"
  type        = bool
  default     = false
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
