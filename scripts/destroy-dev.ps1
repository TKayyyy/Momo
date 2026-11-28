<#
.SYNOPSIS
    Safely tear down all AWS dev (Stage 1) resources after MoMo TechDay 2026 finals (11/12/2026) to return spend to $0.
#>
[CmdletBinding()]
param(
    [switch]$AutoApprove
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$TfDevDir = Join-Path $RepoRoot "terraform\environments\dev"
$ApproveFlag = if ($AutoApprove) { @("-auto-approve") } else { @() }

Write-Warning "This will PERMANENTLY DESTROY all AWS resources in terraform/environments/dev (RDS, Lambda, VPC, VPCE, CloudFront, S3, Cognito, ECR, Guardrail)."

Push-Location $TfDevDir
try {
    terraform destroy @ApproveFlag
    if ($LASTEXITCODE -ne 0) { throw "terraform destroy failed." }
    Write-Host "All dev (Stage 1) AWS resources destroyed cleanly." -ForegroundColor Green
} finally {
    Pop-Location
}
