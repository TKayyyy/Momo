<#
.SYNOPSIS
    Build & push FinTrust AI ARM64 Lambda container image to ECR (from git branch `main` + infra/docker)
    and optionally build & sync the React SPA to S3 + invalidate CloudFront.

.EXAMPLE
    .\scripts\build-and-push-dev.ps1 -ImageTag v0.1.0
    .\scripts\build-and-push-dev.ps1 -ImageTag v0.1.0 -DeployFrontend
#>
[CmdletBinding()]
param(
    [string]$AppRef = "main",
    [string]$Region = "us-east-1",
    [string]$ImageTag = "v0.1.0",
    [string]$EcrRepoUrl = "",
    [switch]$SkipBackend,
    [switch]$DeployFrontend,
    [string]$SpaBucket = "",
    [string]$CloudFrontDistributionId = "",
    [string]$CognitoUserPoolId = "",
    [string]$CognitoClientId = ""
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$TfDevDir = Join-Path $RepoRoot "terraform\environments\dev"

function Assert-Command($Name) {
    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "Required CLI '$Name' is not installed or not in PATH."
    }
}

Assert-Command "git"
Assert-Command "docker"
Assert-Command "aws"

if (-not $SkipBackend) {
    if (-not $EcrRepoUrl) {
        Push-Location $TfDevDir
        try {
            $EcrRepoUrl = (terraform output -raw ecr_repository_url).Trim()
        } finally {
            Pop-Location
        }
    }
    if (-not $EcrRepoUrl) {
        throw "Could not resolve ECR repository URL. Pass -EcrRepoUrl or run Phase 1 Terraform ECR apply first."
    }
    $Registry = ($EcrRepoUrl -split "/")[0]
}
$TmpDir = Join-Path ([System.IO.Path]::GetTempPath()) ("fintrust-build-" + [System.Guid]::NewGuid().ToString("N").Substring(0, 8))
New-Item -ItemType Directory -Force -Path $TmpDir | Out-Null

try {
    Write-Host "[1/4] Exporting clean app snapshot from git ref '$AppRef' -> $TmpDir" -ForegroundColor Cyan
    Push-Location $RepoRoot
    try {
        $ArchiveTar = Join-Path $TmpDir "app.tar"
        git archive --format=tar --output="$ArchiveTar" $AppRef
        if ($LASTEXITCODE -ne 0) { throw "git archive failed for ref '$AppRef'" }
        tar -xf "$ArchiveTar" -C "$TmpDir"
        Remove-Item "$ArchiveTar" -Force
    } finally {
        Pop-Location
    }

    if (-not $SkipBackend) {
        # Overlay infra Lambda Dockerfile & handler adapter
        Copy-Item (Join-Path $RepoRoot "docker\Dockerfile.lambda") (Join-Path $TmpDir "Dockerfile.lambda") -Force
        Copy-Item (Join-Path $RepoRoot "docker\lambda_handler.py") (Join-Path $TmpDir "lambda_handler.py") -Force

        Write-Host "[2/4] Logging into Amazon ECR ($Registry)..." -ForegroundColor Cyan
        aws ecr get-login-password --region $Region | docker login --username AWS --password-stdin $Registry
        if ($LASTEXITCODE -ne 0) { throw "ECR docker login failed." }

        $FullImageUri = "${EcrRepoUrl}:${ImageTag}"
        Write-Host "[3/4] Building & pushing ARM64 Lambda image (provenance=false, sbom=false): $FullImageUri" -ForegroundColor Cyan
        docker buildx build `
            --platform linux/arm64 `
            --provenance=false `
            --sbom=false `
            -f (Join-Path $TmpDir "Dockerfile.lambda") `
            -t $FullImageUri `
            --push `
            "$TmpDir"
        if ($LASTEXITCODE -ne 0) { throw "Docker ARM64 build/push failed." }

        Write-Host "Successfully pushed: $FullImageUri" -ForegroundColor Green
    } else {
        Write-Host "[2-3/4] Skipping backend ECR push (-SkipBackend)." -ForegroundColor DarkGray
    }

    if ($DeployFrontend) {
        if (-not $SpaBucket -or -not $CloudFrontDistributionId) {
            Push-Location $TfDevDir
            try {
                if (-not $SpaBucket) { $SpaBucket = (terraform output -raw spa_bucket_name).Trim() }
                if (-not $CloudFrontDistributionId) { $CloudFrontDistributionId = (terraform output -raw cloudfront_distribution_id).Trim() }
                if (-not $CognitoUserPoolId) { $CognitoUserPoolId = (terraform output -raw cognito_user_pool_id).Trim() }
                if (-not $CognitoClientId) { $CognitoClientId = (terraform output -raw cognito_client_id).Trim() }
            } finally {
                Pop-Location
            }
        }

        Write-Host "[4/4] Building React SPA inside node:22-bookworm-slim container..." -ForegroundColor Cyan
        $WebDir = Join-Path $TmpDir "apps\web"
        docker run --rm `
            -v "${WebDir}:/web" `
            -w /web `
            -e "VITE_AWS_REGION=$Region" `
            -e "VITE_COGNITO_USER_POOL_ID=$CognitoUserPoolId" `
            -e "VITE_COGNITO_CLIENT_ID=$CognitoClientId" `
            node:22-bookworm-slim `
            sh -c "npm ci && npm run build"
        if ($LASTEXITCODE -ne 0) { throw "React SPA build failed." }

        $DistDir = Join-Path $WebDir "dist"
        Write-Host "Syncing SPA assets to s3://$SpaBucket ..." -ForegroundColor Cyan
        aws s3 sync "$DistDir" "s3://$SpaBucket/" --delete --region $Region
        if ($LASTEXITCODE -ne 0) { throw "S3 sync failed." }

        # Keep index.html uncached so SPA updates appear immediately
        aws s3 cp (Join-Path $DistDir "index.html") "s3://$SpaBucket/index.html" `
            --cache-control "no-cache, no-store, must-revalidate" `
            --content-type "text/html; charset=utf-8" `
            --region $Region

        Write-Host "Creating CloudFront invalidation on $CloudFrontDistributionId ..." -ForegroundColor Cyan
        aws cloudfront create-invalidation --distribution-id $CloudFrontDistributionId --paths "/*" | Out-Null
        Write-Host "Frontend deployed & CloudFront invalidated." -ForegroundColor Green
    }
} finally {
    if (Test-Path $TmpDir) {
        Remove-Item $TmpDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}
