variable "name" {
  description = "Name prefix for RDS resources"
  type        = string
}

variable "subnet_ids" {
  description = "Private subnet IDs across >= 2 AZs for DB Subnet Group"
  type        = list(string)
}

variable "security_group_ids" {
  description = "Security groups attached to RDS PostgreSQL"
  type        = list(string)
}

variable "availability_zone" {
  description = "Preferred AZ when multi_az = false (co-locate with Lambda/VPCE to avoid cross-AZ traffic)"
  type        = string
  default     = null
}

variable "multi_az" {
  description = "Enable Multi-AZ standby (false for dev Stage 1, true for staging Stage 2)"
  type        = bool
  default     = false
}

variable "instance_class" {
  description = "RDS instance class"
  type        = string
  default     = "db.t4g.micro"
}

variable "engine_version" {
  description = "PostgreSQL engine version"
  type        = string
  default     = "16"
}

variable "allocated_storage" {
  description = "Initial GP3 storage in GB"
  type        = number
  default     = 20
}

variable "db_name" {
  description = "Initial database name"
  type        = string
  default     = "fintrust"
}

variable "db_username" {
  description = "Master database username"
  type        = string
  default     = "fintrust_admin"
}

variable "backup_retention_period" {
  description = "Automated backup retention in days"
  type        = number
  default     = 1
}

variable "deletion_protection" {
  description = "Enable RDS deletion protection (false for dev, true for staging/prod)"
  type        = bool
  default     = false
}

variable "skip_final_snapshot" {
  description = "Skip final snapshot on destroy (true for dev, false for staging/prod)"
  type        = bool
  default     = true
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
