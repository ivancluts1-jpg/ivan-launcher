# EMPOWER Parkour installer (run by the EMPOWER GAMES app)
$WORLDZIP = Join-Path $PSScriptRoot 'world.zip'
$ICON = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $PSScriptRoot 'icon.png')))

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
function Say($t,$c='White'){ Write-Output $t }
try {
  $mc = Join-Path $env:APPDATA '.minecraft'
  if (!(Test-Path $mc)) { throw 'Minecraft was not found. Open the Minecraft Launcher once, then run this again.' }
  $lp = Get-Process -Name 'MinecraftLauncher','Minecraft' -ErrorAction SilentlyContinue
  if ($lp) { Say 'Closing the Minecraft Launcher so the new profile can be added...' Yellow; $lp | Stop-Process -Force; Start-Sleep -Seconds 3 }

  $gd = Join-Path $mc 'empower\parkour'
  New-Item -ItemType Directory -Force -Path (Join-Path $gd 'mods'), (Join-Path $gd 'saves') | Out-Null

  # 1) the world (already set up, builds itself the first time you open it)
  Say 'Adding the EMPOWER Parkour world...'
  $tmp = Join-Path $env:TEMP 'empower-parkour-world'
  if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
  New-Item -ItemType Directory -Force -Path $tmp | Out-Null
  $zipPath = Join-Path $tmp 'world.zip'
  Copy-Item $WORLDZIP $zipPath -Force
  Expand-Archive -Path $zipPath -DestinationPath $tmp -Force
  $dest = Join-Path $gd 'saves\EMPOWER Parkour'
  if (Test-Path (Join-Path $dest 'level.dat')) {
    Say '  World already there. Updating the parkour pack and keeping your progress.'
    Copy-Item (Join-Path $tmp 'EMPOWER Parkour\datapacks\EMPOWER-Parkour.zip') (Join-Path $dest 'datapacks\EMPOWER-Parkour.zip') -Force
  } else {
    Copy-Item (Join-Path $tmp 'EMPOWER Parkour') (Join-Path $gd 'saves') -Recurse -Force
  }
  Remove-Item $tmp -Recurse -Force

  # 2) Fabric 1.21.10 (uses the one you already have if it is there)
  $ver = Get-ChildItem (Join-Path $mc 'versions') -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -like 'fabric-loader-*-1.21.10' } | Sort-Object Name -Descending | Select-Object -First 1
  if ($ver) { $id = $ver.Name } else {
    Say 'Getting Fabric for 1.21.10...'
    $loaders = Invoke-RestMethod 'https://meta.fabricmc.net/v2/versions/loader/1.21.10'
    $lv = ($loaders | Where-Object { $_.loader.stable } | Select-Object -First 1).loader.version
    $id = "fabric-loader-$lv-1.21.10"
    $vd = Join-Path $mc "versions\$id"; New-Item -ItemType Directory -Force -Path $vd | Out-Null
    Invoke-WebRequest -UseBasicParsing "https://meta.fabricmc.net/v2/versions/loader/1.21.10/$lv/profile/json" -OutFile (Join-Path $vd "$id.json")
  }
  Say "  Using $id"

  # 3) mods: Fabric API + your TikFinity mod
  $modsDir = Join-Path $gd 'mods'
  if (-not (Get-ChildItem $modsDir -Filter 'fabric-api*.jar' -ErrorAction SilentlyContinue)) {
    Say 'Getting Fabric API...'
    $q = 'https://api.modrinth.com/v2/project/fabric-api/version?game_versions=%5B%221.21.10%22%5D&loaders=%5B%22fabric%22%5D'
    $v = (Invoke-RestMethod $q) | Select-Object -First 1
    $file = $v.files | Where-Object { $_.primary } | Select-Object -First 1
    if (-not $file) { $file = $v.files[0] }
    Invoke-WebRequest -UseBasicParsing $file.url -OutFile (Join-Path $modsDir $file.filename)
  }
  $profPaths = @('launcher_profiles.json','launcher_profiles_microsoft_store.json') | ForEach-Object { Join-Path $mc $_ } | Where-Object { Test-Path $_ }
  $dirs = @($mc)
  foreach ($pp in $profPaths) {
    $pj = Get-Content $pp -Raw | ConvertFrom-Json
    foreach ($pr in $pj.profiles.PSObject.Properties) {
      $p = $pr.Value
      if ($p.gameDir -and ("$($p.lastVersionId)" -like '*1.21.10*')) { $dirs += $p.gameDir }
    }
  }
  $found = 0
  foreach ($d in ($dirs | Select-Object -Unique)) {
    $md = Join-Path $d 'mods'
    if ($md -eq $modsDir -or -not (Test-Path $md)) { continue }
    Get-ChildItem $md -Filter '*.jar' | Where-Object { $_.Name -match 'tik' } | ForEach-Object {
      Copy-Item $_.FullName (Join-Path $modsDir $_.Name) -Force; $found++
      Say "  Copied TikFinity mod: $($_.Name)" Green
    }
  }

  # 4) launcher profile
  foreach ($pp in $profPaths) {
    Copy-Item $pp "$pp.empower-backup" -Force
    $pj = Get-Content $pp -Raw | ConvertFrom-Json
    $now = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ss.fffZ')
    $prof = [pscustomobject]@{ name='EMPOWER - 100 Level Climb'; type='custom'; lastVersionId=$id; gameDir=$gd; icon="data:image/png;base64,$ICON"; created=$now; lastUsed=$now }
    if ($pj.profiles.PSObject.Properties['empower-parkour']) { $pj.profiles.'empower-parkour' = $prof }
    else { $pj.profiles | Add-Member -NotePropertyName 'empower-parkour' -NotePropertyValue $prof }
    [IO.File]::WriteAllText($pp, ($pj | ConvertTo-Json -Depth 20), (New-Object System.Text.UTF8Encoding($false)))
  }
  if (-not $profPaths) { throw 'Could not find your Minecraft Launcher profiles. Open the Minecraft Launcher once, then run this again.' }

  Say ''
  Say 'ALL DONE!' Green
  Say '1. Open the Minecraft Launcher.'
  Say '2. Next to the Play button, pick "EMPOWER - 100 Level Climb".'
  Say '3. Click Play, then Singleplayer, then "EMPOWER Parkour".'
  $opened = $false
  $tries = @((Join-Path ${env:ProgramFiles(x86)} 'Minecraft Launcher\MinecraftLauncher.exe'), (Join-Path $env:ProgramFiles 'Minecraft Launcher\MinecraftLauncher.exe'), 'C:\XboxGames\Minecraft Launcher\Content\Minecraft.exe')
  foreach ($t in $tries) { if (-not $opened -and $t -and (Test-Path $t)) { Start-Process $t; $opened = $true } }
  if (-not $opened) { try { Start-Process 'explorer.exe' 'shell:AppsFolder\Microsoft.4297127D64EC6_8wekyb3d8bbwe!Minecraft'; $opened = $true } catch {} }
  if ($opened) { Say 'Opening the Minecraft Launcher for you...' }
  if ($found -eq 0) { Say ''; Say 'Note: no TikFinity mod was found on this PC. Gifts need the TikFinity connector mod in:' Yellow; Say "  $modsDir" Yellow }
} catch {
  Say ''
  Say ('Setup did not finish: ' + $_.Exception.Message) Yellow
  exit 1
}
