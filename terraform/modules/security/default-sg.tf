# CIS AWS Benchmark 5.3: Lock down VPC default security group with zero inbound/outbound rules
resource "aws_default_security_group" "this" {
  vpc_id = var.vpc_id

  ingress = []
  egress  = []

  tags = merge(var.tags, {
    Name = "${var.name}-default-sg"
  })
}
