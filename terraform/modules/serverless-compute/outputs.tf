output "api_function_name" {
  description = "FinTrust API Lambda function name"
  value       = aws_lambda_function.api.function_name
}

output "api_function_arn" {
  description = "FinTrust API Lambda ARN"
  value       = aws_lambda_function.api.arn
}

output "db_init_function_name" {
  description = "FinTrust DB Init / Reset Lambda function name"
  value       = aws_lambda_function.db_init.function_name
}

output "db_init_function_arn" {
  description = "FinTrust DB Init / Reset Lambda ARN"
  value       = aws_lambda_function.db_init.arn
}
