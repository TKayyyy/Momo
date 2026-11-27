output "guardrail_id" {
  description = "Bedrock Guardrail ID (pass to FINTRUST_BEDROCK_GUARDRAIL_ID)"
  value       = aws_bedrock_guardrail.this.guardrail_id
}

output "guardrail_arn" {
  description = "Bedrock Guardrail ARN for IAM least-privilege policy"
  value       = aws_bedrock_guardrail.this.guardrail_arn
}

output "guardrail_version" {
  description = "Published Bedrock Guardrail version (pass to FINTRUST_BEDROCK_GUARDRAIL_VERSION)"
  value       = aws_bedrock_guardrail_version.this.version
}
