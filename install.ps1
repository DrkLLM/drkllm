$ErrorActionPreference = "Stop"

$Origin = if ($env:DRKLLM_ORIGIN) { $env:DRKLLM_ORIGIN.TrimEnd("/") } else { "https://drkllm.com" }
$InstallDir = Join-Path $env:USERPROFILE ".drkllm\bin"
$ArchiveUrl = "$Origin/downloads/releases/drkllm-code-win32-x64.zip"
$TmpZip = Join-Path ([System.IO.Path]::GetTempPath()) "drkllm-code-win32-x64.zip"

New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

Write-Host ">> DRKLLM Code (win32-x64) indiriliyor..." -ForegroundColor Cyan
Invoke-WebRequest -Uri $ArchiveUrl -OutFile $TmpZip -UseBasicParsing

try {
  Expand-Archive -Path $TmpZip -DestinationPath $InstallDir -Force
} finally {
  Remove-Item -Path $TmpZip -Force -ErrorAction SilentlyContinue
}

$UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
if (-not $UserPath) { $UserPath = "" }
if (($UserPath -split ";") -notcontains $InstallDir) {
  $NewPath = if ($UserPath.Trim()) { "$UserPath;$InstallDir" } else { $InstallDir }
  [Environment]::SetEnvironmentVariable("Path", $NewPath, "User")
  $env:Path = "$env:Path;$InstallDir"
  Write-Host ">> PATH güncellendi: $InstallDir" -ForegroundColor Green
}

Write-Host ">> DRKLLM Code kuruldu!" -ForegroundColor Green
& (Join-Path $InstallDir "drk.exe") --version
Write-Host ">> 1. Tek linkle giriş yapın:  drk login"
Write-Host ">> 2. Ajanı başlatın:          drk"
