# =============================================================================
# Least-Privilege IAM Roles (AWS Generative AI Lens GENSEC05-BP01)
# =============================================================================

data "aws_iam_policy_document" "lambda_assume" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

# API Lambda Role: VPC ENI + CloudWatch Logs + Scoped Bedrock/Guardrail
resource "aws_iam_role" "lambda_api" {
  name               = "${var.name}-lambda-api-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
  tags               = var.tags
}

resource "aws_iam_role_policy_attachment" "lambda_api_vpc" {
  role       = aws_iam_role.lambda_api.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}

data "aws_iam_policy_document" "lambda_bedrock" {
  statement {
    sid    = "InvokeBedrockModels"
    effect = "Allow"
    actions = [
      "bedrock:InvokeModel",
      "bedrock:InvokeModelWithResponseStream",
      "bedrock:Converse",
      "bedrock:ConverseStream",
    ]
    resources = [
      "arn:aws:bedrock:*::foundation-model/*",
      "arn:aws:bedrock:${var.aws_region}:${var.account_id}:inference-profile/*",
    ]
  }

  statement {
    sid       = "ApplyFinTrustGuardrail"
    effect    = "Allow"
    actions   = ["bedrock:ApplyGuardrail"]
    resources = [var.bedrock_guardrail_arn]
  }
}

resource "aws_iam_role_policy" "lambda_api_bedrock" {
  name   = "${var.name}-bedrock-least-privilege"
  role   = aws_iam_role.lambda_api.id
  policy = data.aws_iam_policy_document.lambda_bedrock.json
}

# DB Init Lambda Role: VPC ENI + CloudWatch Logs ONLY (zero Bedrock permissions)
resource "aws_iam_role" "lambda_db_init" {
  name               = "${var.name}-lambda-db-init-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
  tags               = var.tags
}

resource "aws_iam_role_policy_attachment" "lambda_db_init_vpc" {
  role       = aws_iam_role.lambda_db_init.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}
