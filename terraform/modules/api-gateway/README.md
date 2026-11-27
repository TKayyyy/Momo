# Module: `api-gateway`

Provisions **Amazon API Gateway HTTP API v2**, its **Native Cognito JWT Authorizer**, `$default` stage throttling, and JSON CloudWatch access logging.

Kept decoupled from Lambda integrations so `modules/edge` (CloudFront) can resolve `api_domain_name` first and pass `cloudfront_url` into `modules/serverless-compute` with zero module dependency cycles.
