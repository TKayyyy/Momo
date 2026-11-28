variable "project_name" {
  type    = string
  default = "fintrust"
}

variable "environment" {
  type    = string
  default = "prod"
}

variable "aws_region" {
  description = "Primary APAC fintech region (ap-southeast-1 per Stage 3 Enterprise diagram)"
  type        = string
  default     = "ap-southeast-1"
}

variable "vpc_cidr" {
  type    = string
  default = "10.10.0.0/16"
}

variable "domain_name" {
  description = "Custom production domain managed in Route 53 (e.g., fintrust.example.com)"
  type        = string
  default     = ""
}

variable "ecs_image_tag" {
  type    = string
  default = "v1.0.0"
}

variable "ecs_min_capacity" {
  type    = number
  default = 2
}

variable "ecs_max_capacity" {
  type    = number
  default = 10
}

variable "aurora_instance_class" {
  type    = string
  default = "db.r6g.large"
}

variable "sagemaker_instance_type" {
  description = "Dedicated SageMaker AI Real-time Endpoint instance for Transformer v3"
  type        = string
  default     = "ml.g5.xlarge"
}

variable "enable_shield_advanced" {
  description = "Enable AWS Shield Advanced ($3,000/month org subscription); keep false unless enterprise subscription active"
  type        = bool
  default     = false
}
