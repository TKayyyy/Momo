# URL-safe master password (avoids @, /, #, %, ? that break SQLAlchemy URL parsing)
resource "random_password" "db" {
  length           = 28
  special          = true
  override_special = "!-_=+."
}

resource "aws_db_subnet_group" "main" {
  name        = "${local.name_prefix}-db-subnets"
  description = "Private DB subnet group across AZ1 and AZ2 (ready for Multi-AZ)"
  subnet_ids  = [aws_subnet.private_az1.id, aws_subnet.private_az2.id]

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-db-subnets"
  })
}

resource "aws_db_parameter_group" "pg16" {
  name        = "${local.name_prefix}-pg16-tls"
  family      = "postgres16"
  description = "Enforce TLS in-transit on FinTrust ACID ledger PostgreSQL"

  parameter {
    name  = "rds.force_ssl"
    value = "1"
  }

  tags = local.common_tags
}

resource "aws_db_instance" "postgres" {
  identifier = "${local.name_prefix}-ledger-pg"

  engine               = "postgres"
  engine_version       = var.rds_engine_version
  instance_class       = var.rds_instance_class
  allocated_storage    = var.rds_allocated_storage
  storage_type         = "gp3"
  storage_encrypted    = true
  db_name              = var.db_name
  username             = var.db_username
  password             = random_password.db.result
  port                 = 5432

  # Co-located in AZ1 with Lambda & Bedrock VPCE to eliminate cross-AZ charges
  multi_az               = false
  availability_zone      = local.az1
  publicly_accessible    = false
  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [aws_security_group.rds.id]
  parameter_group_name   = aws_db_parameter_group.pg16.name

  backup_retention_period    = 1
  auto_minor_version_upgrade = true
  apply_immediately          = true
  deletion_protection        = false
  skip_final_snapshot        = true

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-ledger-pg"
  })
}
