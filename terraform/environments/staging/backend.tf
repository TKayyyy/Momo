terraform {
  backend "local" {
    path = "terraform.tfstate"
  }

  # Recommended for staging: remote S3 state with native lockfile (Terraform >= 1.10)
  # backend "s3" {
  #   bucket       = "fintrust-tfstate-<account-id>"
  #   key          = "staging/terraform.tfstate"
  #   region       = "us-east-1"
  #   encrypt      = true
  #   use_lockfile = true
  # }
}
