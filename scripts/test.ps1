$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location -LiteralPath $ProjectRoot
& ".\.venv\Scripts\python.exe" -m fintrust.interfaces.cli evaluate-system
if ($LASTEXITCODE) { throw "Backend checks failed" }
Push-Location "apps\web"
try {
    npm run build
    if ($LASTEXITCODE) { throw "Frontend checks failed" }
} finally { Pop-Location }
