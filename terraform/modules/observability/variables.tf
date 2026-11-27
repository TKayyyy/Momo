variable "name" {
  description = "Name prefix for observability and FinOps resources"
  type        = string
}

variable "account_id" {
  description = "AWS Account ID"
  type        = string
}

variable "enable_cloudtrail" {
  description = "Provision single-region management-events CloudTrail (free tier eligible)"
  type        = bool
  default     = true
}

variable "cloudtrail_retention_days" {
  description = "Days before CloudTrail S3 log objects expire"
  type        = number
  default     = 30
}

variable "monthly_budget_usd" {
  description = "Monthly AWS Budgets cap in USD"
  type        = number
  default     = 15
}

variable "budget_alert_emails" {
  description = "Email list for AWS Budgets threshold notifications (empty list skips budget creation)"
  type        = list(string)
  default     = []
}

variable "force_destroy_bucket" {
  description = "Allow destroying non-empty CloudTrail S3 bucket (true for dev, false for prod)"
  type        = bool
  default     = true
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
