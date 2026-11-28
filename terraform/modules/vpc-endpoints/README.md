# Module: `vpc-endpoints`

Provisions AWS PrivateLink **Interface** and **Gateway** VPC Endpoints cleanly decoupled from `modules/network` and `modules/security` to prevent circular module dependencies:

- **`dev` (`Stage 1`)**: Only 1 Interface Endpoint (`bedrock-runtime` in AZ1 ≈ \$3.60 / 15 days).
- **`staging` (`Stage 2`)**: 5 Interface Endpoints (`ecr.api`, `ecr.dkr`, `secretsmanager`, `bedrock-runtime`, `logs`) + 1 Gateway Endpoint (`s3`).
- **`prod` (`Stage 3`)**: Multi-AZ Interface Endpoints including `sagemaker.runtime` and `sqs` + `s3` Gateway Endpoint.
