output "default_security_group_id" {
  description = "Locked-down VPC default security group ID (zero rules)"
  value       = aws_default_security_group.this.id
}

output "lambda_security_group_id" {
  description = "FinTrust Lambda zero-trust security group ID"
  value       = aws_security_group.lambda.id
}

output "rds_security_group_id" {
  description = "FinTrust RDS PostgreSQL security group ID"
  value       = aws_security_group.rds.id
}

output "bedrock_vpce_security_group_id" {
  description = "Bedrock Runtime VPC Endpoint security group ID"
  value       = aws_security_group.bedrock_vpce.id
}

output "lambda_api_role_arn" {
  description = "Least-privilege IAM Role ARN for FinTrust API Lambda"
  value       = aws_iam_role.lambda_api.arn
}

output "lambda_db_init_role_arn" {
  description = "Least-privilege IAM Role ARN for FinTrust DB Init Lambda"
  value       = aws_iam_role.lambda_db_init.arn
}
