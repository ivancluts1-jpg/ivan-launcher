foreach ($p in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))) {
  foreach ($n in @('EMPOWER GAMES.lnk','IVAN LAUNCHER.lnk','Ivan Only.lnk')) { $f = Join-Path $p $n; if (Test-Path $f) { Remove-Item $f -Force } }
}
Get-Process -Name 'IVAN LAUNCHER','EMPOWER GAMES' -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Milliseconds 500
$d = Join-Path $env:LOCALAPPDATA 'IvanLauncher'; if (Test-Path $d) { Remove-Item $d -Recurse -Force }
Write-Host 'EMPOWER GAMES app removed. Your games and saves are still in the folder.'
