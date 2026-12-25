// Draws the verdict as one picture that is easy to share.
// Only charges, numbers and the sentence go in. File, folder and user names never even get this far.

const WIDTH = 1080;
const HEIGHT = 1350;
const INK = '#17141f';
const PAPER = '#fffef6';
const STAMP = '#c4182b';
const hand = (size, weight = 700) => `${weight} ${size}px "Segoe Print", "Comic Sans MS", cursive`;
const poster = (size) => `400 ${size}px Impact, "Arial Black", sans-serif`;

async function loadPicture(name) {
  const image = new Image();
  image.src = name;
  await image.decode();
  return image;
}

// Wraps text to the given width and returns the y of the last line.
function write(pen, text, x, y, width, lineHeight) {
  let line = '';
  for (const word of text.split(' ')) {
    const longer = line ? `${line} ${word}` : word;
    if (line && pen.measureText(longer).width > width) {
      pen.fillText(line, x, y);
      y += lineHeight;
      line = word;
    } else {
      line = longer;
    }
  }
  pen.fillText(line, x, y);
  return y;
}

function drawPad(pen) {
  pen.fillStyle = '#fae57e';
  pen.fillRect(0, 0, WIDTH, HEIGHT);
  pen.fillStyle = '#a9c4c0';
  for (let y = 54; y < HEIGHT; y += 54) pen.fillRect(0, y, WIDTH, 2);
}

// A long stamp has to tilt less, or it touches the text above it.
const verdictTilt = (text) => (text.length > 6 ? -0.03 : -0.06);

function drawStamp(pen, text, x, y) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(verdictTilt(text));
  pen.font = poster(150);
  const width = pen.measureText(text).width + 70;
  pen.strokeStyle = STAMP;
  pen.lineWidth = 16;
  pen.lineJoin = 'round';
  pen.strokeRect(0, 0, width, 184);
  pen.fillStyle = STAMP;
  pen.fillText(text, 35, 150);
  pen.restore();
}

// verdict: { caseNumber, guilty, charges: [{ name, detail }], sentence, disclaimer }
export async function drawVerdict(verdict) {
  const judge = await loadPicture(verdict.guilty ? 'judge-guilty.svg' : 'judge-innocent.svg');
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const pen = canvas.getContext('2d');
  const word = verdict.guilty ? 'GUILTY' : 'NOT GUILTY';

  drawPad(pen);
  pen.fillStyle = INK;
  pen.fillRect(66, 66, 976, 836);
  pen.fillStyle = PAPER;
  pen.fillRect(48, 48, 976, 836);
  pen.strokeStyle = INK;
  pen.lineWidth = 10;
  pen.strokeRect(48, 48, 976, 836);

  pen.fillStyle = INK;
  pen.font = hand(30);
  pen.fillText(`CASE #${verdict.caseNumber} · YOUR COMPUTER v. YOU · ${word}`, 96, 116);
  drawStamp(pen, word, 100, 184);

  let y = 436;
  for (const { name, detail } of verdict.charges) {
    pen.fillStyle = INK;
    pen.font = hand(38);
    pen.fillText(name, 96, y);
    pen.font = hand(29, 400);
    if (detail) pen.fillText(detail, 96, y + 44);
    y += detail ? 60 : 20;
    pen.fillStyle = '#a9c4c0';
    pen.fillRect(96, y, 880, 4);
    y += 48;
  }
  pen.fillStyle = INK;
  pen.font = hand(40);
  write(pen, verdict.sentence, 96, verdict.charges.length ? y + 10 : 540, 880, 54);

  const height = verdict.guilty ? 470 : 360;
  const width = height * (judge.width / judge.height);
  pen.drawImage(judge, 1000 - width, HEIGHT - height, width, height);

  pen.font = poster(70);
  pen.fillText('TUITIONWARE', 60, 1130);
  pen.font = hand(27);
  write(pen, verdict.disclaimer, 60, 1190, 540, 42);

  // toBlob waits for idle time and can take seconds. toDataURL finishes right away.
  const base64 = canvas.toDataURL('image/png').split(',')[1];
  return Uint8Array.from(atob(base64), (letter) => letter.charCodeAt(0));
}
