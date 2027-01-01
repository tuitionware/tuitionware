// Whoever lives here. In the free version that is one beaver, alone. He walks, carries, hammers, does chores, worries and falls asleep.
import * as THREE from './three.module.js';
import { build, shadowOf } from './kit.js';
import { ROAD } from './history.js';
import { arm, BROW, brow, closedEyes, COATS, ear, eyeballs, leg, lids, MOUTHS, shirt, skull, snout, tail, teeth, torso } from './beaver.js';
import { crate, EARS_IN, hammer as hammerShape, HATS, HIGH, hurtThumb, potHat } from './hats.js';
import { cookie, dizzyStars } from './props.js';

// Things he does until they are over, whatever else is going on
const ACTS = ['greet', 'cheer', 'ouch', 'dizzy', 'chase', 'awkward', 'huff', 'peek', 'eat', 'dance', 'zapped', 'flail', 'panic', 'stretch', 'gnaw', 'halt', 'still', 'hang'];
const SITS = ['nap', 'meal', 'drum', 'read', 'chess', 'sulk']; // on the ground
// Digging in the snow: out, up, throw. 0 to 1, and he throws at SHOVEL_THROW.
export const SHOVEL_THROW = 0.62;
export const shovelBeat = (time) => (time * 0.72) % 1;
const FAR = 8.75; // where he stands to work on the outermost plots

const ink = '#17141f';
const CLOTHES = {
  nothing: '#a9713f', stone: '#a9713f', tribe: '#8d5a34', farm: '#b59a6a', bronze: '#f1ead8', iron: '#5f7a4d', empire: '#f3efe4', village: '#6f9a57', kingdom: '#a33b52', discovery: '#2f4a7a',
  steam: '#5a5f73', electric: '#7a5c44', atomic: '#c9473f', city: '#f08a3c', neon: '#7b4fc4', online: '#4d4f63', green: '#5da271', future: '#eef1f6', space: '#eef1f6', leaving: '#eef1f6',
};

// His face: [how high the brows are, how much they frown, has he had enough?]
const FEELINGS = {
  hammer: [-0.015, 0.3], tend: [-0.015, 0.3], shovel: [-0.015, 0.3], blow: [0.04, 0], cheer: [0.05, 0], dance: [0.04, 0], ouch: [0.02, -0.45], panic: [0.06, -0.4], worry: [0.05, -0.45], chase: [0, 0.4], flail: [0.07, -0.2], zapped: [0.08, 0], dizzy: [0.03, -0.35],
  huff: [-0.035, 0.4, true], sulk: [-0.03, 0.3, true], awkward: [0.02, 0, true], eat: [0.03, 0], meal: [0.02, 0], greet: [0, 0.1], nap: [0, 0], sleep: [0, 0], stretch: [0.04, -0.1], gnaw: [-0.01, 0.15], halt: [-0.02, 0.35], still: [0.07, -0.15], hang: [0.07, -0.35], stars: [0.05, -0.1], goggles: [0.06, 0],
};
const BROW_Y = BROW(1)[1];

function part(fill, x, y, z, parent) {
  const { group } = build(fill, true, true);
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

// look: how somebody else differs from him. side: how far from him that person works, so nobody shares a hammer.
export function makeBuilder(look = {}, side = 0) {
  const clothes = { ...CLOTHES, ...look.clothes };
  const coat = look.coat ?? COATS.him;
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  root.scale.setScalar(0.98);

  part((k) => torso(k, coat), 0, 0, 0, body);
  const paddle = part((k) => tail(k, coat), 0, 0.3, -0.44, body);
  const head = part((k) => { skull(k, coat); look.extra?.(k); }, 0, 1.13, 0.03, body);
  head.scale.setScalar(1.42);
  const muzzle = part((k) => { snout(k, coat); teeth(k); }, 0, 0, 0, head);
  const ears = [-1, 1].map((x) => { const group = part((k) => ear(k, coat), x * 0.345, 0.225, -0.02, head); group.rotation.z = -x * 0.55; return group; });
  const awake = part(eyeballs, 0, 0, 0, head);
  const sleepy = part((k) => lids(k, coat), 0, 0, 0, awake);
  const asleep = part(closedEyes, 0, 0, 0, head);
  const brows = [-1, 1].map((x) => part((k) => brow(k, coat, x), ...BROW(x), head));

  const joint = (x, y, z = 0) => { const group = new THREE.Group(); group.position.set(x, y, z); body.add(group); return group; };
  const legs = [joint(-0.27, 0.215, 0.24), joint(0.27, 0.215, 0.24)];
  for (const each of legs) each.scale.setScalar(1.15);
  const arms = [joint(-0.5, 0.62, 0.12), joint(0.5, 0.62, 0.12)];
  const hold = joint(0, -0.2, 0.32); // whatever he carries in front of him

  // Clothes and hats are made when their age begins, and thrown away after it.
  const hats = { ...HATS, ...look.hats };
  let dressed = null, wardrobe = [];
  let hatOn = null, pot = null; // the pot is for when he doesn't trust the sky
  function dress(era) {
    if (era === dressed) return;
    dressed = era;
    for (const piece of wardrobe) { piece.removeFromParent(); piece.traverse((each) => each.geometry?.dispose()); }
    const color = clothes[era];
    wardrobe = [
      ...(era === 'nothing' ? [] : [part((k) => shirt(k, era, color), 0, 0, 0, body)]),
      ...arms.map((each, i) => part((k) => arm(k, era, color, coat, i ? 1 : -1), 0, 0, 0, each)),
      ...legs.map((each) => part((k) => leg(k, era, coat), 0, 0, 0, each)),
    ];
    const hat = hats[era === 'leaving' ? 'space' : era];
    hatOn = null;
    if (hat) { const group = hatOn = part((k) => hat(k, coat), 0, era === 'nothing' ? 0 : HIGH[era] ?? 0.115, 0, head); if (era !== 'nothing') group.scale.setScalar(0.93); wardrobe.push(group); }
    for (const each of ears) each.visible = !pot?.visible && !EARS_IN.includes(era);
    for (const piece of wardrobe) shadowOf(piece); // so you can still find him behind a skyscraper
  }
  const hammer = part(hammerShape, 0, -0.45, 0.04, arms[1]);
  const load = part(crate, 0, 0.45, 0.88, body);

  const thumb = part(hurtThumb, 0, -0.52, 0.08, arms[1]);
  const stars = part(dizzyStars, 0, 0.62, 0, head);

  const frizz = part((k) => { k.ball(0.36, ink, 0, 0.24, -0.06); for (let i = 0; i < 26; i++) { const a = i * 2.4, out = 0.12 + (i % 5) * 0.27; k.cone(0.09, 0.42 + (i % 3) * 0.08, ink, Math.sin(a) * Math.sin(out) * 0.3, 0.26 + Math.cos(out) * 0.3, Math.cos(a) * Math.sin(out) * 0.26 - 0.06, { rx: out, ry: a, seg: 7 }); } }, 0, 0.06, 0, head);
  const snack = new THREE.Group(), bite = part(cookie, 0, 0, 0, snack);
  snack.position.set(0, 0.72, 0.98); bite.rotation.x = Math.PI / 2; bite.scale.setScalar(0.56);
  body.add(snack);

  const [smile, frown] = ['smile', 'frown'].map((name) => part(MOUTHS[name], 0, 0, 0, head));

  shadowOf(root);

  // Where he is, on a map of circles: distance from the middle and angle
  const at = { radius: 1.4, angle: 0.4 + side * 5 };
  let facing = 0;
  let route = [];
  let job = null;
  let chore = null;
  let carrying = false;
  let doing = 'look';
  let beat = 0, struck = false;
  let until = 0;
  let way = 1;
  let walked = 0;
  let trouble; // undefined: all is well. null: something is wrong with him. Otherwise the plot in trouble.
  let daily = null; // something that isn't work: { what, radius, angle, face, high }. See day.js
  let mood = 0; // -1 to 1
  let boost = 0; // full of coffee until then

  // ---------- His face, his ears and his tail ----------

  const brow1 = { up: 0, turn: 0 }, brow2 = { up: 0, turn: 0 };
  function feel(time, delta, moving) {
    const what = moving && !ACTS.includes(doing) ? 'walk' : doing;
    // [how high his brows are, how much they frown (or plead, below zero), has he had enough?]
    const [up, frowns, fed] = FEELINGS[what] ?? (mood < -0.3 ? [0, -0.3, false] : mood > 0.35 ? [0.03, 0, false] : [0, -0.04, false]);
    const doubt = what === 'greet' || (what === 'look' && time % 9 < 2.5); // one brow goes up
    const speed = Math.min(1, delta * 12);
    for (const [i, state] of [brow1, brow2].entries()) {
      const more = doubt && i ? 0.055 : 0;
      state.up += (up + more - state.up) * speed;
      state.turn += ((more ? -0.15 : frowns) - state.turn) * speed;
      brows[i].position.y = BROW_Y + state.up;
      brows[i].rotation.z = (i ? 1 : -1) * state.turn;
    }
    sleepy.visible = fed === true;
    muzzle.position.y = what === 'eat' || what === 'meal' || what === 'gnaw' ? Math.sin(time * 14) * 0.014 : 0;
    // An ear twitches now and then
    const twitch = time % 5.3 < 0.35 ? Math.sin((time % 5.3) * 36) * 0.22 : 0;
    ears.forEach((each, i) => { each.rotation.z = (i ? -1 : 1) * (0.55 + (up < 0 || frowns < -0.2 ? 0.35 : 0)) + (i === (Math.floor(time / 5.3) % 2) ? twitch : 0); });
    // The tail: it swings when he walks, wags when he is happy and hits the ground when he is not
    const angry = what === 'huff' || what === 'ouch' || what === 'sulk';
    const slap = angry ? Math.max(0, Math.sin(time * (what === 'ouch' ? 11 : 5))) ** 0.6 : 0;
    const happy = smile.visible;
    paddle.rotation.x = what === 'sleep' ? -1.45 : -0.24 + slap * 0.75 + (moving ? Math.abs(Math.sin(walked * 7)) * 0.16 : Math.sin(time * 1.3) * 0.04) + (happy ? 0.25 : 0);
    paddle.rotation.y = moving ? Math.sin(walked * 7) * 0.2 : happy ? Math.sin(time * 11) * 0.4 : Math.sin(time * 0.9) * 0.08;
  }

  const turnTo = (from, to, amount) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * amount;
  // He walks out to the ring road, along it, and in again. That way he never walks through a building.
  const between = (i) => ((i + 0.5) / 7) * Math.PI * 2; // gaps between the inner plots
  function gapNear(angle) {
    return between(Math.round((angle / (Math.PI * 2)) * 7 - 0.5));
  }
  const outerGap = (angle) => (Math.floor(angle / (Math.PI / 6)) + 0.5) * (Math.PI / 6);
  function go(radius, angle) {
    route = [];
    // The outermost plots lie behind the gaps between the outer ones, so he walks straight out and straight back.
    // If he isn't at a gap, he walks round to the next one first.
    if (at.radius > 6 && radius > 6 && Math.abs(at.radius - radius) < 0.5) { route.push({ radius, angle }); return; }
    if (radius > 6) { const gap = outerGap(angle); go(ROAD, gap); route.push({ radius, angle: gap }); if (Math.abs(gap - angle) > 0.02) route.push({ radius, angle }); return; }
    if (at.radius > 6) { const gap = outerGap(at.angle); if (Math.abs(gap - at.angle) > 0.02) route.push({ radius: at.radius, angle: gap }); route.push({ radius: ROAD, angle: gap }); }
    if (at.radius < 2 && radius < 2) { route.push({ radius, angle }); return; }
    if (at.radius < 2) { const gap = gapNear(angle); route.push({ radius: 1.4, angle: gap }, { radius: ROAD, angle: gap }); }
    if (radius < 2) { const gap = gapNear(at.angle); route.push({ radius: ROAD, angle: gap }, { radius: 1.4, angle: gap }); }
    route.push({ radius, angle });
  }

  function decide(time, target, { chores = [], dark = 0, urgent = false } = {}) {
    const choice = Math.random();
    job = target;
    if (trouble?.stand) { // somewhere to work while it is still going on
      const turn = Math.atan2(Math.sin(at.angle - trouble.angle), Math.cos(at.angle - trouble.angle));
      if (Math.abs(turn) * at.radius + Math.abs(at.radius - trouble.radius) > 0.2) { carrying = true; go(trouble.radius, trouble.angle); doing = 'walk'; } else { carrying = false; job = trouble; doing = 'hammer'; until = time + 3; }
      return;
    }
    if (trouble === null) { doing = 'worry'; until = time + 1; return; }
    if (trouble) job = target = trouble;
    else if (daily) {
      chore = null;
      carrying = false;
      const turn = Math.atan2(Math.sin(at.angle - daily.angle), Math.cos(at.angle - daily.angle));
      if (Math.abs(turn) * at.radius + Math.abs(at.radius - daily.radius) > 0.15) { go(daily.radius, daily.angle); doing = 'stroll'; } else { doing = daily.what; until = time + 1; }
      return;
    }
    // Now and then he looks after something he built earlier.
    else if (doing === 'hammer' && choice > 0.9 && chores.length) {
      const plot = chores[Math.floor(Math.random() * chores.length)];
      if (plot.radius) { chore = plot; go(plot.radius > 8 ? FAR : ROAD, plot.angle); doing = 'chore'; return; }
    } else if (doing === 'chore' && chore) { job = chore; chore = null; doing = 'tend'; until = time + 6 + Math.random() * 6; return; }
    if (!target) {
      if (choice < 0.5) { doing = 'look'; until = time + 3 + Math.random() * 3; } else { go(0.9 + Math.random() * 0.5, Math.random() * 6.28); }
      return;
    }
    const far = target.radius > 8;
    const wanted = target.along ? { radius: ROAD, angle: target.angle } : target.radius === 0 ? { radius: 0.95, angle: 0.6 + side * 6 } : { radius: far ? FAR : ROAD, angle: target.angle };
    if (target.radius || target.along) wanted.angle += far ? side * 0.4 : side;
    const away = Math.abs(Math.atan2(Math.sin(at.angle - wanted.angle), Math.cos(at.angle - wanted.angle))) * at.radius + Math.abs(at.radius - wanted.radius);
    if (!trouble && doing === 'hammer' && choice < 0.06 + dark * 0.3) { doing = 'nap'; until = time + 14 + dark * 40; }
    else if (!trouble && doing === 'hammer' && choice < 0.42 && choice > 0.3) { doing = 'look'; until = time + 3; }
    else if (!trouble && !urgent && doing === 'hammer' && choice < 0.8 && target.radius) { carrying = false; go(far ? ROAD : 1.4, far ? at.angle : gapNear(at.angle)); doing = 'fetch'; }
    else if (away > 0.15) { carrying = doing === 'fetch'; go(wanted.radius, wanted.angle); doing = 'walk'; }
    else if (trouble) { carrying = false; doing = 'worry'; until = time + 1; }
    else { carrying = false; doing = 'hammer'; until = time + 9 + Math.random() * 9; }
  }

  return {
    root, at, body, head, hold, size: root.scale.x,
    get acting() { return !route.length && ACTS.includes(doing); },
    get doing() { return route.length ? 'stroll' : doing; },
    set daily(value) { daily = value; if (!ACTS.includes(doing)) { route = []; until = 0; } },
    set mood(value) { mood = value; },
    set pot(value) {
      if (value && !pot) { pot = part(potHat, 0, 0, 0, head); shadowOf(pot); }
      if (pot) pot.visible = value;
      if (hatOn) hatOn.visible = !value;
      for (const each of ears) each.visible = !value && !EARS_IN.includes(dressed); // they are folded under it
    },
    act(what, time, seconds, side = 1) { route = []; carrying = false; chore = null; doing = what; until = time + seconds; way = side; },
    greet(time) { route = []; doing = 'greet'; until = time + 6; },
    cheer(time, coffee) { route = []; carrying = false; doing = 'cheer'; until = time + 3.2; if (coffee) boost = time + 90; },
    // hurry: 1 normally, more in the demo so he can keep up with history
    tick(time, delta, { target, era, hurry, camera, wrong, chores, dark, urgent }) {
      // A new world is small again: he starts in the middle of it.
      if (era === 'nothing' && at.radius > 5) { at.radius = 1.4; route = []; }
      if (time < boost) hurry *= 2.4;
      hurry *= 1 + mood * 0.25; // a good day goes faster
      dress(era);

      const world = { chores, dark, urgent }; // urgent: something is broken, so he stays with it
      const busy = ACTS.includes(doing);
      if (wrong !== trouble && !busy) { trouble = wrong; route = []; doing = 'walk'; carrying = false; decide(time, target, world); }
      else if (trouble === undefined && target && target !== job && !daily && !busy && !chore && doing !== 'tend') { carrying = true; doing = 'fetch'; decide(time, target, world); }
      let moving = false;
      if (route.length && !busy) {
        const next = route[0];
        const turn = Math.atan2(Math.sin(next.angle - at.angle), Math.cos(next.angle - at.angle));
        const step = delta * 1.15 * hurry;
        const along = turn * Math.max(at.radius, 0.5);
        const out = next.radius - at.radius;
        const distance = Math.hypot(along, out);
        const part = Math.min(1, step / (distance || 1));
        const before = [Math.sin(at.angle) * at.radius, Math.cos(at.angle) * at.radius];
        at.angle += turn * part;
        at.radius += out * part;
        const dx = Math.sin(at.angle) * at.radius - before[0], dz = Math.cos(at.angle) * at.radius - before[1];
        if (Math.hypot(dx, dz) > 1e-5) facing = turnTo(facing, Math.atan2(dx, dz), Math.min(1, delta * 10));
        if (part === 1) route.shift();
        moving = true;
        walked += step;
        if (!route.length) { until = time; if (doing === 'fetch') until = time + 1 / hurry; }
      } else if (doing === 'chase' && time <= until) {
        const step = delta * 3.1;
        at.radius += (ROAD - at.radius) * Math.min(1, delta * 4);
        at.angle += (way * step) / ROAD;
        facing = turnTo(facing, at.angle + way * (Math.PI / 2), Math.min(1, delta * 10));
        moving = true;
        walked += step;
      } else if (daily?.sweep && doing === daily.what) {
        // Along the road, all the way round
        const step = delta * daily.pace * Math.min(2, hurry);
        at.angle += (daily.sweep * step) / at.radius;
        daily.angle = at.angle;
        daily.face = at.angle + daily.sweep * (Math.PI / 2);
        daily.swept = (daily.swept ?? 0) + step / at.radius;
        walked += step;
        until = time + 1;
      } else if (time > until) {
        if (busy) doing = 'walk';
        decide(time, target, world);
      }

      // Pose
      const swing = Math.sin(walked * 7);
      const before = beat;
      struck = false;
      let armL = 0, armR = 0, lean = 0, bob = 0, nod = 0, height = 0, tilt = 0;
      if (doing === 'chase') { armL = armR = -2.6 + swing * 0.35; bob = Math.abs(Math.cos(walked * 7)) * 0.14; lean = 0.2; }
      else if (moving) { armL = -swing * 0.7; armR = swing * 0.7; bob = Math.abs(Math.cos(walked * 7)) * 0.07; }
      else if (doing === 'hammer' || doing === 'tend') {
        beat = (time * (time < boost ? 3.5 : 1.5)) % 1;
        struck = before < 0.77 && beat >= 0.77;
        const lift = beat < 0.65 ? Math.sin((beat / 0.65) * Math.PI * 0.5) : 1 - (beat - 0.65) / 0.12;
        armR = -0.5 - Math.max(0, lift) * 1.9; armL = -0.35; lean = 0.14 - Math.max(0, lift) * 0.12;
        const aim = job?.stand ? at.angle + Math.PI / 2 - 1 : job?.radius === 0 && !job.along ? at.angle + Math.PI : at.angle + (job && job.radius > at.radius ? 0 : Math.PI);
        facing = turnTo(facing, aim + 1, Math.min(1, delta * 6));
      } else if (doing === 'nap') { height = -0.1; nod = 0.4 + Math.sin(time * 1.4) * 0.07; facing = turnTo(facing, camera, Math.min(1, delta * 3)); }
      else if (doing === 'worry') { armL = armR = -2.75; nod = 0.12; bob = Math.abs(Math.sin(time * 7)) * 0.05; facing = turnTo(facing, camera + Math.sin(time * 3) * 0.7, Math.min(1, delta * 6)); }
      else if (doing === 'cheer') { const leap = Math.abs(Math.sin(time * 6)); armL = armR = -2.6 - leap * 0.4; bob = leap * 0.55; facing = turnTo(facing, camera, Math.min(1, delta * 9)); }
      else if (doing === 'ouch') { armL = -1.5; armR = -1.7; bob = Math.abs(Math.sin(time * 9)) * 0.28; tilt = Math.sin(time * 9) * 0.12; facing = turnTo(facing, camera + 0.5, Math.min(1, delta * 9)); }
      else if (doing === 'dizzy') {
        // He sways, and then he sits down
        const sits = until - time < 3;
        tilt = Math.sin(time * 4) * (sits ? 0.12 : 0.38); lean = Math.cos(time * 4) * (sits ? 0.05 : 0.22);
        height = sits ? -0.1 : 0; armL = armR = sits ? -0.3 : -0.9 + Math.sin(time * 5) * 0.5; facing = turnTo(facing, camera, Math.min(1, delta * 6));
      }
      else if (doing === 'awkward') { facing = turnTo(facing, camera, Math.min(1, delta * 4)); }
      else if (doing === 'huff') { armL = armR = -0.95; nod = -0.12; facing = turnTo(facing, camera + Math.PI, Math.min(1, delta * 7)); }
      else if (doing === 'peek') { facing = camera; }
      else if (doing === 'eat') { armL = armR = -1.75 + Math.sin(time * 14) * 0.18; nod = 0.1 + Math.sin(time * 14) * 0.08; facing = turnTo(facing, camera, Math.min(1, delta * 8)); }
      else if (doing === 'dance') { armL = -2.4 + Math.sin(time * 8) * 0.6; armR = -2.4 - Math.sin(time * 8) * 0.6; tilt = Math.sin(time * 8) * 0.22; bob = Math.abs(Math.sin(time * 8)) * 0.15; facing = turnTo(facing, camera + Math.sin(time * 2) * 0.8, Math.min(1, delta * 8)); }
      else if (doing === 'zapped') { armL = armR = -1.57; tilt = Math.sin(time * 60) * (until - time > 2.4 ? 0.12 : 0); facing = turnTo(facing, camera, Math.min(1, delta * 12)); }
      else if (doing === 'flail') { armL = -2.6 + Math.sin(time * 18) * 0.5; armR = -2.6 - Math.sin(time * 18) * 0.5; }
      else if (doing === 'panic') { armL = armR = -2.75; bob = Math.abs(Math.sin(time * 10)) * 0.12; facing = turnTo(facing, camera + Math.sin(time * 5) * 0.8, Math.min(1, delta * 8)); }
      else if (doing === 'stretch') { armL = armR = -3; lean = -0.15 + Math.sin(time * 3) * 0.05; tilt = Math.sin(time * 2) * 0.12; facing = turnTo(facing, camera, Math.min(1, delta * 6)); }
      // way: the side the tree is on. 0: it is in his hands.
      else if (doing === 'gnaw') { armL = armR = -1.4; nod = 0.08 + Math.sin(time * 26) * 0.05; lean = way ? 0.16 : 0; facing = turnTo(facing, camera + way * 1.25, Math.min(1, delta * 7)); }
      else if (doing === 'halt') { armR = -2.9; facing = turnTo(facing, camera, Math.min(1, delta * 7)); }
      else if (doing === 'still') { nod = -0.06; facing = turnTo(facing, camera, Math.min(1, delta * 7)); }
      else if (doing === 'hang') { armR = -3; armL = -0.5 + Math.sin(time * 6) * 0.5; facing = turnTo(facing, camera, Math.min(1, delta * 6)); }
      else if (daily && doing === daily.what) {
        facing = turnTo(facing, daily.face, Math.min(1, delta * 8));
        if (doing === 'sleep') { lean = -Math.PI / 2; height = daily.high + 0.52; }
        else if (doing === 'meal') { armL = armR = -1.5 + Math.sin(time * 9) * 0.16; nod = 0.1 + Math.sin(time * 9) * 0.07; height = -0.1; }
        else if (doing === 'harvest') { lean = 0.55 + Math.sin(time * 4) * 0.12; armL = -0.9 + Math.sin(time * 8) * 0.5; armR = -0.9 - Math.sin(time * 8) * 0.5; }
        else if (doing === 'shovel') {
          const beat = shovelBeat(time), push = Math.min(1, beat / 0.4), up = THREE.MathUtils.smoothstep(beat, 0.42, SHOVEL_THROW) * (1 - THREE.MathUtils.smoothstep(beat, 0.74, 0.95));
          lean = 0.12 + push * 0.24 - up * 0.42; armL = -0.95 - up * 0.75; armR = -1.15 - up * 0.6; nod = 0.12 - up * 0.2; tilt = up * 0.1;
        } else if (doing === 'blow') { armL = armR = -1.25 + Math.sin(time * 40) * 0.02; lean = 0.1; bob = Math.abs(Math.sin(time * 22)) * 0.012; }
        else if (doing === 'fish') { armL = armR = -1.15 + Math.sin(time * 1.1) * 0.04; nod = 0.12; }
        else if (doing === 'paint') { armR = -1.6 + Math.sin(time * 5) * 0.25; tilt = Math.sin(time * 0.8) * 0.08; nod = Math.sin(time * 0.5) * 0.1; }
        else if (doing === 'guitar') { armL = -1.25; armR = -0.75 + Math.sin(time * 11) * 0.22; tilt = Math.sin(time * 3) * 0.1; nod = Math.sin(time * 6) * 0.1; }
        else if (doing === 'drum') { beat = (time * 2.2) % 1; struck = before > beat; armL = -1.1 - Math.max(0, Math.sin(time * 2.2 * Math.PI)) * 0.8; armR = -1.1 - Math.max(0, -Math.sin(time * 2.2 * Math.PI)) * 0.8; nod = Math.sin(time * 13.8) * 0.12; height = -0.1; }
        else if (doing === 'read') { armL = armR = -1.2; nod = 0.24 + Math.sin(time * 0.7) * 0.04; height = -0.1; }
        else if (doing === 'chess') { height = -0.1; armR = time % 7 < 1.2 ? -1.35 : -0.4; armL = -1.9; nod = 0.2; }
        else if (doing === 'kite') { armR = -2.2 + Math.sin(time * 2) * 0.15; armL = -1.7; nod = -0.3; tilt = Math.sin(time * 0.9) * 0.1; }
        else if (doing === 'yoga') { armL = armR = -3.05; tilt = Math.sin(time * 1.7) * 0.09 + Math.sin(time * 5) * 0.03; }
        else if (doing === 'stars') { lean = 0.22; nod = -0.3; armR = -1.5; armL = -1.3; }
        else if (doing === 'grill') { armR = -1.1 + (time % 2 < 0.35 ? -0.7 : 0) + Math.sin(time * 3) * 0.1; nod = 0.1; }
        else if (doing === 'dance') { armL = -2.2 + Math.sin(time * 7) * 0.8; armR = -2.2 - Math.sin(time * 7) * 0.8; tilt = Math.sin(time * 7) * 0.2; bob = Math.abs(Math.sin(time * 7)) * 0.14; facing = turnTo(facing, camera + Math.sin(time * 1.4) * 1.2, Math.min(1, delta * 10)); }
        else if (doing === 'stones') { lean = 0.3; armL = armR = -1.2 + Math.sin(time * 1.6) * 0.3; }
        else if (doing === 'goggles') { armL = -1.6 + Math.sin(time * 2.3) * 0.6; armR = -1.6 + Math.sin(time * 3.1) * 0.6; nod = Math.sin(time * 1.3) * 0.25; tilt = Math.sin(time * 1.9) * 0.12; }
        else if (doing === 'sulk') { height = -0.1; nod = 0.5; armL = armR = -0.8; }
      }
      else if (doing === 'greet') { armR = -2.7 + Math.sin(time * 9) * 0.35; facing = turnTo(facing, camera, Math.min(1, delta * 8)); }
      else { nod = -0.1; facing = turnTo(facing, camera + Math.sin(time * 0.9) * 0.9, Math.min(1, delta * 2)); }
      if (carrying && (moving || doing === 'fetch')) armL = armR = -1.35;

      arms[0].rotation.x = armL; arms[1].rotation.x = armR;
      // His cheeks are in the way of his arms, so they go round them, and grow a little. Nobody has ever noticed.
      for (const [i, group] of arms.entries()) {
        const up = Math.min(1, Math.max(0, (-group.rotation.x - 1.7) / 0.9));
        const front = Math.max(0, 1 - Math.abs(group.rotation.x + 1.4) / 0.6); // both hands on one thing
        group.rotation.z = (i ? 1 : -1) * (0.12 + up * 0.62 - front * (doing === 'stars' || doing === 'greet' || doing === 'zapped' ? 0 : 0.5));
        group.scale.y = 1 + up * 0.55;
      }
      const sitting = SITS.includes(doing) || (doing === 'dizzy' && until - time < 3);
      const treads = daily?.sweep && doing === daily.what && !moving; // small steps
      legs[0].rotation.x = treads ? swing * 0.5 : moving ? swing * 0.75 : sitting ? -1.45 : 0;
      if (doing === 'yoga') legs[0].rotation.x = -1.5;
      legs[1].rotation.x = treads ? -swing * 0.5 : moving ? -swing * 0.75 : sitting ? -1.45 : 0;
      body.rotation.x = lean;
      body.rotation.z = tilt;
      thumb.visible = doing === 'ouch';
      thumb.scale.setScalar(1 + Math.sin(time * 13) * 0.25);
      frizz.visible = doing === 'zapped';
      snack.visible = doing === 'eat';
      snack.scale.setScalar(Math.max(0.05, Math.min(1, (until - time) / 4)));
      stars.visible = doing === 'dizzy';
      stars.rotation.y = time * 5;
      stars.scale.setScalar(1.25);
      body.position.y = bob + height;
      // He is soft: he stretches when he jumps, and breathes when he doesn't
      const soft = 1 + bob * 0.35 + (moving ? 0 : Math.sin(time * 2.4) * 0.014);
      body.scale.set(2 - soft, soft, 2 - soft);
      body.position.z = doing === 'sleep' ? 0.85 : 0; // so he lies in the middle of the bed
      head.rotation.x = nod;
      head.rotation.z = !moving && (doing === 'look' || doing === 'greet') ? Math.sin(time * 1.3) * 0.13 : 0;
      hammer.visible = (doing === 'hammer' || doing === 'tend') && !moving;
      load.visible = carrying && moving;
      smile.visible = mood > 0.35 || doing === 'cheer' || doing === 'dance';
      frown.visible = !smile.visible && (mood < -0.3 || doing === 'sulk');
      awake.visible = doing !== 'nap' && doing !== 'sleep' && time % 3.7 > 0.13;
      asleep.visible = !awake.visible;
      feel(time, delta, moving);
      root.position.set(Math.sin(at.angle) * at.radius, 0, Math.cos(at.angle) * at.radius);
      root.rotation.y = facing;
    },
    // True for one drawing, at the moment the hammer lands
    get hammering() { return doing === 'hammer' && !route.length; },
    get struck() { return struck; },
    get napping() { return doing === 'nap' || this.lying; },
    get lying() { return doing === 'sleep' && !route.length; },
  };
}
