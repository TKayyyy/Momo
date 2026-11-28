param([switch]$NoRecoveryHook)
$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..")).Path
Set-Location -LiteralPath $ProjectRoot
$Python = Join-Path $ProjectRoot ".venv\Scripts\python.exe"
$Model = Join-Path $ProjectRoot "models\checkpoints\fintrust-distilmbert-v3-vi-resumable"
$Reports = Join-Path $ProjectRoot "evaluation\reports\transformer-v3-vi"
$JobFolder = Join-Path $ProjectRoot "var\vietnamese-training"
$TaskName = "FINTRUST-Vietnamese-v3-Resume"
$StartupLink = Join-Path ([Environment]::GetFolderPath("Startup")) "FINTRUST Vietnamese v3 Resume.lnk"
$WorkerScript = Join-Path $ProjectRoot "scripts\continue-vietnamese.ps1"
$WorkerArguments = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $WorkerScript + '"'
New-Item -ItemType Directory -Path $JobFolder,$Reports -Force | Out-Null
$Mutex = [Threading.Mutex]::new($false, "Local\FINTRUST-Vietnamese-v3")
if (-not $Mutex.WaitOne(0)) { exit 0 }

function Set-JobStatus([string]$Stage, [hashtable]$Extra = @{}) {
    $Status = @{stage=$Stage; updated_at_utc=[DateTime]::UtcNow.ToString("o"); model=$Model; reports=$Reports; worker_pid=$PID}
    foreach ($Key in $Extra.Keys) { $Status[$Key]=$Extra[$Key] }
    $Temporary = Join-Path $JobFolder "job.json.tmp"
    [IO.File]::WriteAllText($Temporary, ($Status | ConvertTo-Json -Depth 12), [Text.UTF8Encoding]::new($false))
    Move-Item -LiteralPath $Temporary -Destination (Join-Path $JobFolder "job.json") -Force
}

function Remove-RecoveryHook {
    try {
        $Existing = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
        if ($Existing -and (($Existing.Actions.Arguments -join " ") -like "*$WorkerScript*")) {
            Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction Stop
        }
    } catch { Write-Output "Recovery task cleanup: $($_.Exception.GetType().Name)" }
    if (Test-Path -LiteralPath $StartupLink) {
        $Shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($StartupLink)
        if ($Shortcut.Arguments -like "*$WorkerScript*") {
            Remove-Item -LiteralPath $StartupLink -Force
        }
    }
}

function Install-RecoveryHook {
    if ($NoRecoveryHook) { return "disabled" }
    try {
        $Existing = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
        if ($Existing -and (($Existing.Actions.Arguments -join " ") -notlike "*$WorkerScript*")) {
            throw "Task name is already used by another action"
        }
        if ($Existing) { return "scheduled-task" }
        $Identity = [Security.Principal.WindowsIdentity]::GetCurrent().Name
        $Action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument $WorkerArguments -WorkingDirectory $ProjectRoot
        $Trigger = New-ScheduledTaskTrigger -AtLogOn -User $Identity
        $Trigger.Delay = "PT30S"
        $Principal = New-ScheduledTaskPrincipal -UserId $Identity -LogonType Interactive -RunLevel Limited
        $Settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero)
        $Task = New-ScheduledTask -Action $Action -Trigger $Trigger -Principal $Principal -Settings $Settings -Description "Resume this FINTRUST Vietnamese training job after login; removed automatically on completion."
        Register-ScheduledTask -TaskName $TaskName -InputObject $Task -Force | Out-Null
        return "scheduled-task"
    } catch {
        # A per-user shortcut needs no administrator privileges or stored credentials.
        $Shell = New-Object -ComObject WScript.Shell
        $Shortcut = $Shell.CreateShortcut($StartupLink)
        $Shortcut.TargetPath = Join-Path $env:SystemRoot "System32\WindowsPowerShell\v1.0\powershell.exe"
        $Shortcut.Arguments = $WorkerArguments
        $Shortcut.WorkingDirectory = $ProjectRoot
        $Shortcut.WindowStyle = 7
        $Shortcut.Description = "Resume FINTRUST Vietnamese training; removed automatically after completion."
        $Shortcut.Save()
        return "per-user-startup-shortcut"
    }
}

function Invoke-Python([string[]]$Arguments) {
    $PreviousPreference=$ErrorActionPreference
    try {
        $ErrorActionPreference="Continue"
        & $Python @Arguments *>&1 | Tee-Object -FilePath (Join-Path $JobFolder "worker.log") -Append
        $Result=$LASTEXITCODE
    } finally { $ErrorActionPreference=$PreviousPreference }
    if ($Result) { throw "Python command failed (exit $Result): $($Arguments[0..([Math]::Min(2,$Arguments.Length-1))] -join ' ')" }
}

try {
    $env:PYTHONUTF8 = "1"
    $env:TOKENIZERS_PARALLELISM = "false"
    $env:FINTRUST_REPORT_DIR = $Reports
    $env:FINTRUST_HF_MODEL = $Model
    $Completed = Join-Path $JobFolder "completed.json"
    if (Test-Path -LiteralPath $Completed) {
        $CompleteVerified=$false
        try {
            $PreviousCompletion=Get-Content -LiteralPath $Completed -Raw | ConvertFrom-Json
            if ($PreviousCompletion.package -and (Test-Path -LiteralPath $PreviousCompletion.package)) {
                $PackageHash=(Get-FileHash -LiteralPath $PreviousCompletion.package -Algorithm SHA256).Hash.ToLowerInvariant()
                $CompleteVerified=($PackageHash -eq $PreviousCompletion.package_sha256)
            }
        } catch { $CompleteVerified=$false }
        if ($CompleteVerified) {
            Set-JobStatus "completed" @{completion_file=$Completed}
            Remove-RecoveryHook
            exit 0
        }
    }
    $Hook = Install-RecoveryHook
    Set-JobStatus "starting" @{recovery_hook=$Hook}
    $Failure = $null
    for ($Attempt=1; $Attempt -le 3; $Attempt++) {
        try {
            $Training = Join-Path $Model "fintrust-training.json"
            $Trained = $false
            if (Test-Path -LiteralPath $Training) {
                try { $Trained = ((Get-Content -LiteralPath $Training -Raw | ConvertFrom-Json).status -eq "completed") } catch { $Trained=$false }
            }
            if (-not $Trained) {
                Set-JobStatus "training" @{attempt=$Attempt; recovery_hook=$Hook; checkpoint_interval_optimizer_attempts=25}
                Invoke-Python -Arguments @("-u","-m","training.finetune_detector","--model","models/checkpoints/_pretrained/distilmbert",
                    "--init-checkpoint","models/checkpoints/fintrust-distilmbert-v2","--output",$Model,
                    "--epochs","3","--batch-size","1","--accumulation","16","--max-length","256","--overlap","64",
                    "--learning-rate","1e-5","--language-balance","--vietnamese-mass","0.6","--label-smoothing","0.05",
                    "--selection","vietnamese-ap","--fp16","--gradient-checkpointing","--resume","--checkpoint-steps","25")
            }
            Set-JobStatus "evaluating_and_packaging" @{recovery_hook=$Hook}
            Invoke-Python -Arguments @("-u","-m","evaluation.finish_vietnamese","--model",$Model,"--report-dir",$Reports)
            $Result = Get-Content -LiteralPath (Join-Path $Reports "vietnamese-v3-comparison.json") -Raw | ConvertFrom-Json
            $PackageVerification = Get-Content -LiteralPath (Join-Path $Reports "model-share-verification.json") -Raw | ConvertFrom-Json
            $Completion = @{completed_at_utc=[DateTime]::UtcNow.ToString("o"); improved=$Result.improved;
                package=(Join-Path $ProjectRoot "deliverables\fintrust-transformer-v3-vi-share.zip"); reports=$Reports; model=$Model;
                package_sha256=$PackageVerification.sha256; package_bytes=$PackageVerification.bytes}
            [IO.File]::WriteAllText(($Completed + ".tmp"), ($Completion | ConvertTo-Json -Depth 8), [Text.UTF8Encoding]::new($false))
            Move-Item -LiteralPath ($Completed + ".tmp") -Destination $Completed -Force
            Set-JobStatus "completed" $Completion
            Remove-RecoveryHook
            $Failure=$null
            break
        } catch {
            $Failure=$_.Exception.Message
            Set-JobStatus "retrying" @{attempt=$Attempt; error=$Failure; recovery_hook=$Hook}
            if ($Attempt -lt 3) { Start-Sleep -Seconds 15 }
        }
    }
    if ($Failure) { Set-JobStatus "failed" @{error=$Failure; recovery_hook=$Hook}; exit 1 }
} catch {
    Set-JobStatus "failed" @{error=$_.Exception.Message}
    exit 1
} finally {
    $Mutex.ReleaseMutex()
    $Mutex.Dispose()
}
