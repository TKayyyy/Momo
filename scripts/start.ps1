param([int]$Port = 8000, [string]$BindAddress = "127.0.0.1")
$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location -LiteralPath $ProjectRoot
if (!(Test-Path ".venv\Scripts\python.exe")) { throw "Run .\scripts\setup.ps1 first" }
if (!(Test-Path "apps\web\dist\index.html")) { throw "Frontend missing. Run .\scripts\setup.ps1 first" }
& ".\.venv\Scripts\python.exe" -m fintrust.interfaces.cli serve --host $BindAddress --port $Port
exit $LASTEXITCODE
