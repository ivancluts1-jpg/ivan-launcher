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
  mcExec: (cmds) => ipcRenderer.invoke('mc:exec', cmds),
  mcFetch: (url) => ipcRenderer.invoke('mc:fetch', url),
  mcGiftPack: (png) => ipcRenderer.invoke('mc:giftpack', png),
  mcHas: () => ipcRenderer.invoke('mc:has'),
  mcPing: () => ipcRenderer.invoke('mc:ping'),
  onUpdate: (cb) => ipcRenderer.on('upd:available', (_e, info) => cb(info))
});
