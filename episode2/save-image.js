// Saves a photo of the island. Besides clock.js, this is the only place where the app writes to disk.
// It writes one picture, and only after the user presses Save image and picks a place in the save dialog.

const { app, dialog } = require('electron');
const { writeFile } = require('node:fs/promises');
const path = require('node:path');

const PNG_START = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const BIGGEST = 5 * 1024 * 1024;

let isOpen = false; // one save dialog at a time

function fileName(now) {
  const two = (number) => String(number).padStart(2, '0');
  return `island-${now.getFullYear()}${two(now.getMonth() + 1)}${two(now.getDate())}`
    + `-${two(now.getHours())}${two(now.getMinutes())}${two(now.getSeconds())}.png`;
}

// Returns 'saved', 'cancelled', 'exists' or 'failed'
async function saveImage(win, png) {
  if (isOpen) return 'cancelled';
  if (!(png instanceof Uint8Array) || png.length > BIGGEST) return 'failed';
  if (!PNG_START.equals(png.subarray(0, PNG_START.length))) return 'failed';

  isOpen = true;
  try {
    const { canceled, filePath } = await dialog.showSaveDialog(win, {
      title: 'Save the photo',
      defaultPath: path.join(app.getPath('pictures'), fileName(new Date())),
      filters: [{ name: 'PNG image', extensions: ['png'] }],
      properties: ['dontAddToRecent'],
    });
    if (canceled || !filePath) return 'cancelled';
    if (path.extname(filePath).toLowerCase() !== '.png') return 'failed';
    await writeFile(filePath, png, { flag: 'wx' }); // wx: never overwrite an existing file
    return 'saved';
  } catch (error) {
    return error.code === 'EEXIST' ? 'exists' : 'failed';
  } finally {
    isOpen = false;
  }
}

module.exports = { saveImage };
