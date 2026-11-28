# Verification Instructions (`dev` / `Stage 1 · Lean Serverless Sandbox`)

Verify the deployed FinTrust AI `dev` infrastructure end-to-end before submitting the live demo URL to MoMo TechDay 2026 judges.

## 1. Inspect Outputs

```powershell
terraform -chdir=terraform/environments/dev output inventory
```

Confirm that:
- `cloudfront_url` resolves to `https://<dist>.cloudfront.net`.
- `private_subnet_ids` has 2 private subnets across 2 AZs, and there is no Internet Gateway or NAT Gateway.
- `bedrock_vpce_ids` contains exactly 1 endpoint (`bedrock-runtime`).
- `default_security_group_id` is managed and locked down.

## 2. Network & Zero-Trust Security Checks

Verify in AWS CLI or Console (`us-east-1`):

```powershell
$VPC_ID = (terraform -chdir=terraform/environments/dev output -json inventory | ConvertFrom-Json).vpc_id
$DEFAULT_SG = (terraform -chdir=terraform/environments/dev output -json inventory | ConvertFrom-Json).default_security_group_id

# Confirm 0 Internet Gateways and 0 NAT Gateways attached to dev VPC
aws ec2 describe-internet-gateways --filters "Name=attachment.vpc-id,Values=$VPC_ID" --region us-east-1
aws ec2 describe-nat-gateways --filter "Name=vpc-id,Values=$VPC_ID" --region us-east-1

# Confirm VPC default SG has zero ingress and zero egress rules (CIS 5.3)
aws ec2 describe-security-groups --group-ids $DEFAULT_SG --region us-east-1 `
  --query "SecurityGroups[0].{Ingress:IpPermissions,Egress:IpPermissionsEgress}"
```

Expected results:
- **Internet Gateways / NAT Gateways**: `[]` (empty).
- **Default VPC SG**: `Ingress: []`, `Egress: []`.
- **RDS PostgreSQL**: `PubliclyAccessible = false`, `StorageEncrypted = true`, SG allows TCP `5432` strictly from `lambda_security_group_id`.
- **Lambda SG**: zero `0.0.0.0/0` egress; only TCP `5432` → RDS SG and TCP `443` → Bedrock VPCE SG.

## 3. Private S3 OAC & CloudFront Verification

Confirm direct S3 bucket access is blocked while CloudFront serves the SPA:

```powershell
$SPA_BUCKET = terraform -chdir=terraform/environments/dev output -raw spa_bucket_name
$CF_URL     = terraform -chdir=terraform/environments/dev output -raw cloudfront_url

# Direct public S3 URL must fail with 403 AccessDenied
curl.exe -s -o NUL -w "Direct S3 HTTP: %{http_code}\n" "https://$SPA_BUCKET.s3.us-east-1.amazonaws.com/index.html"

# CloudFront HTTPS must return 200 OK with security headers
curl.exe -sI "$CF_URL/"
```

## 4. End-to-End Application, JWT Authorizer & AI Core Smoke Test

Run the automated smoke test script:

```powershell
.\scripts\smoke-test-dev.ps1 -Region us-east-1 -Password "FinTrustDemo!2026"
```

Expected results:
1. `GET <cloudfront_url>/` returns `200 OK` (React SPA).
2. `GET <cloudfront_url>/api/health` returns `200 OK` with `"detector_ready": true`.
3. `GET <cloudfront_url>/api/wallet` without a Bearer JWT is rejected at API Gateway with `401 Unauthorized`.
4. Cognito `USER_PASSWORD_AUTH` for `demo` returns a valid `IdToken` carrying `custom:owner_id = owner_demo`.
5. Authenticated `POST <cloudfront_url>/api/inspect` with a prompt-injection payload returns a `SUSPICIOUS` verdict from FinTrust's self-trained ML detector.

## 5. Private-VPC DB Reset Verification

Confirm the one-shot reset Lambda works cleanly between judge evaluations:

```powershell
$DB_INIT_FN = terraform -chdir=terraform/environments/dev output -raw lambda_db_init_function_name
aws lambda invoke --region us-east-1 --function-name $DB_INIT_FN `
  --cli-binary-format raw-in-base64-out --payload '{"action":"reset_demo"}' reset-check.json
Get-Content reset-check.json
```
