param(
    [int]$Epochs = 2,
    [string]$Output = "models/checkpoints/fintrust-distilmbert-v2"
)
$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location -LiteralPath $ProjectRoot
$env:TOKENIZERS_PARALLELISM = "false"
& ".\.venv\Scripts\python.exe" -m training.download_encoder
if ($LASTEXITCODE) { throw "Pretrained snapshot verification failed" }
& ".\.venv\Scripts\python.exe" -u -m training.finetune_detector --model "models/checkpoints/_pretrained/distilmbert" --output $Output --epochs $Epochs --batch-size 1 --accumulation 16 --max-length 256 --overlap 64 --fp16 --gradient-checkpointing
if ($LASTEXITCODE) { throw "Transformer fine-tuning failed; preserve logs and checkpoint directory" }
& ".\.venv\Scripts\python.exe" -m training.calibrate --model $Output
if ($LASTEXITCODE) { throw "Document calibration failed" }
$env:FINTRUST_HF_MODEL = (Resolve-Path -LiteralPath $Output).Path
& ".\.venv\Scripts\python.exe" -m fintrust.interfaces.cli evaluate --backend hf
if ($LASTEXITCODE) { throw "Transformer test evaluation failed" }
& ".\.venv\Scripts\python.exe" -m evaluation.verify_transformer --model $Output
if ($LASTEXITCODE) { throw "Transformer weight/inference verification failed" }
& ".\.venv\Scripts\python.exe" -m evaluation.summarize_transformer --model $Output
if ($LASTEXITCODE) { throw "Transformer model card/run summary failed" }
Write-Host "Fine-tuning, validation calibration and test evaluation completed. Application model was not changed."
