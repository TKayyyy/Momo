output "guardrail_id" {
  description = "Bedrock Guardrail ID"
  value       = aws_bedrock_guardrail.this.guardrail_id
}

output "guardrail_arn" {
  description = "Bedrock Guardrail ARN for IAM least-privilege scoping"
  value       = aws_bedrock_guardrail.this.guardrail_arn
}

output "guardrail_version" {
  description = "Published Bedrock Guardrail version"
  value       = aws_bedrock_guardrail_version.this.version
}
