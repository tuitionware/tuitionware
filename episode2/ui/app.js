// The window: light, camera, mouse and speech.
import * as THREE from './three.module.js';
import { makeAlbum } from './album.js';
import { makeBuilder } from './builder.js';
import { HOLIDAYS, holidayOn, seasonOn } from './calendar.js';
import { makeClimate, SMALLEST } from './climate.js';
import { makeDay } from './day.js';
import { EXTRA } from './extras.js';
import { makeDiary } from './diary.js';
import { makeFriend } from './friend.js';
import { makeGags } from './gags.js';
import { kindOf, KINDS, makeHand, TOOL_NAMES, TOOLS } from './hand.js';
import { CYCLE, DEMO_STOPS, demoHours, ERA_NAMES, eraStart, EXTRAS, follow, FORK_ERAS, HISTORY, LAUNCH, MOMENTS, QUESTIONS, writePlan } from './history.js';
import { night } from './kit.js';
import { makeLife } from './life.js';
import { makeOpening } from './opening.js';
import { makePeek } from './peek.js';
import { makePlan } from './plan.js';
import { makeMenu } from './menu.js';
import { hasNoGraphicsCard, makeQuality } from './quality.js';
import { makeResting } from './resting.js';
import { makeReveal } from './reveal.js';
import { corners } from './sculpt.js';
import { makeSky, WEATHER } from './sky.js';
import { makeSound, WHEN } from './sound.js';
import { makeTroubles } from './troubles.js';
import { makeSnow } from './snow.js';
import { makeRepair } from './repair.js';
import { makeGround } from './ground.js';
import { makeToys } from './toys.js';
import { makeVisitors } from './visitors.js';
import { makeWorld } from './world.js';

const lines = await (await fetch('lines.json')).json();
await document.fonts.load('500 16px Fredoka').catch(() => {}); // without it he still talks, in plainer letters
const canvas = document.getElementById('view');
const speech = document.getElementById('speech');

const DEMO_PART = 2.5; // seconds between two parts in the demo
const TURN_HOME = 0.35; // the angle he likes to be seen from

const weak = hasNoGraphicsCard();
corners.few = weak;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !weak, powerPreference: 'low-power' });
} catch {
  // No 3D at all on this computer. Say so, and let the user close the window.
  const sorry = Object.assign(document.createElement('div'), { className: 'bubble', textContent: lines.noDrawing });
  const leave = Object.assign(document.createElement('button'), { textContent: lines.goodbye });
  leave.addEventListener('click', () => window.close());
  const row = Object.assign(document.createElement('div'), { className: 'row' });
  row.append(leave);
  sorry.append(row);
  speech.append(sorry);
  speech.style.transform = 'translate(135px, 380px)';
  window.island.setSolid(true);
  await new Promise(() => {}); // nothing below this line can work
}
renderer.setClearColor(0x000000, 0);
renderer.setSize(innerWidth, innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false; // quality.js says how often shadows are redrawn

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, 1, 1, 120);
const glow = new THREE.HemisphereLight('#ffffff', '#c9b79c', 1.2);
const sun = new THREE.DirectionalLight('#fff3da', 2.4);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 });
sun.shadow.normalBias = 0.05;
scene.add(glow, sun);
const quality = makeQuality(renderer, sun, weak);
const drawRested = weak && makeResting(renderer, scene, camera, [glow, sun]);

let now = 0; // seconds since the window opened
let clock = await window.island.clock();
let clockAt = performance.now();
const demo = clock.demo;

const world = makeWorld(lines.sign);
const climate = makeClimate(scene);

// Who lives here: 0 = him, 1 = the other one, 2 = both. Only the paid version has somebody else.
let who = EXTRA ? clock.who : 0;
const everybody = [makeBuilder()];
if (EXTRA) everybody.push(makeBuilder(EXTRA.look, 0.3));
for (const person of everybody) world.land.add(person.root);
const STILL = ['hammer', 'tend', 'look', 'nap', 'greet', 'worry'];
const people = () => (who === 2 ? everybody : [everybody[who]]);

const life = makeLife(world, people);
const sky = makeSky(scene);
const sound = makeSound(clock.sound);
sound.wake(0, 40); // so that everybody finds out there is sound

// Every bit of help puts the next part in place right away.
let demoStep = 0;
function gift() {
  if (demo) { demoStep = Math.floor(demoStep) + 1; return; }
  const hours = realHours();
  const next = MOMENTS.find((moment) => moment > hours % CYCLE);
  const minutes = next ? (next - (hours % CYCLE)) * 60 + 0.05 : 0;
  clock = { ...clock, hours: hours + Math.min(minutes, 240) / 60 };
  clockAt = performance.now();
  window.island.help(minutes);
}
// ---------- The album ----------

const foundBox = document.getElementById('found');
let foundUntil = 0;
const diary = makeDiary(lines);
const album = makeAlbum({
  diary: () => diary.read(state.hours, answerTo), takePhoto, savePhoto,
  lines, saved: clock.found ?? '0', renderer, canvas,
  save: (found) => window.island.setFound(found),
  notice(text) { if (tucked) return; foundBox.textContent = text; foundBox.hidden = false; foundUntil = now + 4; },
});
// A picture of the island on a painted sky. What is behind the window can't be in it: the app never sees that.
function takePhoto(board) {
  board.width = 1000;
  board.height = 1120;
  const pen = board.getContext('2d');
  pen.fillStyle = '#fffef6';
  pen.fillRect(0, 0, 1000, 1120);
  const air = pen.createLinearGradient(0, 40, 0, 960);
  for (const [at, color] of darkness > 0.5 ? [[0, '#1d2547'], [1, '#46558f']] : [[0, '#9fd4ee'], [1, '#e6f5fb']]) air.addColorStop(at, color);
  pen.fillStyle = air;
  pen.fillRect(40, 40, 920, 920);
  // Sharper than on the screen, for this one drawing
  const ratio = renderer.getPixelRatio();
  renderer.setPixelRatio(2);
  renderer.render(scene, camera);
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(canvas, 40, 40, 920, 920);
  renderer.setPixelRatio(ratio);
  pen.fillStyle = '#17131f';
  pen.textAlign = 'center';
  pen.font = '600 46px Fredoka, sans-serif';
  const { photo } = lines.album;
  pen.fillText(photo.caption.replace('{name}', lines.eras[state.era].name).replace('{hours}', ageOfTheWorld(state.hours % CYCLE)), 500, 1035, 920);
  pen.font = '500 26px Fredoka, sans-serif';
  pen.fillText('SOMEONE LIVES ON YOUR DESKTOP · TUITIONWARE', 500, 1086, 920);
}
function savePhoto(board) {
  // toBlob waits for idle time and can take seconds. toDataURL finishes right away.
  const letters = atob(board.toDataURL('image/png').split(',')[1]);
  return window.island.saveImage(Uint8Array.from(letters, (letter) => letter.charCodeAt(0)));
}
// Things that count as soon as they are there. Looked at once a second.
let lookedAround = 0;
function lookAround() {
  if (now - lookedAround < 1 || state.hidden || replay) return; // looking back doesn't count: a season has to be lived through
  lookedAround = now;
  album.built(FORK_ERAS.flatMap((era) => QUESTIONS[era].items).filter((item) => state.hours >= item.end).map((item) => item.name).concat(HISTORY.filter((item) => item.extra && state.hours % CYCLE >= item.end).map((item) => item.name)));
  for (const { userData } of life.clickable) if (kindOf(userData.name) !== 'animal' && userData.name !== 'dog') album.see('nature', userData.name);
  if (state.era === 'nothing') return;
  album.see('sky', climate.season);
  if (sky.wet > 0.6) album.see('sky', climate.season === 'winter' ? 'blizzard' : sky.weather);
  if (sky.weather === 'fog' && sky.gloom > 0.3) album.see('sky', 'fog');
  if (sky.rainbow) album.see('sky', 'rainbow');
  if (sky.sunset) album.see('sky', 'sunset');
  if (holiday === 'newYear' && darkness > 0.3) album.see('sky', 'newYear');
}
const gags = makeGags({ see: (group, name) => album.see(group, name), seen: (name) => album.knows('moments', name), world, people, life, sound, lines: lines.gags, moments: lines.moments, say(text, seconds) { speaker = people()[0]; say(text, seconds); } });
const hand = makeHand({ see: (name) => album.see('hand', name), scene, world, people, life, sound, reactions: lines.hand, twist: (key) => friend.twist(key), say(text, seconds) { speaker = people()[0]; say(text, seconds); } });
const friend = makeFriend({
  saved: clock.heart, save(heart) { if (!demo) window.island.setHeart(heart); }, demo, world, people, sound, lines: lines.friend, leave: hand.leave, see: (name) => album.see('friend', name),
  say(text, seconds) { speaker = people()[0]; say(text, seconds); },
});
const opening = makeOpening({
  world, people, sound, lines: lines.opening, say(text, seconds) { speaker = people()[0]; say(text, seconds); spoken = speech.firstChild; },
  free: () => !tucked && !album.isOpen && !hand.carried && (!speech.firstChild || speech.firstChild === spoken),
  land({ x, z }) { if (snow.high < 0.05) return; snow.clear(x, z, 1.15); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; snow.toss(now, { x, y: 0.3, z }, { x: x + Math.sin(a) * 1.5, z: z + Math.cos(a) * 1.5 }, 3, 0.9); } }, // a hole in the snow
  point: (on) => bag.classList.toggle('look', on), // the button on the screen hops
});
let spoken = null; // his last bubble from there
let welcomed = false;
const snow = makeSnow({ world, scene, weak, demo });
const repair = makeRepair({ world, people, sound, lines: lines.repair, demo, say(person, text, seconds) { speaker = person; say(text, seconds); } });
let ofTheDay = null; // the bubble about his day. Only a newer one of the same kind may replace a bubble.
const day = makeDay({ see: (group, name) => album.see(group, name), world, people, life, snow, sound, lines: lines.day, demo, say(person, text, seconds) { if (troubles.active || (speech.firstChild && speech.firstChild !== ofTheDay && now < bubbleUntil)) return; speaker = person; say(text, seconds); ofTheDay = speech.firstChild; } });
// Somebody drops by
const visitors = makeVisitors({
  world, people, lines: lines.visitors, sound, leave: hand.leave, see: (name) => album.see('visitors', name),
  say(person, text, seconds) { speaker = person; say(text, seconds); },
  offer(person, { ask, options }, seconds, answer) {
    speaker = person;
    say(ask, seconds, rowOf(...options.map((label, i) => button(label, () => { hush(); answer(i === 0); }))));
  },
});
const troubles = makeTroubles({ scene, world, people, say: sayTrouble, gift, snow, repair, sound, demo });
// A sheet over whatever he has just finished
const reveal = makeReveal({
  world, people, sound, lines, demo, say(text, seconds) { speaker = people()[0]; say(text, seconds); },
  tell: tellAbout,
});
scene.add(world.land);

// ---------- One question in every age ----------

let answers = clock.answers ?? '-'; // one sign for every age, see history.js
let plans = clock.plans ?? '-'; // two signs for everything he builds, see history.js
follow(answers, plans);
const answerTo = (era) => answers[FORK_ERAS.indexOf(era)] ?? '-';
let question = null; // the bubble with the question
let askAgain = 0, askedAt = -Infinity;
let speedBefore = 1;
let decided = 0; // how many times you decided something. What the clock said before that is out of date.
let asked = null; // the age he last asked about
// The age that is waiting for an answer, if there is one
function openQuestion() {
  const { until } = QUESTIONS[state.era] ?? {};
  return until && state.hours < until && answerTo(state.era) === '-' && !replay && !state.hidden ? state.era : null;
}
function setAnswer(era, choice) {
  const at = FORK_ERAS.indexOf(era);
  answers = answers.padEnd(FORK_ERAS.length, '-');
  answers = answers.slice(0, at) + choice + answers.slice(at + 1);
  follow(answers, plans);
}
async function backToSpeed() {
  if (planning || (question && speech.firstChild === question)) return; // he is still waiting for an answer
  const speed = speedBefore;
  speedBefore = 1;
  if (speed > 1) { await window.island.setSpeed(speed); await readClock(); }
}
const PATIENCE = { question: 300, plan: 180, again: 60 }; // seconds he waits for you. Then he decides by himself. again: how long before that he asks once more
let decideAt = Infinity;
async function askQuestion(era) {
  const { ask, options, done } = lines.forks[era];
  // The first time, or the reminder? You may have been away when he asked.
  if (asked !== era || decideAt === Infinity) { decideAt = now + PATIENCE.question; askAgain = decideAt - PATIENCE.again; } else askAgain = now + 1200;
  asked = era;
  askedAt = now;
  speaker = people()[0];
  speaker.greet(now);
  sound.wake(now);
  const buttons = options.map((label, choice) => {
    const element = button('', async () => {
      if (openQuestion() !== era) { hush(); return; }
      setAnswer(era, choice);
      decided++;
      say(done[choice], 7);
      if (!demo) await window.island.setAnswers(answers);
      backToSpeed();
    });
    const picture = document.createElement('canvas');
    picture.width = picture.height = 104;
    album.paint([picture, [QUESTIONS[era].options[choice]]]);
    element.append(picture, label);
    return element;
  });
  const row = rowOf(...buttons);
  row.classList.add('fork');
  say(ask, 40, row, rowOf(button(lines.forks.later, () => { decideAt = Infinity; askAgain = now + 1200; askedAt = now; hush(); backToSpeed(); })));
  question = speech.firstChild;
  // Nobody should miss it: fast forward waits for the answer.
  if (clock.speed > 1) { speedBefore = clock.speed; await window.island.setSpeed(1); await readClock(); }
}
// Nobody answered. He has a coin somewhere.
function answerHimself(era) {
  const choice = Math.floor(Math.random() * 2);
  decideAt = Infinity;
  question = null;
  setAnswer(era, choice);
  decided++;
  if (!demo) window.island.setAnswers(answers);
  speaker = people()[0];
  say(pickOne(lines.forks.silence).replace('{name}', lines.forks[era].options[choice].toLowerCase()), 8);
  asked = null;
  backToSpeed();
}
function tickQuestion() {
  const era = openQuestion();
  if (question && speech.firstChild !== question) { question = null; if (speedBefore > 1 && era) backToSpeed(); }
  if (question && !era) { hush(); question = null; backToSpeed(); }
  if (era) {
    if (era !== asked) { askAgain = Math.min(askAgain, now + 1); decideAt = Infinity; }
    if (now > decideAt && isFree() && (!speech.firstChild || speech.firstChild === question)) { answerHimself(era); return; }
    if (now > askAgain && !speech.firstChild && !tucked && !album.isOpen && !troubles.active && !gags.active && !visitors.active && !hand.carried) askQuestion(era);
  } else if (asked && asked === state.era && answerTo(asked) === '-' && !replay && !state.hidden && !troubles.active && !speech.firstChild) {
    // He asked, nobody answered, and now he has started.
    const list = lines.forks.silence;
    speaker = people()[0];
    say(list[Math.floor(Math.random() * list.length)].replace('{name}', lines.forks[asked].options[0].toLowerCase()), 8);
    asked = null;
  }
}

// ---------- What comes next, and where ----------

const plan = makePlan({ world, rise: (plot) => world.rise(plot) });
let planning = null; // { i, item, what, bubble }
let offered = -1, offerAt = 0; // he asks once for everything he builds
let waiting = null; // { i, until, offer }: what he asked about, and how long he waits
const isFree = () => !tucked && !state.hidden && !replay && !album.isOpen && !troubles.active && !gags.active && !visitors.active && !hand.carried && !hand.busy;
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
const nextPlan = () => {
  if (replay || tucked || state.hidden || state.era === 'nothing' || state.hours < 0.05) return null;
  const next = plan.next(state.hours, plans);
  return next?.item.fork && answerTo(next.item.era) === '-' ? null : next; // that question comes first
};
const inside = (name) => lines.things[name][0].replace(/^(The|A) /, (word) => word.toLowerCase()); // the name in the middle of a sentence
const askToPlan = () => { const next = nextPlan(); if (next) askPlan(next); };
async function holdTime() {
  if (clock.speed > 1) { speedBefore = clock.speed; await window.island.setSpeed(1); await readClock(); }
}
function askPlan({ i, item }) {
  planning = null; // the old cards, if there were any
  plan.stop();
  offered = i;
  waiting = { i, until: now + PATIENCE.plan };
  speaker = people()[0];
  speaker.greet(now);
  sound.wake(now);
  const offers = plan.offers(item);
  if (offers.length < 2) { choosePlace({ i, item }, offers[0]); return; }
  const cards = offers.map((offer) => {
    const element = button('', () => choosePlace({ i, item }, offer));
    const picture = document.createElement('canvas');
    picture.width = picture.height = 104;
    album.paint([picture, [offer.name]]);
    element.append(picture, lines.things[offer.name][0]);
    return element;
  });
  const row = rowOf(...cards);
  row.classList.add('fork', 'cards');
  say(pickOne(lines.plan.ask), 40, row, rowOf(button(lines.plan.you, () => decideHimself({ i, item }, null, lines.plan.gladly))));
  planning = { i, item, bubble: speech.firstChild };
  holdTime();
}
function choosePlace({ i, item }, { what, name }) {
  say(lines.plan.where.replace('{name}', lines.things[name][0]), 60, rowOf(button(lines.plan.anywhere, () => settle(-1))));
  speech.firstChild.classList.add('top');
  planning = { i, item, what, name, bubble: speech.firstChild };
  waiting = { i, until: now + PATIENCE.plan, offer: { what, name } };
  plan.start(item, name);
  placeBubble();
  holdTime();
}
function decideHimself(next, offer, words) {
  planning = { ...next, ...(offer ?? pickOne(plan.offers(next.item))) };
  settle(-1, words);
}
function settle(place, words = lines.plan.done) {
  const { i, what, name } = planning, gone = place >= 0 ? plan.replaces(place) : null;
  plans = writePlan(plans, i, what, place);
  follow(answers, plans);
  decided++;
  waiting = null;
  if (!demo) window.island.setPlans(plans);
  endPlan();
  speaker = people()[0];
  people()[0].cheer(now);
  const text = (gone ? pickOne(lines.plan.instead).replace('{old}', inside(gone)) : pickOne(words)).replace('{name}', inside(name));
  say(text[0].toUpperCase() + text.slice(1), 7);
}
addEventListener('keydown', (event) => { if (event.key === 'Escape' && planning) { endPlan(); hush(); } });
function endPlan() {
  if (!planning) return;
  planning = null;
  plan.stop();
  backToSpeed();
}
function tickPlan() {
  if (waiting && now > waiting.until && isFree() && (!speech.firstChild || planning)) {
    const next = nextPlan(), { i, offer } = waiting;
    waiting = null;
    if (next?.i === i) decideHimself(next, offer, lines.plan.himself);
  }
  if (planning) {
    if (state.hours % CYCLE >= planning.item.start || replay || tucked) { endPlan(); hush(); if (!replay && !tucked) say(lines.plan.late, 6); } else if (speech.firstChild !== planning.bubble) endPlan();
  } else if (now - lastNear < 4 && !demo) {
    // He asks by himself, once, when somebody is there. Not when time flies and there would be a question every few seconds.
    const next = nextPlan();
    if (next && next.i !== offered && (next.item.end - next.item.start) * 3600 > 60 * clock.speed) {
      if (offerAt === 0) offerAt = now + 9;
      if (now > offerAt && !speech.firstChild && !album.isOpen && !troubles.active && !gags.active && !visitors.active && !hand.busy && !hand.carried && !reveal.active && !opening.active && !grip) { offerAt = 0; askPlan(next); }
    } else offerAt = 0;
  }
  plan.tick(now);
}

let state = world.show(clock.hours, 0, climate); // what is happening right now

// ---------- Camera ----------

let turn = TURN_HOME;
let view = 10; // from the middle to the edge of the window, on the scale of the island
let middle = 2;
function aim() {
  // The camera steps back as the island grows, but not as fast, so it really looks bigger.
  const grown = (world.size - SMALLEST) / (11.4 - SMALLEST);
  const share = 0.64 + 0.31 * grown; // how much of the window it fills
  const distance = world.size / (share * Math.tan((camera.fov / 2) * (Math.PI / 180)));
  const height = 0.56;
  view = world.size / share;
  middle = 2.3 - 1.1 * grown;
  camera.position.set(0, middle + Math.sin(height) * distance, Math.cos(height) * distance);
  camera.lookAt(0, middle, 0);
  world.land.rotation.y = turn;
}

// ---------- Day and night, from the clock on the computer ----------

let darkness = 0;
const dayColors = [new THREE.Color('#fff3da'), new THREE.Color('#ffab62'), new THREE.Color('#d0d7ff')];
const DUSK = new THREE.Color('#dcc6ff'); // the shadows of an evening are violet, so the colours stay clear
const NIGHT = new THREE.Color('#cdd4ff');
const LONGER_DAYS = { summer: 0.2, winter: -0.2 };
function light(hour) {
  const height = Math.sin(((hour - 6) / 12) * Math.PI) + (LONGER_DAYS[climate.season] ?? 0); // 1 at noon, -1 at midnight
  const dark = THREE.MathUtils.smoothstep(-height, -0.12, 0.25);
  night.value = troubles.dark ? 0 : dark;
  const dusk = Math.max(0, 1 - Math.abs(height) * 3.2);
  sun.color.copy(dayColors[0]).lerp(dayColors[1], dusk * 0.5).lerp(dayColors[2], dark);
  sun.color.multiply(climate.air);
  glow.color.copy(climate.air).lerp(DUSK, dusk * 0.4).lerp(NIGHT, dark * 0.8);
  sun.intensity = (2.3 - dark * 1.05) * (1 - sky.gloom * 0.4) + (troubles.flash || sky.flash ? 2.5 : 0);
  darkness = dark;
  glow.intensity = 1.35 - dark * 0.1 + dusk * 0.25;
  // The light comes from where the sun or the moon is, so the shadows go round with the day
  const across = (from) => THREE.MathUtils.clamp(((hour - from + 24) % 24) / 12, 0, 1) * 18 - 9;
  const day = hour > 5 && hour < 19 ? THREE.MathUtils.clamp(((hour - 6) / 12) * 18 - 9, -9, 9) : hour < 6 ? -9 : 9;
  sun.position.set(THREE.MathUtils.lerp(day, across(18), dark) - 2, 11 + 6 * Math.abs(height), 11);
}

// ---------- Speech ----------

const where = new THREE.Vector3();
let speaker = everybody[0];
let bubbleUntil = 0;
let lastLine = null;
const emote = document.getElementById('emote');

const small = (text) => Object.assign(document.createElement('p'), { className: 'small', textContent: text });

// When something goes wrong, and when it's over
function sayTrouble(kind, moment) {
  if (moment === 'ask') album.see('troubles', kind);
  // The sky joins in, and clears up afterwards
  const weather = { tornado: 'storm', hail: 'storm', flood: 'rain' }[kind];
  if (weather) sky.set(moment === 'ask' ? weather : 'clear');
  if (moment === 'thanks') { day.helped(kind); friend.helped(); }
  speaker = people()[0];
  say(lines.troubles[kind][moment], moment === 'ask' ? 9 : 6);
}

function say(text, seconds, ...rows) {
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.append(text, ...rows);
  speech.replaceChildren(bubble);
  if (!rows.length) { // no wider than its longest line
    const line = document.createRange();
    line.selectNodeContents(bubble);
    const space = parseFloat(getComputedStyle(bubble).paddingLeft) * 2 + 8;
    bubble.style.width = `${Math.ceil(line.getBoundingClientRect().width / (bubble.getBoundingClientRect().width / bubble.offsetWidth || 1) + space)}px`;
  }
  bubbleUntil = now + seconds;
  placeBubble();
}
const hush = () => speech.replaceChildren();

function button(label, onClick) {
  const element = document.createElement('button');
  element.textContent = label;
  element.addEventListener('click', onClick);
  return element;
}

function ageOfTheWorld(hours) {
  if (hours < 1) return 'less than an hour in';
  return `${Math.floor(hours).toLocaleString('en-US')} ${hours < 2 ? 'hour' : 'hours'} in`;
}

const rowOf = (...buttons) => {
  const row = document.createElement('div');
  row.className = 'row';
  row.append(...buttons);
  return row;
};

function chat(person) {
  const era = openQuestion();
  if (era && !troubles.active && person === people()[0] && now - askedAt > 10) { askQuestion(era); return; }
  speaker = person;
  const { name, year, lines: his } = lines.eras[state.era];
  const usual = (person === everybody[1] && EXTRA.lines[state.era]) || his;
  const problem = troubles.active && lines.troubles[troubles.active.kind];
  // Now and then he talks about the weather, like everybody else.
  const weather = climate.season === 'winter' && sky.weather !== 'fog' && sky.wet > 0.3 ? 'snow' : sky.weather;
  const smallTalk = [...(lines.holidays[holiday] ?? []), ...(lines.weather[weather] ?? []), ...(state.era === 'stone' ? [] : lines.seasons[climate.season])];
  const sunday = isSunday() && ['stone', 'tribe', 'farm', 'bronze', 'iron'].includes(state.era) && Math.random() < 0.3 ? lines.day.noSunday : null;
  const busyWith = day.talk(person, new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }));
  const status = day.status(person, state.era, isSunday());
  // He remembers what you told him to build.
  const told = FORK_ERAS.filter((each) => answerTo(each) !== '-' && state.hours >= QUESTIONS[each].items[0].end).map((each) => lines.forks[each].later[answerTo(each)]);
  const list = problem ? [problem.ask] : told.length && Math.random() < 0.2 ? told : busyWith ?? sunday ?? (person.napping ? lines.asleep : friend.talk && Math.random() < 0.3 ? friend.talk : Math.random() < 0.4 && smallTalk.length ? smallTalk : usual);
  const fresh = list.filter((line) => line !== lastLine);
  lastLine = (fresh.length ? fresh : list)[Math.floor(Math.random() * (fresh.length || list.length))];
  if (!problem) person.greet(now);
  say(lastLine, 9, small(`${name}, ${year} · ${ageOfTheWorld(state.hours)}`), ...(status ? [small(status)] : []));
}

// ---------- Fast forward and replay ----------

const badge = document.getElementById('fast');
async function setSpeed(speed) {
  speedBefore = 1; // forget the old one
  await window.island.setSpeed(speed);
  await readClock();
  hush();
}
badge.addEventListener('click', () => (replay ? endReplay(false) : setSpeed(1)));

// Shows everything that happened so far, from the empty land until now. The real clock just goes on.
let replay = null;
function startReplay() {
  hush();
  const last = DEMO_STOPS.findLastIndex((stop) => stop <= state.hours);
  replay = { from: now, last, seconds: Math.min(75, 6 + last * 0.16) };
}
function endReplay(finished) {
  replay = null;
  if (!finished) return;
  speaker = people()[0];
  say(lines.replayDone.replace('{n}', Math.max(1, Math.round(realHours() % CYCLE)).toLocaleString('en-US')), 8);
}

// ---------- Hiding at the edge of the screen ----------

let tucked = false;
let peek = null;
async function tuck(hide) {
  if (hide === tucked) return;
  hush();
  endPlan();
  question = null;
  backToSpeed(); // time doesn't wait while he hides
  replay = null;
  tucked = hide;
  album.shut();
  foundBox.hidden = true;
  menu.tick(now, { hidden: true });
  badge.hidden = true;
  emote.textContent = '';
  if (hide) { peek ??= makePeek(EXTRA ? [{}, EXTRA.look] : [{}]); peek.start(); sound.rest(); }
  canvas.style.opacity = 0; // while the window changes its size
  await window.island.tuck(hide);
  setSolid(hide);
  setTimeout(() => { canvas.style.opacity = 1; }, 120);
  if (!hide) { sound.wake(now); setTimeout(() => { if (!tucked) { speaker = people()[0]; speaker.greet(now); say(lines.back[Math.floor(Math.random() * lines.back.length)], 5); } }, 500); }
}
window.island.onComeBack(() => tuck(false)); // the app was opened a second time

// ---------- Sound ----------

// Some things make their own sound when you click them.
const VOICES = { dog: ['bark', 0.5], dogCastle: ['bark', 0.5], catTower: ['meow', 0.5], chicken: ['rooster', 0.35], vacuumCat: ['meow', 0.4], chapel: ['bell', 0.5], clockTower: ['bell', 0.5], sheepPen: ['baa', 0.5] };
const HAMMERS = { stone: 'stone', tribe: 'stone', bronze: 'metal', iron: 'metal', steam: 'metal', electric: 'metal', atomic: 'metal', space: 'metal' };
let calledAt = -9;
let snoreAt = 0;
let lightning = false;
let struckHour = new Date().getHours();
function makeNoise(delta, hour) {
  const winter = climate.season === 'winter';
  const day = 1 - darkness;
  const alive = !['nothing', 'stone', 'leaving'].includes(state.era);
  if (state.hidden) sound.tick(now, delta, {});
  else sound.tick(now, delta, {
    fire: world.has('campfire') && !troubles.dark ? 0.35 + darkness * 0.3 : 0,
    rain: winter ? 0 : sky.wet * 0.8,
    wind: troubles.wind ? troubles.wind : winter ? 0.12 + sky.wet * 0.6 : climate.season === 'autumn' ? 0.08 : 0,
    birds: alive && !winter ? day * (1 - sky.wet) * (climate.season === 'autumn' ? 0.2 : 0.4) : 0,
    crickets: alive && !winter && climate.season !== 'spring' ? darkness * (1 - sky.wet) * 0.35 : 0,
    waves: troubles.active?.kind === 'flood' ? 0.5 : world.has('voyage') ? 0.3 : 0,
    traffic: world.has('traffic') ? 0.25 : 0,
  });
  for (const person of people()) if (person.root.visible && person.struck) sound.play(HAMMERS[state.era] ?? 'wood', 0.3);
  if (now > snoreAt && people().some((person) => person.root.visible && person.napping)) { sound.play('snore', 0.35); snoreAt = now + 4.6; }
  if (sky.flash && !lightning) sound.play('thunder', 0.7, 0.4 + Math.random());
  lightning = sky.flash;
  for (let bangs = sky.takeBangs(); bangs > 0; bangs--) sound.play('firework', 0.45, 0.15);
  // The church bell, once, on the hour
  if (Math.floor(hour) !== struckHour) {
    struckHour = Math.floor(hour);
    if (!demo && (world.has('chapel') || world.has('clockTower'))) sound.play('bell', 0.4);
  }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) sound.rest(); });

function placeSpeech() {
  const mark = state.hidden ? '' : gags.mark ? gags.mark : speech.firstChild ? '' : troubles.active ? '!' : openQuestion() && !gags.active ? '?' : people().some((each) => each.napping) ? 'z z z' : '';
  const over = (mark === '!' || mark === '?' || mark === gags.mark ? people()[0] : people().find((each) => each.napping)) ?? people()[0];
  badge.hidden = !replay && clock.speed === 1;
  badge.textContent = replay ? lines.menu.replay : `×${clock.speed}`;
  if (emote.textContent !== mark) emote.textContent = mark;
  emote.classList.toggle('alarm', mark === '!' || mark === '?');
  emote.classList.toggle('swear', mark !== '' && mark === gags.mark);
  if (mark) {
    over.root.getWorldPosition(where).setY(2.6 + Math.sin(now * 3) * 0.08).project(camera);
    emote.style.transform = `translate(${((where.x + 1) / 2) * innerWidth}px, ${((1 - where.y) / 2) * innerHeight}px) translate(-50%, -100%)`;
  }
  if (!speech.firstChild) return;
  if (now > bubbleUntil || state.hidden) { hush(); return; }
  placeBubble();
}
function placeBubble() {
  speaker.root.getWorldPosition(where).setY(speaker.root.position.y + 3).project(camera); // above whatever is on his head
  const x = ((where.x + 1) / 2) * innerWidth - speech.offsetWidth / 2;
  const y = ((1 - where.y) / 2) * innerHeight - speech.offsetHeight - 9; // the point of the bubble needs some room
  const room = innerWidth - speech.offsetWidth - (troubles.active ? 125 : 4); // never cover the thing he needs
  const left = Math.round(Math.max(4, Math.min(x, room)));
  speech.style.setProperty('--tail', `${Math.round(Math.max(30, Math.min(speech.offsetWidth - 30, ((where.x + 1) / 2) * innerWidth - left)))}px`);
  speech.style.transform = planning && plan.active ? `translate(${Math.round((innerWidth - speech.offsetWidth) / 2)}px, 6px)` : `translate(${left}px, ${Math.round(Math.max(4, y))}px)`;
}

// ---------- Mouse ----------

const ray = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const lump = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1);
const flatland = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hit = new THREE.Vector3();
const ground = new THREE.Vector3();
const sheet = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let solid = null;
let overThing = false;
let lastNear = -99; // when the mouse was on the island
let lookedAt = 0;
let pointedAt = null;
let grip = null;
let moved = false;

// ---------- The big hand ----------

const bag = document.getElementById('menu');
// Drag a tool onto the island, or click it and then click the island.
const toolButton = (name) => (tool) => {
  tool.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const again = hand.carried === name;
    putBack();
    if (again) return;
    hand.take(name);
    friend.took(name, Boolean(troubles.active) || gags.active !== null || Boolean(visitors.active) || state.hidden || replay !== null || people()[0].napping);
    tool.classList.add('taken');
    moved = false;
    grip = { hand: true, startX: event.screenX, startY: event.screenY };
    tool.setPointerCapture(event.pointerId);
  });
  tool.addEventListener('lostpointercapture', (event) => { grip = null; if (moved) letGo(event); });
};
// What he is working on right now
function building() {
  const hours = state.hours % CYCLE;
  const item = HISTORY.find((each) => hours >= each.start && hours < each.end);
  return item && lines.things[item.name] ? lines.menu.building.replace('{name}', lines.things[item.name][0]) : lines.menu.idle;
}
const menu = makeMenu({
  box: bag, renderer, canvas, back: () => putBack(),
  pages: {
    home: () => ({ say: building(), buttons: [
      ...(nextPlan() && !troubles.active && !visitors.active ? [{ label: lines.menu.plan, model: 'blueprint', run: askToPlan }] : []),
      { label: lines.menu.hand, model: 'bigHand', page: 'hand' },
      { label: lines.menu.album, model: 'book', run: () => { hush(); album.open(realHours()); } },
      { label: lines.menu.time, model: 'stopwatch', page: 'time' },
      { label: lines.menu.sound, model: 'gramophone', page: 'sound' },
      ...(EXTRA ? [{ label: lines.menu.who, model: 'heart', page: 'who' }] : []),
      { label: lines.menu.hide, model: 'shades', run: () => tuck(true) },
      { label: lines.goodbye, model: 'boot', run: () => window.close() },
    ] }),
    hand: () => ({ say: state.hidden ? lines.menu.drag : friend.status, buttons: TOOL_NAMES.map((name) => ({ label: lines.tools[name], model: TOOLS[name].model, tool: toolButton(name) })) }),
    time: () => ({ say: lines.fast.ask, buttons: [
      ...(demo ? [] : [[1, 'normal'], [60, 'hour'], [600, 'ten']].map(([speed, name]) => ({ label: lines.fast[name], on: clock.speed === speed, run: () => setSpeed(speed) }))),
      ...(state.hours > 0.1 ? [{ label: lines.menu.replay, run: startReplay }] : []),
    ] }),
    sound: () => ({ say: lines.sound.ask, buttons: Object.entries(WHEN).map(([name, value]) => ({ label: lines.sound[name], on: sound.mode === value, run: () => {
      sound.mode = value;
      sound.wake(now);
      window.island.setSound(value);
    } })) }),
    who: () => ({ say: lines.who.ask, buttons: EXTRA.choices.map((label, choice) => ({ label, on: who === choice, run: () => {
      who = choice;
      window.island.setWho(choice);
    } })) }),
  },
});
// How much of this age is over, 0 to 1
function partOfEra() {
  const hours = state.hours % CYCLE, next = ERA_NAMES[ERA_NAMES.indexOf(state.era) + 1];
  const from = state.era === 'nothing' ? 0 : eraStart(state.era), to = next ? eraStart(next) : LAUNCH;
  return Math.min(1, Math.max(0, (hours - from) / (to - from)));
}
function putBack() {
  hand.putBack();
  for (const each of bag.querySelectorAll('.taken')) each.classList.remove('taken');
}
// What is under the mouse, for a tool
function targetAt(event) {
  const what = whatIsAt(event);
  if (what === 'dog') return { kind: 'dog', name: 'dog', group: life.dog, spot: life.dog.position };
  if (what === 'him') return { kind: 'him', name: 'him', group: pointedAt.root, spot: pointedAt.root.position };
  const ground = ray.ray.intersectPlane(flatland, hit) && hit.length() < world.size ? world.land.worldToLocal(hit.clone()) : null;
  const near = ground && hand.leftovers.find(({ spot }) => Math.hypot(spot.x - ground.x, spot.z - ground.z) < 0.95);
  if (near) return near;
  const thing = thingAt(event, true);
  if (thing) return thing.item?.plot.along ? { ...thing, wide: true, spot: ground ?? thing.group.position } : thing;
  return ground && { kind: 'ground', name: 'ground', group: null, spot: ground };
}
function letGo(event) {
  const tool = hand.carried;
  putBack();
  if (!tool || state.hidden || replay) return;
  const target = targetAt(event);
  if (target) useTool(tool, target);
}
function useTool(tool, target) {
  const { x, z } = world.land.localToWorld(where.copy(target.spot));
  if (troubles.helpWith(TOOLS[tool].model, { x, z })) return;
  gags.cancel(now);
  day.felt(tool, target);
  friend.felt(tool, target);
  sound.wake(now);
  hand.use(tool, target, now);
  if (tool === 'sun' || tool === 'rain') snow.clear(target.spot.x, target.spot.z, tool === 'sun' ? 2.6 : 1.6);
}
// The demo can show every reaction, one after the other.
let tried = 0;
function tryNext() {
  const all = [
    { kind: 'him', name: 'him', group: people()[0].root, spot: people()[0].root.position },
    ...(life.dog.visible ? [{ kind: 'dog', name: 'dog', group: life.dog, spot: life.dog.position }] : []),
    ...everyThing().filter(({ visitor }) => !visitor).map(asTarget).filter(({ item, kind }) => !item?.plot.along || kind === 'water').map((target) => (target.item?.plot.along ? { ...target, wide: true, spot: new THREE.Vector3(Math.sin(0.5) * 9.5, 0, Math.cos(0.5) * 9.5) } : target)),
    ...hand.leftovers,
    { kind: 'ground', name: 'ground', group: null, spot: new THREE.Vector3(Math.sin(0.55) * 5.4, 0, Math.cos(0.55) * 5.4) },
  ];
  for (let tries = 0; tries < 80; tries++) {
    const tool = TOOL_NAMES[tried % 8], kind = KINDS[Math.floor(tried / 8) % KINDS.length];
    tried++;
    const fitting = all.filter((target) => target.kind === kind && target.group?.visible !== false);
    if (fitting.length) { useTool(tool, fitting.find((target) => lines.hand[`${tool} ${target.name}`]) ?? fitting[0]); return; }
  }
}

// Everything on the island that can be clicked
const everyThing = () => [...world.buildings.map(({ item, group, model, done }) => ({ name: done ? item.name : 'site', item, model, group })), ...life.clickable.filter((group) => group !== life.dog).map((group) => ({ name: group.userData.name, group })), ...friend.clickable.map((group) => ({ name: group.userData.name, group })), ...(visitors.group ? [{ name: visitors.active, group: visitors.group, visitor: true }] : [])];
const asTarget = (thing) => ({ ...thing, kind: kindOf(thing.name), spot: thing.group.position });

// What he built, and who lives there, has something to say too.
function thingAt(event, whole = false) {
  pointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
  ray.setFromCamera(pointer, camera);
  let best = null;
  for (const thing of everyThing()) {
    if (whole && thing.visitor) continue; // you don't throw things at guests
    const [first] = ray.intersectObject(thing.group);
    if (first && lines.things[thing.name] && (!best || first.distance < best.distance)) best = { thing, distance: first.distance, point: first.point };
  }
  if (!whole) pointedThing = best ? { ...best.thing, point: best.point } : null;
  return whole ? best && asTarget(best.thing) : best?.thing.name;
}
let pointedThing = null; // the last one that was found
function tellAbout(name) {
  speaker = people()[0];
  if (name === 'dog') life.pet(now);
  if (name !== visitors.active) album.see('nature', name);
  if (VOICES[name] && now - calledAt > 1.5) { calledAt = now; sound.play(...VOICES[name]); }
  const [title, line] = lines.things[name];
  if (!troubles.active) speaker.greet(now);
  say(line, 7, small(title));
}

// What he builds can be played with. Returns true if he has just told you about it.
const toys = makeToys({ world, sound, say: (text, seconds) => { speaker = people()[0]; say(text, seconds); }, lines: lines.toys });
// The ground and the sky answer too
const turf = makeGround({ world, people, sound, toss: toys.toss, lines: lines.toys, see: (id) => album.see('gags', id), say: (text, seconds) => { speaker = people()[0]; say(text, seconds); } });
const isBusy = () => Boolean(troubles.active) || Boolean(question) || Boolean(visitors.active && speech.querySelector('.row'));
function pokeSky(what) {
  const night = what === 'moon', kind = typeof what === 'number' ? 'cloud' : what;
  sky.poke(what);
  toys.used = true;
  sound.wake(now);
  sound.play('squeak', 0.4);
  if (kind !== 'cloud') seenUp.set(night ? 'fallingStar' : 'coolSun', now + 4);
  if (!isBusy() && now - saidAt > 4) { saidAt = now; speaker = people()[0]; say(pickOne(lines.toys[kind]), 5); }
}
let saidAt = -9;
const seenUp = new Map(); // what to put in the album, and when: the notice would be right in front of it
const HINT_AFTER = 200; // seconds
function poke(name, waits) {
  sound.wake(now);
  const spot = world.land.worldToLocal(pointedThing.point.clone()).setY(0);
  return toys.poke(pointedThing, spot, now, { quiet: waits || Boolean(troubles.active) || Boolean(question), silent: name in VOICES });
}

let skyThing = null; // the last one that was found
function whatIsAt(event) {
  if (album.contains(event.target)) return 'speech';
  if (!grip?.hand && (speech.contains(event.target) || event.target === badge || menu.contains(event.target))) return 'speech';
  pointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
  ray.setFromCamera(pointer, camera);
  if (troubles.grabBall(lump) && ray.ray.intersectsSphere(lump)) return 'tool';
  if (!state.hidden) {
    if (reveal.active && ray.intersectObject(reveal.group).length) return 'sheet';
    if (life.dog.visible && ray.intersectObject(life.dog).length) return 'dog';
    for (const person of people()) {
      person.root.getWorldPosition(lump.center).setY(1.05);
      lump.radius = 1.25;
      if (ray.ray.intersectsSphere(lump)) { pointedAt = person; return 'him'; }
    }
  }
  if (!state.hidden && !replay && turf.mole && ray.intersectObject(turf.mole).length) return 'mole';
  // The ground is enough to grab. Clicks above the rooftops pass through.
  if (ray.ray.intersectPlane(flatland, hit) && hit.length() < world.size + 0.1) return 'land';
  if (!state.hidden && !replay && (skyThing = sky.at(ray)) !== null) return 'sky';
  return null;
}

const groundAt = (event) => {
  if (speech.contains(event.target) || menu.contains(event.target)) return null;
  pointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
  ray.setFromCamera(pointer, camera);
  return ray.ray.intersectPlane(flatland, hit) ? world.land.worldToLocal(hit.clone()) : null;
};
// Shaking the window up and down or from side to side is an earthquake. Just moving it is not: that never turns round so often.
const SHAKES = 5, WITHIN = 1.5, FAR_ENOUGH = 26; // so many turns, in so many seconds, and how many pixels between them
const shaken = { x: null, y: null, turns: [] };
function shake(event) {
  for (const way of ['x', 'y']) {
    const at = way === 'x' ? event.screenX : event.screenY, was = (shaken[way] ??= { far: at, sign: 0 });
    if (Math.sign(at - was.far) === was.sign) was.far = at; // still going the same way
    else if (Math.abs(at - was.far) > FAR_ENOUGH) { Object.assign(was, { far: at, sign: Math.sign(at - was.far) }); shaken.turns.push(now); }
  }
  shaken.turns = shaken.turns.filter((when) => now - when < WITHIN);
  const going = troubles.active?.kind === 'earthquake';
  if (going ? !shaken.turns.length : shaken.turns.length < SHAKES) return;
  if (!going && (troubles.active || repair.count > 2 || replay || state.hidden || opening.active || album.isOpen || planning || question || state.era === 'nothing' || clock.speed > 1)) return;
  if (!going) { gags.cancel(now); visitors.stop(); friend.poked(); }
  troubles.shake(now);
}
function setSolid(value) {
  if (value !== solid) window.island.setSolid(value);
  solid = value;
}

setSolid(false); // until the mouse is over the island
let onHead = -9;
addEventListener('mousemove', (event) => {
  if (grip && !(event.buttons & 1)) endGrip(); // the button was let go somewhere we couldn't see it
  if (tucked) {
    onHead = performance.now();
    canvas.classList.add('on-him');
    if (grip && Math.hypot(event.screenX - grip.startX, event.screenY - grip.startY) > 5) moved = true;
    if (grip && moved) window.island.move(event.screenX - grip.x, event.screenY - grip.y);
    return;
  }
  if (hand.carried) {
    if (grip && Math.hypot(event.screenX - grip.startX, event.screenY - grip.startY) > 8) moved = true;
    pointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
    ray.setFromCamera(pointer, camera);
    if ((moved || !grip) && ray.ray.intersectPlane(flatland, hit)) hand.move(hit, hit.length() < world.size ? 0.9 : 1.4);
    if (grip) return;
  }
  if (grip) {
    if (Math.hypot(event.screenX - grip.startX, event.screenY - grip.startY) > 5) moved = true;
    if (grip.tool) {
      // Carry it at the height it is flying at
      pointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
      ray.setFromCamera(pointer, camera);
      sheet.constant = -troubles.height;
      if (moved && ray.ray.intersectPlane(sheet, hit) && ray.ray.intersectPlane(flatland, ground)) troubles.drag(hit, ground);
    } else if (moved) { window.island.move(event.screenX - grip.x, event.screenY - grip.y); shake(event); }
    return;
  }
  if (planning && plan.active) { plan.point(groundAt(event)); lastNear = now; canvas.classList.toggle('on-him', plan.point(groundAt(event)) >= 0); setSolid(event.target !== canvas || (ray.ray.intersectPlane(flatland, hit) !== null && hit.length() < world.size + 1)); return; }
  const target = whatIsAt(event);
  friend.look(target !== null);
  if (target) lastNear = now;
  if (target) { sound.wake(now); menu.stay(now); }
  if (target !== 'land') overThing = false;
  else if (now - lookedAt > 0.1) { lookedAt = now; overThing = !replay && !state.hidden && Boolean(thingAt(event)); }
  canvas.classList.toggle('on-him', target === 'him' || target === 'dog' || target === 'sheet' || target === 'sky' || target === 'mole' || overThing);
  canvas.classList.toggle('on-tool', target === 'tool');
  setSolid(target !== null);
});
document.addEventListener('mouseleave', () => friend.look(false));
canvas.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  moved = false;
  Object.assign(shaken, { x: null, y: null, turns: [] });
  grip = { x: event.screenX - screenX, y: event.screenY - screenY, startX: event.screenX, startY: event.screenY, tool: !tucked && whatIsAt(event) === 'tool' };
  if (grip.tool) troubles.grab();
  canvas.setPointerCapture(event.pointerId);
});
function endGrip() {
  if (grip?.tool) troubles.release(!moved);
  grip = null;
}
canvas.addEventListener('lostpointercapture', endGrip);
canvas.addEventListener('click', (event) => {
  if (tucked && !moved) { tuck(false); return; }
  if (tucked || moved || replay || state.hidden) return;
  if (planning && plan.active) { const place = plan.point(groundAt(event)); if (place >= 0) settle(place); return; }
  if (hand.carried) { letGo(event); return; }
  const target = whatIsAt(event);
  if (target === 'him') { if (!gags.poke(now)) chat(pointedAt); else if (people()[0].doing === 'huff') friend.poked(); }
  else if (target === 'dog') tellAbout('dog');
  else if (target === 'mole') { sound.wake(now); turf.hit(now, isBusy()); }
  else if (target === 'sky') pokeSky(skyThing);
  else if (target === 'sheet') { if (!speech.querySelector('.row')) { hush(); reveal.pull(now); } }
  else if (target === 'land') {
    const name = thingAt(event);
    // A push from the big hand counts for a few blows of his little hammer
    if (pointedThing?.item && repair.isBroken(pointedThing.item) && !troubles.active) { repair.mend(pointedThing.item, demo ? 2 : 5); sound.wake(now); sound.play('wood', 0.5); return; }
    if (!name) { const spot = groundAt(event); if (spot && state.era !== 'nothing') { sound.wake(now); if (turf.click(spot, now, { cold: climate.season === 'winter', quiet: isBusy() })) toys.used = true; } return; }
    const waits = Boolean(visitors.active && speech.querySelector('.row')); // an offer waits for its answer
    const known = !pointedThing.visitor && poke(name, waits);
    if (!waits && !known) tellAbout(name);
  }
});
// The wheel turns the island.
addEventListener('wheel', (event) => { if (tucked || album.contains(event.target)) return; turn += event.deltaY * 0.0022; if (!troubles.active && !state.hidden && !replay) gags.spun(event.deltaY * 0.0022, now); }, { passive: true });

// ---------- Time ----------

async function readClock() {
  const before = decided;
  clock = await window.island.clock();
  clockAt = performance.now();
  if (!demo && before === decided && (clock.answers !== answers || (clock.plans ?? '-') !== plans)) { answers = clock.answers; plans = clock.plans ?? '-'; follow(answers, plans); }
}
setInterval(readClock, 5000);

function realHours() {
  if (demo) return demoHours(demoStep);
  const hours = clock.hours + ((performance.now() - clockAt) / 3600000) * clock.speed;
  // While fast forwarding, never run past the moment where clock.js will stop
  return clock.speed > 1 && hours % CYCLE < clock.hours % CYCLE ? clock.hours : clock.speed > 1 && hours % CYCLE > LAUNCH ? hours - (hours % CYCLE) + LAUNCH : hours;
}
function currentHours() {
  if (!replay) return realHours();
  const done = (now - replay.from) / replay.seconds;
  if (done >= 1) { endReplay(true); return realHours(); }
  return demoHours(replay.last * done);
}

// Keys for the demo only: right = next era, left = this era again, up (hold) = fast, E = something goes wrong,
// S = next season, W = next weather, H = next holiday, N = day or night, G = something silly,
// T = the big hand tries the next thing, D = the next part of his day, A = the album (with shift: all of it), C = the other choice in this age, V = the next visitor, X = Sunday or not,
// R = he shovels the snow (in winter), P = he asks what to build next, and where,
// F = the next way he feels about the hand (with shift: a present, or a complaint)
const isSunday = () => pretend.sunday ?? new Date().getDay() === 0;
const pretend = { sunday: null, season: null, holiday: undefined, hour: null };
const held = new Set();
if (demo) {
  const kinds = Object.keys(lines.troubles);
  let turnOf = 0, dayOf = 0;
  addEventListener('keyup', (event) => held.delete(event.key));
  addEventListener('keydown', (event) => {
    held.add(event.key);
    const era = ERA_NAMES.indexOf(state.era);
    const jump = { ArrowRight: era + 1, ArrowLeft: era }[event.key];
    if (jump !== undefined) demoStep = era < 0 ? 0 : DEMO_STOPS.indexOf(jump < ERA_NAMES.length ? eraStart(ERA_NAMES[jump]) : MOMENTS.at(-1));
    if (jump !== undefined) { answers = answers.slice(0, Math.max(0, jump - 2)); follow(answers, plans); endPlan(); asked = null; askAgain = 0; hush(); } // the questions from here on can be asked again
    const next = (list, from) => list[(list.indexOf(from) + 1) % list.length];
    if (!event.repeat) {
      const key = event.key.toLowerCase();
      if (key === 's') pretend.season = next(['winter', 'spring', 'summer', 'autumn'], climate.season);
      if (key === 'w') sky.set(next(WEATHER, sky.weather));
      if (key === 'h') pretend.holiday = next(HOLIDAYS, holiday);
      if (key === 't' && event.shiftKey) tried += 8; // the next kind of target
      else if (key === 't') { troubles.stop(now); hush(); tryNext(); }
      if (key === 'g') { troubles.stop(now); hush(); gags.ask(); }
      if (key === 'm') { troubles.stop(now); hush(); gags.askBig(state.era); }
      if (key === 'd') { troubles.stop(now); hush(); const parts = [...day.likes(state.era), 'meal', 'sulk']; day.ask(parts[dayOf++ % parts.length]); }
      if (key === 'a') { if (event.shiftKey) album.seeAll(); album.open(state.hours); }
      if (key === 'c' && QUESTIONS[state.era]) { hush(); setAnswer(state.era, answerTo(state.era) === '1' ? '0' : '1'); }
      if (key === 'v') { troubles.stop(now); gags.cancel(now); hush(); visitors.ask(state.era); }
      if (key === 'f') { troubles.stop(now); gags.cancel(now); hush(); if (event.shiftKey) friend.ask(); else friend.set({ 0: 30, 1: 80, 2: -30, [-1]: -80, [-2]: 0 }[friend.level]); }
      if (key === 'p') { troubles.stop(now); gags.cancel(now); hush(); askToPlan(); }
      if (key === 'r') { troubles.stop(now); hush(); day.ask('dig'); }
      if (key === 'x') pretend.sunday = !isSunday();
      if (key === 'n') pretend.hour = darkness > 0.5 ? 11 : event.shiftKey ? 3 : 22;
    }
    if (event.key.toLowerCase() === 'e' && !event.repeat) {
      // Goes through all of them, skipping what makes no sense yet
      for (let tries = 0; tries < kinds.length && !troubles.start(kinds[turnOf++ % kinds.length], now); tries++);
    }
  });
}

const today = { minute: -1 }; // looked up once a minute
let holiday = null;
let lastEra = state.era;
let last = performance.now();
function draw(time) {
  requestAnimationFrame(draw);
  if (time - last < quality.frame - 4) return;
  const delta = Math.min(0.1, (time - last) / 1000);
  quality.fit();
  if (canvas.width !== Math.floor(innerWidth * renderer.getPixelRatio()) || canvas.height !== Math.floor(innerHeight * renderer.getPixelRatio())) renderer.setSize(innerWidth, innerHeight, false);
  if (tucked) {
    // The world goes on in the clock, but nobody has to draw it. Twelve small pictures a second are enough.
    if (time - last < 80) return;
    last = time;
    if (demo) demoStep += delta / DEMO_PART;
    const left = screenX + innerWidth / 2 < screen.availLeft + screen.availWidth / 2;
    peek.tick(time / 1000, delta, { who: who === 1 ? 1 : 0, era: state.era, left, hover: performance.now() - onHead < 1500 });
    renderer.render(peek.scene, peek.camera);
    return;
  }
  quality.measure((time - last) / 1000);
  last = time;
  now += delta;

  hand.before();
  if (demo && !question && !planning && !visitors.active) demoStep += (delta / DEMO_PART) * (held.has('ArrowUp') ? 60 : 1);
  state = world.show(currentHours(), now, climate);
  const date = new Date();
  if (date.getMinutes() !== today.minute) Object.assign(today, { minute: date.getMinutes(), season: seasonOn(date), holiday: holidayOn(date) });
  const hour = pretend.hour ?? (replay ? 12 : demo ? (now * 0.2 + 9) % 24 : date.getHours() + date.getMinutes() / 60);
  holiday = replay ? null : pretend.holiday ?? today.holiday;
  climate.tick(now, delta, { ...state, size: world.size, quick: replay !== null, outside: pretend.season ?? today.season, blizzard: sky.wet });
  snow.tick(now, delta, {
    winter: climate.season === 'winter', falling: sky.wet, keeps: climate.keeps, quick: replay !== null, hidden: state.hidden,
    walkers: [...people().map(({ root }, i) => ({ x: root.position.x, z: root.position.z, wide: 0.34 + i * 0.001 })), ...(life.dog.visible ? [{ x: life.dog.position.x, z: life.dog.position.z, wide: 0.22 }] : [])],
  });
  light(hour);
  sky.tick(now, delta, {
    hour, dark: darkness, season: climate.season, date, view, middle, size: world.size, hidden: state.hidden, bigMoon: holiday === 'fullMoon',
    calm: replay !== null || ['drought', 'fire', 'snow', 'smog'].includes(troubles.active?.kind),
  });
  // Fireworks for a new age, and for a new year
  if (state.era !== lastEra) {
    if (state.era === 'nothing' && lastEra === 'leaving' && !replay) opening.start(now, true);
    else if (opening.active) { if (state.era === 'stone' && !demo) opening.begins(now); else opening.stop(); }
    if (!replay && !demo && !['nothing', 'stone', 'leaving'].includes(state.era) && ERA_NAMES.indexOf(state.era) === ERA_NAMES.indexOf(lastEra) + 1) {
      sky.party(12);
      sound.wake(now, 14);
      speaker = people()[0];
      say(lines.newEra.replace('{name}', lines.eras[state.era].name), 9);
    } else if (demo && state.era !== 'nothing') sky.party(5);
    lastEra = state.era;
  }
  if (replay) lastEra = state.era;
  if (holiday === 'newYear' && (darkness > 0.3 || pretend.holiday)) sky.party(1);
  troubles.tick(now, delta, { ...state, dark: darkness, winter: climate.season === 'winter', quiet: replay !== null, wait: gags.active !== null || hand.busy || Boolean(visitors.active) || Boolean(planning) });
  repair.tick(now, { quiet: replay !== null || state.hidden || clock.speed > 1 || state.era === 'nothing', busy: Boolean(troubles.active) });
  if (repair.active && !troubles.active) day.drop(now);
  reveal.tick(now, {
    done: held.has('ArrowUp') || clock.speed > 60 ? (world.takeDone(), null) : world.takeDone(), near: now - lastNear < 4,
    free: !troubles.active && gags.active === null && !visitors.active && !hand.busy && !hand.carried && !album.isOpen && !speech.firstChild && !opening.active,
    quiet: replay !== null || state.hidden || state.era === 'nothing',
  });
  gags.tick(now, delta, { era: state.era, cold: climate.season === 'winter', quiet: replay !== null || state.hidden || Boolean(planning) || Boolean(troubles.active) || Boolean(visitors.active) });
  visitors.tick(now, { era: state.era, dark: darkness, quiet: replay !== null || state.hidden || clock.speed > 1 || state.era === 'nothing', wait: Boolean(troubles.active) || gags.active !== null || hand.busy || album.isOpen || Boolean(speech.firstChild) });
  life.tick(now, delta, { ...state, size: world.size, season: climate.season, holiday, wet: sky.wet, excited: Boolean(troubles.active) });
  day.tick(now, delta, { era: state.era, hour, sunday: isSunday(), wet: sky.wet, winter: climate.season === 'winter', camera: -turn, busy: Boolean(troubles.active) || repair.active || gags.active !== null || (!demo && state.hours < 0.2), quiet: replay !== null || state.hidden || clock.speed > 1 });
  const chores = [...world.finished(() => true).map(({ item }) => item.plot), ...life.chores];
  // Most people are home in the evening, so he only dozes off now and then before ten. And never in his first half hour.
  const sleepy = state.hours % CYCLE < 0.5 ? -0.2 : darkness * (hour >= 22 || hour < 6 ? 1 : 0.2);
  for (const person of everybody) {
    person.root.visible = !state.hidden && people().includes(person);
    if (!person.root.visible) continue;
    person.tick(now, delta, {
      target: repair.site ?? world.site, era: state.era, hurry: replay ? 3 : demo || clock.speed > 1 ? 2 : 1, camera: -turn,
      wrong: troubles.plot, chores: repair.active ? [] : chores, urgent: repair.active, dark: repair.active ? -0.2 : demo || replay ? 0 : sleepy,
    });
  }

  // Two people who stand still don't stand in each other. She makes room.
  if (people().length > 1 && !gags.active && everybody.every((person) => STILL.includes(person.doing))) {
    const [{ at: his }, { at: hers }] = everybody, turn = Math.atan2(Math.sin(hers.angle - his.angle), Math.cos(hers.angle - his.angle));
    if (Math.hypot(turn * hers.radius, hers.radius - his.radius) < 1.15) hers.angle += (turn < 0 ? -1 : 1) * delta * 0.9 / Math.max(1, hers.radius);
  }

  friend.tick(now, {
    hidden: state.hidden || state.era === 'nothing', quiet: replay !== null, small: world.size < 7.4,
    wait: clock.speed > 1 || Boolean(troubles.active) || gags.active !== null || Boolean(visitors.active) || hand.busy || Boolean(hand.carried) || album.isOpen || Boolean(speech.firstChild),
  });
  if (!welcomed && now > 0) {
    // The very beginning, or the next day
    if (state.era === 'nothing') { welcomed = true; opening.start(now, realHours() >= CYCLE); } else if (now > 2 || demo) {
      welcomed = true;
      const site = HISTORY.find(({ start, end }) => state.hours % CYCLE >= start && state.hours % CYCLE < end);
      if (!demo && !state.hidden && !troubles.active && !speech.firstChild && state.hours > 0.05) opening.welcome(now, lines.things[site?.name]?.[0]);
    }
  }
  gags.after(now);
  toys.tick(now);
  if (replay || state.hidden) turf.stop();
  turf.tick(now);
  if (sky.starFalls && darkness > 0.3 && !seenUp.has('fallingStar')) seenUp.set('fallingStar', now + 4);
  for (const [id, when] of seenUp) if (now > when) { seenUp.delete(id); album.see('sky', id); }
  // Somebody has been looking for a while and never touched anything. He says it once.
  if (!toys.used && now > HINT_AFTER && now - lastNear < 1.5 && isFree() && !speech.firstChild && !question && !planning && world.finished(() => true).length > 1) { toys.used = true; speaker = people()[0]; say(pickOne(lines.toys.hint), 7); }
  if (replay) opening.stop(); else opening.tick(now);
  if (replay || state.hidden) { if (hand.leftovers.length || hand.busy || hand.carried) { hand.stopAll(); putBack(); } }
  else hand.tick(now, delta);
  makeNoise(delta, hour);
  tickQuestion();
  tickPlan();

  lookAround();
  if (now > foundUntil) foundBox.hidden = true;
  aim();
  // Behind the open album the island doesn't have to be drawn. It goes on, but nobody can see it.
  menu.tick(now, { name: lines.eras[state.era].name, part: partOfEra(), hidden: Boolean(replay) || state.hidden || album.isOpen, busy: hand.carried });
  const pictures = album.tick();
  if (album.isOpen && !pictures) { placeSpeech(); return; }
  renderer.shadowMap.needsUpdate = quality.shadowsToo;
  if (weak) drawRested(world.land, [sun.intensity, glow.intensity, night.value]);
  else renderer.render(scene, camera);
  placeSpeech();
}
aim();
requestAnimationFrame(draw);
