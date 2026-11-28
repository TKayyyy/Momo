# Terraform Infrastructure

Deploy **FinTrust AI** on AWS using a **thin environment composition layer** (`terraform/environments/<env>`) backed by cohesive, reusable modules (`terraform/modules/<domain>`), following [Terraform Best Practices](https://www.terraform-best-practices.com/).

## Architecture Layers

- **Resource & Infrastructure Modules (`terraform/modules/`)**: Encapsulate every AWS domain cleanly (`network`, `vpc-endpoints`, `security`, `registry`, `database`, `auth`, `ai`, `api-gateway`, `edge`, `serverless-compute`, `observability`) with pinned provider constraints (`versions.tf`) and isolated inputs/outputs.
- **Environment Compositions (`terraform/environments/`)**: Contain **zero raw AWS resources** — only `backend.tf`, `providers.tf`, `versions.tf`, `locals.tf`, `variables.tf`, `outputs.tf`, and `main.tf` wiring modules together in an acyclic DAG:
  - `dev` → **`v3` Ultra-Lean Serverless** (`us-east-1`, active primary target)
  - `staging` → **`v1` Zero-Trust PrivateLink Container** (ECS Fargate + ALB + WAF + Multi-AZ RDS)
  - `prod` → **`v0` Enterprise Fintech HA** (3-Tier Multi-AZ + Aurora + RDS Proxy + ElastiCache + SageMaker + Outbox)

## Requirements

- Terraform `>= 1.10, < 2.0`.
- AWS CLI v2 configured with valid credentials (`us-east-1` for `dev`).
- Docker Desktop with `buildx` supporting `linux/arm64`.

## Modules

| Module | Purpose |
| --- | --- |
| [network](modules/network/README.md) | Wraps `terraform-aws-modules/vpc/aws` (`v6.5.1`) for private-only (`v3`), 2-tier (`v1`), or 3-tier (`v0`) VPC topologies. |
| [vpc-endpoints](modules/vpc-endpoints/README.md) | Provisions PrivateLink Interface and Gateway VPC Endpoints (only `bedrock-runtime` in `dev`). |
| [security](modules/security/README.md) | Locks down VPC default SG (`default-sg.tf`), defines Zero-Trust SGs, and creates least-privilege IAM roles. |
| [registry](modules/registry/README.md) | Creates private immutable Amazon ECR repository with image scanning and lifecycle retention. |
| [database](modules/database/README.md) | Provisions isolated RDS PostgreSQL 16 with KMS encryption and mandatory TLS (`rds.force_ssl = 1`). |
| [auth](modules/auth/README.md) | Provisions Amazon Cognito User Pool + SPA App Client (`custom:owner_id`, configurable MFA). |
| [ai](modules/ai/README.md) | Provisions Amazon Bedrock Guardrails (`PROMPT_ATTACK = HIGH`, payment PII anonymization). |
| [api-gateway](modules/api-gateway/README.md) | Provisions HTTP API v2, Native Cognito JWT Authorizer, stage throttling, and JSON access logs. |
| [edge](modules/edge/README.md) | Provisions private S3 (OAC) + CloudFront (`/*` SPA rewrite function, `/api/*` `CachingDisabled` + `AllViewerExceptHostHeader`). |
| [serverless-compute](modules/serverless-compute/README.md) | Provisions ARM64 Lambda Container functions (`api` + `db_init`) and wires API Gateway routes. |
| [observability](modules/observability/README.md) | Provisions CloudTrail Management Trail (with S3 lifecycle) and AWS Budgets cost alerts. |

## Standard Workflow (`dev` / `v3`)

Run all commands from the repository root using `-chdir`:

### 1. Prepare deployment values

```powershell
Copy-Item terraform/environments/dev/terraform.tfvars.example `
  terraform/environments/dev/terraform.tfvars
```

### 2. Format, initialize, and validate

```powershell
terraform fmt -recursive terraform
terraform -chdir=terraform/environments/dev init
terraform -chdir=terraform/environments/dev validate
```

### 3. Bootstrap ECR & push ARM64 Lambda image (Phase 1)

```powershell
terraform -chdir=terraform/environments/dev apply -target=module.registry
$ECR = terraform -chdir=terraform/environments/dev output -raw ecr_repository_url
.\scripts\build-and-push-dev.ps1 -AppRef main -Region us-east-1 -ImageTag v0.1.0 -EcrRepoUrl $ECR
```

### 4. Review plan and apply full stack (Phase 2)

```powershell
terraform -chdir=terraform/environments/dev plan -out=dev.tfplan
terraform -chdir=terraform/environments/dev apply dev.tfplan
```

### 5. Inspect outputs and verify

```powershell
terraform -chdir=terraform/environments/dev output inventory
```

See [verification instructions](tests/README.md) and the full walkthrough in [`docs/deploy-dev-v3.md`](../docs/deploy-dev-v3.md).

## State and Local Files

- `dev` defaults to local Terraform state (`backend.tf`) for quick demo iteration; keep `terraform.tfstate` until all resources are destroyed.
- Commit `.terraform.lock.hcl` (once initialized) and `terraform.tfvars.example`.
- Never commit `.terraform/`, `*.tfstate*`, `*.tfplan`, or `terraform.tfvars`.

## Cleanup

```powershell
terraform -chdir=terraform/environments/dev plan -destroy
terraform -chdir=terraform/environments/dev destroy
```
