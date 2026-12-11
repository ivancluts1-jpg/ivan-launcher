@echo off
set "EMPOWER_SETUP=%~f0"
title EMPOWER GAMES Setup
echo.
echo   EMPOWER GAMES Setup
echo   This downloads the newest EMPOWER GAMES and puts it on your desktop.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=[IO.File]::ReadAllText($env:EMPOWER_SETUP); iex ($s.Substring($s.IndexOf('#'+'PS_START')))"
echo.
pause
exit /b

#PS_START
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
try {
  $base  = Join-Path $env:LOCALAPPDATA 'EmpowerGames'
  $files = Join-Path $base 'files'
  $zip   = Join-Path $env:TEMP 'empower-games.zip'
  $tmp   = Join-Path $env:TEMP 'empower-games-unzip'
  Write-Host 'Downloading EMPOWER GAMES...'
  Invoke-WebRequest -UseBasicParsing -Uri 'https://codeload.github.com/ivancluts1-jpg/ivan-launcher/zip/refs/heads/main' -OutFile $zip
  Write-Host 'Unpacking...'
  if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
  Expand-Archive -Path $zip -DestinationPath $tmp -Force
  $src = Get-ChildItem $tmp -Directory | Select-Object -First 1
  New-Item -ItemType Directory -Force -Path $files | Out-Null
  robocopy $src.FullName $files /E /NFL /NDL /NJH /NJS /NP | Out-Null
  Remove-Item $zip -Force -ErrorAction SilentlyContinue
  Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
  $env:EMPOWER_QUIET = '1'
  & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $files 'app\install.ps1')
} catch {
  Write-Host ''
  Write-Host ('Setup did not finish: ' + $_.Exception.Message) -ForegroundColor Yellow
  Write-Host 'Check your internet and run this file again.'
}
