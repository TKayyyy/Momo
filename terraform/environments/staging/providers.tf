provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project      = var.project_name
      Environment  = var.environment
      Architecture = "v1-production"
      ManagedBy    = "Terraform"
      Competition  = "MoMo-TechDay-2026"
    }
  }
}
