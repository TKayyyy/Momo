# Module: `edge`

Tạo tầng biên HTTPS một nguồn gồm Amazon S3 private (OAC) và Amazon CloudFront.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- `aws_s3_bucket`, `aws_s3_bucket_public_access_block`, `aws_s3_bucket_server_side_encryption_configuration`, `aws_s3_bucket_versioning`, `aws_s3_bucket_policy`: lưu trữ tệp tĩnh giao diện React và chỉ cho phép CloudFront OAC đọc.
- `aws_cloudfront_origin_access_control`, `aws_cloudfront_function`: OAC cho S3 và hàm `cloudfront-js-2.0` viết lại đường dẫn SPA về `/index.html`.
- `aws_cloudfront_distribution`: phân phối `/*` từ S3 và chuyển tiếp `/api/*` tới backend API.
- Các resource `aws_s3_object` và `null`/`data`: đọc cấu hình cache policy và chính sách bucket.

## Requirements

| Name | Version |
| --- | --- |
| terraform | `>= 1.10, < 2.0` |
| [aws](https://registry.terraform.io/providers/hashicorp/aws/latest/docs) | `>= 6.0, < 7.0` |
| [random](https://registry.terraform.io/providers/hashicorp/random/latest/docs) | `>= 3.6, < 4.0` |

## Providers

| Name | Version |
| --- | --- |
| [aws](https://registry.terraform.io/providers/hashicorp/aws/latest/docs) | `>= 6.0, < 7.0` |
| [random](https://registry.terraform.io/providers/hashicorp/random/latest/docs) | `>= 3.6, < 4.0` |

## Modules

No modules.

## Resources

| Name | Type |
| --- | --- |
| [random_id](https://registry.terraform.io/providers/hashicorp/random/latest/docs/resources/id).`bucket_suffix` | resource |
| [aws_s3_bucket](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket).`spa` | resource |
| [aws_s3_bucket_public_access_block](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_public_access_block).`spa` | resource |
| [aws_s3_bucket_ownership_controls](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_ownership_controls).`spa` | resource |
| [aws_s3_bucket_server_side_encryption_configuration](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_server_side_encryption_configuration).`spa` | resource |
| [aws_s3_bucket_versioning](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_versioning).`spa` | resource |
| [aws_cloudfront_origin_access_control](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cloudfront_origin_access_control).`spa` | resource |
| [aws_cloudfront_function](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cloudfront_function).`spa_rewrite` | resource |
| [aws_cloudfront_response_headers_policy](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cloudfront_response_headers_policy).`security` | resource |
| [aws_cloudfront_distribution](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cloudfront_distribution).`this` | resource |
| [aws_s3_bucket_policy](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_policy).`spa_oac` | resource |
| [aws_cloudfront_cache_policy](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/data-sources/cloudfront_cache_policy).`caching_optimized` | data source |
| [aws_cloudfront_cache_policy](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/data-sources/cloudfront_cache_policy).`caching_disabled` | data source |
| [aws_cloudfront_origin_request_policy](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/data-sources/cloudfront_origin_request_policy).`all_viewer_except_host` | data source |
| [aws_iam_policy_document](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/data-sources/iam_policy_document).`spa_oac` | data source |

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `name` | Name prefix for edge resources | `string` | n/a | yes |
| `aws_region` | Primary AWS region (added to CSP connect-src for Cognito IDP) | `string` | n/a | yes |
| `api_origin_domain_name` | Backend API origin domain (API Gateway HTTP API or ALB) without https:// | `string` | n/a | yes |
| `api_origin_protocol_policy` | Origin protocol policy for backend API (https-only or http-only) | `string` | `"https-only"` | no |
| `api_origin_custom_header_name` | Optional custom origin verification header (used with ALB in staging/prod) | `string` | `""` | no |
| `api_origin_custom_header_value` | Optional custom origin header secret value | `string` | `""` | no |
| `price_class` | CloudFront price class (PriceClass_100 for dev, PriceClass_200 for APAC/VN) | `string` | `"PriceClass_100"` | no |
| `web_acl_arn` | Optional AWS WAF v2 WebACL ARN (null in dev Stage 1) | `string` | `null` | no |
| `force_destroy_bucket` | Allow destroying non-empty SPA S3 bucket (true for dev, false for prod) | `bool` | `true` | no |
| `enable_versioning` | Enable S3 versioning on SPA bucket | `bool` | `false` | no |
| `tags` | Common resource tags | `map(string)` | `{}` | no |

## Outputs

| Name | Description |
| --- | --- |
| `distribution_id` | CloudFront Distribution ID |
| `distribution_arn` | CloudFront Distribution ARN |
| `cloudfront_domain_name` | CloudFront domain name (*.cloudfront.net) |
| `cloudfront_url` | Public HTTPS URL of FinTrust AI |
| `spa_bucket_name` | Private S3 bucket name hosting React SPA |
