param(
    [switch]$Download,
    [int]$Target = 10000
)
$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location -LiteralPath $ProjectRoot
$DatasetArguments = @("-m", "fintrust.interfaces.cli", "dataset", "--target", "$Target")
if ($Download) { $DatasetArguments += "--download" }
& ".\.venv\Scripts\python.exe" @DatasetArguments
if ($LASTEXITCODE) { throw "Original dataset preparation failed" }
& ".\.venv\Scripts\python.exe" -m fintrust.interfaces.cli audit-data
if ($LASTEXITCODE) { throw "Original dataset provenance audit failed" }
