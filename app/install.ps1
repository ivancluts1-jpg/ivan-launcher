# Makes Ivan Only an app: desktop icon, Start menu icon, its own window.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$icon = Join-Path $root 'app\icon.ico'

# find Chrome, then Edge
$browsers = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LocalAppData\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
)
$browser = $browsers | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $browser) { Write-Host 'Could not find Chrome or Edge. Install Google Chrome and run this again.'; exit 1 }

Write-Host ''
Write-Host 'Where should the Ivan Only app open from?'
Write-Host '  Just press Enter to use this folder on your PC.'
Write-Host '  Or paste your GitHub Pages link (like https://yourname.github.io/ivan-only/) so updates you push show up by themselves.'
$link = Read-Host 'Link'
if ([string]::IsNullOrWhiteSpace($link)) {
  $url = ([Uri](Join-Path $root 'index.html')).AbsoluteUri
} else { $url = $link.Trim() }

$appArgs = "--app=`"$url`" --window-size=1440,900"
$sh = New-Object -ComObject WScript.Shell
$places = @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))
foreach ($p in $places) {
  $lnk = $sh.CreateShortcut((Join-Path $p 'Ivan Only.lnk'))
  $lnk.TargetPath = $browser
  $lnk.Arguments = $appArgs
  $lnk.IconLocation = "$icon,0"
  $lnk.WorkingDirectory = $root
  $lnk.Description = 'Ivan Only games for TikTok LIVE'
  $lnk.Save()
}
Write-Host ''
Write-Host 'Done! Ivan Only is on your desktop and in your Start menu.'
Write-Host 'Do not move this folder now, or the icon will stop working. If you move it, run this again.'
Write-Host 'To put it on your taskbar: open Ivan Only from the desktop icon,'
Write-Host 'then right click its icon on the taskbar and pick "Pin to taskbar".'
Write-Host ''
Start-Process -FilePath $browser -ArgumentList $appArgs
