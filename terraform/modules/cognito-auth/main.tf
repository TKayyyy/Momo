resource "aws_cognito_user_pool" "this" {
  name                = "${var.name_prefix}-users"
  mfa_configuration   = var.mfa_configuration
  deletion_protection = var.deletion_protection ? "ACTIVE" : "INACTIVE"

  # Username-based sign-in (matches FinTrust accounts: demo / linh)
  admin_create_user_config {
    allow_admin_create_user_only = var.admin_create_only
  }

  password_policy {
    minimum_length                   = 10
    require_lowercase                = true
    require_uppercase                = true
    require_numbers                  = true
    require_symbols                  = true
    temporary_password_validity_days = 7
  }

  # Maps Cognito identity -> FinTrust internal owner_id (owner_demo / owner_linh)
  schema {
    name                = "owner_id"
    attribute_data_type = "String"
    mutable             = true
    required            = false

    string_attribute_constraints {
      min_length = 1
      max_length = 80
    }
  }

  account_recovery_setting {
    recovery_mechanism {
      name     = "admin_only"
      priority = 1
    }
  }

  tags = var.tags
}

resource "aws_cognito_user_pool_client" "spa" {
  name         = "${var.name_prefix}-spa-client"
  user_pool_id = aws_cognito_user_pool.this.id

  generate_secret               = false
  prevent_user_existence_errors = "ENABLED"
  enable_token_revocation       = true

  explicit_auth_flows = [
    "ALLOW_USER_SRP_AUTH",
    "ALLOW_USER_PASSWORD_AUTH",
    "ALLOW_REFRESH_TOKEN_AUTH",
  ]

  id_token_validity      = 8
  access_token_validity  = 8
  refresh_token_validity = 7

  token_validity_units {
    id_token      = "hours"
    access_token  = "hours"
    refresh_token = "days"
  }

  read_attributes = [
    "custom:owner_id",
    "name",
    "email",
  ]
}
