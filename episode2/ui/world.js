// Puts history on the island. Give it a number of hours and it shows the world at that moment.
import * as THREE from './three.module.js';
import { build, assemble, Kit, seeded } from './kit.js';
import * as make from './buildings.js';
import { landAt, SMALLEST } from './climate.js';
import { CYCLE, ENDING, ERA_NAMES, eraAt, HISTORY, LAUNCH, ROAD } from './history.js';

const since = (era, first) => ERA_NAMES.indexOf(era) >= ERA_NAMES.indexOf(first) || era === 'leaving';

const GROUND = 8.75; // the island is modelled at this size and stretched to the size it has at the moment
const HILL = 1.3;
const JUMP = 1.15; // seconds

function makeIsland() {
  return build((k) => {
    const r = seeded(77);
    k.cyl(GROUND, GROUND - 0.15, 0.55, '#8fca62', 0, -0.55, 0, { seg: 40 });
    k.cyl(GROUND - 0.2, GROUND - 0.55, 1, '#a8713f', 0, -1.5, 0, { seg: 26 });
    k.cyl(GROUND - 0.7, GROUND - 1.9, 1.3, '#84552f', 0, -2.75, 0, { seg: 17 });
    k.cyl(GROUND - 2.1, GROUND - 4.3, 1.6, '#6b7580', 0, -4.3, 0, { seg: 12 });
    k.cyl(GROUND - 4.6, 0.6, 2.4, '#535d69', 0, -6.6, 0, { seg: 9 });
    for (let i = 0; i < 15; i++) {
      const angle = r() * 6.28, y = -0.8 - r() * 1.1;
      const edge = GROUND - 0.32 + (y + 0.5) * 0.35;
      k.ball(0.16 + r() * 0.26, '#c39a6b', Math.sin(angle) * edge, y, Math.cos(angle) * edge, { flat: 0.8 });
    }
  });
}

// Grass and pebbles between two distances from the middle. Everything he builds on top of simply covers them.
function makeMeadow(from, to, count) {
  return build((k) => {
    const r = seeded(5 + count);
    for (let i = 0; i < count; i++) {
      const angle = r() * 6.28, radius = Math.sqrt(from ** 2 + r() * (to ** 2 - from ** 2));
      const x = Math.sin(angle) * radius, z = Math.cos(angle) * radius;
      const kind = r();
      if (kind < 0.72) for (const lean of [-0.07, 0.07]) k.cone(0.05, 0.16 + r() * 0.12, '#5f9e45', x + lean, 0, z, { seg: 5, line: 0.4 });
      else if (kind < 0.88) { k.cyl(0.02, 0.02, 0.2, '#5f9e45', x, 0, z, { seg: 5, line: 0 }); k.ball(0.07, ['#fffef6', '#ffd23f', '#f58bb0'][i % 3], x, 0.24, z, { line: 0.6 }); }
      else k.ball(0.13 + r() * 0.12, '#b9b4ab', x, 0.04, z, { flat: 0.7 });
    }
  });
}

const flatRing = (from, to, color, y) => {
  const mesh = new THREE.Mesh(new THREE.RingGeometry(from, to, 64).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color }));
  mesh.position.y = y;
  mesh.receiveShadow = true;
  mesh.visible = false;
  return mesh;
};

// His last words, painted on the board
function letters(text) {
  const board = document.createElement('canvas');
  board.width = 512;
  board.height = 220;
  const pen = board.getContext('2d');
  pen.fillStyle = '#fffef6';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.font = '700 76px "Segoe Print", "Comic Sans MS", cursive';
  const [first, second] = text;
  pen.fillText(first, 256, 68);
  pen.fillText(second, 256, 158);
  const map = new THREE.CanvasTexture(board);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.775), new THREE.MeshBasicMaterial({ map, transparent: true }));
  mesh.position.set(0, 1.12, 0.075);
  return mesh;
}

export function makeWorld(lastWords) {
  const land = new THREE.Group();
  const island = makeIsland().group;
  const hill = build(make.hill).group;
  const meadows = [[0, 5.2, 28], [5.4, 7.3, 26], [7.5, 8.4, 18], [9.2, 11.1, 44]].map(([from, to, count]) => ({ to, group: makeMeadow(from, to, count).group }));
  land.add(island, hill, ...meadows.map(({ group }) => group));

  const path = flatRing(ROAD - 0.32, ROAD + 0.32, '#d3a873', 0.012);
  const street = flatRing(ROAD - 0.42, ROAD + 0.42, '#5a5f6b', 0.016);
  const cobbles = flatRing(ROAD - 0.36, ROAD + 0.36, '#a9a294', 0.014);
  const joints = [-0.12, 0.12].map((out) => flatRing(ROAD + out - 0.015, ROAD + out + 0.015, '#847d70', 0.018));
  land.add(path, cobbles, ...joints, street);
  const streetLine = flatRing(ROAD - 0.03, ROAD + 0.03, '#ffe9a8', 0.02);
  land.add(streetLine);

  const sign = build(make.sign);
  sign.group.position.set(0, 0, ROAD);
  sign.group.scale.setScalar(1.5);
  sign.group.add(letters(lastWords));
  land.add(sign.group);
  const fire = build(make.flames);
  land.add(fire.group);

  // Dust when something new is put in place
  const dust = Array.from({ length: 7 }, () => {
    const { group } = build((k) => k.ball(0.22, '#f3ead9', 0, 0, 0));
    group.visible = false;
    land.add(group);
    return group;
  });
  let puff = null;

  const standing = new Map(); // history item -> its model on the island
  let site = null;
  let hoursNow = 0;
  let justDone = null; // what he finished since the last time somebody asked
  let now = 0;

  function raise(item) {
    const kit = new Kit();
    item.model(kit, seeded(item.seed));
    const model = assemble(kit);
    const { radius, angle, face, y = 0 } = item.plot;
    model.group.position.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius);
    model.group.rotation.y = radius ? (face > 0 ? angle : angle + Math.PI) : 0;
    land.add(model.group);
    const record = { model, name: item.name, key: item.key, steps: -1, hop: -10, harm: 0, lean: 0, shown: -1, poked: -10, jumped: -10, ahead: 0, turned: model.group.rotation.y }; // harm: how much of it is missing
    standing.set(item, record);
    return record;
  }

  function tear(item) {
    const { model } = standing.get(item);
    land.remove(model.group);
    model.dispose();
    standing.delete(item);
  }

  return {
    land,
    get site() { return site; },
    // How much higher the ground is there: the hill at the back
    rise: (plot) => (plot.radius === 6.25 && Math.cos(plot.angle) < -0.8 ? landAt(hoursNow % CYCLE).hill * HILL : 0),
    takeDone() { const done = justDone; justDone = null; return done; },
    size: SMALLEST, // from the middle to the edge
    // Finished buildings, for chores and for trouble
    finished: (test) => [...standing].filter(([item, record]) => record.steps >= item.parts && !item.plot.along && test(item)).map(([item, { model }]) => ({ item, model })),
    // The big hand pokes it. For a moment everything that moves on it moves faster. much: it jumps.
    poke(item, much) { const record = standing.get(item); if (!record) return; record.poked = now; if (much) record.jumped = now; },
    isStanding: (item) => standing.has(item),
    has: (name) => [...standing].some(([item, { steps }]) => item.name === name && steps > 0),
    // Where the water is: from and to how far out, and which part of the circle. He digs and fills it piece by piece.
    get water() {
      const part = (name) => { const found = [...standing].find(([item]) => item.name === name); return found ? Math.max(0, found[1].steps) / found[0].parts : 0; };
      const moat = part('moat'), canal = part('canal');
      return moat ? { near: 8.68, far: 10.3, from: part('ringRoad'), to: moat } : canal ? { near: 8.36, far: 9.2, from: 0, to: canal } : null;
    },
    // Everything that can be clicked: [item, its model, is it finished?]
    get buildings() { return [...standing].filter(([, { model }]) => model.group.visible).map(([item, { model, steps }]) => ({ item, model, group: model.group, done: steps >= item.parts })); },
    poof(item) { puff = { time: now, item }; },
    modelOf: (item) => standing.get(item),
    // Breaks the last parts off a building, and puts them back bit by bit. Returns how much is still missing.
    harm(item, much, lean) { const record = standing.get(item); if (record) Object.assign(record, { harm: much, lean, worst: much }); },
    mend(item, much) { const record = standing.get(item); if (!record) return 0; record.harm = Math.max(0, record.harm - much); if (record.harm < 0.005) record.harm = 0; return record.harm; },
    // Returns what is going on, for the builder and the camera
    show(total, time, climate) {
      const passed = Math.min(0.1, Math.max(0, time - now));
      now = time;
      hoursNow = total;
      const hours = total % CYCLE;
      const era = eraAt(hours);
      const leaving = Math.max(0, hours - LAUNCH); // 0 to 1 while he leaves
      const gone = THREE.MathUtils.clamp((leaving - ENDING.sink) / (ENDING.sunk - ENDING.sink), 0, 1); // the city crumbles, one building after another
      site = null;

      const { size, hill: rise } = landAt(hours);
      this.size = size;
      island.scale.set(size / GROUND, 0.55 + 0.45 * (size / GROUND), size / GROUND);
      hill.visible = rise > 0.01;
      hill.scale.y = Math.max(0.01, rise * HILL);

      for (const item of HISTORY) {
        const here = hours >= item.start && hours < item.gone && gone < 1;
        if (!here) { if (standing.has(item)) tear(item); continue; }
        if (standing.has(item) && (standing.get(item).name !== item.name || standing.get(item).key !== item.key)) tear(item); // he was told to build something else, or somewhere else
        const record = standing.get(item) ?? raise(item);
        const { model } = record;
        const steps = item.moments.findLastIndex((moment) => hours >= moment) + 1;
        if (steps !== record.steps) {
          if (record.steps >= 0) { record.hop = time; puff = { time, item }; if (steps >= item.parts && !item.plot.along && !item.plot.rocket) justDone = item; }
          record.steps = steps;
        }
        const shown = Math.max(1, Math.ceil((steps / item.parts) * model.count * (1 - record.harm))); // the other one may have more or fewer parts
        if (shown !== record.shown && steps) { if (shown > record.shown && record.worst) record.hop = time; model.show(shown); record.shown = shown; }
        if (!steps && record.shown !== 0) { model.show(0); record.shown = 0; }
        model.group.rotation.z = record.harm ? record.lean * (record.harm / record.worst) : 0;
        if (hours < item.end) site = item.plot;
        const age = time - record.hop;
        const hop = age < 0.45 ? Math.sin((age / 0.45) * Math.PI * 2) * 0.09 * (1 - age / 0.45) : 0;
        // Soft as a pudding when it is poked
        const since = time - record.poked, jump = (time - record.jumped) / JUMP, flies = jump > 0 && jump < 1;
        const soft = since < 1.4 ? Math.sin(since * 17) * Math.exp(-since * 3.6) * 0.11 : 0;
        if (since < 3) record.ahead += passed * 7 * Math.min(1, since * 4, 3 - since);
        const tall = hop - soft;
        model.group.scale.set(1 - tall * 0.6, 1 + tall, 1 - tall * 0.6);
        if (since < 1.4) model.group.rotation.z += Math.sin(since * 13) * Math.exp(-since * 3.6) * 0.035;
        if (!item.plot.along) model.group.rotation.y = record.turned + (flies ? THREE.MathUtils.smoothstep(jump, 0.1, 0.9) * Math.PI * 2 : 0);
        if (jump >= 1 && record.jumped > 0) { record.jumped = -10; record.hop = time; puff = { time, item }; }
        // The three plots at the back stand on the hill, while there is one
        const uphill = item.plot.radius === 6.25 && Math.cos(item.plot.angle) < -0.8 ? rise * HILL : 0;
        model.group.position.y = (item.plot.y ?? 0) + uphill + (flies ? Math.sin(jump * Math.PI) * 2.1 : 0);
        if (item.plot.rocket) {
          const flight = Math.max(0, leaving - ENDING.lift) / (ENDING.away - ENDING.lift);
          model.group.position.y += flight ** 2 * 26 + (leaving > ENDING.ignite && flight < 0.05 ? Math.sin(time * 60) * 0.03 : 0);
          model.group.visible = flight < 1.3;
          fire.group.position.copy(model.group.position);
          fire.group.position.y += 0.2;
          fire.group.scale.set(1.3, 1.2 + Math.sin(time * 40) * 0.25, 1.3);
        } else if (gone > 0) {
          const mine = THREE.MathUtils.clamp(gone * 2 - (item.seed % 10) / 10, 0, 1);
          model.group.scale.y *= Math.max(0.001, 1 - mine);
          model.group.visible = mine < 1;
        }
        model.tick(time + record.ahead);
      }
      fire.group.visible = leaving > ENDING.ignite && leaving < ENDING.away * 1.2;
      sign.group.visible = leaving > ENDING.away && leaving < ENDING.signFalls;

      const late = gone < 0.5;
      street.visible = late && since(era, 'steam');
      cobbles.visible = late && since(era, 'empire') && !street.visible;
      for (const joint of joints) joint.visible = cobbles.visible;
      path.visible = late && since(era, 'farm') && !cobbles.visible && !street.visible;
      streetLine.visible = street.visible;
      streetLine.material.color.copy(climate.line);
      const sea = this.has('moat'); // no grass grows in it
      for (const { to, group } of meadows) group.visible = size > to + 0.2 && !(to > 9 && (size < 11 || sea));

      const age = puff ? time - puff.time : 9;
      for (const [i, ball] of dust.entries()) {
        ball.visible = age < 0.6;
        if (!ball.visible) continue;
        const { radius, angle, along } = puff.item.plot;
        const out = i * 0.9 + 0.3;
        const base = along ? along : radius;
        ball.position.set(Math.sin(angle) * base + Math.sin(out) * (0.9 + age * 1.3), 0.15 + age * 0.7, Math.cos(angle) * base + Math.cos(out) * (0.9 + age * 1.3));
        ball.scale.setScalar(Math.max(0.01, 1.2 * Math.sin((age / 0.6) * Math.PI)));
      }
      return { hours, era, leaving, hidden: leaving > ENDING.ignite };
    },
  };
}

