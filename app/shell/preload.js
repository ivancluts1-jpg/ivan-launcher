// lets the launcher page ask the app to check for updates and restart
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ivanApp', {
  isApp: true,
  check: () => ipcRenderer.invoke('upd:check'),
  install: () => ipcRenderer.invoke('upd:install'),
  setRepo: (repo) => ipcRenderer.invoke('upd:setRepo', repo),
  restart: () => ipcRenderer.invoke('app:restart'),
  gifts: (force) => ipcRenderer.invoke('gifts:list', force),
  mcInstall: (which) => ipcRenderer.invoke('mc:install', which),
  onUpdate: (cb) => ipcRenderer.on('upd:available', (_e, info) => cb(info))
});
