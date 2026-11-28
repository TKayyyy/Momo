terraform {
  # Production MUST use an encrypted remote S3 backend with versioning & locking.
  # Uncomment and fill in your dedicated prod state bucket before terraform init.
  # backend "s3" {
  #   bucket       = "fintrust-prod-tfstate-<account-id>"
  #   key          = "prod/terraform.tfstate"
  #   region       = "ap-southeast-1"
  #   encrypt      = true
  #   use_lockfile = true
  # }

  backend "local" {
    path = "terraform.tfstate"
  }
}
