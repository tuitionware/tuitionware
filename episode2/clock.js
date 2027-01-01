// Remembers how many minutes old the world is: the time the app has been open, plus fast forwarding,
// plus a little for every time the user helped. The paid version also remembers who lives there (0, 1 or 2).
// And when to play sound: 0 = when the mouse is near, 1 = always, 2 = never. And which pictures in the album have been found,
// as numbers like "1f.3.0" (see ui/album.js). And what you told him to build in every age, like "01-1" (see ui/history.js).
// And for everything he builds, what you chose and which of the 31 places, like "--0a3c" (see ui/history.js).
// And how he feels about the big hand, from -100 to 100 (see ui/friend.js).
// And where on the screen the user put the island, like "1320,432". Nothing else is ever saved. It is kept in two small files that take turns,
// so a power cut while saving can't destroy the civilization.

const { mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');

const TICK = 5000;
const SAVE_EVERY = 60000;
const SPEEDS = [1, 60, 600];
const LAUNCH = 1000 * 60; // minutes. The same moments as LAUNCH and CYCLE in ui/history.js
const CYCLE = 1001 * 60;

const FOUND = /^[0-9a-f]{1,64}(?:\.[0-9a-f]{1,64}){0,15}$/;
// Everything that is in one or the other. A picture that was found once is never lost again.
function together(one, other) {
  const [a, b] = [one.split('.'), other.split('.')];
  return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (BigInt(`0x${a[i] ?? 0}`) | BigInt(`0x${b[i] ?? 0}`)).toString(16)).join('.');
}

function read(file) {
  try {
    const found = /^(\d{1,9}\.\d)(?: ([012])(?: ([012])(?: ([0-9a-f.]+)(?: ([01-]{1,32})(?: (-?\d{1,3})(?: ([0-9a-z-]{1,512})(?: (-?\d{1,6},-?\d{1,6}))?)?)?)?)?)?)?\n$/.exec(readFileSync(file, 'utf8'));
    return found ? { minutes: Number(found[1]), who: Number(found[2] ?? 0), sound: Number(found[3] ?? 0), found: FOUND.test(found[4] ?? '') ? found[4] : '0', answers: found[5] ?? '-', heart: Math.max(-100, Math.min(100, Number(found[6] ?? 0))), plans: found[7] ?? '-', place: found[8]?.split(',').map(Number) ?? null } : null; // a half-written file counts as nothing
  } catch {
    return null;
  }
}

// folder is null in the demo: then nothing is read or saved.
function startClock(folder) {
  const files = folder ? ['minutes-a.txt', 'minutes-b.txt'].map((name) => path.join(folder, name)) : [];
  const [a, b] = files.map(read);
  const newest = (a?.minutes ?? -1) > (b?.minutes ?? -1) ? a : b;
  let { minutes, who, sound, answers, heart, plans } = newest ?? { minutes: 0, who: 0, sound: 0, answers: '-', heart: 0, plans: '-' };
  let found = together(a?.found ?? '0', b?.found ?? '0');
  let place = newest?.place ?? null, moved = false;
  let turn = newest && newest === a ? 1 : 0; // write over the older one first
  let speed = 1; // always normal when the app starts
  let last = performance.now();
  let saved = last;

  // Every way the world gets older goes through here
  function grow(by) {
    const round = Math.floor(minutes / CYCLE);
    minutes += by;
    if (Math.floor(minutes / CYCLE) > round) answers = plans = '-'; // a new world, and all the questions again
  }

  function tick() {
    const now = performance.now();
    // Time while the computer was asleep doesn't count. He was asleep too.
    const passed = (Math.min(now - last, TICK * 2) / 60000) * speed;
    const toLaunch = LAUNCH - (minutes % CYCLE);
    last = now;
    if (speed > 1 && toLaunch <= passed) {
      // Nobody should miss the ending: fast forward stops right before it.
      grow(Math.max(0, toLaunch));
      speed = 1;
    } else grow(passed);
  }

  function save() {
    if (!folder) return;
    tick();
    if (moved) grow(0.1); // so this file counts as the newest one
    moved = false;
    saved = last;
    try {
      mkdirSync(folder, { recursive: true });
      writeFileSync(files[turn], `${minutes.toFixed(1)} ${who} ${sound} ${found} ${answers} ${heart} ${plans}${place ? ` ${place.join()}` : ''}\n`);
      turn = 1 - turn;
    } catch {
      // The disk is full or locked. Try again in a minute.
    }
  }

  setInterval(() => {
    tick();
    if (last - saved >= SAVE_EVERY) save();
  }, TICK);

  return {
    save,
    get place() { return place; }, // [x, y], or null if he was never moved
    // Written down with the next save, not for every step of the mouse
    setPlace(x, y) {
      const wanted = [Math.round(x), Math.round(y)];
      if (!wanted.every((each) => Math.abs(each) < 1e6) || wanted.join() === place?.join()) return;
      place = wanted;
      moved = true;
    },
    state() {
      tick();
      return { hours: minutes / 60, speed, who, sound, found, answers, heart, plans };
    },
    // At most four hours at a time, however often the page asks
    skip(wanted) {
      if (!Number.isFinite(wanted)) return;
      grow(Math.min(Math.max(wanted, 0), 240));
      save();
    },
    setSpeed(wanted) {
      tick();
      if (SPEEDS.includes(wanted)) speed = wanted;
    },
    setWho(wanted) {
      if (![0, 1, 2].includes(wanted)) return;
      who = wanted;
      grow(0.1); // so this file counts as the newest one
      save();
    },
    setFound(wanted) {
      if (typeof wanted !== 'string' || !FOUND.test(wanted)) return;
      found = together(found, wanted);
      grow(0.1); // so this file counts as the newest one
      save();
    },
    // An answer is final: only a missing one can be filled in.
    setAnswers(wanted) {
      if (typeof wanted !== 'string' || !/^[01-]{1,32}$/.test(wanted)) return;
      answers = Array.from({ length: Math.max(answers.length, wanted.length) }, (_, i) => ((answers[i] ?? '-') === '-' ? wanted[i] ?? '-' : answers[i])).join('');
      grow(0.1);
      save();
    },
    // Two signs for everything he builds. What was chosen once stays: only what is still missing can be filled in.
    setPlans(wanted) {
      if (typeof wanted !== 'string' || !/^(?:[0-9a-z-]{2}){1,256}$/.test(wanted)) return;
      const pair = (from, i) => (from.length > i * 2 + 1 ? from.slice(i * 2, i * 2 + 2) : '--');
      plans = Array.from({ length: Math.max(plans.length, wanted.length) / 2 | 0 }, (_, i) => (pair(plans, i) === '--' ? pair(wanted, i) : pair(plans, i))).join('');
      grow(0.1);
      save();
    },
    setHeart(wanted) {
      if (!Number.isInteger(wanted) || Math.abs(wanted) > 100) return;
      heart = wanted;
      grow(0.1);
      save();
    },
    setSound(wanted) {
      if (![0, 1, 2].includes(wanted)) return;
      sound = wanted;
      grow(0.1);
      save();
    },
  };
}

module.exports = { startClock };
