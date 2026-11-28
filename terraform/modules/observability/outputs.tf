output "cloudtrail_arn" {
  description = "CloudTrail ARN (null when disabled)"
  value       = var.enable_cloudtrail ? aws_cloudtrail.this[0].arn : null
}

output "cloudtrail_bucket_name" {
  description = "CloudTrail S3 log bucket name (null when disabled)"
  value       = var.enable_cloudtrail ? aws_s3_bucket.cloudtrail[0].id : null
}

output "budget_name" {
  description = "AWS Budgets resource name (null when no alert emails configured)"
  value       = length(var.budget_alert_emails) > 0 ? aws_budgets_budget.monthly[0].name : null
}
