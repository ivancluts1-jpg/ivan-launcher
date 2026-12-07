# Installs IVAN LAUNCHER as a real Windows app with its own icon.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root  = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$icon  = Join-Path $root 'app\icon.ico'
$dest  = Join-Path $env:LOCALAPPDATA 'IvanLauncher'
$run   = Join-Path $dest 'runtime'
$exe   = Join-Path $run 'IVAN LAUNCHER.exe'
$ELECTRON = '33.2.1'

Write-Host ''
Write-Host '  IVAN LAUNCHER installer' -ForegroundColor Green
Write-Host ''
Write-Host 'Where should IVAN LAUNCHER open from?'
Write-Host '  Press Enter to use this folder on your PC.'
Write-Host '  Or paste your GitHub Pages link so updates you push show up by themselves.'
$link = Read-Host 'Link'
if ([string]::IsNullOrWhiteSpace($link)) { $home2 = $root } else { $home2 = $link.Trim() }

# remove old shortcuts from the Ivan Only days
foreach ($p in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))) {
  $old = Join-Path $p 'Ivan Only.lnk'; if (Test-Path $old) { Remove-Item $old -Force }
}

$ok = $false
try {
  New-Item -ItemType Directory -Force -Path $dest | Out-Null
  if (-not (Test-Path $exe)) {
    Write-Host ''
    Write-Host 'Downloading the app engine (about 110 MB). This can take a minute or two...'
    $zip = Join-Path $dest 'engine.zip'
    Invoke-WebRequest -UseBasicParsing -Uri "https://github.com/electron/electron/releases/download/v$ELECTRON/electron-v$ELECTRON-win32-x64.zip" -OutFile $zip
    Write-Host 'Unpacking...'
    if (Test-Path $run) { Remove-Item $run -Recurse -Force }
    Expand-Archive -Path $zip -DestinationPath $run -Force
    Remove-Item $zip -Force
    Rename-Item (Join-Path $run 'electron.exe') 'IVAN LAUNCHER.exe'
    Remove-Item (Join-Path $run 'resources\default_app.asar') -Force -ErrorAction SilentlyContinue
    # give the program its own icon and name
    try {
      $rc = Join-Path $dest 'rcedit.exe'
      Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/electron/rcedit/releases/download/v2.0.0/rcedit-x64.exe' -OutFile $rc
      & $rc $exe --set-icon $icon --set-version-string 'ProductName' 'IVAN LAUNCHER' --set-version-string 'FileDescription' 'IVAN LAUNCHER' --set-version-string 'CompanyName' 'Ivan'
    } catch { Write-Host 'Could not change the program icon, the shortcut icon will still be right.' }
  }
  # the app files
  $appDir = Join-Path $run 'resources\app'
  New-Item -ItemType Directory -Force -Path $appDir | Out-Null
  Copy-Item (Join-Path $root 'app\shell\main.js') $appDir -Force
  Copy-Item (Join-Path $root 'app\shell\package.json') $appDir -Force
  Copy-Item (Join-Path $root 'app\shell\preload.js') $appDir -Force
  Copy-Item $icon (Join-Path $appDir 'icon.ico') -Force
  [IO.File]::WriteAllText((Join-Path $appDir 'config.json'), (@{ home = $home2 } | ConvertTo-Json))
  $target = $exe; $targetArgs = "--home=`"$home2`""
  $ok = $true
} catch {
  Write-Host ''
  Write-Host ("Could not set up the app engine: " + $_.Exception.Message) -ForegroundColor Yellow
  Write-Host 'Using Chrome or Edge in app mode instead.'
  $browsers = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe","${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "$env:LocalAppData\Google\Chrome\Application\chrome.exe","${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe")
  $target = $browsers | Where-Object { Test-Path $_ } | Select-Object -First 1
  if (-not $target) { Write-Host 'No Chrome or Edge found.'; exit 1 }
  if ($home2 -match '^https?:') { $u = $home2 } else { $u = ([Uri](Join-Path $home2 'index.html')).AbsoluteUri }
  $targetArgs = "--app=`"$u`" --user-data-dir=`"$dest\browser`" --window-size=1440,900"
}

$sh = New-Object -ComObject WScript.Shell
foreach ($p in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))) {
  $lnk = $sh.CreateShortcut((Join-Path $p 'IVAN LAUNCHER.lnk'))
  $lnk.TargetPath = $target
  $lnk.Arguments = $targetArgs
  $lnk.IconLocation = "$icon,0"
  $lnk.WorkingDirectory = Split-Path -Parent $target
  $lnk.Description = 'IVAN LAUNCHER games for TikTok LIVE'
  $lnk.Save()
}
Write-Host ''
Write-Host 'Done! IVAN LAUNCHER is on your desktop and in your Start menu.' -ForegroundColor Green
Write-Host 'Do not move this folder, or run the installer again if you do.'
Write-Host 'Running the installer again is quick, it only downloads the engine the first time.'
Write-Host 'To pin it: right click the IVAN LAUNCHER icon on your desktop, then "Show more options", then "Pin to taskbar".'
Write-Host ''
Start-Process -FilePath $target -ArgumentList $targetArgs
