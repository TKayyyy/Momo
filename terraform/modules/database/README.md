# Module: `database`

Provisions an isolated **Amazon RDS for PostgreSQL 16** instance inside private subnets with KMS encryption at rest, mandatory TLS in-transit (`rds.force_ssl = 1`), and a URL-safe generated master password.

- **`dev` (`v3`)**: `db.t4g.micro`, `multi_az = false`, co-located in AZ1 with Lambda & Bedrock VPCE.
- **`staging` (`v1`)**: `multi_az = true`, `deletion_protection = true`, `skip_final_snapshot = false`.
