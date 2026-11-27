resource "aws_cloudwatch_log_group" "lambda_api" {
  name              = "/aws/lambda/${local.name_prefix}-api"
  retention_in_days = 14
  tags              = local.common_tags
}

resource "aws_cloudwatch_log_group" "lambda_db_init" {
  name              = "/aws/lambda/${local.name_prefix}-db-init"
  retention_in_days = 14
  tags              = local.common_tags
}

# -----------------------------------------------------------------------------
# Main API Lambda (ARM64 Container Image: FastAPI + Mangum + baseline.joblib)
# - Pulls image from ECR via Lambda control plane (NO ECR VPC Endpoint needed)
# - Writes logs via Lambda Runtime API (NO CloudWatch VPC Endpoint needed)
# -----------------------------------------------------------------------------
resource "aws_lambda_function" "api" {
  function_name = "${local.name_prefix}-api"
  description   = "FinTrust AI Gateway API (FastAPI + Mangum + self-trained ML + Deterministic Control)"
  role          = aws_iam_role.lambda_api.arn
  package_type  = "Image"
  image_uri     = "${aws_ecr_repository.fintrust.repository_url}:${var.lambda_image_tag}"
  architectures = ["arm64"]
  memory_size   = var.lambda_memory_mb
  timeout       = var.lambda_timeout_seconds

  image_config {
    command = ["lambda_handler.api_handler"]
  }

  vpc_config {
    subnet_ids         = [aws_subnet.private_az1.id]
    security_group_ids = [aws_security_group.lambda.id]
  }

  environment {
    variables = {
      FINTRUST_ENV                       = var.environment
      FINTRUST_DATABASE_URL              = local.database_url
      FINTRUST_DB_USE_NULLPOOL           = "true"
      FINTRUST_DETECTOR                  = "baseline"
      FINTRUST_SECURE_COOKIES            = "true"
      FINTRUST_DEMO_PASSWORD             = var.demo_password
      FINTRUST_AUTH_MODE                 = var.enable_cognito_jwt_authorizer ? "cognito_apigw" : "session"
      FINTRUST_COGNITO_USER_POOL_ID      = module.cognito.user_pool_id
      FINTRUST_COGNITO_CLIENT_ID         = module.cognito.client_id
      FINTRUST_LLM_PROVIDER              = "bedrock"
      FINTRUST_BEDROCK_REGION            = var.aws_region
      FINTRUST_BEDROCK_MODEL_ID          = var.bedrock_model_id
      FINTRUST_BEDROCK_GUARDRAIL_ID      = module.bedrock_guardrail.guardrail_id
      FINTRUST_BEDROCK_GUARDRAIL_VERSION = module.bedrock_guardrail.guardrail_version
      FINTRUST_ALLOWED_ORIGINS           = module.frontend_edge.cloudfront_url
    }
  }

  depends_on = [
    aws_cloudwatch_log_group.lambda_api,
    aws_iam_role_policy_attachment.lambda_api_vpc,
    aws_iam_role_policy.lambda_api_bedrock,
    aws_vpc_endpoint.bedrock_runtime,
    aws_db_instance.postgres,
  ]

  tags = local.common_tags
}

# -----------------------------------------------------------------------------
# One-Shot DB Init / Reset Lambda (runs schema init & demo seed inside Private VPC)
# -----------------------------------------------------------------------------
resource "aws_lambda_function" "db_init" {
  function_name = "${local.name_prefix}-db-init"
  description   = "One-shot schema initialization and demo wallet/invoice reset inside Private VPC"
  role          = aws_iam_role.lambda_db_init.arn
  package_type  = "Image"
  image_uri     = "${aws_ecr_repository.fintrust.repository_url}:${var.lambda_image_tag}"
  architectures = ["arm64"]
  memory_size   = 512
  timeout       = 120

  image_config {
    command = ["lambda_handler.db_init_handler"]
  }

  vpc_config {
    subnet_ids         = [aws_subnet.private_az1.id]
    security_group_ids = [aws_security_group.lambda.id]
  }

  environment {
    variables = {
      FINTRUST_ENV             = var.environment
      FINTRUST_DATABASE_URL    = local.database_url
      FINTRUST_DB_USE_NULLPOOL = "true"
      FINTRUST_DEMO_PASSWORD   = var.demo_password
    }
  }

  depends_on = [
    aws_cloudwatch_log_group.lambda_db_init,
    aws_iam_role_policy_attachment.lambda_db_init_vpc,
    aws_db_instance.postgres,
  ]

  tags = local.common_tags
}
