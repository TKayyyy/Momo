variable "name" {
  description = "Name prefix for security groups and IAM roles"
  type        = string
}

variable "aws_region" {
  description = "AWS region (used to scope Bedrock inference-profile ARNs)"
  type        = string
}

variable "account_id" {
  description = "AWS Account ID (used to scope least-privilege IAM resources)"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID where security groups and default-SG lockdown are applied"
  type        = string
}

variable "bedrock_guardrail_arn" {
  description = "ARN of the FinTrust Bedrock Guardrail permitted for bedrock:ApplyGuardrail"
  type        = string
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
