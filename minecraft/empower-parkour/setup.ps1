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
  $game = Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { ($_.Name -match '^javaw?\.exe$') -and ($_.CommandLine -like '*empower*parkour*') }
  if ($game) { Say 'Closing the EMPOWER Minecraft game so it can be updated...' Yellow; $game | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; Start-Sleep -Seconds 3 }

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

  # 2) Fabric for Minecraft 26.2 (the TikFinity 2 mod is made for this version)
  $GV = '26.2'
  $ver = Get-ChildItem (Join-Path $mc 'versions') -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -like "fabric-loader-*-$GV" } | Sort-Object Name -Descending | Select-Object -First 1
  if ($ver) { $id = $ver.Name } else {
    Say "Getting Fabric for Minecraft $GV..."
    $loaders = Invoke-RestMethod "https://meta.fabricmc.net/v2/versions/loader/$GV"
    $lv = ($loaders | Where-Object { $_.loader.stable } | Select-Object -First 1).loader.version
    if (-not $lv) { $lv = ($loaders | Select-Object -First 1).loader.version }
    $id = "fabric-loader-$lv-$GV"
    $vd = Join-Path $mc "versions\$id"; New-Item -ItemType Directory -Force -Path $vd | Out-Null
    Invoke-WebRequest -UseBasicParsing "https://meta.fabricmc.net/v2/versions/loader/$GV/$lv/profile/json" -OutFile (Join-Path $vd "$id.json")
  }
  Say "  Using $id"

  # 3) mods: TikFinity 2 (lets gifts reach Minecraft) and everything it needs
  $modsDir = Join-Path $gd 'mods'
  Get-ChildItem $modsDir -Filter '*.jar' -ErrorAction SilentlyContinue | ForEach-Object { $j = $_; try { Remove-Item $j.FullName -Force -ErrorAction Stop } catch { Rename-Item $j.FullName ($j.Name + '.old') -ErrorAction SilentlyContinue } }
  $seen = @{}
  function Get-Mod($proj) {
    if ($seen.ContainsKey($proj)) { return }
    $seen[$proj] = $true
    $q = "https://api.modrinth.com/v2/project/$proj/version?game_versions=%5B%22$GV%22%5D&loaders=%5B%22fabric%22%5D"
    $v = (Invoke-RestMethod $q) | Select-Object -First 1
    if (-not $v) { throw "Could not find the $proj mod for Minecraft $GV." }
    $file = $v.files | Where-Object { $_.primary } | Select-Object -First 1
    if (-not $file) { $file = $v.files[0] }
    Invoke-WebRequest -UseBasicParsing $file.url -OutFile (Join-Path $modsDir $file.filename)
    Say "  Added mod: $($file.filename)"
    foreach ($dep in $v.dependencies) { if ($dep.dependency_type -eq 'required' -and $dep.project_id) { Get-Mod $dep.project_id } }
  }
  Say 'Getting the TikFinity mod...'
  Get-Mod 'tikfinity2'
  $found = 1

  # 4) launcher profile
  $profPaths = @('launcher_profiles.json','launcher_profiles_microsoft_store.json') | ForEach-Object { Join-Path $mc $_ } | Where-Object { Test-Path $_ }
  if (-not $profPaths) {
    $pp0 = Join-Path $mc 'launcher_profiles.json'
    [IO.File]::WriteAllText($pp0, '{"profiles":{},"settings":{},"version":3}', (New-Object System.Text.UTF8Encoding($false)))
    $profPaths = @($pp0)
  }
  foreach ($pp in $profPaths) {
    Copy-Item $pp "$pp.empower-backup" -Force
    $pj = Get-Content $pp -Raw | ConvertFrom-Json
    if (-not $pj.profiles) { $pj | Add-Member -Force -NotePropertyName 'profiles' -NotePropertyValue ([pscustomobject]@{}) }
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
} catch {
  Say ''
  Say ('Setup did not finish: ' + $_.Exception.Message) Yellow
  exit 1
}
