# Module: `security`

Centralizes VPC network security groups and least-privilege IAM roles (`GENSEC05-BP01`):

- **`default-sg.tf`**: Locks down the VPC default security group (`ingress = []`, `egress = []`).
- **`security-groups.tf`**: Strict SG-to-SG rules (`Lambda -> RDS :5432` and `Lambda -> Bedrock VPCE :443`, zero `0.0.0.0/0` egress).
- **`iam.tf`**: Separate IAM roles for `lambda_api` (scoped Bedrock + Guardrail ARN) and `lambda_db_init` (VPC/Logs only).
