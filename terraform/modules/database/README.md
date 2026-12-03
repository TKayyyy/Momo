# Module: `database`

Tạo Amazon RDS for PostgreSQL 16 trong subnet private, bật mã hóa KMS và bắt buộc TLS.

Điều hướng: [Quay lại Terraform README](../../README.md) · [What This Manages](#what-this-manages) · [Requirements](#requirements) · [Providers](#providers) · [Modules](#modules) · [Resources](#resources) · [Inputs](#inputs) · [Outputs](#outputs)

## What This Manages

- `random_password`: tự sinh mật khẩu quản trị an toàn cho URL kết nối.
- `aws_db_subnet_group`: nhóm subnet private cho RDS.
- `aws_db_parameter_group`: parameter group `postgres16` ép `rds.force_ssl = 1`.
- `aws_db_instance`: instance RDS PostgreSQL 16 có mã hóa lưu trữ và tắt truy cập công khai.

## Requirements

| Name | Version |
| --- | --- |
| terraform | `>= 1.10, < 2.0` |
| [aws](https://registry.terraform.io/providers/hashicorp/aws/latest/docs) | `>= 6.0, < 7.0` |
| [random](https://registry.terraform.io/providers/hashicorp/random/latest/docs) | `>= 3.6, < 4.0` |

## Providers

| Name | Version |
| --- | --- |
| [aws](https://registry.terraform.io/providers/hashicorp/aws/latest/docs) | `>= 6.0, < 7.0` |
| [random](https://registry.terraform.io/providers/hashicorp/random/latest/docs) | `>= 3.6, < 4.0` |

## Modules

No modules.

## Resources

| Name | Type |
| --- | --- |
| [random_password](https://registry.terraform.io/providers/hashicorp/random/latest/docs/resources/password).`master` | resource |
| [aws_db_subnet_group](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/db_subnet_group).`this` | resource |
| [aws_db_parameter_group](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/db_parameter_group).`pg16` | resource |
| [aws_db_instance](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/db_instance).`this` | resource |

## Inputs

| Name | Description | Type | Default | Required |
| --- | --- | --- | --- | --- |
| `name` | Name prefix for RDS resources | `string` | n/a | yes |
| `subnet_ids` | Private subnet IDs across >= 2 AZs for DB Subnet Group | `list(string)` | n/a | yes |
| `security_group_ids` | Security groups attached to RDS PostgreSQL | `list(string)` | n/a | yes |
| `availability_zone` | Preferred AZ when multi_az = false (co-locate with Lambda/VPCE to avoid cross-AZ traffic) | `string` | `null` | no |
| `multi_az` | Enable Multi-AZ standby (false for dev Stage 1, true for staging Stage 2) | `bool` | `false` | no |
| `instance_class` | RDS instance class | `string` | `"db.t4g.micro"` | no |
| `engine_version` | PostgreSQL engine version | `string` | `"16"` | no |
| `allocated_storage` | Initial GP3 storage in GB | `number` | `20` | no |
| `db_name` | Initial database name | `string` | `"fintrust"` | no |
| `db_username` | Master database username | `string` | `"fintrust_admin"` | no |
| `backup_retention_period` | Automated backup retention in days | `number` | `1` | no |
| `deletion_protection` | Enable RDS deletion protection (false for dev, true for staging/prod) | `bool` | `false` | no |
| `skip_final_snapshot` | Skip final snapshot on destroy (true for dev, false for staging/prod) | `bool` | `true` | no |
| `tags` | Common resource tags | `map(string)` | `{}` | no |

## Outputs

| Name | Description |
| --- | --- |
| `endpoint` | Private RDS endpoint (host:port) |
| `address` | Private RDS hostname |
| `port` | PostgreSQL port |
| `db_name` | Database name |
| `database_url` | SQLAlchemy psycopg v3 connection string over mandatory TLS |
