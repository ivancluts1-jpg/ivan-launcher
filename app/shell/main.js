// IVAN LAUNCHER desktop app. This opens your launcher in its own window.
const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const fs = require('fs');

app.setAppUserModelId('IvanLauncher');
app.setName('IVAN LAUNCHER');

let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8')); } catch (e) {}
const home = cfg.home || '';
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
  if (/^https?:/.test(home)) main.loadURL(home);
  else main.loadFile(path.join(home, 'index.html'));

  // games open in their own app windows; other links open in your normal browser
  main.webContents.setWindowOpenHandler(({ url }) => {
    if (sameApp(url)) {
      return { action: 'allow', overrideBrowserWindowOptions: {
        width: 1280, height: 760, backgroundColor: '#000000', icon: ICON, autoHideMenuBar: true } };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });
  app.on('browser-window-created', (_e, w) => w.removeMenu());
  main.on('closed', () => { main = null; app.quit(); });
}

app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
