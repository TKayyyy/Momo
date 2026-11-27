$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location -LiteralPath $ProjectRoot
& ".\.venv\Scripts\python.exe" -m fintrust.interfaces.cli train
if ($LASTEXITCODE) { throw "Training failed" }
& ".\.venv\Scripts\python.exe" -m fintrust.interfaces.cli evaluate --candidate
if ($LASTEXITCODE) { throw "Evaluation failed" }
