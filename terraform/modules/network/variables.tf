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
  description = "Public subnet CIDRs (empty list for private-only dev Stage 1; populated for staging Stage 2 / prod Stage 3)"
  type        = list(string)
  default     = []
}

variable "private_subnet_cidrs" {
  description = "Private application subnet CIDRs"
  type        = list(string)
}

variable "database_subnet_cidrs" {
  description = "Isolated database subnet CIDRs (used in 3-tier prod Stage 3; empty in dev Stage 1)"
  type        = list(string)
  default     = []
}

variable "create_igw" {
  description = "Whether to create an Internet Gateway (false for private-only dev Stage 1; true for staging/prod)"
  type        = bool
  default     = false
}

variable "enable_nat_gateway" {
  description = "Whether to provision NAT Gateways (false across Stage 1/2/3 because PrivateLink VPC Endpoints are used)"
  type        = bool
  default     = false
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
