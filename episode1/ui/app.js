// The judge who lives in the corner. He sleeps, wakes up when the number of files changes, says one thing, and sleeps again.
import { drawVerdict } from './picture.js';
import { isMuted, play, toggleMute } from './sound.js';
import { chargesForCard, findCharges, formatNumber, makeLimiter, sentenceFor } from './trial.js';

const load = (name) => fetch(name).then((response) => response.json());
const [book, lines] = await Promise.all([load('charges.json'), load('lines.json')]);

const judge = document.getElementById('judge');
const speech = document.getElementById('speech');

const COUNT_EVERY = 5000; // count again every 5 seconds, or less often if there are a lot of files
// Window sizes. Small while asleep, so it doesn't cover other windows. (Keep in step with SMALL and BIGGEST in main.js)
const SIZES = { asleep: [170, 170], awake: [360, 420], card: [360, 600] };

// What the user allowed. Never saved, so the app asks again every time it starts.
let allowed = { desktop: false, downloads: false, uptime: false };
let evidence = {};
let quiet = false;
let scene = 0; // Goes up when a new scene starts. Timers from an old scene see a different number and stop.
const mayRemark = makeLimiter(6, 60 * 60 * 1000); // at most six remarks an hour
const accused = new Set(); // charges he has already been angry about

// ---------- Small helpers ----------

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

let lastPicked = null; // never say the same line twice in a row
function pick(list) {
  const choices = list.filter((line) => line !== lastPicked);
  lastPicked = choices[Math.floor(Math.random() * choices.length)];
  return lastPicked;
}

function make(tag, className = '', ...children) {
  const element = document.createElement(tag);
  element.className = className;
  element.append(...children); // text always goes in as text, never as HTML
  return element;
}

function button(label, onClick, className = '') {
  const element = make('button', className, label);
  element.addEventListener('click', onClick);
  return element;
}

let asked = null; // The size we last asked for. The window changes a little later, so comparing with its current size is wrong.
function resize(size) {
  const middle = screenX + innerWidth / 2;
  const onLeft = middle < (screen.availLeft ?? 0) + screen.availWidth / 2;
  document.body.classList.toggle('on-left', onLeft);
  if (size !== asked) window.resizeTo(...size);
  asked = size;
}

// Shows the numbers in a line in big type.
function withNumbers(text, numbers) {
  const line = make('p');
  for (const part of text.split(/(\{\w+\})/)) {
    const key = part.slice(1, -1);
    line.append(part.startsWith('{') && key in numbers ? make('b', '', numbers[key]) : part);
  }
  return line;
}

// ---------- The judge's mood ----------

function setMood(mood) {
  document.body.classList.remove('asleep', 'awake', 'rage', 'talking');
  document.body.classList.add(mood);
}

function sleep() {
  scene += 1;
  speech.replaceChildren();
  setMood('asleep');
  resize(SIZES.asleep);
}

// Shows one scene. If ms is given, waits that long; the caller then puts him back to sleep.
async function appear(mood, size, ms, ...content) {
  const mine = ++scene;
  setMood(mood);
  resize(size);
  speech.replaceChildren(...content);
  judge.getBoundingClientRect(); // restarts the nodding from the beginning
  document.body.classList.add('talking');
  if (!ms) return true;
  await wait(ms);
  if (mine !== scene) return false; // another scene started in the meantime
  return true;
}

async function remark(line) {
  play('mumble');
  if (await appear('awake', SIZES.awake, 4500, make('div', 'bubble', line))) sleep();
}

async function accuse(charge) {
  const numbers = { n: charge.shown, time: charge.shown };
  const bubble = make('div', 'bubble', make('div', '', charge.name), withNumbers(charge.rawLine, numbers));
  appear('awake', SIZES.card, 0, bubble);
  const mine = scene;
  const isOver = () => mine !== scene;

  // Build up while the number climbs, then explode.
  if (!charge.isTime) await countUp(bubble.querySelector('b'), charge, isOver);
  await wait(450);
  if (isOver()) return;
  setMood('rage');
  speech.prepend(make('div', 'stamp', 'GUILTY'));
  play('guilty');
  await wait(3000);
  if (isOver()) return;
  setMood('awake'); // the wig settles back down
  await wait(2500);
  if (!isOver()) sleep();
}

async function countUp(element, charge, isOver) {
  if (!element) return; // this line has no number in it
  const steps = 14;
  for (let step = 1; step <= steps && !isOver(); step++) {
    const value = charge.value * (step / steps) ** 2;
    element.textContent = step === steps ? charge.shown : formatNumber(Math.floor(value));
    play('tick');
    await wait(55);
  }
}

// ---------- Permission ----------

function askPermission() {
  const choices = [['desktop', 'Desktop'], ['downloads', 'Downloads'], ['uptime', "How long I've been on"]];
  const boxes = {};
  const list = make('div', 'choices');
  const allow = button('Allow', () => {
    startCounting(Object.fromEntries(choices.map(([key]) => [key, boxes[key].checked])));
  }, 'main');
  allow.disabled = true;

  for (const [key, label] of choices) {
    const box = make('input');
    box.type = 'checkbox'; // everything starts unticked
    box.addEventListener('change', () => {
      allow.disabled = !Object.values(boxes).some((each) => each.checked);
    });
    boxes[key] = box;
    list.append(make('label', '', box, label));
  }

  appear('awake', SIZES.card, 0, make('div', 'bubble',
    make('p', '', lines.ask), list,
    make('p', 'small', lines.promise),
    make('div', 'row', allow, button('No', refuse))));
}

function refuse() {
  allowed = { desktop: false, downloads: false, uptime: false };
  evidence = {};
  remark(lines.refused);
}

// Once allowed, count right away and open with the worst charge.
async function startCounting(choice) {
  allowed = choice;
  evidence = await window.court.collectEvidence(allowed);
  accused.clear();
  const charges = findCharges(evidence, book);
  for (const charge of charges) accused.add(charge.id);

  const files = (evidence.desktopCount ?? 0) + (evidence.downloadsCount ?? 0);
  const blocked = (allowed.desktop && evidence.desktopCount === undefined)
    || (allowed.downloads && evidence.downloadsCount === undefined);
  if (charges.length) accuse(charges[0]);
  else if (blocked) remark(lines.cannotSee);
  else if (allowed.desktop || allowed.downloads) remark(withNumbers(lines.clean, { n: formatNumber(files) }));
  else remark(lines.notGuilty);
}

// ---------- Counting again ----------

// Counts only while the judge is asleep and the court is not in recess.
async function countAgain() {
  const isResting = () => document.body.classList.contains('asleep') && !quiet;
  if (!isResting() || !Object.values(allowed).includes(true)) return;
  const permission = allowed;
  const next = await window.court.collectEvidence(permission);
  if (permission === allowed && isResting()) react(next); // drop it if the permission or the scene changed while counting
}

function react(next) {
  const before = evidence;
  evidence = next;

  const charges = findCharges(evidence, book);
  const fresh = charges.find((charge) => !accused.has(charge.id));
  for (const charge of charges) accused.add(charge.id);
  if (fresh) {
    accuse(fresh); // rare, because he never gets angry about the same charge twice
    return;
  }

  for (const key of ['downloadsCount', 'desktopCount']) {
    const change = next[key] - before[key]; // NaN if it couldn't be counted, which the next line filters out
    if (!change || !mayRemark(Date.now())) continue;
    const kind = change < 0 ? lines.fewer : change >= 20 ? lines.manyMore : change > 1 ? lines.several : lines.more;
    remark(withNumbers(pick(kind), { n: formatNumber(next[key]), d: formatNumber(change) }));
    return;
  }
}

// ---------- Clicking the judge ----------

function openMenu() {
  appear('awake', SIZES.awake, 0, make('div', 'bubble',
    make('p', '', pick(lines.menu)),
    make('div', 'row',
      button('Judge me', judgeMe, 'main'),
      button(quiet ? 'Back to work' : 'Quiet', toggleQuiet),
      button(isMuted() ? 'Sound on' : 'Sound off', () => { toggleMute(); openMenu(); }),
      button('Permissions', askPermission),
      button('Go away', () => window.close()))));
}

async function toggleQuiet() {
  quiet = !quiet;
  document.body.classList.toggle('quiet', quiet);
  sleep();
  // Whatever changed during recess is forgiven. Start fresh from the current numbers.
  if (!quiet) evidence = await window.court.collectEvidence(allowed);
}

function detailOf(charge) {
  if (charge.isTime) return charge.shown;
  return charge.unit ? `${charge.shown} ${charge.unit}` : ''; // joke charges have no number
}

function saveRow(verdict) {
  const note = make('p', 'note');
  const save = button('Save image', async () => {
    save.disabled = true;
    const result = await window.court.saveImage(await drawVerdict(verdict)).catch(() => 'failed');
    note.textContent = lines.save[result] ?? ''; // say nothing if the user cancelled
    save.disabled = result === 'saved';
  }, 'main');
  return make('div', '', make('div', 'row', save, button('Fine', sleep)), note);
}

async function judgeMe() {
  if (!Object.values(allowed).includes(true)) {
    remark(lines.nothing);
    return;
  }
  const counting = window.court.collectEvidence(allowed);
  if (!await appear('awake', SIZES.card, 1200, make('div', 'bubble', lines.deliberating))) return;
  evidence = await counting;
  for (const charge of findCharges(evidence, book)) accused.add(charge.id); // don't wake up again for a charge he just ruled on

  const charges = chargesForCard(evidence, book);
  const verdict = {
    caseNumber: 10000 + Math.floor(Math.random() * 90000),
    guilty: charges.length > 0,
    charges: charges.map((charge) => ({ name: charge.name, detail: detailOf(charge) })),
    sentence: charges.length ? sentenceFor(charges, lines.sentences) : lines.notGuilty,
    disclaimer: lines.disclaimer,
  };
  const card = make('div', 'bubble card',
    make('header', '', `CASE #${verdict.caseNumber} · YOUR COMPUTER v. YOU`),
    make('div', 'stamp', verdict.guilty ? 'GUILTY' : 'NOT GUILTY'));
  if (verdict.guilty) {
    const list = make('ul');
    for (const { name, detail } of verdict.charges) {
      list.append(make('li', '', name, make('span', '', detail)));
    }
    card.append(list);
  }
  card.append(
    make('p', 'sentence', verdict.sentence),
    make('footer', '', lines.disclaimer),
    saveRow(verdict));
  appear('awake', SIZES.card, 0, card);
  play('gavel');
}

// ---------- Clicking and dragging ----------

let drag = null;
let dragged = false;

judge.addEventListener('pointerdown', (event) => {
  dragged = false;
  if (event.button !== 0) return;
  drag = { x: event.screenX - screenX, y: event.screenY - screenY, startX: event.screenX, startY: event.screenY };
  judge.setPointerCapture(event.pointerId);
});
judge.addEventListener('pointermove', (event) => {
  if (!drag) return;
  if (Math.hypot(event.screenX - drag.startX, event.screenY - drag.startY) > 5) dragged = true;
  if (dragged) window.moveTo(event.screenX - drag.x, event.screenY - drag.y);
});
judge.addEventListener('lostpointercapture', () => { drag = null; });
judge.addEventListener('click', (event) => {
  if (dragged) return;
  if (!document.body.classList.contains('asleep')) {
    sleep();
    return;
  }
  openMenu();
  if (event.detail === 0) speech.querySelector('button').focus(); // woken up with the keyboard
});
addEventListener('keydown', (event) => {
  if (event.key === 'Escape') sleep();
});

// Breathes once every 2 seconds while asleep.
setInterval(() => {
  if (document.body.classList.contains('asleep')) document.body.classList.toggle('breath');
}, 2000);

// Rests at least 20 times as long as the count took, so thousands of files don't slow the computer down.
async function keepCounting() {
  const start = performance.now();
  await countAgain();
  setTimeout(keepCounting, Math.max(COUNT_EVERY, (performance.now() - start) * 20));
}
setTimeout(keepCounting, COUNT_EVERY);

askPermission();
