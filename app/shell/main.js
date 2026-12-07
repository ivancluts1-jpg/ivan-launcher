// IVAN LAUNCHER desktop app. This opens your launcher in its own window.
const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const fs = require('fs');

app.setAppUserModelId('IvanLauncher');
app.setName('IVAN LAUNCHER');

// where the launcher files are: from the shortcut (--home=...) or from config.json
let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8').replace(/^\uFEFF/, '')); } catch (e) {}
const argHome = (process.argv.find(a => a.startsWith('--home=')) || '').slice(7).replace(/^"|"$/g, '');
const home = (argHome || cfg.home || '').trim();
const ICON = path.join(__dirname, 'icon.ico');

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
    backgroundColor: '#0b100e', title: 'IVAN LAUNCHER', icon: ICON, autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  main.removeMenu();
  const page = /^https?:/.test(home) ? home : path.join(home, 'index.html');
  if (!/^https?:/.test(home) && (!home || !fs.existsSync(page))) {
    showError('Could not find the launcher files at: ' + (page || '(nothing)') + '. Run Install IVAN LAUNCHER.bat again from your IVAN LAUNCHER folder.');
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
  const html = '<body style="background:#0b100e;color:#eaf3ec;font:18px system-ui;padding:40px"><h1 style="color:#a6f04a">IVAN LAUNCHER</h1><p>' +
    String(msg).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c])) + '</p></body>';
  main.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
}

app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
