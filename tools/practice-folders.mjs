// Makes the practice folders. A tool for testing, not part of the app.
// Run: node tools/practice-folders.mjs   (does nothing if they already exist)
import { existsSync, mkdirSync, utimesSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DAY = 24 * 60 * 60 * 1000;

export function makePracticeFolders(root) {
  const put = (folder, name, daysOld = 5) => {
    const file = path.join(root, folder, name);
    writeFileSync(file, 'practice');
    const date = new Date(Date.now() - daysOld * DAY);
    utimesSync(file, date, date);
  };
  for (const folder of ['Desktop/Folder', 'Downloads/Inside']) mkdirSync(path.join(root, folder), { recursive: true });

  // Downloads: exactly 297 files that count. Guilty starts at 300.
  let made = 0;
  const add = (count, name, daysOld) => {
    for (let i = 1; i <= count; i++, made++) put('Downloads', name(i), daysOld);
  };
  add(8, (i) => `lecture ${i}.pdf`);
  add(4, (i) => `setup-${i}.exe`);
  add(3, (i) => `stuff-${i}.zip`);
  add(5, (i) => `Screenshot ${i}.png`);
  add(4, (i) => `스크린샷 ${i}.png`);
  add(2, (i) => `essay_FINAL_v${i}.docx`);
  add(3, (i) => `photo (${i}).jpg`);
  add(2, (i) => `notes ${i} - Copy.txt`);
  add(1, () => 'untitled.txt');
  add(9, (i) => `old ${i}.txt`, 400);
  add(1, () => 'oldest.txt', 900);
  add(297 - made, (i) => `file-${i}.txt`);

  // Things that must not be counted
  for (let i = 1; i <= 50; i++) put('Downloads/Inside', `hidden final ${i}.pdf`);
  put('Downloads', 'movie.mp4.crdownload');
  put('Downloads', 'desktop.ini');

  // Desktop: 13 files + 1 folder = 14 items
  for (let i = 1; i <= 13; i++) put('Desktop', `thing ${i}.txt`);
  put('Desktop', 'desktop.ini');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.join(import.meta.dirname, '..', 'test-folders');
  if (existsSync(root)) console.log('test-folders already exists. Nothing changed.');
  else {
    makePracticeFolders(root);
    console.log('Made', root);
  }
}
