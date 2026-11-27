output "user_pool_id" {
  description = "Cognito User Pool ID"
  value       = aws_cognito_user_pool.this.id
}

output "user_pool_arn" {
  description = "Cognito User Pool ARN"
  value       = aws_cognito_user_pool.this.arn
}

output "client_id" {
  description = "Cognito SPA App Client ID"
  value       = aws_cognito_user_pool_client.spa.id
}

output "issuer_url" {
  description = "OIDC Issuer URL for JWT verification (API Gateway / JWKS)"
  value       = "https://cognito-idp.${var.aws_region}.amazonaws.com/${aws_cognito_user_pool.this.id}"
}
