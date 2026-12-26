const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tool', {
  count: (allowed) => ipcRenderer.invoke('count', allowed),
  put: (name) => ipcRenderer.invoke('put', name),
  shoot: () => ipcRenderer.invoke('shoot'),
  save: (name, bytes) => ipcRenderer.invoke('save', name, bytes),
  log: (text) => ipcRenderer.send('log', text),
  done: () => ipcRenderer.send('done'),
});
