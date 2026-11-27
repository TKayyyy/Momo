# =============================================================================
# FinTrust AI — Environment: dev (Architecture v3 · Ultra-Lean Serverless)
# Pure Composition Layer: wires reusable modules in strict acyclic DAG order.
# =============================================================================

# 1. Private-Only VPC (NO IGW, NO NAT GW; 2 Private Subnets across AZ1 & AZ2)
module "network" {
  source = "../../modules/network"

  name                 = local.name
  vpc_cidr             = var.vpc_cidr
  azs                  = local.azs
  public_subnet_cidrs  = []
  private_subnet_cidrs = var.private_subnet_cidrs
  create_igw           = false
  enable_nat_gateway   = false
  tags                 = local.tags
}

# 2. Private Container Registry (bootstrap target for Phase 1 ECR push)
module "registry" {
  source = "../../modules/registry"

  repository_name = "${local.name}-lambda"
  max_image_count = 5
  force_delete    = true
  tags            = local.tags
}

# 3. Identity & Authentication (Amazon Cognito User Pool + SPA Client)
module "auth" {
  source = "../../modules/auth"

  name                = local.name
  aws_region          = var.aws_region
  admin_create_only   = true
  mfa_configuration   = "OFF"
  deletion_protection = false
  tags                = local.tags
}

# 4. Layer-2 AI Defense (Amazon Bedrock Guardrails — GENSEC04-BP02)
module "ai" {
  source = "../../modules/ai"

  name                   = local.name
  prompt_attack_strength = "HIGH"
  tags                   = local.tags
}

# 5. Zero-Trust Network Security (Default SG Lockdown + SGs + Least-Privilege IAM)
module "security" {
  source = "../../modules/security"

  name                  = local.name
  aws_region            = var.aws_region
  account_id            = local.account_id
  vpc_id                = module.network.vpc_id
  bedrock_guardrail_arn = module.ai.guardrail_arn
  tags                  = local.tags
}

# 6. PrivateLink Egress (ONLY 1 Interface Endpoint: bedrock-runtime in AZ1 = ~$3.6/15d)
module "vpc_endpoints" {
  source = "../../modules/vpc-endpoints"

  name       = local.name
  aws_region = var.aws_region
  vpc_id     = module.network.vpc_id

  interface_endpoints = {
    bedrock-runtime = {
      service_suffix     = "bedrock-runtime"
      subnet_ids         = [module.network.private_subnet_ids[0]]
      security_group_ids = [module.security.bedrock_vpce_security_group_id]
    }
  }

  tags = local.tags
}

# 7. ACID Financial Ledger (RDS PostgreSQL 16 Single-AZ in AZ1, TLS enforced)
module "database" {
  source = "../../modules/database"

  name                    = local.name
  subnet_ids              = module.network.private_subnet_ids
  security_group_ids      = [module.security.rds_security_group_id]
  availability_zone       = local.azs[0]
  multi_az                = false
  instance_class          = var.rds_instance_class
  engine_version          = var.rds_engine_version
  allocated_storage       = var.rds_allocated_storage
  db_name                 = var.db_name
  db_username             = var.db_username
  backup_retention_period = 1
  deletion_protection     = false
  skip_final_snapshot     = true
  tags                    = local.tags
}

# 8. Regional API Entry (HTTP API v2 + Native Cognito JWT Authorizer + Throttling)
module "api_gateway" {
  source = "../../modules/api-gateway"

  name                 = local.name
  cognito_client_id    = module.auth.client_id
  cognito_issuer_url   = module.auth.issuer_url
  throttle_rate_limit  = var.api_throttle_rate_limit
  throttle_burst_limit = var.api_throttle_burst_limit
  tags                 = local.tags
}

# 9. Single-Origin HTTPS Edge (CloudFront + S3 OAC: /* -> SPA, /api/* -> API GW)
module "edge" {
  source = "../../modules/edge"

  name                       = local.name
  aws_region                 = var.aws_region
  api_origin_domain_name     = module.api_gateway.api_domain_name
  api_origin_protocol_policy = "https-only"
  price_class                = "PriceClass_100"
  web_acl_arn                = null # No WAF in dev v3 (-$4 / 15d)
  force_destroy_bucket       = true
  enable_versioning          = false
  tags                       = local.tags
}

# 10. Serverless Compute & Route Wiring (ARM64 Lambda API + DB Init in Private AZ1)
module "compute" {
  source = "../../modules/serverless-compute"

  name                          = local.name
  environment                   = var.environment
  aws_region                    = var.aws_region
  image_uri                     = "${module.registry.repository_url}:${var.lambda_image_tag}"
  subnet_ids                    = [module.network.private_subnet_ids[0]]
  security_group_ids            = [module.security.lambda_security_group_id]
  api_role_arn                  = module.security.lambda_api_role_arn
  db_init_role_arn              = module.security.lambda_db_init_role_arn
  api_memory_mb                 = var.lambda_memory_mb
  api_timeout_seconds           = var.lambda_timeout_seconds
  database_url                  = module.database.database_url
  demo_password                 = var.demo_password
  allowed_origins               = module.edge.cloudfront_url
  cognito_user_pool_id          = module.auth.user_pool_id
  cognito_client_id             = module.auth.client_id
  enable_cognito_jwt_authorizer = var.enable_cognito_jwt_authorizer
  bedrock_model_id              = var.bedrock_model_id
  bedrock_guardrail_id          = module.ai.guardrail_id
  bedrock_guardrail_version     = module.ai.guardrail_version
  api_gateway_id                = module.api_gateway.api_id
  api_gateway_execution_arn     = module.api_gateway.execution_arn
  api_gateway_authorizer_id     = module.api_gateway.authorizer_id
  tags                          = local.tags

  depends_on = [module.vpc_endpoints]
}

# 11. Governance & FinOps (CloudTrail Management Trail + AWS Budgets $5/$10/$15)
module "observability" {
  source = "../../modules/observability"

  name                 = local.name
  account_id           = local.account_id
  enable_cloudtrail    = var.enable_cloudtrail
  monthly_budget_usd   = var.monthly_budget_usd
  budget_alert_emails  = var.budget_alert_emails
  force_destroy_bucket = true
  tags                 = local.tags
}
