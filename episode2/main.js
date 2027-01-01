// Where the app starts. Opens one transparent window and blocks everything the app must not do.
// It never looks at files, the screen or the keyboard. Only two files write anything:
// clock.js (the age of the world) and save-image.js (a photo, when you ask for it).

const { app, BrowserWindow, Menu, ipcMain, protocol, screen, session } = require('electron');
const { existsSync } = require('node:fs');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { startClock } = require('./clock.js');
const { saveImage } = require('./save-image.js');

// npm run demo: a fast world to look around in, with keys to jump through time. Nothing is saved.
const DEMO = process.argv.includes('--demo');

// These are the only files the page can load. All of them ship inside the app.
const HOME = 'app://island/';
const SCRIPT = 'text/javascript; charset=utf-8';
const UI = path.join(__dirname, 'ui');
// The paid version has a folder with extra people in it. It is not in the public code.
const PAID = path.join(__dirname, 'paid');
const IS_PAID = existsSync(path.join(PAID, 'extras.js'));
const THREE = app.isPackaged ? path.join(__dirname, 'three') : path.join(__dirname, 'node_modules', 'three', 'build');
const UI_FILES = {
  'index.html': [UI, 'text/html; charset=utf-8'],
  'style.css': [UI, 'text/css; charset=utf-8'],
  'fonts/fredoka.woff2': [UI, 'font/woff2'],
  'app.js': [UI, SCRIPT],
  'kit.js': [UI, SCRIPT],
  'buildings.js': [UI, SCRIPT],
  'history.js': [UI, SCRIPT],
  'troubles.js': [UI, SCRIPT],
  'climate.js': [UI, SCRIPT],
  'calendar.js': [UI, SCRIPT],
  'sky.js': [UI, SCRIPT],
  'life.js': [UI, SCRIPT],
  'sound.js': [UI, SCRIPT],
  'gags.js': [UI, SCRIPT],
  'hand.js': [UI, SCRIPT],
  'day.js': [UI, SCRIPT],
  'friend.js': [UI, SCRIPT],
  'opening.js': [UI, SCRIPT],
  'moments.js': [UI, SCRIPT],
  'creatures.js': [UI, SCRIPT],
  'things.js': [UI, SCRIPT],
  'props.js': [UI, SCRIPT],
  'homes.js': [UI, SCRIPT],
  'works.js': [UI, SCRIPT],
  'modern.js': [UI, SCRIPT],
  'food.js': [UI, SCRIPT],
  'village.js': [UI, SCRIPT],
  'weather.js': [UI, SCRIPT],
  'festive.js': [UI, SCRIPT],
  'antics.js': [UI, SCRIPT],
  'toys.js': [UI, SCRIPT],
  'ground.js': [UI, SCRIPT],
  'treats.js': [UI, SCRIPT],
  'snow.js': [UI, SCRIPT],
  'repair.js': [UI, SCRIPT],
  'landmarks.js': [UI, SCRIPT],
  'heaven.js': [UI, SCRIPT],
  'oldtown.js': [UI, SCRIPT],
  'skyline.js': [UI, SCRIPT],
  'album.js': [UI, SCRIPT],
  'diary.js': [UI, SCRIPT],
  'visitors.js': [UI, SCRIPT],
  'reveal.js': [UI, SCRIPT],
  'plan.js': [UI, SCRIPT],
  'choices.js': [UI, SCRIPT],
  'peek.js': [UI, SCRIPT],
  'quality.js': [UI, SCRIPT],
  'resting.js': [UI, SCRIPT],
  'menu.js': [UI, SCRIPT],
  'person.js': [UI, SCRIPT], 'sculpt.js': [UI, SCRIPT], 'beaver.js': [UI, SCRIPT],
  'world.js': [UI, SCRIPT],
  'builder.js': [UI, SCRIPT], 'hats.js': [UI, SCRIPT],
  'extras.js': [IS_PAID ? PAID : UI, SCRIPT],
  'lines.json': [UI, 'application/json; charset=utf-8'],
  'three.module.js': [THREE, SCRIPT],
  'three.core.js': [THREE, SCRIPT],
};
for (const name of ['wood', 'stone', 'metal', 'bark', 'meow', 'rooster', 'thunder', 'firework', 'bell', 'fire', 'rain', 'wind', 'birds', 'crickets', 'waves', 'traffic', 'fart', 'ouch', 'squeak', 'snore', 'ufo', 'baa']) {
  UI_FILES[`sounds/${name}.wav`] = [UI, 'audio/wav'];
}
const CSP = "default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'";

// Turn off the things Chromium does online by itself in the background.
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
app.commandLine.appendSwitch('no-proxy-server'); // also stops it from looking for a proxy on the local network at startup
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache'); // 3D needs the graphics card, but not a cache on disk

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

async function serveUiFile(request) {
  const name = request.url.slice(HOME.length);
  if (!request.url.startsWith(HOME) || !Object.hasOwn(UI_FILES, name)) {
    return new Response('Not found', { status: 404 });
  }
  const [folder, type] = UI_FILES[name];
  const body = await readFile(path.join(folder, name));
  return new Response(body, { headers: { 'Content-Type': type, 'Content-Security-Policy': CSP } });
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

const SIZE = 600;
const PEEK = { width: 92, height: 104 }; // when he hides at the edge of the screen
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

let tuckedFrom = null; // where the island was before he hid

function monitorAt(win, x, y) {
  const { width, height } = win.getBounds();
  return screen.getDisplayNearestPoint({ x: Math.round(x + width / 2), y: Math.round(y + height / 2) });
}

// The page can only ask to be moved. The window never leaves the screen, and it has two sizes: the island,
// or only his head at the left or right edge. On a very small screen the whole island is drawn smaller.
// With more than one monitor it goes to the one its middle is on.
function placeWindow(win, { x, y }, display = monitorAt(win, x, y)) {
  const area = display.workArea;
  if (tuckedFrom) {
    const left = x + PEEK.width / 2 < area.x + area.width / 2;
    win.webContents.setZoomFactor(1);
    win.setBounds({ x: left ? area.x : area.x + area.width - PEEK.width, y: clamp(Math.round(y), area.y, area.y + area.height - PEEK.height), ...PEEK });
    return;
  }
  const size = Math.min(SIZE, area.width, area.height);
  win.webContents.setZoomFactor(size / SIZE);
  win.setBounds({
    x: clamp(Math.round(x), area.x, area.x + area.width - size),
    y: clamp(Math.round(y), area.y, area.y + area.height - size),
    width: size,
    height: size,
  });
}

function tuck(win, hide) {
  if (hide === Boolean(tuckedFrom)) return;
  const from = win.getBounds();
  const target = hide ? { x: from.x + (SIZE - PEEK.width) / 2, y: from.y + (SIZE - PEEK.height) / 2 } : tuckedFrom;
  tuckedFrom = hide ? from : null;
  // Only the little head stays above other windows, or nobody would ever find it again.
  win.setAlwaysOnTop(hide);
  placeWindow(win, target, screen.getDisplayMatching(from)); // he comes out on the monitor his head is on
}

function discoverIsland() {
  const clock = startClock(DEMO ? null : path.join(app.getPath('userData'), 'civilization'));
  app.on('will-quit', () => {
    clock.save();
    // The window is gone, but Windows can need seconds to clear up the rest. Until then nobody could open him again.
    app.releaseSingleInstanceLock();
  });

  // A session whose name doesn't start with "persist:" lives in memory and is not saved to disk.
  const ses = session.fromPartition('island');
  lockDown(ses);
  // A Mac needs a menu for Command+Q. Windows doesn't.
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }]) : null);

  const { workArea } = screen.getPrimaryDisplay();
  const win = new BrowserWindow({
    width: SIZE,
    height: SIZE,
    x: workArea.x + workArea.width - SIZE,
    y: workArea.y + workArea.height - SIZE,
    title: 'SOMEONE LIVES ON YOUR DESKTOP',
    // The window is transparent. It never captures or reads what is behind it.
    // Other windows can cover it, and then it stops drawing. The clock keeps going.
    transparent: true,
    backgroundColor: '#00000000',
    frame: false,
    hasShadow: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    webPreferences: {
      session: ses,
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });

  // Next time he is where the user left him. Hiding at the edge of the screen doesn't count.
  const remember = () => { if (!tuckedFrom) { const { x, y } = win.getBounds(); clock.setPlace(x, y); } };
  const corner = win.getPosition();
  const goBack = () => { const [x, y] = tuckedFrom ? win.getPosition() : clock.place ?? corner; placeWindow(win, { x, y }); };
  goBack();

  ipcMain.handle('clock', (event) => (isOurs(event) ? { ...clock.state(), demo: DEMO } : null));
  ipcMain.handle('speed', (event, speed) => { if (isOurs(event)) clock.setSpeed(speed); });
  ipcMain.handle('who', (event, who) => { if (isOurs(event) && IS_PAID) clock.setWho(who); });
  ipcMain.handle('found', (event, found) => { if (isOurs(event)) clock.setFound(found); });
  ipcMain.handle('answers', (event, answers) => { if (isOurs(event)) clock.setAnswers(answers); });
  ipcMain.handle('plans', (event, plans) => { if (isOurs(event)) clock.setPlans(plans); });
  ipcMain.handle('heart', (event, heart) => { if (isOurs(event)) clock.setHeart(heart); });
  ipcMain.handle('save-image', (event, png) => (isOurs(event) ? saveImage(win, png) : 'failed'));
  ipcMain.handle('sound', (event, sound) => { if (isOurs(event)) clock.setSound(sound); });
  ipcMain.handle('tuck', (event, hide) => { if (isOurs(event)) { tuck(win, hide === true); remember(); } });
  // When the user helps him, he gets a little ahead.
  ipcMain.handle('help', (event, minutes) => { if (isOurs(event)) clock.skip(minutes); });
  // Clicks on the empty part of the window go to whatever is behind it.
  ipcMain.on('solid', (event, solid) => {
    if (isOurs(event)) win.setIgnoreMouseEvents(solid !== true, { forward: true });
  });

  win.webContents.on('content-bounds-updated', (event) => {
    event.preventDefault(); // it has to ask, see below
  });
  // Carried by the mouse. The browser's own moveTo() can't leave the monitor it is on.
  ipcMain.on('move', (event, x, y) => {
    if (!isOurs(event) || !(Math.abs(x) < 1e6 && Math.abs(y) < 1e6)) return;
    placeWindow(win, { x, y });
    remember();
  });
  // Come back into view if a monitor is unplugged or the resolution changes.
  // And go back to where he was when it returns, for example after a game that changed it.
  screen.on('display-removed', goBack);
  screen.on('display-metrics-changed', goBack);
  screen.on('display-added', goBack);
  // Opening the app twice brings the same island forward instead of adding another.
  app.on('second-instance', () => {
    if (win.isMinimized()) win.restore();
    win.webContents.send('come-back');
    win.focus();
  });
  // Windows is shutting down. It doesn't wait for a normal goodbye.
  win.on('session-end', () => clock.save());
  // If the drawing part crashes, start it again. The window is transparent, so nobody could see or close an empty one.
  // If it keeps crashing, close the app.
  const crashes = [];
  win.webContents.on('render-process-gone', (_event, { reason }) => {
    if (reason === 'clean-exit') return;
    crashes.push(performance.now());
    if (crashes.length > 3 && crashes.at(-1) - crashes.at(-4) < 60000) { app.quit(); return; }
    tuck(win, false);
    win.setIgnoreMouseEvents(false);
    win.loadURL(HOME + 'index.html');
  });
  win.webContents.on('did-finish-load', () => placeWindow(win, win.getBounds())); // the right size for this screen
  win.loadURL(HOME + 'index.html');
}

if (app.requestSingleInstanceLock()) app.whenReady().then(discoverIsland);
else app.quit();

app.on('window-all-closed', () => app.quit());
