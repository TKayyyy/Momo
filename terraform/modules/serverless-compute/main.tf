resource "aws_cloudwatch_log_group" "api" {
  name              = "/aws/lambda/${var.name}-api"
  retention_in_days = var.log_retention_days
  tags              = var.tags
}

resource "aws_cloudwatch_log_group" "db_init" {
  name              = "/aws/lambda/${var.name}-db-init"
  retention_in_days = var.log_retention_days
  tags              = var.tags
}

# -----------------------------------------------------------------------------
# Main API Lambda (ARM64 Container: FastAPI + Mangum + Lõi AI baseline.joblib)
# -----------------------------------------------------------------------------
resource "aws_lambda_function" "api" {
  function_name = "${var.name}-api"
  description   = "FinTrust AI Gateway API (FastAPI + Mangum + self-trained ML + Control Layer)"
  role          = var.api_role_arn
  package_type  = "Image"
  image_uri     = var.image_uri
  architectures = ["arm64"]
  memory_size   = var.api_memory_mb
  timeout       = var.api_timeout_seconds

  image_config {
    command = ["lambda_handler.api_handler"]
  }

  vpc_config {
    subnet_ids         = var.subnet_ids
    security_group_ids = var.security_group_ids
  }

  environment {
    variables = {
      FINTRUST_ENV                       = var.environment
      FINTRUST_DATABASE_URL              = var.database_url
      FINTRUST_DB_USE_NULLPOOL           = "true"
      FINTRUST_DETECTOR                  = "baseline"
      FINTRUST_SECURE_COOKIES            = "true"
      FINTRUST_DEMO_PASSWORD             = var.demo_password
      FINTRUST_AUTH_MODE                 = var.enable_cognito_jwt_authorizer ? "cognito_apigw" : "session"
      FINTRUST_COGNITO_USER_POOL_ID      = var.cognito_user_pool_id
      FINTRUST_COGNITO_CLIENT_ID         = var.cognito_client_id
      FINTRUST_LLM_PROVIDER              = "bedrock"
      FINTRUST_BEDROCK_REGION            = var.aws_region
      FINTRUST_BEDROCK_MODEL_ID          = var.bedrock_model_id
      FINTRUST_BEDROCK_GUARDRAIL_ID      = var.bedrock_guardrail_id
      FINTRUST_BEDROCK_GUARDRAIL_VERSION = var.bedrock_guardrail_version
      FINTRUST_ALLOWED_ORIGINS           = var.allowed_origins
    }
  }

  depends_on = [aws_cloudwatch_log_group.api]
  tags       = var.tags
}

# -----------------------------------------------------------------------------
# One-Shot DB Init / Demo Reset Lambda inside Private VPC
# -----------------------------------------------------------------------------
resource "aws_lambda_function" "db_init" {
  function_name = "${var.name}-db-init"
  description   = "One-shot PostgreSQL schema init and demo wallet/invoice reset inside Private VPC"
  role          = var.db_init_role_arn
  package_type  = "Image"
  image_uri     = var.image_uri
  architectures = ["arm64"]
  memory_size   = 512
  timeout       = 120

  image_config {
    command = ["lambda_handler.db_init_handler"]
  }

  vpc_config {
    subnet_ids         = var.subnet_ids
    security_group_ids = var.security_group_ids
  }

  environment {
    variables = {
      FINTRUST_ENV             = var.environment
      FINTRUST_DATABASE_URL    = var.database_url
      FINTRUST_DB_USE_NULLPOOL = "true"
      FINTRUST_DEMO_PASSWORD   = var.demo_password
    }
  }

  depends_on = [aws_cloudwatch_log_group.db_init]
  tags       = var.tags
}

# -----------------------------------------------------------------------------
# API Gateway HTTP API v2 Lambda Proxy Integration & Routes
# -----------------------------------------------------------------------------
resource "aws_apigatewayv2_integration" "api" {
  api_id                 = var.api_gateway_id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.api.invoke_arn
  payload_format_version = "2.0"
  timeout_milliseconds   = var.api_timeout_seconds * 1000
}

resource "aws_apigatewayv2_route" "health" {
  api_id             = var.api_gateway_id
  route_key          = "GET /api/health"
  authorization_type = "NONE"
  target             = "integrations/${aws_apigatewayv2_integration.api.id}"
}

resource "aws_apigatewayv2_route" "meta" {
  api_id             = var.api_gateway_id
  route_key          = "GET /api/meta"
  authorization_type = "NONE"
  target             = "integrations/${aws_apigatewayv2_integration.api.id}"
}

resource "aws_apigatewayv2_route" "api_proxy" {
  api_id             = var.api_gateway_id
  route_key          = "ANY /api/{proxy+}"
  authorization_type = var.enable_cognito_jwt_authorizer ? "JWT" : "NONE"
  authorizer_id      = var.enable_cognito_jwt_authorizer ? var.api_gateway_authorizer_id : null
  target             = "integrations/${aws_apigatewayv2_integration.api.id}"
}

resource "aws_lambda_permission" "apigw" {
  statement_id  = "AllowExecutionFromAPIGatewayHTTP"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${var.api_gateway_execution_arn}/*/*"
}
