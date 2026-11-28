module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "6.5.1"

  name = var.name
  cidr = var.vpc_cidr
  azs  = var.azs

  public_subnets   = var.public_subnet_cidrs
  private_subnets  = var.private_subnet_cidrs
  database_subnets = var.database_subnet_cidrs

  create_igw                         = var.create_igw
  enable_nat_gateway                 = var.enable_nat_gateway
  single_nat_gateway                 = var.enable_nat_gateway
  create_database_subnet_group       = length(var.database_subnet_cidrs) > 0
  create_database_subnet_route_table = length(var.database_subnet_cidrs) > 0

  # Required for PrivateLink VPC Interface Endpoints (private_dns_enabled = true)
  enable_dns_support   = true
  enable_dns_hostnames = true

  map_public_ip_on_launch       = false
  manage_default_security_group = false # Explicitly locked down by modules/security/default-sg.tf
  manage_default_network_acl    = false
  manage_default_route_table    = false

  tags = var.tags
}
