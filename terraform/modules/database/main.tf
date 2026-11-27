# URL-safe master password (avoids @, /, #, %, ? that break SQLAlchemy URL parsing)
resource "random_password" "master" {
  length           = 28
  special          = true
  override_special = "!-_=+."
}

resource "aws_db_subnet_group" "this" {
  name        = "${var.name}-db-subnets"
  description = "Private DB subnet group across >= 2 AZs"
  subnet_ids  = var.subnet_ids

  tags = merge(var.tags, {
    Name = "${var.name}-db-subnets"
  })
}

resource "aws_db_parameter_group" "pg16" {
  name        = "${var.name}-pg16-tls"
  family      = "postgres16"
  description = "Enforce TLS in-transit on FinTrust ACID ledger PostgreSQL"

  parameter {
    name  = "rds.force_ssl"
    value = "1"
  }

  tags = var.tags
}

resource "aws_db_instance" "this" {
  identifier = "${var.name}-ledger-pg"

  engine               = "postgres"
  engine_version       = var.engine_version
  instance_class       = var.instance_class
  allocated_storage    = var.allocated_storage
  storage_type         = "gp3"
  storage_encrypted    = true
  db_name              = var.db_name
  username             = var.db_username
  password             = random_password.master.result
  port                 = 5432

  multi_az               = var.multi_az
  availability_zone      = var.multi_az ? null : var.availability_zone
  publicly_accessible    = false
  db_subnet_group_name   = aws_db_subnet_group.this.name
  vpc_security_group_ids = var.security_group_ids
  parameter_group_name   = aws_db_parameter_group.pg16.name

  backup_retention_period    = var.backup_retention_period
  auto_minor_version_upgrade = true
  apply_immediately          = true
  deletion_protection        = var.deletion_protection
  skip_final_snapshot        = var.skip_final_snapshot

  tags = merge(var.tags, {
    Name = "${var.name}-ledger-pg"
  })
}
