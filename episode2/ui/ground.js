// The bare ground answers too: something grows where you click, and sometimes somebody lives there.
import * as THREE from './three.module.js';
import { build } from './kit.js';
import * as make from './buildings.js';

const { sin, cos, PI, min, max, abs, random, hypot, atan2, floor } = Math;
const HITS = 5; // so often he comes up again
const REST = 75; // seconds until he dares to come back
const BLOOMS = 14, LONG = 45; // how many flowers, and for how many seconds
const pick = (list) => list[floor(random() * list.length)];
const pop = (t) => (t <= 0 ? 0.01 : t >= 1 ? 1 : max(0.01, 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2));

export function makeGround({ world, people, sound, say, see, toss, lines }) {
  const { land } = world;
  let mole = null, hole = null, flag = null, stars = null;
  let at = null, since = 0, state = 'away', hits = 0, rested = 0;
  const flowers = [];
  let planted = 0;

  // Made when somebody clicks for the first time
  function dig() {
    if (mole) return;
    [mole, hole, flag, stars] = ['mole', 'moleHole', 'whiteFlag', 'dizzyStars'].map((name) => { const { group } = build(make[name], true, true); group.visible = false; return group; });
    land.add(mole, hole);
    mole.add(flag, stars);
    stars.position.y = 1.15;
    stars.scale.setScalar(0.8);
  }
  const front = () => -land.rotation.y;
  // Not under a building, on the hill, in the water, or under somebody's feet
  function isFree({ x, z }, room) {
    const r = hypot(x, z), angle = atan2(x, z), { water } = world;
    if (r > world.size - 0.9 || r < 1.1 || (r > 4.9 && world.rise({ radius: 6.25, angle }) > 0)) return false;
    if (water && r > water.near - 0.7 && r < water.far + 0.7) return false;
    if (people().some(({ root }) => hypot(root.position.x - x, root.position.z - z) < 1)) return false;
    return !world.buildings.some(({ item, group }) => !item.plot.along && hypot(group.position.x - x, group.position.z - z) < room);
  }
  // Somewhere else, on the side you can see
  function another() {
    for (let i = 0; i < 60; i++) {
      const a = front() + (random() - 0.5) * 2.6, r = 2 + random() * (world.size - 3), place = { x: sin(a) * r, z: cos(a) * r };
      if (hypot(place.x - at.x, place.z - at.z) > 1.6 && isFree(place, 1.5)) return place;
    }
    return at;
  }
  function comeUp(place, now) { at = place; since = now; state = 'up'; sound.play('stone', 0.3); }
  const stays = () => 3.4 - hits * 0.3;

  return {
    get mole() { return mole?.visible && state === 'up' ? mole : null; },
    get active() { return state !== 'away'; },
    stop() { state = 'away'; if (mole) mole.visible = hole.visible = false; for (const { group } of flowers) group.visible = false; },
    // Returns false if there is nothing to do there
    click({ x, z }, now, { cold, quiet }) {
      if (!isFree({ x, z }, 0.6)) return false;
      if (state === 'away' && now > rested && isFree({ x, z }, 1)) {
        dig();
        hits = 0;
        comeUp({ x, z }, now);
        see('mole');
        if (!quiet) say(pick(lines.mole.up), 5);
        return true;
      }
      if (cold) { toss('snow', { x, y: 0.2, z }, 4); return true; }
      let flower = flowers.find(({ group }) => !group.visible);
      if (!flower) {
        if (flowers.length >= BLOOMS) flower = flowers.reduce((a, b) => (a.since < b.since ? a : b));
        else { flower = { group: build((k) => make.littleFlower(k, flowers.length), true, true).group }; land.add(flower.group); flowers.push(flower); }
      }
      Object.assign(flower, { since: now, size: 0.85 + random() * 0.4 });
      flower.group.position.set(x, 0, z);
      flower.group.rotation.y = front() + random() - 0.5;
      flower.group.visible = true;
      sound.play('wood', 0.15);
      if (planted++ === 0 && !quiet) say(pick(lines.flower), 5);
      return true;
    },
    // A finger on his hat
    hit(now, quiet) {
      if (state !== 'up') return;
      hits++;
      state = hits > HITS ? 'done' : 'hit';
      since = now;
      sound.play('squeak', 0.5);
      if (hits !== HITS + 1 || quiet) return;
      say(pick(lines.mole.bye), 4);
    },
    tick(now) {
      for (const flower of flowers) {
        if (!flower.group.visible) continue;
        const age = now - flower.since;
        flower.group.scale.setScalar(flower.size * pop(age / 0.5) * max(0.01, min(1, (LONG - age) * 1.5)));
        flower.group.rotation.z = sin(now * 1.6 + flower.size * 30) * 0.07;
        if (age > LONG) flower.group.visible = false;
      }
      if (!mole || (state === 'away' && !mole.visible)) return;
      const age = now - since, last = hits >= HITS;
      let high = 0, squash = 1;
      if (state === 'up') {
        const long = last ? 6 : stays();
        high = pop(age / 0.28) * min(1, max(0, (long - age) * 5));
        if (last && !this.gaveUp) { this.gaveUp = true; toss('star', { x: at.x, y: 0.8, z: at.z }, 6); sound.play('firework', 0.25); say(pick(lines.mole.won), 6); }
        if (age > long) { state = 'away'; rested = now + REST; if (!last) say(pick(lines.mole.missed), 4); this.gaveUp = false; }
      } else if (state === 'hit' || state === 'done') {
        squash = max(0.45, 1 - age * 5);
        high = max(0, 1 - max(0, age - 0.12) * 6);
        if (age > 0.75) { if (state === 'done') { state = 'away'; rested = now + REST; this.gaveUp = false; } else comeUp(another(), now); }
      }
      mole.visible = high > 0.01;
      hole.visible = mole.visible || state !== 'away';
      flag.visible = last && state === 'up';
      stars.visible = hits > 2 && !last;
      stars.rotation.y = now * 5;
      mole.position.set(at.x, (high - 1) * 1.15, at.z);
      mole.rotation.set(0, front() + sin(now * 2.2) * 0.25, state === 'up' ? sin(now * 5) * 0.05 : 0);
      mole.scale.set(1.15 * (1 + (1 - squash) * 0.5), 1.15 * squash, 1.15 * (1 + (1 - squash) * 0.5));
      hole.position.set(at.x, 0, at.z);
      hole.rotation.y = front();
      hole.scale.setScalar(1.15 * (state === 'up' ? pop(age / 0.2) : max(0.01, 1 - max(0, age - 0.4) * 3)));
    },
  };
}
