// The page can use these two functions and nothing else. It never gets to pass in a folder or file path.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('court', {
  collectEvidence: (allowed) => ipcRenderer.invoke('collect-evidence', {
    desktop: allowed?.desktop === true,
    downloads: allowed?.downloads === true,
    uptime: allowed?.uptime === true,
  }),
  saveImage: (png) => ipcRenderer.invoke('save-image', png),
});
