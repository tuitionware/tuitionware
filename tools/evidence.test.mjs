// Tests for the counting rules. Run: node --test tools/evidence.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { makePracticeFolders } from './practice-folders.mjs';

const require = createRequire(import.meta.url);

// Write down every place evidence.js really looks at.
const promises = require('node:fs/promises');
const touched = [];
for (const name of ['readdir', 'lstat']) {
  const original = promises[name];
  promises[name] = (target, ...rest) => { touched.push(target); return original(target, ...rest); };
}
const { collectEvidence, summarize } = require('../episode1/evidence.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'practice-'));
makePracticeFolders(root);
after(() => fs.rmSync(root, { recursive: true }));
const folders = { desktop: path.join(root, 'Desktop'), downloads: path.join(root, 'Downloads') };
const all = { desktop: true, downloads: true, uptime: true };

function snapshot() {
  return fs.readdirSync(root, { recursive: true }).sort().map((name) => {
    const info = fs.statSync(path.join(root, name));
    return [name, info.size, info.mtimeMs];
  });
}

test('counts the practice folders exactly', async () => {
  const { uptimeDays, minuteOfDay, downloadsGB, ...counts } = await collectEvidence(folders, all);
  assert.deepEqual(counts, {
    desktopCount: 14, downloadsCount: 297, downloadsOverYear: 10, downloadsOldestDays: 900,
    installers: 4, archives: 3, pdfs: 8, finalNames: 2, copies: 5, untitled: 1, screenshots: 9,
  });
  assert.ok(uptimeDays >= 0 && minuteOfDay >= 0 && minuteOfDay < 1440 && downloadsGB < 0.001);
});

test('only numbers go to the page', async () => {
  for (const value of Object.values(await collectEvidence(folders, all))) assert.equal(typeof value, 'number');
});

test("doesn't even look at a folder that wasn't allowed", async () => {
  touched.length = 0;
  const numbers = await collectEvidence(folders, { desktop: true });
  assert.ok(touched.length > 0 && touched.every((target) => target.startsWith(folders.desktop)));
  assert.equal(numbers.downloadsCount, undefined);
  assert.equal(numbers.uptimeDays, undefined);

  touched.length = 0;
  assert.deepEqual(await collectEvidence(folders, {}), {});
  assert.deepEqual(await collectEvidence(folders, { desktop: 'yes', downloads: 1 }), {});
  assert.deepEqual(await collectEvidence(folders, undefined), {});
  assert.deepEqual(touched, []);
});

test('never goes into a subfolder', async () => {
  touched.length = 0;
  await collectEvidence(folders, all);
  assert.ok(touched.every((target) => !target.includes('Inside')));
});

test('leaves every file as it was', async () => {
  const before = snapshot();
  await collectEvidence(folders, all);
  assert.deepEqual(snapshot(), before);
});

test('keeps going when a folder is missing', async () => {
  const numbers = await collectEvidence({ ...folders, downloads: path.join(root, 'nope') }, all);
  assert.equal(numbers.downloadsCount, undefined);
  assert.equal(numbers.desktopCount, 14);
});

test('skips the files while a folder is unchanged and recounts as soon as it changes', async () => {
  const first = await collectEvidence(folders, all);
  touched.length = 0;
  const { minuteOfDay, ...second } = await collectEvidence(folders, all);
  assert.deepEqual({ minuteOfDay: first.minuteOfDay, ...second }, first);
  assert.deepEqual(touched, [folders.desktop, folders.downloads]); // only looked at the folders' modified times

  const count = async () => (await collectEvidence(folders, all)).downloadsCount;
  const [a, b] = ['added.txt', 'final added.txt'].map((name) => path.join(folders.downloads, name));
  fs.writeFileSync(a, '');
  assert.equal(await count(), 298);
  fs.renameSync(a, b);
  assert.equal((await collectEvidence(folders, all)).finalNames, first.finalNames + 1);
  fs.rmSync(b);
  assert.equal(await count(), 297);
});

test('name and size rules', () => {
  const file = (name, size = 0) => ({ name, size, isFile: true, modified: 0 });
  const count = (...names) => summarize({ downloads: names.map((name) => file(name)) }, 0);
  assert.equal(count('final_FINAL_v7.docx', 'Final2.txt', 'finally.txt', 'semifinal.txt').finalNames, 2);
  assert.equal(count('a (1).txt', 'b - Copy.txt', 'c - 복사본.txt', 'trip (2019).jpg', 'copyright.pdf').copies, 3);
  assert.equal(count('New Text Document.txt', 'untitled3.png', 'news.pdf', 'renew.txt').untitled, 2);
  assert.equal(summarize({ downloads: [file('big.iso', 3 * 1024 ** 3)] }, 0).downloadsGB, 3);
  assert.equal(summarize({ downloads: [] }, 0).downloadsOldestDays, 0);
});
