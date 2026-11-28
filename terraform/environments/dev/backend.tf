terraform {
  # Local state baseline for fast solo/team demo bootstrap.
  # Keep terraform.tfstate until resources are cleanly destroyed.
  backend "local" {
    path = "terraform.tfstate"
  }

  # Optional: switch to S3 remote state with native lockfile (Terraform >= 1.10) for shared team runs:
  # backend "s3" {
  #   bucket       = "fintrust-tfstate-<account-id>"
  #   key          = "dev/terraform.tfstate"
  #   region       = "us-east-1"
  #   encrypt      = true
  #   use_lockfile = true
  # }
}
