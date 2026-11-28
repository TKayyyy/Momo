# Module: `network`

Wraps the verified [`terraform-aws-modules/vpc/aws`](https://registry.terraform.io/modules/terraform-aws-modules/vpc/aws/6.5.1) (`v6.5.1`) to support all three FinTrust AI topologies from a single module:

- **`dev` (`Stage 1`)**: Private-only VPC (`create_igw = false`, `public_subnet_cidrs = []`, 2 Private Subnets across AZ1/AZ2, zero NAT Gateway).
- **`staging` (`Stage 2`)**: 2-Tier Multi-AZ VPC (`create_igw = true`, Public Subnets for ALB + Private Subnets for ECS/RDS, zero NAT Gateway).
- **`prod` (`Stage 3`)**: 3-Tier Multi-AZ VPC (`public_subnet_cidrs` + `private_subnet_cidrs` + `database_subnet_cidrs`, isolated DB route tables).

Default VPC Security Group management is intentionally disabled here so `modules/security/default-sg.tf` enforces an empty ingress/egress lockdown.
