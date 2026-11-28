# Terraform Infrastructure — 3-Stage Cloud Maturity Architecture

Deploy **FinTrust AI** on AWS using a **thin environment composition layer** (`terraform/environments/<env>`) backed by 11 cohesive, reusable modules (`terraform/modules/<domain>`), following [Terraform Best Practices](https://www.terraform-best-practices.com/).

## Architecture Layers & Environment Parity

- **Resource & Infrastructure Modules (`terraform/modules/`)**: Encapsulate every AWS domain cleanly (`network`, `vpc-endpoints`, `security`, `registry`, `database`, `auth`, `ai`, `api-gateway`, `edge`, `serverless-compute`, `observability`) with pinned provider constraints (`versions.tf`) and isolated inputs/outputs.
- **Environment Compositions (`terraform/environments/`)**: Contain **zero raw AWS resources** — only `backend.tf`, `providers.tf`, `versions.tf`, `locals.tf`, `variables.tf`, `outputs.tf`, and `main.tf` wiring modules together in an acyclic DAG across 3 ascending maturity stages:
  - `dev` → **`Stage 1 · Lean Serverless Sandbox`** (`us-east-1`, active contest sandbox: CloudFront + S3 OAC + HTTP API v2 + ARM64 Lambda Container + Single-AZ RDS + 1 Bedrock VPCE, ~\$4.5–\$13 / 15 days)
  - `staging` → **`Stage 2 · Zero-Trust Container Pre-Prod`** (2-Tier Multi-AZ VPC + WAF v2 + ALB + ECS Fargate `0 cold-start` + Offline JWKS via Secrets Manager VPCE + Multi-AZ RDS + 5 Interface VPCEs)
  - `prod` → **`Stage 3 · Bank-Grade Enterprise HA`** (`ap-southeast-1` 3-Tier Multi-AZ VPC + Shield Adv. + WAF + ECS Auto Scaling + Outbox Worker in `Private App Subnet` + ElastiCache + RDS Proxy/Aurora in `Isolated Data Subnet` + SageMaker AI Endpoint + SQS/DLQ/SNS + KMS CMK)

> **Environment Parity Note (`staging` ↔ `prod`)**:
> When operating at **Stage 2** scale, `staging` and `prod` share the same ECS Fargate + Multi-AZ RDS container topology. Once promoted to **Stage 3** Enterprise scale, `staging` mirrors Stage 3's exact module topology (including Outbox Worker, ElastiCache, RDS Proxy/Aurora, SQS, and SageMaker Endpoint) at **single-node / reduced instance sizing** (`min=1`, `db.t4g.medium`) to guarantee 100% pre-release parity without duplicating HA costs.

## Requirements

- Terraform `>= 1.10, < 2.0`.
- AWS CLI v2 configured with valid credentials (`us-east-1` for `dev`).
- Docker Desktop with `buildx` supporting `linux/arm64`.

## Modules

| Module | Purpose |
| --- | --- |
| [network](modules/network/README.md) | Wraps `terraform-aws-modules/vpc/aws` (`v6.5.1`) for private-only (`Stage 1`), 2-tier (`Stage 2`), or 3-tier (`Stage 3`) VPC topologies with zero NAT Gateway. |
| [vpc-endpoints](modules/vpc-endpoints/README.md) | Provisions PrivateLink Interface and Gateway VPC Endpoints (only `bedrock-runtime` in `dev` `Stage 1`). |
| [security](modules/security/README.md) | Locks down VPC default SG (`default-sg.tf`), defines Zero-Trust SGs, and creates least-privilege IAM roles. |
| [registry](modules/registry/README.md) | Creates private immutable Amazon ECR repository with image scanning and lifecycle retention. |
| [database](modules/database/README.md) | Provisions isolated RDS PostgreSQL 16 with KMS encryption and mandatory TLS (`rds.force_ssl = 1`). |
| [auth](modules/auth/README.md) | Provisions Amazon Cognito User Pool + SPA App Client (`custom:owner_id`, configurable MFA). |
| [ai](modules/ai/README.md) | Provisions Amazon Bedrock Guardrails (`PROMPT_ATTACK = HIGH`, payment PII anonymization). |
| [api-gateway](modules/api-gateway/README.md) | Provisions HTTP API v2, Native Cognito JWT Authorizer, stage throttling, and JSON access logs. |
| [edge](modules/edge/README.md) | Provisions private S3 (OAC) + CloudFront (`/*` SPA rewrite function, `/api/*` `CachingDisabled` + `AllViewerExceptHostHeader`). |
| [serverless-compute](modules/serverless-compute/README.md) | Provisions ARM64 Lambda Container functions (`api` + `db_init`) and wires API Gateway routes. |
| [observability](modules/observability/README.md) | Provisions CloudTrail Management Trail (with S3 lifecycle) and AWS Budgets cost alerts. |

## Standard Workflow (`dev` / `Stage 1`)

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

See [verification instructions](tests/README.md) and the full walkthrough in [`docs/deploy-stage1-dev.md`](../docs/deploy-stage1-dev.md).

## State and Local Files

- `dev` defaults to local Terraform state (`backend.tf`) for quick demo iteration; keep `terraform.tfstate` until all resources are destroyed.
- Commit `.terraform.lock.hcl` (once initialized) and `terraform.tfvars.example`.
- Never commit `.terraform/`, `*.tfstate*`, `*.tfplan`, or `terraform.tfvars`.

## Cleanup

```powershell
terraform -chdir=terraform/environments/dev plan -destroy
terraform -chdir=terraform/environments/dev destroy
```
