module "cognito" {
  source = "../../modules/cognito-auth"

  name_prefix         = local.name_prefix
  aws_region          = var.aws_region
  admin_create_only   = true
  mfa_configuration   = "OFF"
  deletion_protection = false
  tags                = local.common_tags
}

module "bedrock_guardrail" {
  source = "../../modules/bedrock-guardrail"

  name_prefix            = local.name_prefix
  prompt_attack_strength = "HIGH"
  tags                   = local.common_tags
}

module "frontend_edge" {
  source = "../../modules/frontend-edge"

  name_prefix                = local.name_prefix
  aws_region                 = var.aws_region
  bucket_name                = "${local.name_prefix}-spa-${random_id.suffix.hex}"
  api_origin_domain_name     = replace(aws_apigatewayv2_api.http.api_endpoint, "https://", "")
  api_origin_protocol_policy = "https-only"
  price_class                = "PriceClass_100"
  web_acl_arn                = null # No WAF in dev v3 (-$4 / 15d); API GW throttling protects Bedrock
  force_destroy_bucket       = true
  enable_versioning          = false
  tags                       = local.common_tags
}
