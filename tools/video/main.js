// Makes the Episode 1 video. A tool, not part of the app.
// It runs the app's real page and real counting code on a few pretend files, one frame at a time.
// Run: episode1/node_modules/electron/dist/electron.exe tools/video   -> dist/episode1-video.mp4
// Add the word sound at the end to change only the sound (a few seconds).
const { app, BrowserWindow, ipcMain, protocol } = require('electron');
const { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const UI = path.join(ROOT, 'episode1', 'ui');
const { collectEvidence } = require(path.join(ROOT, 'episode1', 'evidence.js'));
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', bin: 'application/octet-stream', ogg: 'audio/ogg' };

// Windows can't delete the last run's temporary folder while it is in use, so clear it now.
for (const name of readdirSync(os.tmpdir())) {
  if (/^pretend-\w{6}$/.test(name)) rmSync(path.join(os.tmpdir(), name), { recursive: true, force: true });
}
const temp = mkdtempSync(path.join(os.tmpdir(), 'pretend-'));
const folders = { desktop: path.join(temp, 'Desktop'), downloads: path.join(temp, 'Downloads') };
mkdirSync(folders.desktop);
mkdirSync(folders.downloads);

app.setPath('userData', path.join(temp, 'engine'));
app.commandLine.appendSwitch('force-device-scale-factor', '1');
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
protocol.registerSchemesAsPrivileged([
  { scheme: 'video', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

function serve(request) {
  const [folder, name] = new URL(request.url).pathname.slice(1).split('/');
  let body = readFileSync(path.join({ app: UI, dist: path.join(ROOT, 'dist') }[folder] ?? __dirname, path.basename(name)));
  // The app's page gets a clock we control, and its sounds are written down instead of played.
  if (folder === 'app' && name === 'index.html') {
    body = body.toString().replace('<script type="module"', '<script src="/stage/clock.js"></script>\n<script type="module"');
  }
  if (folder === 'app' && name === 'sound.js') {
    body = body.toString().replace('if (muted) return;', 'window.heard(name); return;');
  }
  return new Response(body, { headers: { 'Content-Type': `${TYPES[name.split('.').pop()]}; charset=utf-8` } });
}

ipcMain.handle('count', (_event, allowed) => collectEvidence(folders, allowed));
ipcMain.handle('put', (_event, name) => writeFileSync(path.join(folders.desktop, path.basename(name)), 'pretend'));
ipcMain.handle('shoot', async (event) => {
  const { data } = await event.sender.debugger.sendCommand('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
  return Buffer.from(data, 'base64');
});
ipcMain.handle('save', (_event, name, bytes) => {
  const file = path.join(ROOT, 'dist', path.basename(name));
  writeFileSync(file, bytes);
  console.log('Made', file, bytes.length);
});
ipcMain.on('log', (_event, text) => console.log(text));
ipcMain.on('done', () => app.quit());

app.whenReady().then(async () => {
  protocol.handle('video', serve);
  const win = new BrowserWindow({
    show: false,
    width: 1080,
    height: 1920,
    webPreferences: { offscreen: true, preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false },
  });
  win.webContents.on('console-message', (details) => console.log(details.level, details.message));
  win.webContents.debugger.attach();
  const size = { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false };
  await win.loadURL('video://x/stage/stage.html' + (process.argv.includes('sound') ? '#sound' : ''));
  await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride', size);
  await win.webContents.debugger.sendCommand('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  win.webContents.executeJavaScript('window.makeVideo()');
});
app.on('window-all-closed', () => app.quit());
app.on('quit', () => { try { rmSync(temp, { recursive: true, force: true }); } catch { /* Windows cleans temp later */ } });
