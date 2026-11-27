variable "name" {
  description = "Name prefix for VPC endpoints"
  type        = string
}

variable "aws_region" {
  description = "AWS region"
  type        = string
}

variable "vpc_id" {
  description = "Target VPC ID"
  type        = string
}

variable "interface_endpoints" {
  description = "Map of PrivateLink Interface VPC Endpoints (e.g., bedrock-runtime in dev; ecr/secrets/logs/bedrock in staging/prod)"
  type = map(object({
    service_suffix     = string
    subnet_ids         = list(string)
    security_group_ids = list(string)
    private_dns        = optional(bool, true)
  }))
  default = {}
}

variable "gateway_endpoints" {
  description = "Map of Gateway VPC Endpoints (e.g., s3 in staging/prod)"
  type = map(object({
    service_suffix  = string
    route_table_ids = list(string)
  }))
  default = {}
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
