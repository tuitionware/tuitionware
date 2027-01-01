// The page can use these functions and nothing else.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('island', {
  clock: () => ipcRenderer.invoke('clock'),
  help: (minutes) => ipcRenderer.invoke('help', Number(minutes)),
  setSpeed: (speed) => ipcRenderer.invoke('speed', Number(speed)),
  setWho: (who) => ipcRenderer.invoke('who', Number(who)),
  setSound: (sound) => ipcRenderer.invoke('sound', Number(sound)),
  setFound: (found) => ipcRenderer.invoke('found', String(found)),
  setAnswers: (answers) => ipcRenderer.invoke('answers', String(answers)),
  setPlans: (plans) => ipcRenderer.invoke('plans', String(plans)),
  setHeart: (heart) => ipcRenderer.invoke('heart', Number(heart)),
  saveImage: (png) => ipcRenderer.invoke('save-image', png),
  tuck: (hide) => ipcRenderer.invoke('tuck', hide === true),
  onComeBack: (then) => { ipcRenderer.on('come-back', () => then()); },
  move: (x, y) => ipcRenderer.send('move', Number(x), Number(y)),
  setSolid: (solid) => ipcRenderer.send('solid', solid === true),
});
