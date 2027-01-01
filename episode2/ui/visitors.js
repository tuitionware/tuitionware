// Now and then somebody drops by. They come down on a balloon, want something, get an answer, and leave.
import * as THREE from './three.module.js';
import * as make from './buildings.js';
import { ERA_NAMES, ROAD } from './history.js';
import { build } from './kit.js';

// from, to: the ages they belong to. gift: what they leave behind if you say yes. act: what it does to him.
// The album saves their numbers: new ones may only be added at the end.
export const VISITORS = {
  bear: { from: 'stone', to: 'iron', gift: 'flowers', act: 'panic' },
  penguin: { from: 'stone', to: 'space', gift: 'egg', act: 'cheer', small: true },
  trader: { from: 'farm', to: 'kingdom', gift: 'giantCarrot', act: 'cheer' },
  viking: { from: 'iron', to: 'kingdom', gift: 'anchor', act: 'dance' },
  taxMan: { from: 'empire', to: 'online', gift: 'junk', act: 'panic' },
  ghost: { from: 'village', to: 'space', gift: 'puddle', act: 'panic', night: true },
  explorer: { from: 'discovery', to: 'steam', gift: 'coin', act: 'awkward' },
  postman: { from: 'steam', to: 'neon', gift: 'ball', act: 'cheer' },
  pizzaGuy: { from: 'atomic', to: 'green', gift: 'popcorn', act: 'eat' },
  alien: { from: 'tribe', to: 'space', gift: 'rainbow', act: 'dance', ship: true },
  caveman: { from: 'electric', to: 'space', gift: 'apples', act: 'awkward' },
  robotSeller: { from: 'online', to: 'space', gift: 'sapling', act: 'zapped' },
};
const NAMES = Object.keys(VISITORS);
const DOWN = 3.2; // seconds to come down, and to leave again
const smooth = (t) => THREE.MathUtils.smoothstep(t, 0, 1);
const turnTo = (from, to, amount) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * amount;

export function makeVisitors({ world, people, lines, sound, leave, see, say, offer }) {
  const models = {};
  function model(name) {
    if (!models[name]) {
      const root = new THREE.Group();
      const body = build((k) => make[name](k), true, true);
      body.group.userData.name = name;
      const ride = VISITORS[name].ship ? build((k) => make.ufo(k), true) : name === 'ghost' ? null : build((k) => make.partyBalloon(k), true);
      if (ride) { ride.group.position.y = VISITORS[name].ship ? 3.1 : 0; root.add(ride.group); }
      root.add(body.group);
      models[name] = { root, body, ride: ride?.group };
    }
    return models[name];
  }

  let visit = null; // who is here
  let next = 240 + Math.random() * 120;
  let wanted = null; // the demo asks for one
  let last = null;
  const met = new Set(); // since the app was started. Somebody new goes first.

  function stop() { visit?.root.removeFromParent(); visit = null; }
  let time = 0;
  function answer(yes) {
    const now = time;
    if (visit?.stage !== 'offer') return;
    Object.assign(visit, { stage: 'answered', at: now, yes });
    const him = people()[0];
    say(him, lines[visit.name][yes === null ? 'silent' : yes ? 'yes' : 'no'] ?? lines.silent, 6);
    if (yes) {
      him.act(VISITORS[visit.name].act, now, 4.5);
      const angle = visit.angle + visit.side * 0.24;
      leave(VISITORS[visit.name].gift, Math.sin(angle) * ROAD, Math.cos(angle) * ROAD);
      sound.play('squeak', 0.3);
    }
  }

  return {
    get active() { return visit?.name ?? wanted; },
    get group() { return visit?.body.group ?? null; },
    ask(era) {
      const able = NAMES.filter((name) => ERA_NAMES.indexOf(era) >= ERA_NAMES.indexOf(VISITORS[name].from) && ERA_NAMES.indexOf(era) <= ERA_NAMES.indexOf(VISITORS[name].to));
      stop();
      wanted = able[(able.indexOf(last) + 1) % able.length] ?? null;
    },
    stop,
    tick(now, { era, dark, quiet, wait }) {
      time = now;
      if (quiet) { stop(); wanted = null; next = Math.max(next, now + 60); return; }
      const him = people()[0];
      if (!visit) {
        if (wait || (!wanted && (now < next || him.napping))) return;
        const at = ERA_NAMES.indexOf(era);
        const able = NAMES.filter((name) => { const { from, to, night } = VISITORS[name]; return at >= ERA_NAMES.indexOf(from) && at <= ERA_NAMES.indexOf(to) && (!night || dark > 0.5) && name !== last; });
        const unmet = able.filter((name) => !met.has(name));
        const list = unmet.length ? unmet : able;
        const name = wanted ?? list[Math.floor(Math.random() * list.length)];
        wanted = null;
        next = now + 720 + Math.random() * 780;
        if (!name) return;
        last = name;
        met.add(name);
        // On the road, close to him, on the side where they can be seen
        const { x, z } = him.root.position, here = Math.atan2(x, z), front = -world.land.rotation.y;
        const side = Math.cos(here + 0.45 - front) > Math.cos(here - 0.45 - front) ? 1 : -1;
        visit = { name, ...model(name), angle: here + side * 0.45, side, stage: 'coming', from: now, at: now };
        world.land.add(visit.root);
        if (VISITORS[name].ship) sound.play('ufo', 0.3);
      }

      const { root, body, ride, name, stage } = visit;
      const age = now - visit.at;
      const up = stage === 'coming' ? 1 - smooth((now - visit.from) / DOWN) : stage === 'leaving' ? smooth(age / DOWN) : 0;
      let walks = false;
      if (stage === 'coming' && age > DOWN) {
        Object.assign(visit, { stage: 'hello', at: now });
        see(name);
        him.greet(now);
        if (name === 'penguin') sound.play('squeak', 0.4);
        say(visit, lines[name].hello, 5);
      } else if (stage === 'hello' && age > 5) {
        Object.assign(visit, { stage: 'offer', at: now });
        him.greet(now);
        offer(visit, lines[name], 25, answer);
      } else if (stage === 'offer' && age > 26) answer(null);
      else if (stage === 'answered' && age > 6) {
        Object.assign(visit, { stage: 'bye', at: now });
        say(visit, lines[name].bye, 4);
      } else if (stage === 'bye' && age > 3) { Object.assign(visit, { stage: 'leaving', at: now }); if (VISITORS[name].ship) sound.play('ufo', 0.3); }
      else if (stage === 'leaving' && age > DOWN) { stop(); return; }

      // They stay near him while they talk
      if (stage !== 'coming' && stage !== 'leaving') {
        const { x, z } = him.root.position;
        const goal = Math.atan2(x, z) + visit.side * 0.45;
        const away = Math.atan2(Math.sin(goal - visit.angle), Math.cos(goal - visit.angle));
        walks = Math.abs(away) > (visit.walks ? 0.05 : 0.5);
        if (walks) visit.angle += Math.sign(away) * Math.min(Math.abs(away), 0.012);
      }
      visit.walks = walks;
      root.position.set(Math.sin(visit.angle) * ROAD, up * 9 + (name === 'ghost' ? 0.25 + Math.sin(now * 2) * 0.12 : 0), Math.cos(visit.angle) * ROAD);
      const toHim = Math.atan2(him.root.position.x - root.position.x, him.root.position.z - root.position.z);
      const toYou = -world.land.rotation.y;
      body.group.rotation.y = turnTo(toYou, toHim, 0.45); // half to him, half to you
      body.group.rotation.z = walks ? Math.sin(now * 12) * 0.13 : up > 0 ? Math.sin(now * 3) * 0.12 : Math.sin(now * 2) * 0.03;
      body.group.position.y = walks ? Math.abs(Math.sin(now * 12)) * 0.08 : 0;
      body.tick(now);
      if (ride) {
        ride.visible = up > 0.001 || Boolean(VISITORS[name].ship);
        ride.rotation.set(0, VISITORS[name].ship ? now * 2 : toYou, Math.sin(now * 2.5) * 0.06);
      }
    },
  };
}
