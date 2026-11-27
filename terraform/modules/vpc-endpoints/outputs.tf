output "interface_endpoint_ids" {
  description = "Map of Interface VPC Endpoint IDs"
  value       = { for k, v in aws_vpc_endpoint.interface : k => v.id }
}

output "gateway_endpoint_ids" {
  description = "Map of Gateway VPC Endpoint IDs"
  value       = { for k, v in aws_vpc_endpoint.gateway : k => v.id }
}
