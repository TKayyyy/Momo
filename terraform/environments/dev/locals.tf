data "aws_caller_identity" "current" {}

data "aws_availability_zones" "available" {
  state = "available"
}

resource "random_id" "suffix" {
  byte_length = 4
}

locals {
  name_prefix = "${var.project_name}-${var.environment}"
  account_id  = data.aws_caller_identity.current.account_id
  az1         = data.aws_availability_zones.available.names[0]
  az2         = data.aws_availability_zones.available.names[1]

  # SQLAlchemy psycopg v3 URL over TLS (rds.force_ssl = 1)
  database_url = "postgresql+psycopg://${var.db_username}:${random_password.db.result}@${aws_db_instance.postgres.address}:${aws_db_instance.postgres.port}/${var.db_name}?sslmode=require"

  common_tags = {
    Project      = var.project_name
    Environment  = var.environment
    Architecture = "v3-ultralight"
  }
}
