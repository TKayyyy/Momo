<#
.SYNOPSIS
    End-to-end automated deployment of FinTrust AI dev (Stage 1 · Lean Serverless Sandbox on us-east-1).

.EXAMPLE
    .\scripts\deploy-dev.ps1 -ImageTag v0.1.0 -DemoPassword "FinTrustDemo!2026"
#>
[CmdletBinding()]
param(
    [string]$AppRef = "main",
    [string]$Region = "us-east-1",
    [string]$ImageTag = "v0.1.0",
    [string]$DemoPassword = "FinTrustDemo!2026",
    [switch]$AutoApprove
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$TfDevDir = Join-Path $RepoRoot "terraform\environments\dev"
$ApproveFlag = if ($AutoApprove) { @("-auto-approve") } else { @() }

foreach ($cmd in @("terraform", "aws", "docker", "git")) {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
        throw "Missing required CLI: $cmd. See docs/deploy-stage1-dev.md for installation instructions."
    }
}

Write-Host "=== FinTrust AI · Deploy DEV (Stage 1 · Lean Serverless Sandbox · $Region) ===" -ForegroundColor Magenta

Push-Location $TfDevDir
try {
    if (-not (Test-Path "terraform.tfvars")) {
        Write-Warning "terraform.tfvars not found. Copying terraform.tfvars.example (edit budget_alert_emails before prod demo!)."
        Copy-Item "terraform.tfvars.example" "terraform.tfvars"
    }

    Write-Host "`n[Phase 1/6] terraform init, validate & bootstrap ECR (module.registry)..." -ForegroundColor Cyan
    terraform init -upgrade
    if ($LASTEXITCODE -ne 0) { throw "terraform init failed." }

    terraform validate
    if ($LASTEXITCODE -ne 0) { throw "terraform validate failed." }

    terraform apply -target=module.registry -var="lambda_image_tag=$ImageTag" @ApproveFlag
    if ($LASTEXITCODE -ne 0) { throw "Phase 1 module.registry apply failed." }

    $EcrUrl = (terraform output -raw ecr_repository_url).Trim()
} finally {
    Pop-Location
}

Write-Host "`n[Phase 2/6] Building & pushing ARM64 Lambda container image..." -ForegroundColor Cyan
& (Join-Path $PSScriptRoot "build-and-push-dev.ps1") -AppRef $AppRef -Region $Region -ImageTag $ImageTag -EcrRepoUrl $EcrUrl
if ($LASTEXITCODE -ne 0) { throw "Lambda image build/push failed." }

Push-Location $TfDevDir
try {
    Write-Host "`n[Phase 3/6] terraform apply (Full Stage 1 Serverless Stack)..." -ForegroundColor Cyan
    terraform apply -var="lambda_image_tag=$ImageTag" -var="demo_password=$DemoPassword" @ApproveFlag
    if ($LASTEXITCODE -ne 0) { throw "Full terraform apply failed." }

    $DbInitFn   = (terraform output -raw lambda_db_init_function_name).Trim()
    $CfUrl      = (terraform output -raw cloudfront_url).Trim()
    $CfDistId   = (terraform output -raw cloudfront_distribution_id).Trim()
    $SpaBucket  = (terraform output -raw spa_bucket_name).Trim()
    $PoolId     = (terraform output -raw cognito_user_pool_id).Trim()
    $ClientId   = (terraform output -raw cognito_client_id).Trim()
} finally {
    Pop-Location
}

Write-Host "`n[Phase 4/6] Invoking Private-VPC Lambda DB Init ($DbInitFn)..." -ForegroundColor Cyan
$OutFile = Join-Path ([System.IO.Path]::GetTempPath()) "fintrust-db-init-response.json"
aws lambda invoke `
    --region $Region `
    --function-name $DbInitFn `
    --cli-binary-format raw-in-base64-out `
    --payload '{"action":"init"}' `
    "$OutFile" | Out-Null
if ($LASTEXITCODE -ne 0) { throw "DB Init Lambda invocation failed." }
Write-Host "DB Init output: $(Get-Content $OutFile -Raw)" -ForegroundColor Green

Write-Host "`n[Phase 5/6] Seeding Cognito users (demo / linh) & deploying React SPA..." -ForegroundColor Cyan
& (Join-Path $PSScriptRoot "seed-cognito-users.ps1") -Region $Region -UserPoolId $PoolId -Password $DemoPassword
& (Join-Path $PSScriptRoot "build-and-push-dev.ps1") `
    -AppRef $AppRef -Region $Region -ImageTag $ImageTag -SkipBackend `
    -DeployFrontend -SpaBucket $SpaBucket -CloudFrontDistributionId $CfDistId `
    -CognitoUserPoolId $PoolId -CognitoClientId $ClientId

Write-Host "`n[Phase 6/6] Running end-to-end smoke tests..." -ForegroundColor Cyan
& (Join-Path $PSScriptRoot "smoke-test-dev.ps1") -Region $Region -CloudFrontUrl $CfUrl -CognitoClientId $ClientId -Password $DemoPassword

Write-Host "`n=== DEV (Stage 1) DEPLOYMENT COMPLETE ===" -ForegroundColor Green
Write-Host "Live URL: $CfUrl" -ForegroundColor Yellow
