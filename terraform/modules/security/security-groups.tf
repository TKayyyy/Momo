# =============================================================================
# Zero-Trust Security Groups (No 0.0.0.0/0 ingress or egress)
# =============================================================================

resource "aws_security_group" "lambda" {
  name        = "${var.name}-lambda-sg"
  description = "FinTrust Lambda SG: egress restricted strictly to RDS (:5432) and Bedrock VPCE (:443)"
  vpc_id      = var.vpc_id

  tags = merge(var.tags, {
    Name = "${var.name}-lambda-sg"
  })
}

resource "aws_security_group" "rds" {
  name        = "${var.name}-rds-sg"
  description = "FinTrust RDS PostgreSQL SG: ingress :5432 strictly from Lambda SG"
  vpc_id      = var.vpc_id

  tags = merge(var.tags, {
    Name = "${var.name}-rds-sg"
  })
}

resource "aws_security_group" "bedrock_vpce" {
  name        = "${var.name}-bedrock-vpce-sg"
  description = "Bedrock Runtime VPC Endpoint SG: ingress :443 strictly from Lambda SG"
  vpc_id      = var.vpc_id

  tags = merge(var.tags, {
    Name = "${var.name}-bedrock-vpce-sg"
  })
}

# Lambda -> RDS (:5432)
resource "aws_vpc_security_group_egress_rule" "lambda_to_rds" {
  security_group_id            = aws_security_group.lambda.id
  referenced_security_group_id = aws_security_group.rds.id
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
  description                  = "Lambda to RDS PostgreSQL over TLS"
}

resource "aws_vpc_security_group_ingress_rule" "rds_from_lambda" {
  security_group_id            = aws_security_group.rds.id
  referenced_security_group_id = aws_security_group.lambda.id
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
  description                  = "PostgreSQL strictly from FinTrust Lambda SG"
}

# Lambda -> Bedrock Runtime VPC Endpoint (:443)
resource "aws_vpc_security_group_egress_rule" "lambda_to_bedrock" {
  security_group_id            = aws_security_group.lambda.id
  referenced_security_group_id = aws_security_group.bedrock_vpce.id
  ip_protocol                  = "tcp"
  from_port                    = 443
  to_port                      = 443
  description                  = "Lambda to Amazon Bedrock & Guardrails via PrivateLink"
}

resource "aws_vpc_security_group_ingress_rule" "bedrock_from_lambda" {
  security_group_id            = aws_security_group.bedrock_vpce.id
  referenced_security_group_id = aws_security_group.lambda.id
  ip_protocol                  = "tcp"
  from_port                    = 443
  to_port                      = 443
  description                  = "HTTPS strictly from FinTrust Lambda SG"
}
