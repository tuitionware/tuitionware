// The grand opening. When a building is finished he puts a sheet over it and waits for the only guest: you.
// Pull the sheet (click it) to see what it became. If nobody comes, he does it himself after a while.
import * as THREE from './three.module.js';
import { build } from './kit.js';
import { orb, roughTube, sheet } from './sculpt.js';

const { sin, cos, PI, abs, sign, max } = Math;
const CLOTH = '#f4efe2', RIBBON = '#d9483b';
const WAIT = 900, DEMO_WAIT = 9; // seconds until he does it himself
const PULL = 0.7; // seconds until the sheet is gone
const BIGGEST = 2.7; // from the middle to the side. He has no larger sheet.
const PAPER = ['#d9483b', '#f2b632', '#6fae4e', '#4d8fc4', '#fffef6'];
const BITS = 44;
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// A cloth over something this wide, deep and high, with folds that get deeper towards the ground, and a ribbon around it
function drape(k, wide, deep, high) {
  const round = (t) => [sign(cos(t)) * abs(cos(t)) ** 0.6, sign(sin(t)) * abs(sin(t)) ** 0.6];
  const surface = (a, b, out) => {
    const [x, z] = round(a), top = Math.min(1, b / 0.3), down = max(0, (b - 0.3) / 0.7);
    const grow = b < 0.3 ? 0.9 * sin(top * PI / 2) : 0.9 + 0.1 * Math.min(1, down * 5) + 0.09 * down + 0.05 * down * sin(a * 11);
    return out.set(x * wide * grow, b < 0.3 ? high * (1 - 0.06 * top ** 4) : high * 0.94 * (1 - down) + 0.02, z * deep * grow);
  };
  const cloth = sheet(surface, 88, 18, (u, v) => [PI / 2 + u * PI * 2, 0.001 + v * 0.998, 0], true);
  k.add(cloth, CLOTH, 0, 0, 0);
  // The ribbon goes up one side, over the top and down the other, and once the other way
  for (const [x, z, reach] of [[1, 0, wide], [0, 1, deep]]) {
    const at = (s, y) => [x * reach * s, y, z * reach * s];
    k.add(roughTube([at(1.13, 0.05), at(1.09, high * 0.5), at(1.02, high * 0.9), at(0.8, high * 1.0), at(0, high * 1.01), at(-0.8, high * 1.0), at(-1.02, high * 0.9), at(-1.09, high * 0.5), at(-1.13, 0.05)], Array(9).fill(0.07), 8), RIBBON, 0, 0, 0, { line: 0.6 });
  }
  const bow = Math.min(0.42, 0.24 + high * 0.06);
  for (const side of [-1, 1]) k.add(orb(bow, 1.15, 0.72, 0.5), RIBBON, side * bow * 0.95, high + bow * 0.55, 0, { rz: side * 0.45 });
  k.add(orb(bow * 0.42), RIBBON, 0, high + bow * 0.4, 0.05);
}

export function makeReveal({ world, people, sound, lines, demo, say, tell }) {
  const paper = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.02, 0.09), new THREE.MeshBasicMaterial(), BITS);
  for (let i = 0; i < BITS; i++) paper.setColorAt(i, new THREE.Color(PAPER[i % PAPER.length]));
  paper.frustumCulled = false;
  paper.renderOrder = 4; // like the snow in climate.js
  paper.visible = false;
  world.land.add(paper);
  const bit = new THREE.Object3D(), box = new THREE.Box3(), size = new THREE.Vector3();

  let cover = null; // { item, model, group, high, since, pulled }
  let party = null; // { at, high, since }
  let telling = null; // what he will say about it, after everybody had a look
  let called = -999, last = -999;

  function putAway() {
    if (!cover) return;
    world.land.remove(cover.group);
    cover.shape.dispose();
    cover = null;
  }
  function start(item, now) {
    const standing = world.buildings.find((each) => each.item === item);
    if (!standing || !lines.things[item.name]) return;
    // How big is it, when it isn't turned?
    const { group } = standing, turned = group.rotation.y, place = group.position.clone();
    group.rotation.y = 0;
    group.position.set(0, 0, 0);
    const above = group.parent;
    above.remove(group);
    group.updateMatrixWorld(true);
    box.setFromObject(group).getSize(size);
    above.add(group);
    const wide = max(abs(box.min.x), abs(box.max.x)) + 0.14, deep = max(abs(box.min.z), abs(box.max.z)) + 0.14, high = box.max.y + 0.12;
    group.rotation.y = turned;
    group.position.copy(place);
    if (max(wide, deep) > BIGGEST || high < 0.5) return;
    putAway();
    const shape = build((k) => drape(k, wide, deep, high), true, true);
    shape.group.position.copy(place);
    shape.group.rotation.y = turned;
    world.land.add(shape.group);
    cover = { item, shape, group: shape.group, high, since: now, pulled: 0 };
    last = now;
    called = -999;
  }

  return {
    get active() { return cover !== null && !cover.pulled; },
    get item() { return cover?.item ?? null; },
    get group() { return cover?.group ?? null; },
    stop: putAway,
    // The guest is here
    pull(now, alone = false) {
      if (!cover || cover.pulled) return;
      cover.pulled = now;
      party = { at: cover.group.position.clone(), high: cover.high, since: now };
      sound.play('firework', 0.3);
      if (alone) { say(pick(lines.reveal.alone), 7); } else telling = { name: cover.item.name, at: now + 1.5 };
      people()[0].cheer(now);
    },
    // done: what was finished just now. near: is the mouse on the island? free: may he say something?
    tick(now, { done, near, free, quiet }) {
      if (quiet) { putAway(); party = telling = null; paper.visible = false; return; }
      if (telling && now > telling.at) { tell(telling.name); telling = null; }
      if (done && (!demo || now - last > 30)) start(done, now);
      if (cover && !cover.pulled) {
        if (!world.isStanding(cover.item)) { putAway(); return; }
        const age = now - cover.since, shake = max(0, sin(now * 1.3)) ** 24; // it can hardly wait either
        cover.group.scale.set(1 + shake * 0.02, Math.min(1, age / 0.25) * (1 + shake * 0.035), 1 + shake * 0.02);
        if (near && free && now - called > 150) { called = now; people()[0].greet(now); say(pick(lines.reveal.call), 7); }
        if (age > (demo ? DEMO_WAIT : WAIT) && free) this.pull(now, true);
      } else if (cover) {
        // Up, and away
        const age = (now - cover.pulled) / PULL;
        if (age >= 1) putAway();
        else { cover.group.position.y += 0.02 + age * 0.35; cover.group.scale.set(1 + age * 0.25, max(0.02, 1 - age), 1 + age * 0.25); }
      }
      const age = party ? now - party.since : 9;
      paper.visible = age < 2.6;
      if (!paper.visible) { party = null; return; }
      for (let i = 0; i < BITS; i++) {
        const way = i * 2.399, fast = 0.8 + ((i * 7) % 10) / 9, slow = 1 - Math.exp(-age * 2.2);
        bit.position.set(party.at.x + sin(way) * fast * slow * 1.5, max(0.05, party.at.y + party.high * 0.75 + (1.2 + ((i * 3) % 7) * 0.22) * slow * 1.4 - age * age * 0.75), party.at.z + cos(way) * fast * slow * 1.5);
        bit.rotation.set(age * (3 + i % 4), way, age * (2 + i % 3));
        bit.scale.setScalar(age > 2.1 ? (2.6 - age) * 2 : 1);
        bit.updateMatrix();
        paper.setMatrixAt(i, bit.matrix);
      }
      paper.instanceMatrix.needsUpdate = true;
    },
  };
}
