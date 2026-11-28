<#
.SYNOPSIS
    Idempotently create confirmed Cognito users (`demo` and `linh`) for FinTrust AI dev (Stage 1).
#>
[CmdletBinding()]
param(
    [string]$Region = "us-east-1",
    [string]$UserPoolId = "",
    [string]$Password = "FinTrustDemo!2026"
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$TfDevDir = Join-Path $RepoRoot "terraform\environments\dev"

if (-not $UserPoolId) {
    Push-Location $TfDevDir
    try {
        $UserPoolId = (terraform output -raw cognito_user_pool_id).Trim()
    } finally {
        Pop-Location
    }
}

$Users = @(
    @{ Username = "demo"; OwnerId = "owner_demo"; Name = "Minh · Ví demo" },
    @{ Username = "linh"; OwnerId = "owner_linh"; Name = "Linh · Ví demo" }
)

foreach ($u in $Users) {
    Write-Host "Provisioning Cognito user '$($u.Username)' -> custom:owner_id=$($u.OwnerId) ..." -ForegroundColor Cyan
    aws cognito-idp admin-get-user `
        --region $Region `
        --user-pool-id $UserPoolId `
        --username $u.Username 2>$null | Out-Null

    if ($LASTEXITCODE -ne 0) {
        aws cognito-idp admin-create-user `
            --region $Region `
            --user-pool-id $UserPoolId `
            --username $u.Username `
            --message-action SUPPRESS `
            --user-attributes "Name=custom:owner_id,Value=$($u.OwnerId)" "Name=name,Value=$($u.Name)" | Out-Null
        if ($LASTEXITCODE -ne 0) { throw "Failed creating Cognito user $($u.Username)" }
    } else {
        aws cognito-idp admin-update-user-attributes `
            --region $Region `
            --user-pool-id $UserPoolId `
            --username $u.Username `
            --user-attributes "Name=custom:owner_id,Value=$($u.OwnerId)" "Name=name,Value=$($u.Name)" | Out-Null
    }

    aws cognito-idp admin-set-user-password `
        --region $Region `
        --user-pool-id $UserPoolId `
        --username $u.Username `
        --password $Password `
        --permanent | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "Failed setting permanent password for $($u.Username)" }

    Write-Host "  [OK] $($u.Username) is CONFIRMED" -ForegroundColor Green
}
