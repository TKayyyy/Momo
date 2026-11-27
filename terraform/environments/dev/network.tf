# =============================================================================
# Private-Only VPC (v3 Ultra-Lean)
# - NO Internet Gateway (IGW)
# - NO NAT Gateway (-$18 / 15d)
# - 2 Private Subnets (AZ1: Lambda + RDS + Bedrock VPCE; AZ2: RDS DB Subnet Group)
# - ONLY 1 VPC Interface Endpoint: bedrock-runtime in AZ1 (~$3.60 / 15d)
# =============================================================================

resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_support   = true
  enable_dns_hostnames = true

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-private-vpc"
  })
}

resource "aws_subnet" "private_az1" {
  vpc_id                  = aws_vpc.main.id
  cidr_block              = cidrsubnet(var.vpc_cidr, 8, 1)
  availability_zone       = local.az1
  map_public_ip_on_launch = false

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-private-az1"
    Tier = "private"
  })
}

resource "aws_subnet" "private_az2" {
  vpc_id                  = aws_vpc.main.id
  cidr_block              = cidrsubnet(var.vpc_cidr, 8, 2)
  availability_zone       = local.az2
  map_public_ip_on_launch = false

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-private-az2"
    Tier = "private"
  })
}

resource "aws_route_table" "private" {
  vpc_id = aws_vpc.main.id

  # Strictly local VPC routing only (no default 0.0.0.0/0 internet route)
  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-private-rt"
  })
}

resource "aws_route_table_association" "private_az1" {
  subnet_id      = aws_subnet.private_az1.id
  route_table_id = aws_route_table.private.id
}

resource "aws_route_table_association" "private_az2" {
  subnet_id      = aws_subnet.private_az2.id
  route_table_id = aws_route_table.private.id
}

# Only 1 Interface VPC Endpoint (1 AZ = ~$3.60 / 15 days) for Bedrock Converse & ApplyGuardrail
resource "aws_vpc_endpoint" "bedrock_runtime" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.bedrock-runtime"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = [aws_subnet.private_az1.id]
  security_group_ids  = [aws_security_group.bedrock_vpce.id]
  private_dns_enabled = true

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-vpce-bedrock-runtime"
  })
}
