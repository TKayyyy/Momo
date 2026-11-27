# =============================================================================
# Zero-Trust Security Groups & Least-Privilege IAM Roles (GENSEC05-BP01)
# =============================================================================

resource "aws_security_group" "lambda" {
  name        = "${local.name_prefix}-lambda-sg"
  description = "FinTrust Lambda SG: egress restricted to RDS (:5432) and Bedrock VPCE (:443) only"
  vpc_id      = aws_vpc.main.id

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-lambda-sg"
  })
}

resource "aws_security_group" "rds" {
  name        = "${local.name_prefix}-rds-sg"
  description = "FinTrust RDS PostgreSQL SG: ingress :5432 from Lambda SG only"
  vpc_id      = aws_vpc.main.id

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-rds-sg"
  })
}

resource "aws_security_group" "bedrock_vpce" {
  name        = "${local.name_prefix}-bedrock-vpce-sg"
  description = "Bedrock Runtime VPC Endpoint SG: ingress :443 from Lambda SG only"
  vpc_id      = aws_vpc.main.id

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-bedrock-vpce-sg"
  })
}

# Lambda -> RDS (:5432)
resource "aws_vpc_security_group_egress_rule" "lambda_to_rds" {
  security_group_id            = aws_security_group.lambda.id
  referenced_security_group_id = aws_security_group.rds.id
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
  description                  = "Allow Lambda to reach RDS PostgreSQL over TLS"
}

resource "aws_vpc_security_group_ingress_rule" "rds_from_lambda" {
  security_group_id            = aws_security_group.rds.id
  referenced_security_group_id = aws_security_group.lambda.id
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
  description                  = "Allow PostgreSQL access strictly from FinTrust Lambda SG"
}

# Lambda -> Bedrock Runtime VPC Endpoint (:443)
resource "aws_vpc_security_group_egress_rule" "lambda_to_bedrock" {
  security_group_id            = aws_security_group.lambda.id
  referenced_security_group_id = aws_security_group.bedrock_vpce.id
  ip_protocol                  = "tcp"
  from_port                    = 443
  to_port                      = 443
  description                  = "Allow Lambda to invoke Amazon Bedrock & Guardrails via PrivateLink"
}

resource "aws_vpc_security_group_ingress_rule" "bedrock_from_lambda" {
  security_group_id            = aws_security_group.bedrock_vpce.id
  referenced_security_group_id = aws_security_group.lambda.id
  ip_protocol                  = "tcp"
  from_port                    = 443
  to_port                      = 443
  description                  = "Allow HTTPS strictly from FinTrust Lambda SG"
}

# -----------------------------------------------------------------------------
# IAM Role: Lambda API (VPC ENI + CloudWatch Logs + Scoped Bedrock/Guardrail)
# -----------------------------------------------------------------------------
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

resource "aws_iam_role" "lambda_api" {
  name               = "${local.name_prefix}-lambda-api-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
  tags               = local.common_tags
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
      "arn:aws:bedrock:${var.aws_region}:${local.account_id}:inference-profile/*",
    ]
  }

  statement {
    sid       = "ApplyFinTrustGuardrail"
    effect    = "Allow"
    actions   = ["bedrock:ApplyGuardrail"]
    resources = [module.bedrock_guardrail.guardrail_arn]
  }
}

resource "aws_iam_role_policy" "lambda_api_bedrock" {
  name   = "${local.name_prefix}-bedrock-least-privilege"
  role   = aws_iam_role.lambda_api.id
  policy = data.aws_iam_policy_document.lambda_bedrock.json
}

# -----------------------------------------------------------------------------
# IAM Role: Lambda DB Init (VPC ENI + CloudWatch Logs ONLY — no Bedrock access)
# -----------------------------------------------------------------------------
resource "aws_iam_role" "lambda_db_init" {
  name               = "${local.name_prefix}-lambda-db-init-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
  tags               = local.common_tags
}

resource "aws_iam_role_policy_attachment" "lambda_db_init_vpc" {
  role       = aws_iam_role.lambda_db_init.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}
