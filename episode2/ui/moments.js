// One big moment for every age. gags.js plays them: the first time soon after the age begins, later only now and then.
// Everybody has to see it, so he runs to the front of the island first.
import * as THREE from './three.module.js';
import { ROAD } from './history.js';
import { DISCO } from './buildings.js';

const { sin, cos, PI, min, max, abs, floor } = Math;
const ease = (t) => THREE.MathUtils.smoothstep(t, 0, 1);
const pop = (t) => (t <= 0 ? 0.01 : t >= 1 ? 1 : max(0.01, 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2)); // a little too big, then right

export function makeMoments({ world, people, life, sound, lines, say, prop }) {
  const land = world.land;
  const him = () => people()[0];
  const front = () => -land.rotation.y; // the angle that faces you
  const all = (what, now, seconds, side) => { for (const person of people()) person.act(what, now, seconds, side); };
  const tell = (name, i, seconds = 5) => () => say(lines[name].say[i], seconds);
  const spot = new THREE.Vector3();
  // a: how far to the right of the middle, as you see it
  function put(object, a, radius = ROAD, y = 0, turn = 0) {
    const angle = front() + a;
    object.position.set(sin(angle) * radius, y, cos(angle) * radius);
    object.rotation.set(0, front() + turn, 0);
    return object;
  }
  const clone = (name, i) => prop(name, i);
  const headOf = (person, high) => { person.head.getWorldPosition(spot); land.worldToLocal(spot); spot.y += high; return spot; };
  // The highest thing he has built, to climb on
  function tallest() {
    let best = null;
    for (const { item, model } of world.finished(({ plot }) => plot.radius && !plot.rocket)) {
      const { x, y, z } = model.group.position, top = y + model.height;
      if (cos(Math.atan2(x, z) - front()) < 0.2 && (!best || top > best.y)) best = { x, y: top, z, item };
    }
    return best;
  }

  const shrink = (left) => max(0.01, min(1, left / 0.5));

  return {
    iceAge: {
      era: 'stone', come: 0.08, seconds: 17, props: ['mammoth', 'iceBlock', 'iceSnow', 'puddle', 'blaze'],
      start() { sound.play('stone', 0.6); },
      tick(now, age) {
        const beast = prop('mammoth'), ice = prop('iceBlock'), melts = ease((age - 3.6) / 4), thick = 1 - melts, wakes = age > 8, leaves = max(0, age - 13.4);
        const a = -0.5 - leaves * 0.3, shakes = wakes && age < 9.2;
        put(beast, a, ROAD - 0.1, wakes ? abs(sin(now * 5)) * 0.05 : 0, -0.3 - min(1, leaves * 2) * 1.4 + (wakes ? 0.95 * ease((age - 9.4) / 0.8) * (1 - min(1, leaves * 2)) : 0));
        beast.rotation.z = shakes ? sin(now * 42) * 0.1 : 0;
        beast.scale.setScalar(shrink(17 - age) * min(1, pop(age / 0.5)));
        put(ice, -0.5, ROAD - 0.1, 0, -0.3);
        ice.visible = thick > 0.02;
        ice.scale.set(0.8 + 0.2 * thick, max(0.01, thick), 0.8 + 0.2 * thick);
        const snow = put(prop('iceSnow'), -0.5, ROAD - 0.1, 2.05 * thick, -0.3);
        snow.visible = thick > 0.5;
        const water = put(prop('puddle'), -0.5, ROAD - 0.1, 0.01);
        water.scale.set(0.01 + melts * 1.7 * shrink(16 - age), 1, 0.01 + melts * 1.7 * shrink(16 - age));
        const fire = put(prop('blaze'), -0.19, ROAD + 0.5);
        fire.visible = age > 2.6 && age < 13;
        fire.scale.set(0.55, (0.6 + sin(now * 13) * 0.05) * pop((age - 2.6) / 0.4) * shrink(13 - age), 0.55);
      },
      at: [[0.8, tell('iceAge', 0, 3.4)], [2.6, (now) => { sound.play('firework', 0.25); him().act('cheer', now, 2); }], [8, (now) => { sound.play('thunder', 0.35); all('panic', now, 4); }], [8.6, tell('iceAge', 1, 3)], [12.2, (now) => him().greet(now)], [12.4, tell('iceAge', 2, 4.5)]],
    },
    hunt: {
      era: 'tribe', come: 0, seconds: 17, props: ['deer', 'bushLow', 'bushMid', 'bushTop'],
      start() {
        sound.play('wood', 0.4);
        // Drawn last, or the dark shape of him would shine through (see shadowOf in kit.js)
        for (const name of ['bushLow', 'bushMid', 'bushTop']) prop(name).traverse((each) => { each.renderOrder = 3; });
      },
      tick(now, age) {
        const beast = prop('deer'), bites = age > 5 && age < 10.6, runs = max(0, age - 13.6);
        const near = ease((age - 1.6) / 3);
        put(beast, 0.37 + (1 - near) * 1.1 + runs * 0.5, ROAD + 0.75, near < 1 || runs ? abs(sin(now * 8)) * 0.1 : 0, runs ? PI / 2 : -PI / 2 - 0.35);
        beast.rotateX(bites ? 0.12 + sin(now * 9) * 0.07 : 0);
        beast.scale.setScalar(1.3 * min(1, pop((age - 1.4) / 0.4)) * shrink(16.4 - age));
        beast.visible = age > 1.4 && age < 16.4;
      },
      after(now, age) {
        const { root } = him(), nervous = age > 3.4 ? sin(now * 25) * 0.02 : 0;
        // The top first. That is where he is.
        [['bushTop', 7], ['bushMid', 8.8], ['bushLow', 10.6]].forEach(([name, eaten]) => {
          const part = prop(name), left = eaten - age;
          part.visible = left > 0;
          part.position.set(root.position.x + nervous, 0, root.position.z);
          part.rotation.set(0, front(), left < 1.2 ? sin(now * 22) * 0.05 : 0);
          part.scale.setScalar(1.22 * pop(age / 0.4) * (left < 0.25 ? max(0.01, left * 4) : 1));
        });
      },
      at: [[0.6, tell('hunt', 0, 4)], [5, () => sound.play('squeak', 0.2)], [6.2, tell('hunt', 1, 3.4)], [7, () => sound.play('wood', 0.3)], [8.8, () => sound.play('wood', 0.3)], [10.6, () => sound.play('wood', 0.3)], [11, (now) => him().greet(now)], [11.4, tell('hunt', 2, 4.6)]],
    },
    scarecrow: {
      era: 'farm', come: -0.42, seconds: 17, props: ['braveScarecrow', 'crow', 'crow1', 'crow2', 'crow3', 'crow4'],
      start(now) { sound.play('wood', 0.6); him().act('cheer', now, 2.2); },
      tick(now, age) {
        const he = prop('braveScarecrow'), runs = max(0, age - 9.2), a = 0.2 + runs * runs * 0.05 + runs * 0.2, scared = age > 5.4;
        const hop = runs ? abs(sin(now * 9)) * 0.4 : 0;
        put(he, a, ROAD, hop, runs ? min(1, runs * 3) * 1.1 : 0);
        he.rotation.z = runs ? sin(now * 9) * 0.16 : scared ? sin(now * 38) * 0.035 : 0;
        he.scale.setScalar(min(1, pop(age / 0.5)) * shrink(16.2 - age));
        he.visible = age < 16.2;
        const f = front();
        [[-0.82, 1.42], [0.8, 1.42], [-0.46, 1.48], [0.45, 1.48], [0, 2.4]].forEach(([x, y], i) => {
          const bird = prop('crow', i), sits = ease((age - 3 - i * 0.55) / 1.1), flies = runs > 0 || sits < 1;
          // They come from all sides. When he leaves, they come along.
          const chase = min(1, runs * 1.5), angle = f + a - chase * (0.25 + i * 0.09);
          bird.visible = age > 3 + i * 0.55 && age < 16.2;
          const away = (1 - sits) * 5, up = (1 - sits) * 4 + chase * (0.3 + sin(now * 7 + i * 2) * 0.25);
          bird.position.set(sin(angle) * ROAD + cos(f) * (x * (1 - chase * 0.4) + away * (i % 2 ? 1 : -1)), y + up, cos(angle) * ROAD - sin(f) * (x * (1 - chase * 0.4) + away * (i % 2 ? 1 : -1)));
          bird.rotation.set(0, f + (runs ? 1.3 : flies ? (i % 2 ? -1.3 : 1.3) : sin(now * 1.3 + i) * 0.5), flies ? sin(now * 26 + i) * 0.3 : 0);
          bird.scale.setScalar(shrink(16.2 - age));
        });
      },
      at: [[0.8, tell('scarecrow', 0, 3.6)], [3.6, () => sound.play('squeak', 0.3)], [5.9, tell('scarecrow', 1, 3)], [6, (now) => him().act('awkward', now, 3)], [9.2, (now) => { sound.play('ouch', 0.35); him().act('flail', now, 1.4); }], [11.6, tell('scarecrow', 2, 5)]],
    },
    hug: {
      era: 'green', come: 0.06, seconds: 21, props: ['sapling', 'huggingTree', 'treeArm', 'treeArm1'],
      tick(now, age) {
        const grows = pop((age - 2.4) / 0.9), leaves = max(0, age - 15.6), a = leaves * leaves * 0.09 + leaves * 0.12;
        const small = put(prop('sapling'), 0.06, ROAD - 0.8);
        small.visible = age < 2.5;
        small.scale.setScalar(pop(age / 0.4));
        const tree = put(prop('huggingTree'), 0.06 + a, ROAD - 0.8, leaves ? abs(sin(now * 7)) * 0.25 : 0, min(1, leaves) * 1.1);
        tree.visible = age > 2.4 && age < 20.6;
        const closed = ease((age - 5) / 0.8) * (1 - ease((age - 14.4) / 0.8)), squeeze = closed === 1 ? sin(now * 3) * 0.03 : 0;
        tree.rotation.z = leaves ? sin(now * 7) * 0.1 : sin(now * 1.6) * 0.04 * (1 - closed) + sin(now * 2) * 0.05 * closed;
        tree.scale.setScalar(1.6 * grows * shrink(20.6 - age));
        for (const i of [0, 1]) {
          const arm = prop('treeArm', i), side = i ? -1 : 1;
          if (arm.parent !== tree) tree.add(arm);
          arm.position.set(side * 0.33, 0.76 - i * 0.12, 0.08);
          arm.rotation.set(0, side * ((1 - closed) * 1.35 + squeeze), side * (1 - closed) * (0.35 + sin(now * 4 + i) * 0.12));
          arm.scale.set(side * 0.7, 0.7, 0.7);
        }
      },
      after(now, age) {
        // Off the ground a little. It means well.
        const lift = ease((age - 5.6) / 0.6) * (1 - ease((age - 14.4) / 0.4)), { root } = him();
        root.position.y += lift * 0.28;
        root.rotation.z = lift * sin(now * 2) * 0.09;
      },
      at: [[0.6, tell('hug', 0, 2.8)], [2.4, () => sound.play('wood', 0.5)], [3.4, (now) => him().act('stretch', now, 2)], [5.8, tell('hug', 1, 2)], [5.9, (now) => { sound.play('squeak', 0.4); him().act('cheer', now, 2.4); }], [8.4, (now) => him().act('awkward', now, 2)], [10, tell('hug', 2, 3)], [10.4, (now) => him().act('flail', now, 3.8)], [14.6, (now) => him().act('dizzy', now, 3)], [16.4, tell('hug', 3, 4.4)]],
    },
    teleporter: {
      era: 'future', come: -0.36, seconds: 17, props: ['telePod', 'telePod1', 'teleFlash', 'teleFlash1'],
      start() { this.size = him().root.scale.x; sound.play('metal', 0.5); },
      // when, where he comes out, how big
      stops: [[0, 0, 1], [4, 1, 0.38], [8.4, 0, 1.75], [12, 1, 1]],
      tick(now, age) {
        for (const i of [0, 1]) {
          put(prop('telePod', i), i ? 0.36 : -0.36, ROAD, 1.15).scale.setScalar(pop((age - i * 0.2) / 0.4));
          const light = put(prop('teleFlash', i), i ? 0.36 : -0.36, ROAD, 1.33);
          const nearest = min(...this.stops.slice(1).map(([at]) => abs(age - at)));
          light.visible = nearest < 0.45;
          const wide = max(0.01, 1 - (nearest / 0.45) ** 3);
          light.scale.set(wide, 1, wide);
        }
      },
      after(now, age) {
        const [, side, size] = this.stops.findLast(([at]) => age >= at), { root } = him(), f = front() + (side ? 0.36 : -0.36);
        root.position.set(sin(f) * ROAD, 1.33 * (1 - ease((age - 16.2) / 0.5)) + root.position.y, cos(f) * ROAD);
        root.scale.setScalar(this.size * size);
      },
      at: [[0.8, tell('teleporter', 0, 3)], [4, (now) => { sound.play('ufo', 0.3); him().act('cheer', now, 2.6); }], [4.6, tell('teleporter', 1, 3.6)], [8.4, (now) => { sound.play('ufo', 0.3); him().act('panic', now, 3.4); }], [9, tell('teleporter', 2, 2.8)], [12, (now) => { sound.play('ufo', 0.3); him().act('dizzy', now, 2.4); }], [14.4, tell('teleporter', 3, 4)]],
      end() { him().root.scale.setScalar(this.size); him().at.angle = front() + 0.36; },
    },
    gravity: {
      era: 'space', come: 0.13, seconds: 19, props: ['gravitySwitch', 'gravityButton'],
      // How far everything is off the ground: slowly up, quickly down, and one little bounce
      up(age) {
        if (age < 3) return 0;
        if (age < 12.6) return ease((age - 3) / 3.4);
        const t = age - 12.6;
        return t < 0.6 ? 1 - (t / 0.6) ** 2 : max(0, sin(((t - 0.6) / 0.4) * PI)) * (t < 1 ? 0.07 : 0);
      },
      tick(now, age) {
        put(prop('gravitySwitch'), -0.12, ROAD, 1).scale.setScalar(pop(age / 0.4));
        const pressed = (age > 2.9 && age < 3.3) || (age > 12.3 && age < 12.7);
        put(prop('gravityButton'), -0.12, ROAD, pressed ? 1.79 : 1.9).scale.setScalar(pop(age / 0.4));
        const f = this.up(age);
        // What stands right in front of the button stays where it is, or nobody would see the button
        const blocks = ({ radius, angle }) => radius > ROAD && radius < 8 && cos(angle - front() + 0.12) > 0.96;
        for (const { item, model } of world.finished(({ plot }) => !plot.rocket && !blocks(plot))) {
          const { group } = model, one = (item.seed * 0.37) % 1;
          group.position.y += f * (0.6 + one * 2.3 + sin(now * 1.1 + one * 20) * 0.12);
          group.rotation.x = f * sin(now * 0.7 + one * 30) * 0.15;
          group.rotation.z = f * cos(now * 0.6 + one * 50) * 0.15;
        }
      },
      after(now, age) {
        const f = this.up(age);
        people().forEach(({ root }, i) => { root.position.y += f * (2.2 + i * 0.4 + sin(now * 1.3 + i) * 0.15); root.rotation.z = f * sin(now * 0.9 + i) * 0.5; });
        // The dog waits until he has suffered enough
        const { dog } = life, down = ease((age - 10.6) / 1.4);
        if (f > 0) { dog.position.y += f * (1.7 + sin(now * 1.5) * 0.12 + down * (age < 12.2 ? 0.35 : 0)); dog.rotation.z = f * (1 - down) * sin(now * 1.1) * 0.7; } else dog.rotation.z = 0;
        if (age > 10.6 && age < 14.6) { const a = front() - 0.12 + (f > 0 ? 0 : 0.12); dog.position.x = THREE.MathUtils.lerp(dog.position.x, sin(a) * (ROAD + 0.3), down); dog.position.z = THREE.MathUtils.lerp(dog.position.z, cos(a) * (ROAD + 0.3), down); dog.rotation.y = front() - 1.3; }
      },
      at: [[0.6, tell('gravity', 0, 2.8)], [2.9, (now) => { sound.play('metal', 0.5); him().act('cheer', now, 0.6); }], [4, (now) => all('flail', now, 4)], [5, tell('gravity', 1, 3.4)], [8.2, (now) => all('awkward', now, 4)], [9, tell('gravity', 2, 3.2)], [12.3, () => sound.play('bark', 0.6)], [13.2, (now) => { sound.play('stone', 0.9); all('dizzy', now, 3); }], [15, tell('gravity', 3, 4)]],
      end() { life.dog.rotation.z = 0; for (const { group } of world.buildings) group.rotation.x = group.rotation.z = 0; },
    },
    wheel: {
      era: 'bronze', come: -0.5, seconds: 13.5, props: ['squareWheel', 'roundWheel'],
      start() { this.thuds = 0; },
      tick(now, age) {
        const square = prop('squareWheel'), round = prop('roundWheel'), half = 0.62;
        square.visible = age < 6.6;
        round.visible = !square.visible && age < 12;
        if (square.visible) {
          // A square rolls over its corners: up, over, thud
          const rolls = min(3.999, max(0, age - 0.8) / 1.25), done = floor(rolls);
          const part = min(1, ((rolls - done) * 1.25) / 0.95) ** 1.7 * (PI / 2);
          const gone = (done * 2 + 1 + sin(part) - cos(part)) * half;
          put(square, -0.28 + gone / ROAD, ROAD + 0.35, (sin(part) + cos(part)) * half);
          square.rotation.set(0, front() - 0.28 + gone / ROAD, -part, 'YXZ');
          const thud = floor((age - 0.8 - 0.95) / 1.25) + 1;
          if (thud > this.thuds && thud < 5) { this.thuds = thud; sound.play('stone', 0.7); }
          return;
        }
        // The better one doesn't stop
        const t = max(0, age - 8.4), a = 0.72 - t * t * 0.34;
        const edge = world.size + 0.5, radius = ROAD + 0.35 + min(1, t / 2) ** 2 * (edge - ROAD), falls = max(0, t - 2);
        put(round, a, radius, half * pop((age - 6.6) / 0.5) - falls * falls * 7);
        round.scale.setScalar(pop((age - 6.6) / 0.5));
        round.rotation.set(0, front() + a, t * t * 3.2, 'YXZ');
      },
      at: [[2.4, tell('wheel', 0, 3.5)], [6.6, (now) => { sound.play('wood', 0.7); all('cheer', now, 2.4); }], [7, tell('wheel', 1, 3.2)], [10.8, (now) => all('awkward', now, 3)], [11, tell('wheel', 2, 5)]],
    },
    helmet: {
      era: 'iron', come: 0.14, seconds: 14, props: ['cauldron', 'potLid', 'steamPuff', 'steamPuff1', 'steamPuff2'],
      tick(now, age) {
        const pot = put(prop('cauldron'), 0.52, ROAD + 0.2), lid = prop('potLid');
        const angry = min(1, age / 4.2), flight = (age - 4.4) / 3;
        pot.position.x += angry < 1 ? sin(now * 60) * 0.02 * angry : 0;
        pot.scale.setScalar(min(1, pop(age / 0.5)));
        lid.visible = true;
        if (flight < 0) { put(lid, 0.52, ROAD + 0.2, 0.98 + abs(sin(now * 17)) * 0.16 * angry); lid.rotation.z = sin(now * 23) * 0.14 * angry; lid.scale.copy(pot.scale); }
        else if (flight < 1) {
          const goal = headOf(him(), 0.42), from = pot.position;
          lid.position.set(THREE.MathUtils.lerp(from.x, goal.x, flight), THREE.MathUtils.lerp(1, goal.y, flight) + 4 * flight * (1 - flight) * 6.2, THREE.MathUtils.lerp(from.z, goal.z, flight));
          lid.rotation.set(flight * PI * 6, front(), 0);
        }
        for (const i of [0, 1, 2]) {
          const puff = prop('steamPuff', i), life = (age * 0.8 + i / 3) % 1;
          puff.visible = age > 0.6 && age < 9;
          put(puff, 0.52 + sin(i * 2 + now) * 0.03, ROAD + 0.2, 1.15 + life * 1.7);
          puff.scale.setScalar(max(0.01, sin(life * PI)) * (0.5 + angry));
        }
      },
      // It fits
      after(now, age) { if (age > 7.4) { const lid = prop('potLid'); lid.position.copy(headOf(him(), 0.42)); lid.rotation.set(0.06, him().root.rotation.y, sin(now * 3) * 0.05); lid.scale.setScalar(1.1); } },
      at: [[1.4, tell('helmet', 0, 3)], [4.4, () => sound.play('firework', 0.5)], [5, tell('helmet', 1, 2.4)], [7.35, (now) => { sound.play('metal', 0.9); him().act('dizzy', now, 3.2); }], [10.4, (now) => him().act('awkward', now, 3.6)], [10.5, tell('helmet', 2, 5)]],
    },
    race: {
      era: 'empire', come: -0.95, seconds: 16.5, props: ['chariot', 'racer', 'laurel'], ready: () => life.dog.visible,
      start(now) { this.from = null; him().act('awkward', now, 2.4); sound.play('rooster', 0.4); },
      tick(now, age) {
        const dog = him().at.angle, runs = age > 2.4 && age < 11.7;
        life.lead = age < 11.9 ? { angle: dog + 0.33, radius: ROAD, way: 1 } : null;
        // It lets him win until the last corner
        this.from ??= dog;
        const lap = min(1, max(0, age - 2.4) / 9.2), a = this.from + 0.12 + lap * PI * 2 + (lap < 0.7 ? -0.35 * ease(lap * 4) : -0.35 + 1.3 * ease((lap - 0.7) / 0.3)) * (runs || lap === 1 ? 1 : 0);
        const racer = prop('racer');
        racer.position.set(sin(a) * (ROAD + 0.85), runs ? abs(sin(now * 15)) * 0.22 : age > 11.7 ? abs(sin(now * 7)) * 0.35 : 0, cos(a) * (ROAD + 0.85));
        racer.rotation.set(0, age > 11.7 ? front() : a + PI / 2, runs ? sin(now * 15) * 0.12 : 0);
        const crown = prop('laurel');
        crown.visible = age > 12;
        crown.position.copy(racer.position).setY(racer.position.y + 1.08);
      },
      after(now, age) {
        const cart = prop('chariot'), { root, at } = him();
        const runs = age > 2.4 && age < 11.7;
        cart.position.set(root.position.x, runs ? abs(sin(now * 13)) * 0.05 : 0, root.position.z);
        cart.rotation.set(0, at.angle + PI / 2, 0);
        cart.visible = age < 12.6;
        if (!cart.visible) return;
        root.position.y = 0.3 + cart.position.y;
        if (age < 2.4) root.rotation.y = at.angle + PI / 2 - 0.6;
      },
      at: [[0.2, tell('race', 0, 3)], [2.4, (now) => { him().act('chase', now, 9.3, 1); sound.play('bark', 0.5); }], [8.8, () => sound.play('rooster', 0.4)], [11.8, (now) => { him().act('awkward', now, 5); sound.play('rooster', 0.5); }], [12.2, tell('race', 1, 5.5)]],
      end() { life.lead = null; },
    },
    turnip: {
      era: 'village', come: 0.14, seconds: 15, props: ['turnipLeaves', 'tinyTurnip', 'mound'],
      tick(now, age) {
        const leaves = prop('turnipLeaves'), root = prop('tinyTurnip'), up = max(0, age - 7.6);
        put(prop('mound'), 0.42, ROAD);
        const pull = age > 1.6 && age < 7.6 ? sin(now * 5) : 0;
        put(leaves, 0.42 - (up ? min(1, up * 2.5) * 0.28 : 0), ROAD, up ? min(2.35, up * 6) : 0.12 + max(0, -pull) * 0.06);
        leaves.rotation.z = 0.12 - pull * 0.16 + (up ? sin(now * 6) * 0.05 : 0);
        leaves.scale.set(1, 1 + pull * 0.05, 1);
        root.visible = up > 0;
        root.position.copy(leaves.position);
        root.rotation.copy(leaves.rotation);
      },
      after(now, age) {
        const { root } = him();
        if (age > 0.6 && age < 7.6) { root.rotation.y = front() + 0.9; root.rotation.x = -0.3 - sin(now * 5) * 0.13; }
        else root.rotation.x = 0;
      },
      at: [[0.6, (now) => him().act('eat', now, 2.1)], [1.4, tell('turnip', 0, 4)], [2.6, (now) => him().act('eat', now, 2.1)], [4.6, (now) => him().act('eat', now, 3)], [5.6, () => sound.play('ouch', 0.3)], [7.6, (now) => { sound.play('squeak', 0.6); him().act('stretch', now, 7); }], [9.2, tell('turnip', 1, 5.5)]],
    },
    dragon: {
      era: 'kingdom', come: -0.3, seconds: 20, props: ['dragon', 'dragonWing', 'dragonWing1', 'dragonFire', 'marshmallow', 'toasted'],
      start() { sound.play('thunder', 0.35); },
      tick(now, age) {
        const beast = prop('dragon');
        const near = ease((age - 4) / 2.2) * (1 - ease((age - 16) / 3));
        // Once round the island, then down to him, then away
        const a = age < 6.2 ? 0.36 - (1 - near) * (6.2 - age) * 0.95 : 0.36 + (1 - near) * (age - 16) * 0.6, high = 0.5 + (1 - near) * (4.2 + max(0, age - 17) * 3);
        const blows = age > 9.4 && age < 11.6;
        put(beast, a, ROAD + (1 - near) * 2.6, high + sin(now * 4) * 0.12);
        const flies = near < 0.95;
        beast.rotation.set(0, front() + (flies ? a + (PI / 2) * (1 - near) - 1.1 * near : -1.1), blows ? sin(now * 40) * 0.03 : 0);
        beast.scale.setScalar(min(1, pop(age / 0.5)));
        for (const i of [0, 1]) {
          const wing = prop('dragonWing', i), side = i ? -1 : 1;
          if (wing.parent !== beast) beast.add(wing);
          wing.position.set(side * 0.3, 1.15, -0.2);
          wing.rotation.set(0, i ? PI : 0, side * (0.2 + sin(now * (flies ? 11 : 6)) * 0.55) * (i ? -1 : 1));
        }
        const fire = prop('dragonFire');
        if (fire.parent !== beast) beast.add(fire);
        fire.visible = blows;
        fire.position.set(0, 1.62, 0.95);
        fire.scale.set(1, 1, min(1, (age - 9.4) * 5) * (0.85 + sin(now * 50) * 0.12) + 0.01);
      },
      after(now, age) {
        // He has a stick with him. He has been waiting for this.
        for (const name of ['marshmallow', 'toasted']) {
          const stick = prop(name);
          stick.visible = age > 7.8 && age < 16 && (name === 'toasted') === age > 10.6;
          const { x, z } = him().root.position, f = front();
          stick.position.set(x + cos(f) * 0.42 + sin(f) * 0.35, 1.05, z - sin(f) * 0.42 + cos(f) * 0.35);
          stick.rotation.set(0, f, age > 12.4 ? 0.9 : 0);
        }
      },
      at: [[0.4, (now) => all('panic', now, 6.6)], [0.8, tell('dragon', 0, 4)], [7.2, (now) => all('awkward', now, 5)], [7.8, tell('dragon', 1, 1.6)], [9.4, () => sound.play('firework', 0.35)], [11.7, tell('dragon', 2, 5)], [12.4, (now) => all('eat', now, 3.4)], [16.2, (now) => him().greet(now)]],
    },
    kraken: {
      era: 'discovery', come: 0, seconds: 19, props: ['krakenHead', ...[0, 1, 2, 3, 4].flatMap((i) => [0, 1, 2, 3, 4, 5].map((j) => `krakenArm${i * 6 + j || ''}`))],
      ready: () => world.has('moat') || world.has('voyage'),
      start() { sound.play('thunder', 0.25); },
      tick(now, age) {
        const up = ease((age - 0.5) / 3) * (1 - ease((age - 15.6) / 2.6));
        const sea = min(9.45, world.size - 0.4);
        put(prop('krakenHead'), 0.62, sea, -1.5 + up * 1.75 + sin(now * 1.6) * 0.06);
        // Every arm is a row of balls, each one a bit further round the bend
        for (let i = 0; i < 5; i++) {
          const a = [-0.75, -0.47, 0.4, 0.84, 1.08][i], waves = i === 1 && age > 7.4 && age < 14.5;
          let x = 0, y = -2.6 + up * 2.6, lean = sin(now * 1.3 + i * 1.7) * 0.16;
          for (let j = 0; j < 6; j++) {
            const piece = prop('krakenArm', i * 6 + j), size = 1 - j * 0.13;
            put(piece, a, sea, y);
            piece.position.x += cos(front() + a) * x;
            piece.position.z -= sin(front() + a) * x;
            piece.rotation.z = -lean;
            piece.scale.setScalar(size);
            piece.visible = y > -0.9;
            x += sin(lean) * 0.52 * size;
            y += cos(lean) * 0.52 * size;
            lean += waves ? sin(now * 7) * 0.2 + 0.03 : sin(now * 1.7 + i + j * 0.5) * 0.16 + (i < 2 ? 0.13 : -0.13);
          }
        }
      },
      at: [[1.4, (now) => all('panic', now, 5.4)], [1.8, tell('kraken', 0, 4.4)], [7, (now) => all('awkward', now, 1.6)], [8.6, (now) => him().greet(now)], [9.6, tell('kraken', 1, 5.4)]],
    },
    kettle: {
      era: 'steam', come: 0.22, seconds: 18, props: ['kettleBody', 'kettleLeg', 'kettleLeg1', 'teaCup', 'steamPuff', 'steamPuff1', 'steamPuff2'],
      start(now) { him().act('cheer', now, 2.4); sound.play('metal', 0.6); },
      tick(now, age) {
        const pot = prop('kettleBody'), runs = age > 3 && age < 12.4;
        if (age < 3 || this.start_ === undefined) this.start_ = him().at.angle + 0.5;
        // It is always just a bit faster than he is
        const lap = max(0, min(age, 12.4) - 3), a = age < 3 ? him().at.angle + 0.5 : this.start_ + (lap / 9.4) * PI * 2 + 0.25 * sin((lap / 9.4) * PI);
        this.a = a;
        const hop = runs ? abs(sin(now * 11)) * 0.16 : 0;
        const pours = age > 13 && age < 15;
        pot.position.set(sin(a) * ROAD, 0.5 + hop, cos(a) * ROAD);
        pot.rotation.set(0, runs ? a + PI / 2 : front() - 0.2, pours ? 0.45 : runs ? sin(now * 11) * 0.1 : sin(now * 30) * 0.02, 'YXZ');
        pot.scale.setScalar(min(1, pop(age / 0.5)));
        for (const i of [0, 1]) {
          const leg = prop('kettleLeg', i), side = i ? -1 : 1, f = pot.rotation.y;
          leg.position.set(pot.position.x + cos(f) * side * 0.25, 0.55 + hop, pot.position.z - sin(f) * side * 0.25);
          leg.rotation.set(runs ? sin(now * 11 + i * PI) * 0.8 : 0, f, 0, 'YXZ');
        }
        for (const i of [0, 1, 2]) {
          const puff = prop('steamPuff', i), life = (age * 1.1 + i / 3) % 1;
          put(puff, 0, 0, 0);
          puff.position.set(pot.position.x - (runs ? cos(a) * life * 0.9 : 0), 1.9 + life * 1.3, pot.position.z + (runs ? sin(a) * life * 0.9 : 0));
          puff.scale.setScalar(max(0.01, sin(life * PI)) * 0.9);
        }
        const cup = prop('teaCup');
        cup.visible = age > 12.8;
        put(cup, a - front() - 0.235, ROAD + 0.25);
      },
      at: [[0.6, tell('kettle', 0, 2.8)], [3, (now) => { him().act('chase', now, 9.1, 1); sound.play('squeak', 0.5); }], [4.4, tell('kettle', 1, 4)], [12.2, (now) => him().act('awkward', now, 6)], [14.2, tell('kettle', 2, 4.5)]],
      end() { this.start_ = undefined; },
    },
    giantChicken: {
      era: 'electric', come: 0.24, seconds: 21, props: ['bigChicken', 'biplane', 'biplane1', 'biplane2', 'giantEgg'],
      ready: () => Boolean(tallest()),
      start() { this.top = tallest(); sound.play('rooster', 0.8); },
      tick(now, age) {
        const { top } = this, bird = prop('bigChicken'), leaves = max(0, age - 17.6);
        const climbs = ease((age - 0.6) / 4);
        const high = max(0.4, top.y - 2.6) + (top.y - max(0.4, top.y - 2.6)) * climbs;
        bird.position.set(top.x, high + (climbs < 1 ? abs(sin(now * 6)) * 0.14 : 0) + leaves * leaves * 1.4, top.z);
        const lays = age > 11 && age < 12.4;
        bird.rotation.set(0, front() + sin(now * 0.9) * 0.45, climbs < 1 ? sin(now * 6) * 0.12 : 0);
        bird.scale.set(1, lays ? 0.88 + sin(now * 24) * 0.05 : 1, 1);
        for (const i of [0, 1, 2]) {
          const plane = prop('biplane', i), t = now * 1.15 + i * 2.1, out = 2.3 + (1 - ease((age - 4.4) / 2)) * 8 + ease((age - 15.5) / 3) * 12;
          plane.visible = age > 4.4 && age < 18.4;
          plane.position.set(top.x + sin(t) * out, top.y + 1.1 + sin(now * 1.7 + i * 2) * 0.5, top.z + cos(t) * out);
          plane.rotation.set(0, t + PI / 2, -0.35, 'YXZ');
        }
        // The egg takes the shortest way down
        const egg = prop('giantEgg'), fall = min(1, (age - 12.2) / 1.7), f = front() + 0.56;
        egg.visible = age > 12.2;
        const gx = sin(f) * ROAD, gz = cos(f) * ROAD;
        egg.position.set(THREE.MathUtils.lerp(top.x, gx, fall), THREE.MathUtils.lerp(top.y + 0.3, 0.5, fall * fall) + sin(fall * PI) * 1.4 + (age > 13.9 ? max(0, sin((age - 13.9) * 8)) * max(0, 0.4 - (age - 13.9) * 0.4) : 0), THREE.MathUtils.lerp(top.z, gz, fall));
        egg.rotation.set(fall < 1 ? fall * 9 : 0, front(), fall < 1 ? 0 : sin(now * 5) * 0.2 * max(0, 1 - (age - 13.9) / 2.5));
      },
      at: [[0.8, (now) => all('panic', now, 5)], [3, tell('giantChicken', 0, 4.2)], [6, (now) => all('awkward', now, 6)], [8.4, tell('giantChicken', 1, 3.6)], [11, () => sound.play('rooster', 0.6)], [13.9, (now) => { sound.play('stone', 0.8); all('flail', now, 1.4); }], [15.6, tell('giantChicken', 2, 5)], [15.7, (now) => all('awkward', now, 5)]],
    },
    giantAnt: {
      era: 'atomic', come: 0.05, seconds: 17, props: ['antBody', 'bigBurger', ...[0, 1, 2, 3, 4, 5].map((i) => `antLeg${i || ''}`)],
      start() { sound.play('thunder', 0.3); },
      tick(now, age) {
        // Along the road, right over him
        const a = -1.45 + min(1, age / 15.5) * 3, angle = front() + a, stomps = now * 6;
        const come = min(1, age / 1.2, (16.6 - age) / 1.2), scale = max(0.01, come);
        const body = prop('antBody'), burger = prop('bigBurger');
        body.position.set(sin(angle) * ROAD, 2.35 * scale + abs(sin(stomps)) * 0.07, cos(angle) * ROAD);
        body.rotation.set(0, angle + PI / 2, sin(stomps) * 0.03);
        body.scale.setScalar(scale);
        burger.position.copy(body.position).setY(body.position.y + 0.42 * scale);
        burger.rotation.set(0, angle, sin(stomps) * 0.06);
        burger.scale.setScalar(scale);
        for (let i = 0; i < 6; i++) {
          const leg = prop('antLeg', i), side = i % 2 ? -1 : 1, along = (floor(i / 2) - 1) * 0.62;
          leg.position.set(body.position.x + cos(angle) * along + sin(angle) * side * 0.3, body.position.y, body.position.z - sin(angle) * along + cos(angle) * side * 0.3);
          leg.rotation.set(0, angle + (side > 0 ? 0 : PI) + sin(stomps + i * 2.1) * 0.22, 0);
          leg.scale.setScalar(scale);
        }
      },
      at: [[0.8, (now) => all('panic', now, 5)], [1.2, tell('giantAnt', 0, 4)], [6, (now) => all('awkward', now, 5)], [9.6, tell('giantAnt', 1, 5.5)], [11, (now) => him().greet(now)]],
    },
    disco: {
      era: 'city', come: 0.3, seconds: 18, props: ['discoBall', 'afro', ...DISCO.map((_, i) => `discoLight${i || ''}`)],
      tick(now, age) {
        const down = ease(age / 2.4) * (1 - ease((age - 15.4) / 2)), on = age > 2.2 && age < 15.4;
        const ball = put(prop('discoBall'), 0.3, ROAD - 0.4, 9.5 - down * 5.4);
        ball.rotation.y = now * 1.4;
        DISCO.forEach((_, i) => {
          const light = prop('discoLight', i), a = now * (i % 2 ? 0.7 : -0.55) + i * 1.3, beat = floor(now * 2.2 + i) % 3;
          light.visible = on && beat !== 0;
          put(light, 0.3 + sin(a) * 0.45, ROAD + cos(a * 1.4) * 0.6, 0.05 + i * 0.004);
          light.scale.setScalar(1.25 + (beat === 1 ? 0.4 : 0));
        });
        life.dog.rotation.y = on ? now * 5 : life.dog.rotation.y;
      },
      after(now, age) {
        const hair = prop('afro');
        hair.visible = age > 2.4 && age < 16.2;
        hair.position.copy(headOf(him(), 0.6));
        hair.rotation.set(0, him().root.rotation.y, him().root.rotation.z);
        hair.scale.setScalar(1.25 * pop((age - 2.4) / 0.4));
      },
      at: [[2.3, (now) => { all('dance', now, 13); sound.play('squeak', 0.4); }], [4, tell('disco', 0, 4)], [8, () => life.pet(0)], [15.5, (now) => all('awkward', now, 3)], [15.8, tell('disco', 1, 5)]],
    },
    invaders: {
      era: 'neon', come: 0, seconds: 19, props: ['insertCoin', ...Array.from({ length: 10 }, (_, i) => `pixelDuck${i || ''}`)],
      start() { this.step = -1; },
      tick(now, age) {
        const steps = floor(min(age, 9.6) / 0.6), row = floor(steps / 4), across = [0, 1, 2, 3][row % 2 ? 3 - (steps % 4) : steps % 4] - 1.5;
        if (steps !== this.step) { this.step = steps; if (age < 9.7) sound.play('wood', 0.25); }
        const f = front(), high = 5.6 - row * 0.62;
        for (let i = 0; i < 10; i++) {
          const one = prop('pixelDuck', i), x = ((i % 5) - 2) * 1.12 + across * 0.42;
          one.visible = age > 0.3 + i * 0.06 && age < 13.4 + i * 0.22;
          one.position.set(cos(f) * x + sin(f) * ROAD, high + (i < 5 ? 0.95 : 0), -sin(f) * x + cos(f) * ROAD);
          one.rotation.set(0, f, steps % 2 ? 0.09 : -0.09);
          one.scale.setScalar(age > 11.4 ? 1 + max(0, sin((age - 11.4) * 9)) * 0.12 : 1);
        }
        // He pays
        const coin = prop('insertCoin'), up = (age - 11) / 1.2;
        coin.visible = up > 0 && up < 1.1;
        put(coin, 0, ROAD + 0.3, 1.9 + min(1, up) * 1.7, now * 9);
      },
      at: [[1.2, (now) => all('panic', now, 8)], [2, tell('invaders', 0, 4.6)], [9.8, (now) => all('awkward', now, 1.2)], [11, (now) => { him().greet(now); sound.play('metal', 0.5); }], [13.4, () => sound.play('squeak', 0.5)], [15, tell('invaders', 1, 5)]],
    },
    parcel: {
      era: 'online', come: -0.25, seconds: 19, props: ['drone', 'droneBlade', 'droneBlade1', 'parcel', 'parcel1', 'parcel2', 'oneScrew'],
      start() { sound.play('ufo', 0.15); },
      tick(now, age) {
        const drone = prop('drone'), down = ease(age / 3.4), away = max(0, age - 4.4);
        put(drone, 0.22, ROAD, 1.75 + (1 - down) * 7 + away * away * 2.2);
        drone.rotation.z = sin(now * 3) * 0.05;
        drone.visible = away < 3;
        for (const i of [0, 1]) {
          const blade = prop('droneBlade', i);
          if (blade.parent !== drone) drone.add(blade);
          blade.position.set(i ? -0.75 : 0.75, 0.3, 0);
          blade.rotation.y = now * 25;
        }
        // A box in a box in a box
        [[1, 0, 6.4], [0.55, 6.4, 8.6], [0.3, 8.6, 10.8]].forEach(([size, from, to], i) => {
          const box = prop('parcel', i);
          box.visible = age >= from && age < to;
          put(box, 0.22, ROAD, i ? 0 : min(1, down) * 0 + (1 - down) * 7, -0.35);
          const shakes = to - age < 0.6 ? sin(now * 45) * 0.06 : 0;
          box.rotation.z = shakes;
          box.scale.setScalar(size * (i ? pop((age - from) / 0.35) : 1));
        });
        const screw = prop('oneScrew');
        screw.visible = age > 10.8;
        put(screw, 0.22, ROAD, 0.35 + sin(now * 3) * 0.05 + 0.4 * ease((age - 10.8) / 0.6), now * 2);
        screw.scale.setScalar(pop((age - 10.8) / 0.4));
      },
      at: [[1, (now) => him().act('cheer', now, 3)], [1.4, tell('parcel', 0, 3.6)], [3.4, () => sound.play('wood', 0.7)], [6.4, (now) => { sound.play('wood', 0.5); world.poof({ plot: { radius: ROAD, angle: front() + 0.22 } }); him().act('awkward', now, 12); }], [8.6, () => { sound.play('wood', 0.4); world.poof({ plot: { radius: ROAD, angle: front() + 0.22 } }); }], [10.8, () => sound.play('metal', 0.3)], [12.4, tell('parcel', 1, 5.5)]],
    },
  };
}
