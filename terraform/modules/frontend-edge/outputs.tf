output "distribution_id" {
  description = "CloudFront Distribution ID (used for cache invalidations)"
  value       = aws_cloudfront_distribution.this.id
}

output "distribution_arn" {
  description = "CloudFront Distribution ARN"
  value       = aws_cloudfront_distribution.this.arn
}

output "cloudfront_domain_name" {
  description = "CloudFront domain name (*.cloudfront.net)"
  value       = aws_cloudfront_distribution.this.domain_name
}

output "cloudfront_url" {
  description = "Public HTTPS URL of FinTrust AI"
  value       = "https://${aws_cloudfront_distribution.this.domain_name}"
}

output "spa_bucket_name" {
  description = "Private S3 bucket name hosting React SPA build output"
  value       = aws_s3_bucket.spa.id
}

output "spa_bucket_arn" {
  description = "Private S3 bucket ARN"
  value       = aws_s3_bucket.spa.arn
}
