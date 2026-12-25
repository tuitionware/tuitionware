// Counts files. This is the only file that can look at the user's folders.
// It sees names, sizes and modified dates only. It never opens a file or goes into a subfolder.
// Names are used for counting and then thrown away. Only numbers leave this file.

const { lstat, readdir } = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

const DAY = 24 * 60 * 60 * 1000;
const GB = 1024 ** 3;
const COUNT_AGAIN_AFTER = 10 * 60 * 1000;

const NOT_THEIRS = /^(desktop\.ini|thumbs\.db)$/i; // files Windows makes by itself
const STILL_DOWNLOADING = /\.(crdownload|part|partial|download|tmp)$/i;

const NAMES = {
  finalNames: /(?<![a-z])final(?![a-z])/i,
  copies: /(?<![a-z])copy(?![a-z])|복사본|\(\d{1,2}\)(?=\.[^.]+$|$)/i,
  untitled: /untitled|^new(?![a-z])/i,
  screenshots: /screen ?shot|스크린샷/i,
};
const TYPES = {
  installers: /\.(exe|msi|msix)$/i,
  archives: /\.(zip|rar|7z|tar|gz|tgz)$/i,
  pdfs: /\.pdf$/i,
};

const countNames = (items, pattern) => items.filter((item) => pattern.test(item.name)).length;

// Looks at the top level of a folder only. Returns null if it can't be read.
async function listTopLevel(folder) {
  let entries;
  try {
    entries = await readdir(folder, { withFileTypes: true });
  } catch {
    return null;
  }
  const items = [];
  for (const entry of entries) {
    if (NOT_THEIRS.test(entry.name) || STILL_DOWNLOADING.test(entry.name)) continue;
    const item = { name: entry.name, isFile: entry.isFile(), size: 0, modified: null };
    if (item.isFile) {
      try {
        const info = await lstat(path.join(folder, entry.name));
        item.size = info.size;
        item.modified = info.mtimeMs;
      } catch {
        continue; // the file disappeared while we were counting
      }
    }
    items.push(item);
  }
  return items;
}

// Turns the lists into numbers. A folder that is null was not allowed or not readable, so its numbers are left out.
function summarize({ desktop, downloads }, now) {
  const numbers = {};
  if (desktop) numbers.desktopCount = desktop.length;
  if (downloads) {
    const files = downloads.filter((item) => item.isFile);
    const ages = files.map((file) => Math.max(0, now - file.modified) / DAY);
    numbers.downloadsCount = files.length;
    numbers.downloadsOverYear = ages.filter((days) => days > 365).length;
    numbers.downloadsOldestDays = Math.floor(ages.reduce((oldest, days) => Math.max(oldest, days), 0));
    numbers.downloadsGB = files.reduce((sum, file) => sum + file.size, 0) / GB;
    for (const [key, pattern] of Object.entries(TYPES)) numbers[key] = countNames(files, pattern);
  }
  if (desktop || downloads) {
    const everything = [...(desktop ?? []), ...(downloads ?? [])].filter((item) => item.isFile);
    for (const [key, pattern] of Object.entries(NAMES)) numbers[key] = countNames(everything, pattern);
  }
  return numbers;
}

// Windows updates a folder's modified time when a file appears or disappears. Returns null if it can't be read.
async function lastChange(folder) {
  try {
    return (await lstat(folder)).mtimeMs;
  } catch {
    return null;
  }
}

// The last count. If the folders haven't changed, this is used instead of looking at every file again.
// It holds numbers, no names, and is gone when the app closes.
let last = { state: '', at: 0, numbers: {} };

async function countFolders(seen, now) {
  const state = JSON.stringify([seen, await Promise.all(seen.map((folder) => folder && lastChange(folder)))]);
  const age = now - last.at;
  if (state === last.state && age >= 0 && age < COUNT_AGAIN_AFTER) return last.numbers;

  const [desktop, downloads] = await Promise.all(seen.map((folder) => folder && listTopLevel(folder)));
  const numbers = summarize({ desktop, downloads }, now);
  last = { state, at: now, numbers };
  return numbers;
}

// folders: where the folders are (main.js decides). allowed: what the user ticked.
async function collectEvidence(folders, allowed) {
  const may = (key) => allowed?.[key] === true;
  if (!may('desktop') && !may('downloads') && !may('uptime')) return {};

  const now = new Date();
  const seen = ['desktop', 'downloads'].map((key) => (may(key) ? folders[key] : null));
  const numbers = { ...await countFolders(seen, now.getTime()) };
  if (may('uptime')) numbers.uptimeDays = Math.floor(os.uptime() / (24 * 60 * 60));
  numbers.minuteOfDay = now.getHours() * 60 + now.getMinutes();
  return numbers;
}

module.exports = { collectEvidence, summarize };
