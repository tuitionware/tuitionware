// The script of the video. Times are in seconds.
import { encodePictures, makeMp4 } from './mp4.js';
import { makeSoundtrack } from './soundtrack.js';

const FPS = 30;
const LENGTH = 16;
const COUNTS_AT = 15; // the app counts every 5 seconds; the third count lands just after the last file
const WAKES = 2.2;
// The app waits less than a second before the stamp. Here time stands still long enough to read the line.
const HOLD_FROM = 3.15;
const HOLD = 1.7;
const BANG = 3.42 + HOLD;
const CUT = 7.1;
const CLICK_JUDGE = CUT + 0.6;
const CLICK_VERDICT = CUT + 1.6;
const GAVEL = CLICK_VERDICT + 1.2;
const END = 13.5; // the last chord starts here
const flow = (t) => (t < HOLD_FROM ? t : Math.max(HOLD_FROM, t - HOLD));

const START_FILES = ['essay_final.docx', 'essay_final_2.docx'];
const NEW_FILES = ['untitled.png', 'essay_FINAL_real.docx', 'New Doc.txt', 'untitled (2).png', 'essay_final_final.docx',
  'New Doc 2.txt', 'essay_FINAL_ok.docx', 'untitled 3.png', 'essay_final_send.docx'];
const landsAt = (index) => 0.25 + index * 0.19;

const $ = (id) => document.getElementById(id);
const frame = $('app');
const page = () => frame.contentWindow;
const clamp = (value) => Math.min(Math.max(value, 0), 1);
const ease = (value) => 1 - (1 - clamp(value)) ** 3;

function addIcon(name, index) {
  const icon = document.createElement('div');
  icon.className = 'icon';
  icon.style.left = `${62 + (index % 4) * 242}px`;
  icon.style.top = `${545 + Math.floor(index / 4) * 200}px`;
  const color = /final/i.test(name) ? '#f6b8b0' : '#fffef6';
  icon.innerHTML = `<svg viewBox="0 0 80 92"><path d="M6 5h46l22 22v60H6z" fill="${color}" stroke="#17141f" stroke-width="6" stroke-linejoin="round"/><path d="M51 6v22h22M20 46h38M20 60h38M20 74h24" fill="none" stroke="#17141f" stroke-width="5"/></svg><span></span>`;
  icon.querySelector('span').textContent = name.replace(/\.\w+$/, '');
  $('icons').append(icon);
  return icon;
}

// Puts the app's window on the stage. right: where its right edge is, on the taskbar's top edge.
function placeApp(scale, right) {
  frame.style.transform = `translate(${right - 360}px, ${1564 - 640}px) scale(${scale})`;
}

function middleOf(element) {
  const inside = element.getBoundingClientRect();
  const box = frame.getBoundingClientRect();
  const scale = box.width / 360;
  return [box.left + (inside.left + inside.width / 2) * scale, box.top + (inside.top + inside.height / 2) * scale];
}

const buttonNamed = (label) => [...page().document.querySelectorAll('button')].find((each) => each.textContent === label);

window.makeVideo = async () => {
  try {
    if (location.hash === '#sound') await finish(await loadTrack());
    else await shoot();
  } catch (error) {
    tool.log(`FAILED ${error.stack}`);
  }
  tool.done();
};

async function shoot() {
  await document.fonts.ready;
  await new Promise((done) => setTimeout(done, 1500));
  // Before the video: allow the desktop. Two files is legal, so he goes to sleep.
  for (const [index, name] of START_FILES.entries()) {
    await tool.put(name);
    addIcon(name, index);
  }
  page().document.querySelector('.choices input').click();
  buttonNamed('Allow').click();
  await page().settle();
  const offset = COUNTS_AT - WAKES;
  await page().goTo(offset * 1000);

  const icons = NEW_FILES.map((name, index) => addIcon(name, index + START_FILES.length));
  const landed = new Set();
  let appTime = offset; // app time at video time 0; jumps at the cut
  let afterCut = false;
  let clicked = 0;
  let menuSpot = [0, 0];
  const pictures = [];

  for (let number = 0; number < FPS * LENGTH; number++) {
    const t = number / FPS;

    for (const [index, icon] of icons.entries()) {
      const age = t - landsAt(index);
      icon.style.visibility = age >= 0 ? 'visible' : 'hidden';
      icon.style.transform = `scale(${1 + 0.9 * (1 - ease(age / 0.16))})`;
      if (age >= 0 && !landed.has(index)) {
        landed.add(index);
        await tool.put(NEW_FILES[index]);
      }
    }

    if (t >= CUT && !afterCut) {
      afterCut = true;
      // Skip ahead until he is asleep again.
      while (!page().document.body.classList.contains('asleep')) {
        appTime += 0.1;
        await page().goTo((flow(t) + appTime) * 1000);
      }
    }
    if (t < END) await page().goTo((flow(t) + appTime) * 1000);

    if (!afterCut) placeApp(2.6, 985);
    else placeApp(2.6 - 0.45 * ease((t - CLICK_VERDICT) / 0.5), 985 - 50 * ease((t - CLICK_VERDICT) / 0.5));

    // Stop if a scene is missing.
    const expect = (from, what, found) => {
      if (t >= from && t < from + 0.5 && !found) throw new Error(`${what} is missing at ${t.toFixed(2)}`);
    };
    const app = page().document;
    expect(BANG + 0.05, 'the angry judge', app.body.classList.contains('rage') && app.querySelector('.stamp'));
    expect(GAVEL + 0.1, 'the verdict', app.querySelector('.card .stamp'));

    // The mouse
    $('cursor').style.visibility = afterCut && t < CLICK_VERDICT + 0.5 ? 'visible' : 'hidden';
    if (afterCut && t < CLICK_VERDICT + 0.5) {
      if (t >= CLICK_JUDGE && clicked === 0) {
        clicked = 1;
        page().document.getElementById('judge').click();
        await page().goTo((flow(t) + appTime) * 1000);
      }
      if (t >= CLICK_VERDICT && clicked === 1) {
        clicked = 2;
        buttonNamed('Judge me').click();
        await page().settle();
        await page().goTo((flow(t) + appTime) * 1000);
      }
      const judgeSpot = [770, 1330];
      const [from, to, part] = t < CLICK_JUDGE
        ? [[420, 1750], judgeSpot, (t - CUT) / 0.5]
        : [judgeSpot, clicked === 1 && t > CLICK_JUDGE + 0.35 ? menuSpot = middleOf(buttonNamed('Judge me')) : menuSpot, (t - CLICK_JUDGE - 0.35) / 0.5];
      const x = from[0] + (to[0] - from[0]) * ease(part);
      const y = from[1] + (to[1] - from[1]) * ease(part);
      const press = Math.min(Math.abs(t - CLICK_JUDGE), Math.abs(t - CLICK_VERDICT)) < 0.07 ? 0.82 : 1;
      $('cursor').style.transform = `translate(${x}px, ${y}px) scale(${press})`;
    }

    const caption = t < BANG - 0.02 ? 'My laptop is suing me.' : afterCut && t < CLICK_VERDICT + 0.5 ? 'So I asked for my verdict.' : '';
    if ($('caption').textContent !== caption) $('caption').textContent = caption;
    $('end').style.visibility = t >= END ? 'visible' : 'hidden';
    $('end').querySelector('img').style.transform = `translateY(${(1 - ease((t - END) / 0.25)) * 90}px)`;

    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    pictures.push(new Blob([await tool.shoot()], { type: 'image/png' }));
    if (number % 60 === 0) tool.log(`frame ${number}`);
  }
  const track = await encodePictures(pictures, FPS);
  // Kept so the sound can be changed without drawing every picture again.
  await tool.save('video-track.bin', new Uint8Array(await new Blob(track.chunks.map((chunk) => chunk.data)).arrayBuffer()));
  const { description, colorSpace, codec } = track.config;
  await tool.save('video-track.json', new TextEncoder().encode(JSON.stringify({
    config: { codec, description: [...new Uint8Array(description)], colorSpace: colorSpace.toJSON?.() ?? colorSpace },
    chunks: track.chunks.map(({ data, key }) => [data.length, key]),
  })));
  await finish(track);
}

async function loadTrack() {
  const info = await (await fetch('/dist/video-track.json')).json();
  const all = new Uint8Array(await (await fetch('/dist/video-track.bin')).arrayBuffer());
  let at = 0;
  const chunks = info.chunks.map(([length, key]) => ({ data: all.subarray(at, at += length), key }));
  return { config: { ...info.config, description: new Uint8Array(info.config.description) }, chunks };
}

async function finish(track) {
  const movie = await makeMp4(track, FPS, await makeSoundtrack(LENGTH, {
    bang: BANG,
    gavel: GAVEL,
    music: [
      { from: 0, to: BANG - 0.02, place: 66.36, volume: 8, fade: 0.03 }, // tiptoe
      { from: BANG, to: BANG + 0.85, place: 143.885, volume: 1.1, fade: 0.3 }, // one hit from the whole orchestra
      { from: CUT, to: GAVEL - 0.02, place: 70.36, volume: 7.5, fade: 0.05 }, // tiptoe again
      { from: GAVEL, to: LENGTH, place: 144.845, volume: 1, fade: 0.4 }, // the real ending, up to the last chord
    ],
  }));
  await tool.save('episode1-video.mp4', movie);
  // Read the sound back out of the finished file.
  const back = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(movie.buffer.slice(0));
  const data = back.getChannelData(0);
  const levels = [];
  for (let at = 0; at < LENGTH; at += 0.5) {
    const part = data.slice(at * 48000, (at + 0.5) * 48000);
    const average = Math.sqrt(part.reduce((sum, value) => sum + value * value, 0) / part.length);
    levels.push(`${at}:${Math.round(20 * Math.log10(average + 1e-6))}`);
  }
  tool.log(`sound in the file: ${back.duration.toFixed(2)} s, loudness by half second (dB) ${levels.join(' ')}`);
}
