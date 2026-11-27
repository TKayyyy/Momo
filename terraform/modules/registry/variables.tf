variable "repository_name" {
  description = "ECR repository name"
  type        = string
}

variable "image_tag_mutability" {
  description = "Tag mutability setting (IMMUTABLE recommended)"
  type        = string
  default     = "IMMUTABLE"
}

variable "max_image_count" {
  description = "Maximum number of container images retained by lifecycle policy"
  type        = number
  default     = 5
}

variable "force_delete" {
  description = "Allow destroying non-empty ECR repository (true for dev, false for prod)"
  type        = bool
  default     = false
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
