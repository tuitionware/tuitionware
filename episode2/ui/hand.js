// The big hand: eight things you can drop on the island, and what happens then.
// What it does depends on where it lands. Some of it stays, and can be used again:
// a seed and then rain make a tree, a puddle and then the sun make a rainbow. Nothing is ever broken for good.
import * as THREE from './three.module.js';
import * as make from './buildings.js';
import { build, seeded } from './kit.js';

// hover: it stays in the air and works from there. Everything else falls down.
export const TOOLS = {
  rain: { model: 'rainCloud', hover: true },
  sun: { model: 'sunBall', hover: true },
  lightning: { model: 'stormCloud', hover: true },
  wind: { model: 'windCloud', hover: true },
  seed: { model: 'seed' },
  food: { model: 'cookie' },
  ball: { model: 'ball' },
  magnet: { model: 'magnet', hover: true },
};
export const TOOL_NAMES = Object.keys(TOOLS);
const STAYS = { sapling: 1200, bigTree: 2400, flowers: 1200, giantCarrot: 600, puddle: 240, crater: 400, ball: 300, rainbow: 40, egg: 120, popcorn: 120, apples: 180, cookie: 5, junk: 180, anchor: 300, coin: 180, soot: 3, splash: 1.4, woodenHand: 900, bittenCookie: 900, medal: 900 }; // seconds
const LEFT = { sapling: 'tree', bigTree: 'tree', flowers: 'tree', giantCarrot: 'field', puddle: 'water', crater: 'ground' }; // things that count as something when you drop the next thing on them
const MOST = 24;

const ANIMALS = /^(mammoth|deer|chicken|horse|whale|pigeon|vacuumCat|sheepPen|geese)$/;
const PLANTS = /^(grove|bushes|park|avenue|treeTower|windTrees|hedgeGarden|christmasTree|heartTree|leafPile|flowerBed|pumpkins|giantTree|berryPatch|flowerMeadow|vegetablePatch|oliveTrees|appleOrchard|atriumGarden|herbGarden|roseGarden|tulipField|cactusGarden|palmGarden|mossGarden)$/;
const WATER = /^(well|moat|voyage|canal|fountain|aqueduct|paddlingPool|boats|lilyPond|wildPond|swimmingPool)$/;
const FIELDS = /^(field|greenhouse|verticalFarm)$/;
export function kindOf(name) {
  if (name === 'campfire') return 'fire';
  if (name === 'snowman') return 'snowman';
  return ANIMALS.test(name) ? 'animal' : PLANTS.test(name) ? 'tree' : WATER.test(name) ? 'water' : FIELDS.test(name) ? 'field' : 'building';
}
export const KINDS = ['him', 'dog', 'animal', 'field', 'fire', 'snowman', 'tree', 'building', 'water', 'ground'];

const wave = (t) => Math.sin(Math.min(1, Math.max(0, t)) * Math.PI);
const plateau = (t) => THREE.MathUtils.smoothstep(t, 0, 0.12) * (1 - THREE.MathUtils.smoothstep(t, 0.85, 1));
// How a thing moves when something happens to it: seconds, and what to do at t (0 to 1)
const MOVES = {
  hop: [1.3, (o, t) => { o.position.y += Math.abs(Math.sin(t * Math.PI * 3)) * 0.7 * (1 - t); }],
  shake: [1.4, (o, t) => { o.rotation.z += Math.sin(t * 50) * 0.09 * (1 - t); }],
  spin: [1.8, (o, t) => { o.rotation.y += THREE.MathUtils.smoothstep(t, 0, 1) * Math.PI * 6; }],
  grow: [9, (o, t) => { o.scale.multiplyScalar(1 + plateau(t) * 0.4); }],
  shrink: [6, (o, t) => { o.scale.multiplyScalar(1 - plateau(t) * 0.5); }],
  melt: [14, (o, t) => { const m = plateau(t); o.scale.x *= 1 + m * 0.5; o.scale.z *= 1 + m * 0.5; o.scale.y *= 1 - m * 0.55; }],
  float: [4.5, (o, t) => { o.position.y += wave(t) * 2.2; o.rotation.z += Math.sin(t * 20) * 0.12 * wave(t); }],
  fly: [4.5, (o, t) => { o.position.y += wave(t) * 4.2; o.rotation.y += t * Math.PI * 6; o.rotation.z += Math.sin(t * 16) * 0.35 * wave(t); }],
};

const SIZES = ['grow', 'shrink', 'melt'], LIFTS = ['hop', 'float', 'fly'];

export function makeHand({ scene, world, people, life, sound, reactions, twist, say, see }) {
  const land = world.land;
  // Every shape is made once. After that they are copies that share it, so a thousand cookies weigh as much as one.
  const shapes = {};
  function model(name, parent) {
    if (!shapes[name]) {
      const built = build((k) => make[name](k, seeded(9)), true);
      built.show(Infinity);
      shapes[name] = built.group;
    }
    const group = shapes[name].clone();
    parent.add(group);
    return group;
  }
  const kept = {};
  const prop = (name) => (kept[name] ??= Object.assign(model(name, scene), { visible: false }));

  let carried = null; // the tool in your hand
  const over = new THREE.Vector3();
  const uses = []; // tools at work
  const moves = []; // things that are hopping, spinning, flying
  const left = []; // what stays behind on the ground
  const undo = [];
  const spot = new THREE.Vector3();
  const box = new THREE.Box3();

  function drop(name, x, z, y = 0) {
    if (left.length >= MOST) left.shift().group.removeFromParent();
    const group = model(name, land);
    const edge = Math.min(1, (world.size - 1.5) / Math.max(0.01, Math.hypot(x, z))); // never over the edge
    group.position.set(x * edge, y, z * edge);
    group.rotation.y = name === 'rainbow' || name === 'giantCarrot' ? -land.rotation.y : Math.random() * 6;
    left.push({ name, group, from: null, y });
  }
  const tall = (group) => { group.updateMatrixWorld(true); box.setFromObject(group); return box.max.y; };

  function react(tool, target, now) {
    const key = [`${tool} ${target.name}`, `${tool} ${target.kind}`].find((each) => reactions[each]);
    const [usual, effects] = reactions[key];
    const line = twist(key) ?? usual;
    see(key);
    const him = people()[0];
    const { group, spot: at } = target;
    for (const effect of effects.split(' ')) {
      const [what, which] = effect.split(':');
      if (MOVES[what]) {
        // A wall that goes all the way round only shakes, or the whole island would take off.
        const name = target.wide ? 'shake' : what;
        // One change of size and one flight at a time. Twice at once would tear it apart.
        const same = SIZES.includes(name) ? SIZES : LIFTS.includes(name) ? LIFTS : [name];
        for (const move of [...moves]) if (move.group === group && same.includes(move.name)) moves.splice(moves.indexOf(move), 1);
        if (group) moves.push({ group, name, from: now, building: target.item });
      } else if (what === 'act') him.act(which, now, which === 'zapped' ? 4 : which === 'ouch' ? 3 : 4.5);
      else if (what === 'worry') him.act('panic', now, 4);
      else if (what === 'put' || what === 'puddle') {
        const beside = group && !['soot', 'splash'].includes(which) && target.kind !== 'ground' && target.kind !== 'water' ? 1.35 : 0; // next to it, not inside it
        const out = Math.atan2(at.x, at.z), front = -land.rotation.y;
        const x = at.x + Math.sin(beside ? front : out) * beside, z = at.z + Math.cos(beside ? front : out) * beside;
        drop(which ?? 'puddle', x, z, which === 'soot' && group ? Math.max(0, Math.min(tall(group), 5) - 0.6) : 0.02);
      } else if (what === 'top') { drop(which, at.x, at.z, tall(group) + 0.3); left.at(-1).group.rotation.set(0, 0, 0); }
      else if (what === 'become' || what === 'gone') {
        const old = left.findIndex((each) => each.group === group);
        if (old >= 0) left.splice(old, 1)[0].group.removeFromParent();
        if (which) drop(which, at.x, at.z);
        sound.play('squeak', 0.2);
      } else if (what === 'sprout') {
        const flower = model('headFlower', group);
        const size = group.scale.y || 1;
        flower.position.y = target.kind === 'him' ? 1.68 : target.kind === 'dog' ? 0.85 : (tall(group) - group.position.y) / size - 0.1;
        if (target.kind === 'dog') flower.position.z = 0.35;
        flower.scale.setScalar(1.3 / size);
        left.push({ name: 'headFlower', group: flower, from: null, on: true });
      } else if (what === 'pet') life.pet(now);
      else if (what === 'bark') sound.play('bark', 0.5);
      else if (what === 'unlight') { target.model.moving = false; later.push({ at: now + 7, then: () => { if (world.isStanding(target.item)) target.model.moving = true; } }); }
      else if (what === 'fetch') fetch(now);
    }
    if (target.kind === 'dog' || target.name === 'dog') sound.play('bark', 0.4);
    if (target.name === 'sheepPen') sound.play('baa', 0.4);
    if (target.name === 'chicken') sound.play('rooster', 0.3);
    if (target.name === 'vacuumCat') sound.play('meow', 0.4);
    if (tool === 'ball') sound.play('squeak', 0.4);
    say(line, 6);
  }

  const later = [];
  let fetching = null;
  function fetch(now) {
    const { x, z } = life.dog.position;
    const toy = model('ball', life.dog);
    toy.scale.setScalar(0.5);
    toy.position.set(0, 0.55, 0.62);
    fetching = { from: now, angle: Math.atan2(x, z), radius: Math.max(1.4, Math.hypot(x, z)), toy };
  }

  function stopAll() {
    for (const { group } of left) group.removeFromParent();
    for (const { tool } of uses) tool.removeFromParent();
    if (fetching) { fetching.toy.removeFromParent(); life.lead = null; }
    left.length = uses.length = moves.length = later.length = 0;
    fetching = carried = null;
    for (const name of Object.keys(kept)) kept[name].visible = false;
  }

  return {
    get carried() { return carried; },
    // Things on the ground that can be hit by the next tool
    get leftovers() { return left.filter(({ name, on, group }) => LEFT[name] && !on && group.parent === land).map(({ name, group }) => ({ name, kind: LEFT[name], group, spot: group.position })); },
    get busy() { return uses.length > 0; },
    take(tool) { if (carried) prop(TOOLS[carried].model).visible = false; carried = tool; over.set(0, -99, 0); },
    putBack() { if (carried) prop(TOOLS[carried].model).visible = prop('marker').visible = false; carried = null; },
    // ground: where the mouse is on the island. high: how high the thing under the mouse is.
    move(ground, high) { over.copy(ground).setY(high); },
    // target: { kind, name, group, spot (on the island), item, model, wide }
    use(tool, target, now) {
      this.putBack();
      if (uses.length > 5) return;
      uses.push({ name: tool, tool: model(TOOLS[tool].model, scene), target, from: now, done: false });
    },
    stopAll,
    leave: drop, // a visitor left something behind
    // Before the world moves: put everything back where it was
    before() { for (const { group, position, rotation, scale } of undo.splice(0)) { group.position.copy(position); group.rotation.copy(rotation); group.scale.copy(scale); } },
    tick(now, delta) {
      const held = carried && over.y > -50;
      for (const [name, { model: shape }] of Object.entries(TOOLS)) if (kept[shape] || carried === name) prop(shape).visible = Boolean(held) && carried === name;
      if (held) {
        const tool = prop(TOOLS[carried].model);
        tool.position.lerp(spot.set(over.x, over.y + 1.6 + Math.sin(now * 4) * 0.1, over.z), tool.position.lengthSq() ? Math.min(1, delta * 18) : 1);
        tool.scale.setScalar(0.85);
        tool.rotation.y = Math.sin(now * 1.5) * 0.2;
      }
      if (held || kept.marker) { const ring = prop('marker'); ring.visible = Boolean(held); ring.position.set(over.x, 0, over.z); ring.scale.setScalar(0.7 + Math.sin(now * 5) * 0.05); }

      for (const use of [...uses]) {
        const { name, tool, target } = use;
        const age = now - use.from;
        const { hover } = TOOLS[name];
        const place = target.group && target.kind !== 'ground' && !target.wide ? target.group.getWorldPosition(spot) : land.localToWorld(spot.copy(target.spot));
        const top = use.top ??= target.group && !target.wide ? Math.min(6, target.kind === 'him' ? 2.1 : tall(target.group)) : 0;
        const start = hover ? 0.9 : 0.55; // the moment it happens
        if (hover) {
          tool.position.set(place.x, top + (name === 'magnet' ? 1.3 : 2), place.z);
          tool.scale.setScalar(Math.min(1, age * 4) * Math.min(1, Math.max(0.01, (3 - age) * 3)) * 0.8);
          if (name === 'wind') { tool.position.x += 1.9 - age * 0.3; tool.rotation.y = -0.9; tool.scale.multiplyScalar(1 + Math.sin(now * 20) * 0.05); }
          if (name === 'sun') tool.rotation.z = now;
          if (name === 'magnet') tool.rotation.z = Math.sin(now * 14) * 0.12;
          if (name === 'rain') { use.drops ??= model('drops', scene); use.drops.position.set(tool.position.x, tool.position.y - 1.9 - ((now * 5) % 0.42), tool.position.z); use.drops.visible = age > 0.4 && age < 2.8; }
          if (name === 'lightning') { use.bolt ??= model('bolt', scene); use.bolt.position.set(tool.position.x, tool.position.y - 2, tool.position.z + 0.1); use.bolt.visible = age > 0.8 && age < 1.7 && (now * 9) % 1 < 0.6; tool.position.x += Math.sin(now * 50) * 0.05; }
        } else {
          const fall = Math.min(1, age / start);
          tool.position.set(place.x, top + (1 - fall * fall) * 3.4 + 0.3, place.z);
          tool.rotation.x = age * 7;
          tool.scale.setScalar(name === 'ball' ? 0.8 : 0.75);
          tool.visible = age < start;
        }
        if (!use.done && age > start) {
          use.done = true;
          if (name === 'lightning') sound.play('thunder', 0.6);
          if (!target.item || world.isStanding(target.item)) react(name, target, now);
        }
        if (age > (hover ? 3 : start + 0.1)) {
          for (const each of [tool, use.drops, use.bolt]) each?.removeFromParent();
          uses.splice(uses.indexOf(use), 1);
        }
      }

      for (const each of [...later]) if (now > each.at) { each.then(); later.splice(later.indexOf(each), 1); }

      if (fetching) {
        const t = (now - fetching.from) / 5;
        const { angle, radius, toy } = fetching;
        life.lead = t < 1 ? { radius, angle: angle + Math.sin(t * Math.PI) * (4.5 / radius), way: t < 0.5 ? 1 : -1 } : null;
        if (t >= 1) { toy.removeFromParent(); fetching = null; life.pet(now); }
      }

      for (const each of [...left]) {
        each.from ??= now;
        const age = now - each.from, lasts = STAYS[each.name] ?? 45;
        if (age > lasts || !each.group.parent) { each.group.removeFromParent(); left.splice(left.indexOf(each), 1); continue; }
        if (each.on) continue;
        const pop = age < 0.5 ? 1 + Math.sin(age * 12) * 0.35 * (1 - age * 2) : 1;
        each.group.scale.setScalar(Math.max(0.01, Math.min(1, age * 5) * pop * Math.min(1, (lasts - age) * 2) * (each.name === 'ball' ? 0.6 : 1)));
        if (each.name === 'ball') { each.group.position.y = each.y + 0.27 + Math.abs(Math.sin(age * 5)) * Math.max(0, 1 - age / 2.4) * 1.4; }
        if (each.name === 'soot') each.group.position.y = each.y + age * 0.8;
        if (each.name === 'splash') each.group.position.y = Math.sin((age / 1.4) * Math.PI) * 0.8 - 0.2;
      }

      // Last of all, on top of wherever everything is right now
      const saved = new Set();
      for (const move of [...moves]) {
        const [seconds, apply] = MOVES[move.name];
        const t = (now - move.from) / seconds;
        if (t >= 1 || !move.group.parent) { moves.splice(moves.indexOf(move), 1); continue; }
        const { group } = move;
        if (!saved.has(group)) { saved.add(group); undo.push({ group, position: group.position.clone(), rotation: group.rotation.clone(), scale: group.scale.clone() }); }
        apply(group, t);
      }
    },
  };
}
