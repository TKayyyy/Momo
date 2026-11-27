$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location -LiteralPath $ProjectRoot
if (!(Test-Path ".venv\Scripts\python.exe")) {
    python -m venv .venv
    if ($LASTEXITCODE) { throw "Cannot create Python environment" }
}
& ".\.venv\Scripts\python.exe" -m pip install -r requirements.lock -e ".[dev]"
if ($LASTEXITCODE) { throw "Python dependency installation failed" }
if (!(Test-Path ".env")) { Copy-Item -LiteralPath ".env.example" -Destination ".env" }
Push-Location "apps\web"
try {
    npm ci
    if ($LASTEXITCODE) { throw "npm ci failed" }
    npm run build
    if ($LASTEXITCODE) { throw "Frontend build failed" }
} finally { Pop-Location }
if (!(Test-Path "models\registry.json")) {
    throw "The shipped application model is missing. Restore models/registry.json and baseline.joblib from the source package. Training creates a separate candidate."
}
Write-Host "Ready. Run: .\scripts\start.ps1"
