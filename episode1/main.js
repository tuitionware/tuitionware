// Where the app starts. Opens one small transparent window in the corner and blocks everything the app must not do.
// Only evidence.js counts files.

const { app, BrowserWindow, Menu, ipcMain, protocol, screen, session } = require('electron');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { collectEvidence } = require('./evidence.js');
const { saveImage } = require('./save-image.js');

// These are the only files the page can load. All of them ship inside the app.
const HOME = 'app://court/';
const UI_FILES = {
  'index.html': 'text/html; charset=utf-8',
  'style.css': 'text/css; charset=utf-8',
  'app.js': 'text/javascript; charset=utf-8',
  'trial.js': 'text/javascript; charset=utf-8',
  'sound.js': 'text/javascript; charset=utf-8',
  'picture.js': 'text/javascript; charset=utf-8',
  'judge-guilty.svg': 'image/svg+xml; charset=utf-8',
  'judge-innocent.svg': 'image/svg+xml; charset=utf-8',
  'charges.json': 'application/json; charset=utf-8',
  'lines.json': 'application/json; charset=utf-8',
};
const CSP = "default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'";

// Turn off the things Chromium does online by itself in the background.
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
app.commandLine.appendSwitch('no-proxy-server'); // also stops it from looking for a proxy on the local network at startup

// With graphics acceleration on, Electron leaves megabytes of cache on disk. One small judge doesn't need it.
app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

async function serveUiFile(request) {
  const name = request.url.slice(HOME.length);
  if (!request.url.startsWith(HOME) || !Object.hasOwn(UI_FILES, name)) {
    return new Response('Not found', { status: 404 });
  }
  const body = await readFile(path.join(__dirname, 'ui', name));
  return new Response(body, {
    headers: { 'Content-Type': UI_FILES[name], 'Content-Security-Policy': CSP },
  });
}

function lockDown(ses) {
  ses.protocol.handle('app', serveUiFile);
  // Cancel every request that isn't for a file inside the app.
  ses.webRequest.onBeforeRequest((details, done) => {
    done({ cancel: !details.url.startsWith(HOME) });
  });
  ses.setPermissionRequestHandler((_page, _permission, answer) => answer(false));
  ses.setPermissionCheckHandler(() => false);
  ses.setSpellCheckerEnabled(false);
  ses.on('will-download', (event) => event.preventDefault());
}

app.on('web-contents-created', (_event, page) => {
  page.setWindowOpenHandler(() => ({ action: 'deny' }));
  page.on('will-navigate', (event) => event.preventDefault());
  page.on('will-attach-webview', (event) => event.preventDefault());
});

const isOurs = (event) => event.senderFrame?.url.startsWith(HOME) === true;

ipcMain.handle('save-image', (event, png) => {
  if (!isOurs(event)) return 'failed';
  return saveImage(BrowserWindow.fromWebContents(event.sender), png);
});

// Counts only when our own page asks, and returns only numbers.
ipcMain.handle('collect-evidence', (event, allowed) => {
  if (!isOurs(event)) return {};
  // These two folders are the only ones the app can look at. Windows tells us where they are.
  const folders = { desktop: app.getPath('desktop'), downloads: app.getPath('downloads') };
  return collectEvidence(folders, allowed);
});

// Window size while the judge sleeps, and the largest it gets when he talks (keep in step with SIZES in ui/app.js)
const SMALL = { width: 170, height: 170 };
const BIGGEST = { width: 360, height: 600 };

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// The page can only ask to be resized or moved. The real position is decided here.
// The bottom corner stays put so the judge doesn't jump, and the window never leaves the screen.
function placeWindow(win, wanted) {
  const now = win.getBounds();
  const area = screen.getDisplayMatching(now).workArea;
  const width = clamp(Math.round(wanted.width), SMALL.width, BIGGEST.width);
  const height = clamp(Math.round(wanted.height), SMALL.height, Math.min(BIGGEST.height, area.height));
  const resizing = width !== now.width || height !== now.height;
  const onLeft = now.x + now.width / 2 < area.x + area.width / 2;

  let { x, y } = wanted;
  if (resizing) {
    x = onLeft ? now.x : now.x + now.width - width;
    y = now.y + now.height - height;
  }
  win.setBounds({
    x: clamp(Math.round(x), area.x, area.x + area.width - width),
    y: clamp(Math.round(y), area.y, area.y + area.height - height),
    width,
    height,
  });
}

function openCourt() {
  // A session whose name doesn't start with "persist:" lives in memory and is not saved to disk.
  const ses = session.fromPartition('court');
  lockDown(ses);
  Menu.setApplicationMenu(null);

  const { workArea } = screen.getPrimaryDisplay();
  const win = new BrowserWindow({
    ...SMALL,
    x: workArea.x + workArea.width - SMALL.width - 16,
    y: workArea.y + workArea.height - SMALL.height,
    title: 'YOUR COMPUTER IS SUING YOU',
    // The window is transparent. It never captures or reads what is behind it.
    transparent: true,
    backgroundColor: '#00000000',
    frame: false,
    hasShadow: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    webPreferences: {
      session: ses,
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });
  win.webContents.on('content-bounds-updated', (event, wanted) => {
    event.preventDefault();
    placeWindow(win, wanted);
  });
  // Come back into view if a monitor is unplugged or the resolution changes.
  const comeBack = () => placeWindow(win, win.getBounds());
  screen.on('display-removed', comeBack);
  screen.on('display-metrics-changed', comeBack);
  // Opening the app twice brings the same judge forward instead of adding another.
  app.on('second-instance', () => {
    if (win.isMinimized()) win.restore();
    win.focus();
  });
  win.loadURL(HOME + 'index.html');
}

if (app.requestSingleInstanceLock()) app.whenReady().then(openCourt);
else app.quit();

app.on('window-all-closed', () => app.quit());
