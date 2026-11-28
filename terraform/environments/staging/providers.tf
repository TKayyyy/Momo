provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project      = var.project_name
      Environment  = var.environment
      Architecture = "stage2-container"
      ManagedBy    = "Terraform"
      Competition  = "MoMo-TechDay-2026"
    }
  }
}
