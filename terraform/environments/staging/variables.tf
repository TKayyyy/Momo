variable "project_name" {
  type    = string
  default = "fintrust"
}

variable "environment" {
  type    = string
  default = "staging"
}

variable "aws_region" {
  description = "Primary region for staging (us-east-1 recommended for single-region WAF+CloudFront; ap-southeast-1 for APAC)"
  type        = string
  default     = "us-east-1"
}

variable "vpc_cidr" {
  type    = string
  default = "10.20.0.0/16"
}

variable "ecs_image_tag" {
  type    = string
  default = "v0.1.0"
}

variable "ecs_cpu" {
  description = "Fargate task CPU units (512 = 0.5 vCPU, 1024 = 1 vCPU for Transformer v3)"
  type        = number
  default     = 512
}

variable "ecs_memory" {
  description = "Fargate task memory in MiB (1024 for baseline, 2048-4096 for Transformer v3)"
  type        = number
  default     = 1024
}

variable "ecs_desired_count" {
  type    = number
  default = 2
}

variable "rds_instance_class" {
  type    = string
  default = "db.t4g.micro"
}

variable "rds_multi_az" {
  type    = bool
  default = true
}

variable "bedrock_model_id" {
  type    = string
  default = "us.amazon.nova-lite-v1:0"
}
