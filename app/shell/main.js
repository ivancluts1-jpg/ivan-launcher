// EMPOWER GAMES desktop app. This opens your launcher in its own window.
const { app, BrowserWindow, shell, ipcMain } = require('electron');
const os = require('os');
const { execFile, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

app.setAppUserModelId('IvanLauncher');
app.setName('EMPOWER GAMES');

// where the launcher files are: from the shortcut (--home=...) or from config.json
let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8').replace(/^\uFEFF/, '')); } catch (e) {}
const argHome = (process.argv.find(a => a.startsWith('--home=')) || '').slice(7).replace(/^"|"$/g, '');
const home = (argHome || cfg.home || '').trim();
const ICON = (() => { const h = home && !/^https?:/.test(home) ? path.join(home, 'app', 'empower.ico') : ''; return h && fs.existsSync(h) ? h : path.join(__dirname, 'icon.ico'); })();

if (!app.requestSingleInstanceLock()) { app.quit(); }
let main = null;
app.on('second-instance', () => { if (main) { if (main.isMinimized()) main.restore(); main.focus(); } });

function sameApp(url) {
  if (url.startsWith('file:')) return true;
  try { return /^https?:/.test(home) && new URL(url).origin === new URL(home).origin; } catch (e) { return false; }
}

function create() {
  main = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 600,
    backgroundColor: '#0c0814', title: 'EMPOWER GAMES', icon: ICON, autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, preload: path.join(__dirname, 'preload.js') }
  });
  main.removeMenu();
  const page = /^https?:/.test(home) ? home : path.join(home, 'index.html');
  if (!/^https?:/.test(home) && (!home || !fs.existsSync(page))) {
    showError('Could not find the launcher files at: ' + (page || '(nothing)') + '. Run Install EMPOWER GAMES.bat again from your games folder.');
  } else if (/^https?:/.test(home)) main.loadURL(home);
  else main.loadFile(page);
  main.webContents.on('did-fail-load', (_e, code, desc, url) => {
    if (code !== -3) showError('Could not open ' + url + ' (' + desc + '). Check your internet or run the installer again.');
  });

  // games open in their own app windows; other links open in your normal browser
  main.webContents.setWindowOpenHandler(({ url }) => {
    if (sameApp(url)) {
      return { action: 'allow', overrideBrowserWindowOptions: {
        width: 1280, height: 760, backgroundColor: '#000000', icon: ICON, autoHideMenuBar: true } };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });
  app.on('browser-window-created', (_e, w) => {
    w.removeMenu();
    // F12 opens the tools for fixing problems, Ctrl+R reloads
    w.webContents.on('before-input-event', (ev, input) => {
      if (input.type !== 'keyDown') return;
      if (input.key === 'F12' || (input.control && input.shift && input.key.toLowerCase() === 'i')) { w.webContents.toggleDevTools(); ev.preventDefault(); }
      if (input.control && !input.shift && input.key.toLowerCase() === 'r') { w.webContents.reload(); ev.preventDefault(); }
    });
  });
  main.on('closed', () => { main = null; app.quit(); });
}

function showError(msg) {
  const html = '<body style="background:#0c0814;color:#eaf3ec;font:18px system-ui;padding:40px"><h1 style="color:#a855f7">EMPOWER GAMES</h1><p>' +
    String(msg).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c])) + '</p></body>';
  main.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
}

/* ---------- updates from GitHub ---------- */
const isLocal = home && !/^https?:/.test(home);
const updFile = isLocal ? path.join(home, 'update.json') : '';
function readJSON(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch (e) { return d; } }
const DEFAULT_REPO = 'ivancluts1-jpg/ivan-launcher'; // everyone gets updates from here, nothing to set up
function updConf() { const c = readJSON(updFile, {}) || {}; return { repo: String(c.repo || DEFAULT_REPO).trim() || DEFAULT_REPO, branch: String(c.branch || 'main').trim() }; }
function localVersion() { return (readJSON(path.join(home, 'version.json'), {}) || {}).version || '0.0.0'; }
function newer(a, b) { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) { if ((x[i] || 0) > (y[i] || 0)) return true; if ((x[i] || 0) < (y[i] || 0)) return false; } return false; }
async function check() {
  const current = isLocal ? localVersion() : 'web';
  if (!isLocal) return { current, available: false, note: 'This app opens your website, so updates show up by themselves.' };
  const { repo, branch } = updConf();
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return { current, available: false, repo, note: 'No update place set yet.' };
  try {
    // ask GitHub directly first (sees a new push right away), then the normal file link
    let v = null;
    try { const a = await fetch(`https://api.github.com/repos/${repo}/contents/version.json?ref=${branch}&t=${Date.now()}`, { cache: 'no-store', headers: { accept: 'application/vnd.github.raw+json', 'user-agent': 'EMPOWER-GAMES' } });
      if (a.ok) v = JSON.parse((await a.text()).replace(/^\uFEFF/, '')); } catch (e) {}
    if (!v || !v.version) {
      const r = await fetch(`https://raw.githubusercontent.com/${repo}/${branch}/version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!r.ok) return { current, available: false, repo, error: 'Could not reach GitHub (' + r.status + ')' };
      v = await r.json();
    }
    return { current, latest: v.version, notes: '', available: newer(v.version, current), repo };
  } catch (e) { return { current, available: false, repo, error: 'Could not reach GitHub' }; }
}
const UPDATE_PS = `param($repo,$branch,$dest,$appDir)
$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
$t=Join-Path $env:TEMP 'empower-update'
if(Test-Path $t){Remove-Item $t -Recurse -Force}
New-Item -ItemType Directory $t | Out-Null
Invoke-WebRequest -UseBasicParsing "https://codeload.github.com/$repo/zip/refs/heads/$branch" -OutFile "$t\\u.zip"
Expand-Archive "$t\\u.zip" "$t\\x" -Force
$src=(Get-ChildItem "$t\\x" -Directory | Select-Object -First 1).FullName
robocopy "$src" "$dest" /E /NFL /NDL /NJH /NJS /NP | Out-Null
if($LASTEXITCODE -ge 8){ throw "copy failed $LASTEXITCODE" }
foreach($f in 'main.js','preload.js','package.json'){ $p=Join-Path $src "app\\empower.ico"; if(Test-Path $p){ Copy-Item $p (Join-Path $appDir 'icon.ico') -Force } $p=Join-Path $src "app\\shell\\$f"; if(Test-Path $p){ Copy-Item $p $appDir -Force } }
Remove-Item $t -Recurse -Force
exit 0
`;
function install() {
  return new Promise((resolve) => {
    const { repo, branch } = updConf();
    if (!isLocal || !repo) return resolve({ ok: false, error: 'No update place set yet.' });
    const ps = path.join(os.tmpdir(), 'empower-update.ps1');
    fs.writeFileSync(ps, UPDATE_PS);
    execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps, '-repo', repo, '-branch', branch, '-dest', home, '-appDir', __dirname],
      { windowsHide: true, timeout: 180000 }, (err, _out, errOut) => {
        if (err) return resolve({ ok: false, error: String(errOut || err.message).slice(0, 300) });
        resolve({ ok: true });
        setTimeout(() => { app.relaunch(); app.exit(0); }, 300);
      });
  });
}
ipcMain.handle('upd:check', () => check());
ipcMain.handle('upd:install', () => install());
ipcMain.handle('upd:setRepo', (_e, repo) => {
  if (!isLocal) return false;
  const r = String(repo || '').trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/$/, '');
  fs.writeFileSync(updFile, JSON.stringify({ repo: r, branch: updConf().branch || 'main' }, null, 2)); return true;
});
/* ---------- every TikTok gift, straight from TikTok (same names TikFinity sends) ---------- */
const GIFT_URLS = [
  'https://webcast.tiktok.com/webcast/gift/list/?aid=1988&app_name=tiktok_web&device_platform=web_pc&browser_language=en-US&region=US',
  'https://webcast.tiktok.com/webcast/gift/list/?aid=1988&app_name=tiktok_web&device_platform=web_pc'
];
async function giftList(force) {
  const cache = path.join(app.getPath('userData'), 'tiktok-gifts.json');
  const old = readJSON(cache, null);
  if (!force && old && old.gifts && old.gifts.length && Date.now() - old.t < 12 * 3600e3) return old;
  for (const url of GIFT_URLS) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', accept: 'application/json' } });
      if (!r.ok) continue;
      const j = await r.json(); const raw = (j && j.data && j.data.gifts) || [];
      const seen = new Set(), out = [];
      for (const g of raw) {
        const name = String(g.name || '').trim(), coins = +g.diamond_count || 0;
        if (!name || coins < 1 || /community|fan ?club/i.test(name)) continue;
        const pick = o => (o && o.url_list && o.url_list.find(u => /\.png|webp/.test(u))) || (o && o.url_list && o.url_list[0]) || '';
        const img = pick(g.image) || pick(g.icon);
        const key = name.toLowerCase() + '|' + coins; if (seen.has(key)) continue; seen.add(key);
        out.push({ id: String(g.id || ''), name, coins, img });
      }
      if (out.length < 20) continue;
      out.sort((a, b) => a.coins - b.coins || a.name.localeCompare(b.name));
      const c = { t: Date.now(), gifts: out };
      try { fs.writeFileSync(cache, JSON.stringify(c)); } catch (e) {}
      return c;
    } catch (e) {}
  }
  return old || { t: 0, gifts: [], error: 'Could not reach TikTok' };
}
ipcMain.handle('gifts:list', (_e, force) => giftList(!!force));
ipcMain.handle('app:restart', () => { app.relaunch(); app.exit(0); });
// sends commands into Minecraft through the TikFinity connector mod (ServerTap style API on 127.0.0.1:4567)
const MCPORT = 4567;
ipcMain.handle('mc:exec', (_e, cmds) => Promise.all([].concat(cmds || []).slice(0, 20).map(c => new Promise(res => {
  const http = require('http'); const body = 'command=' + encodeURIComponent(String(c));
  const rq = http.request({ host: '127.0.0.1', port: MCPORT, path: '/v1/server/exec', method: 'POST', timeout: 3000,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(body), 'key': 'change_me' } },
    r => { r.resume(); res(r.statusCode < 400); });
  rq.on('error', () => res(false)); rq.on('timeout', () => { rq.destroy(); res(false); }); rq.end(body);
}))).then(a => ({ ok: a.length > 0 && a.every(Boolean), sent: a.length })));
ipcMain.handle('mc:ping', () => new Promise(res => {
  const s = require('net').connect(MCPORT, '127.0.0.1'); const done = v => { try { s.destroy(); } catch (e) {} res(v); };
  s.setTimeout(800, () => done(false)); s.on('connect', () => done(true)); s.on('error', () => done(false));
}));
// installs a Minecraft map from the launcher folder (minecraft/<name>/setup.ps1)
ipcMain.handle('mc:install', (_e, which) => new Promise(res => {
  const name = String(which || 'empower-parkour').replace(/[^a-z0-9-]/gi, '');
  if (!home || /^https?:/.test(home)) return res({ ok: false, log: 'Open the EMPOWER GAMES app to install Minecraft maps.' });
  const ps = path.join(home, 'minecraft', name, 'setup.ps1');
  if (!fs.existsSync(ps)) return res({ ok: false, log: 'The installer is missing. Update EMPOWER GAMES and try again.' });
  execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps], { windowsHide: true, timeout: 10 * 60 * 1000, maxBuffer: 4 * 1024 * 1024 },
    (err, out, errOut) => res({ ok: !err, log: String(out || '') + (err && errOut ? '\n' + errOut : '') }));
}));
// the save gift's picture as a Minecraft font glyph, so the SAVE?! screen can show the gift logo
ipcMain.handle('mc:has', () => {
  const pf86 = process.env['ProgramFiles(x86)'] || '', pf = process.env.ProgramFiles || '';
  const spots = [path.join(process.env.APPDATA || '', '.minecraft', 'launcher_profiles.json'), path.join(process.env.APPDATA || '', '.minecraft', 'launcher_profiles_microsoft_store.json'),
    path.join(pf86, 'Minecraft Launcher', 'MinecraftLauncher.exe'), path.join(pf, 'Minecraft Launcher', 'MinecraftLauncher.exe'), 'C:\\XboxGames\\Minecraft Launcher\\Content\\Minecraft.exe'];
  return spots.some(f => { try { return f && fs.existsSync(f); } catch (e) { return false; } });
});
ipcMain.handle('mc:fetch', async (_e, url) => {
  try {
    if (!/^https:\/\//.test(String(url || ''))) return null;
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' } });
    if (!r.ok) return null;
    return Buffer.from(await r.arrayBuffer()).toString('base64');
  } catch (e) { return null; }
});
ipcMain.handle('mc:giftpack', (_e, png) => {
  try {
    const gd = path.join(process.env.APPDATA || app.getPath('appData'), '.minecraft', 'empower', 'parkour');
    const rp = path.join(gd, 'resourcepacks', 'EMPOWER-Parkour');
    const font = path.join(rp, 'assets', 'empower', 'font'), tex = path.join(rp, 'assets', 'empower', 'textures', 'font');
    fs.mkdirSync(font, { recursive: true }); fs.mkdirSync(tex, { recursive: true });
    fs.writeFileSync(path.join(rp, 'pack.mcmeta'), JSON.stringify({ pack: { description: 'EMPOWER Parkour gift logos', min_format: 69, max_format: 999 } }, null, 2));
    fs.writeFileSync(path.join(font, 'gift.json'), JSON.stringify({ providers: [{ type: 'bitmap', file: 'empower:font/savegift.png', ascent: 14, height: 18, chars: ['\uE000'] }] }, null, 2));
    const rows = Array(16).fill('\u0000'.repeat(16));
    rows[2] = '\u0000!"#$%&\'()*+,-./'; rows[3] = '0123456789:;<=>?'; rows[4] = '@ABCDEFGHIJKLMNO'; rows[5] = 'PQRSTUVWXYZ[\\]^_'; rows[6] = '`abcdefghijklmno'; rows[7] = 'pqrstuvwxyz{|}~\u0000';
    fs.writeFileSync(path.join(font, 'big.json'), JSON.stringify({ providers: [{ type: 'space', advances: { ' ': 7 } }, { type: 'bitmap', file: 'minecraft:font/ascii.png', ascent: 10, height: 12, chars: rows }] }, null, 2));
    fs.writeFileSync(path.join(font, 'huge.json'), JSON.stringify({ providers: [{ type: 'space', advances: { ' ': 24 } }, { type: 'bitmap', file: 'minecraft:font/ascii.png', ascent: 4, height: 48, chars: rows }] }, null, 2));
    // see-through boss bars, so only the big LEVEL text shows
    const bb = path.join(rp, 'assets', 'minecraft', 'textures', 'gui', 'sprites', 'boss_bar'); fs.mkdirSync(bb, { recursive: true });
    const clear = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4XmNgYGBgAAAABQABGWkDzwAAAABJRU5ErkJggg==', 'base64');
    for (const c of ['pink', 'blue', 'red', 'green', 'yellow', 'purple', 'white', 'notched_6', 'notched_10', 'notched_12', 'notched_20'])
      for (const k of ['background', 'progress']) fs.writeFileSync(path.join(bb, c + '_' + k + '.png'), clear);
    fs.writeFileSync(path.join(tex, 'savegift.png'), Buffer.from(String(png || ''), 'base64'));
    const opt = path.join(gd, 'options.txt'), id = 'file/EMPOWER-Parkour';
    let lines = fs.existsSync(opt) ? fs.readFileSync(opt, 'utf8').split(/\r?\n/) : [];
    const i = lines.findIndex(l => l.startsWith('resourcePacks:'));
    let packs = ['vanilla'];
    if (i >= 0) { try { packs = JSON.parse(lines[i].slice(14)); } catch (e) {} }
    if (!packs.includes(id)) packs.push(id);
    const line = 'resourcePacks:' + JSON.stringify(packs);
    if (i >= 0) lines[i] = line; else lines.unshift(line);
    fs.writeFileSync(opt, lines.filter((l, k) => l || k < lines.length - 1).join('\n') + '\n');
    return true;
  } catch (e) { return false; }
});
async function autoCheck() {
  const info = await check();
  if (info.available && main) main.webContents.send('upd:available', info);
}

function renameIcons() {
  if (!isLocal || process.platform !== 'win32') return;
  const flag = path.join(app.getPath('userData'), 'icons-empower-hq.done');
  if (fs.existsSync(flag)) return;
  const ico = path.join(home, 'app', 'empower.ico').replace(/'/g, "''");
  const ps = `$ErrorActionPreference='SilentlyContinue'; $sh=New-Object -ComObject WScript.Shell
foreach($p in @([Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Programs'))){
  $n=Join-Path $p 'EMPOWER GAMES.lnk'
  foreach($oldName in @('IVAN LAUNCHER.lnk','Ivan Only.lnk')){ $o=Join-Path $p $oldName
    if(Test-Path $o){ if(-not (Test-Path $n)){ $a=$sh.CreateShortcut($o); $x=$sh.CreateShortcut($n); $x.TargetPath=$a.TargetPath; $x.Arguments=$a.Arguments; $x.WorkingDirectory=$a.WorkingDirectory; $x.Save() }; Remove-Item $o -Force } }
  if(Test-Path $n){ $x=$sh.CreateShortcut($n); $x.IconLocation='${ico},0'; $x.Description='EMPOWER GAMES for TikTok LIVE'; $x.Save() } }
$t=Join-Path $env:APPDATA 'Microsoft\\Internet Explorer\\Quick Launch\\User Pinned\\TaskBar'
Get-ChildItem $t -Filter *.lnk | ForEach-Object { $l=$sh.CreateShortcut($_.FullName); if(($l.TargetPath -like '*IvanLauncher*') -or ($l.TargetPath -like '*EmpowerGames*')){ $l.IconLocation='${ico},0'; $l.Save() } }
ie4uinit.exe -show`;
  const f = path.join(os.tmpdir(), 'empower-icons.ps1'); fs.writeFileSync(f, ps);
  execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', f], { windowsHide: true }, () => { try { fs.writeFileSync(flag, '1'); } catch (e) {} });
}

/* ---------- old installs: rename IVAN LAUNCHER to EMPOWER GAMES (folder, program, shortcuts) ---------- */
function migrateName() {
  if (process.platform !== 'win32' || !isLocal) return false;
  const exe = process.execPath, base = path.basename(exe);
  const oldPlace = /\\IvanLauncher\\/i.test(exe), oldExe = /^IVAN LAUNCHER\.exe$/i.test(base);
  if (!oldPlace && !oldExe) return false;
  if (!/\\runtime\\/i.test(exe)) return false;                 // only the installed app, never a test copy
  const tries = path.join(app.getPath('userData'), 'rename-tries-2.txt');
  let n = 0; try { n = +fs.readFileSync(tries, 'utf8') || 0; } catch (e) {}
  if (n >= 2) return false;                                      // tried twice already, just run as is
  try { fs.writeFileSync(tries, String(n + 1)); } catch (e) {}
  const q = v => "'" + String(v).replace(/'/g, "''") + "'";
  const args = process.argv.slice(1).map(a => '"' + a.replace(/"/g, '\\"') + '"').join(' ');
  const ico = path.join(home, 'app', 'empower.ico');
  const ps = `$ErrorActionPreference='SilentlyContinue'
Set-Location $env:TEMP
$me=${process.pid}
for($i=0;$i -lt 60;$i++){ if(-not (Get-Process -Id $me -ErrorAction SilentlyContinue)){break}; Start-Sleep -Milliseconds 250 }
Get-Process -Name 'IVAN LAUNCHER' -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep -Milliseconds 700
$oldRoot=Join-Path $env:LOCALAPPDATA 'IvanLauncher'; $newRoot=Join-Path $env:LOCALAPPDATA 'EmpowerGames'
$root=Split-Path -Parent (Split-Path -Parent ${q(exe)})
if(($root -ieq $oldRoot) -and -not (Test-Path $newRoot)){ try{ Move-Item -LiteralPath $oldRoot -Destination $newRoot -ErrorAction Stop; $root=$newRoot }catch{} }
$run=Join-Path $root 'runtime'; $ie=Join-Path $run 'IVAN LAUNCHER.exe'; $ne=Join-Path $run 'EMPOWER GAMES.exe'
if((Test-Path $ie) -and -not (Test-Path $ne)){ Rename-Item -LiteralPath $ie -NewName 'EMPOWER GAMES.exe' }
if(-not (Test-Path $ne)){ $ne=$ie }
$rc=Join-Path $root 'rcedit.exe'
if(Test-Path $rc){ & $rc $ne --set-icon ${q(ico)} --set-version-string 'ProductName' 'EMPOWER GAMES' --set-version-string 'FileDescription' 'EMPOWER GAMES' --set-version-string 'CompanyName' 'EMPOWER' --set-version-string 'InternalName' 'EMPOWER GAMES' --set-version-string 'OriginalFilename' 'EMPOWER GAMES.exe' }
$sh=New-Object -ComObject WScript.Shell
$dirs=@([Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Programs'),(Join-Path $env:APPDATA 'Microsoft\\Internet Explorer\\Quick Launch\\User Pinned\\TaskBar'))
foreach($d in $dirs){ if(-not (Test-Path $d)){continue}
  Get-ChildItem $d -Filter *.lnk | ForEach-Object { $l=$sh.CreateShortcut($_.FullName)
    if(($l.TargetPath -like '*IvanLauncher*') -or ($l.TargetPath -like '*IVAN LAUNCHER*')){ $l.TargetPath=$ne; $l.WorkingDirectory=$run; $l.IconLocation=${q(ico)}+',0'; $l.Description='EMPOWER GAMES for TikTok LIVE'; $l.Save()
      if($_.Name -like 'IVAN LAUNCHER*'){ $nn=Join-Path $d 'EMPOWER GAMES.lnk'; if(Test-Path $nn){ Remove-Item $_.FullName -Force } else { Rename-Item $_.FullName 'EMPOWER GAMES.lnk' } } } } }
ie4uinit.exe -show
Start-Process -FilePath $ne -ArgumentList ${q(args)}`;
  const f = path.join(os.tmpdir(), 'empower-rename.ps1');
  try { fs.writeFileSync(f, ps); } catch (e) { return false; }
  try { spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', f], { detached: true, stdio: 'ignore', windowsHide: true, cwd: os.tmpdir() }).unref(); }
  catch (e) { return false; }
  return true;
}

app.whenReady().then(() => { if (migrateName()) { app.exit(0); return; } renameIcons(); create(); setTimeout(autoCheck, 6000); setInterval(autoCheck, 10 * 60 * 1000); });
app.on('window-all-closed', () => app.quit());
