foreach ($p in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))) {
  $f = Join-Path $p 'Ivan Only.lnk'; if (Test-Path $f) { Remove-Item $f }
}
Write-Host 'Ivan Only icons removed. Your games and saves are still in the folder.'
