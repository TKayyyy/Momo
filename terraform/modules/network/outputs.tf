output "vpc_id" {
  description = "VPC ID"
  value       = module.vpc.vpc_id
}

output "vpc_cidr_block" {
  description = "Primary VPC CIDR block"
  value       = module.vpc.vpc_cidr_block
}

output "public_subnet_ids" {
  description = "List of public subnet IDs"
  value       = module.vpc.public_subnets
}

output "private_subnet_ids" {
  description = "List of private subnet IDs"
  value       = module.vpc.private_subnets
}

output "database_subnet_ids" {
  description = "List of isolated database subnet IDs"
  value       = module.vpc.database_subnets
}

output "private_route_table_ids" {
  description = "List of private route table IDs (used when attaching Gateway VPC Endpoints in staging/prod)"
  value       = module.vpc.private_route_table_ids
}

output "internet_gateway_id" {
  description = "Internet Gateway ID (null when create_igw = false)"
  value       = module.vpc.igw_id
}
