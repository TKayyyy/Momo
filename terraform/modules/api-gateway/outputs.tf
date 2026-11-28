output "api_id" {
  description = "API Gateway HTTP API v2 ID"
  value       = aws_apigatewayv2_api.this.id
}

output "api_endpoint" {
  description = "HTTPS endpoint URL of API Gateway HTTP API"
  value       = aws_apigatewayv2_api.this.api_endpoint
}

output "api_domain_name" {
  description = "Bare domain name (without https://) for CloudFront origin"
  value       = replace(aws_apigatewayv2_api.this.api_endpoint, "https://", "")
}

output "execution_arn" {
  description = "Execution ARN used by Lambda invocation permissions"
  value       = aws_apigatewayv2_api.this.execution_arn
}

output "authorizer_id" {
  description = "Native Cognito JWT Authorizer ID"
  value       = aws_apigatewayv2_authorizer.cognito.id
}
