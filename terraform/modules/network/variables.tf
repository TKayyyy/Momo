variable "name" {
  description = "VPC and network resource name prefix"
  type        = string
}

variable "vpc_cidr" {
  description = "Primary IPv4 CIDR block for the VPC"
  type        = string
}

variable "azs" {
  description = "List of availability zones"
  type        = list(string)
}

variable "public_subnet_cidrs" {
  description = "Public subnet CIDRs (empty list for private-only dev v3; populated for staging v1 / prod v0)"
  type        = list(string)
  default     = []
}

variable "private_subnet_cidrs" {
  description = "Private application subnet CIDRs"
  type        = list(string)
}

variable "database_subnet_cidrs" {
  description = "Isolated database subnet CIDRs (used in 3-tier prod v0; empty in dev v3)"
  type        = list(string)
  default     = []
}

variable "create_igw" {
  description = "Whether to create an Internet Gateway (false for private-only dev v3; true for staging/prod)"
  type        = bool
  default     = false
}

variable "enable_nat_gateway" {
  description = "Whether to provision NAT Gateways (false across v3/v1/v0 because PrivateLink VPC Endpoints are used)"
  type        = bool
  default     = false
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
