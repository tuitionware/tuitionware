// Small scenes that need a stage: he comes to the front first, so nobody misses them. Any age will do. gags.js plays them.
import * as THREE from './three.module.js';
import { ROAD } from './history.js';

const { sin, cos, PI, min, max, abs } = Math;
const ease = (t) => THREE.MathUtils.smoothstep(t, 0, 1);
const pop = (t) => (t <= 0 ? 0.01 : t >= 1 ? 1 : max(0.01, 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export const POSES = ['gnaw', 'halt', 'still', 'hang']; // only for these scenes, see builder.js

export function makeAntics({ world, people, life, sound, lines, say, prop }) {
  const land = world.land, spot = new THREE.Vector3(), box = new THREE.Box3(), all = new THREE.Box3();
  const him = () => people()[0];
  const front = () => -land.rotation.y;
  const tell = (name, i, seconds = 4.5) => () => say(pick(lines[name][i]), seconds);
  const act = (what, seconds, side) => (now) => him().act(what, now, seconds, side);
  const play = (name, loud) => () => sound.play(name, loud);
  function put(object, a, radius = ROAD, y = 0, turn = 0) {
    const angle = front() + a;
    object.position.set(sin(angle) * radius, y, cos(angle) * radius);
    object.rotation.set(0, front() + turn, 0);
    return object;
  }
  // A place seen from him: to his left, up, in front of him
  function at(object, x, y, z) {
    const { root } = him(), turn = root.rotation.y;
    object.position.set(root.position.x + cos(turn) * x + sin(turn) * z, root.position.y + y, root.position.z - sin(turn) * x + cos(turn) * z);
    object.rotation.set(0, turn, 0);
    return object;
  }
  // Flat as a pancake, and back. 1 is his own shape.
  function press(flat) { const { root, size } = him(); root.scale.set(size * (1 + (1 - flat) * 0.45), size * flat, size * (1 + (1 - flat) * 0.45)); }
  // How high he is, with whatever he wears today
  function tall() {
    all.makeEmpty();
    him().head.updateWorldMatrix(true, true);
    him().head.traverseVisible((each) => { if (each.geometry) { each.geometry.boundingBox ?? each.geometry.computeBoundingBox(); all.union(box.copy(each.geometry.boundingBox).applyMatrix4(each.matrixWorld)); } });
    return land.worldToLocal(spot.set(0, all.max.y, 0)).y;
  }
  const awake = () => him().hammering;

  return {
    // He eats it from one end to the other, like corn.
    plank: {
      come: 0, ready: awake, seconds: 13, props: ['plankBit', 'plankBit1', 'plankBit2', 'plankBit3', 'plankBit4', 'plankBit5'],
      after(now, age) {
        const eaten = min(6, max(0, (age - 3.2) / 0.8)), bites = age > 3.2 && eaten < 6, slide = bites || eaten >= 6 ? eaten - 3 : ease((age - 2.6) / 0.6) * -3;
        for (let i = 0; i < 6; i++) {
          const bit = at(prop('plankBit', i), -(i - 2.5 - slide) * 0.236, 0.98 + (bites ? sin(now * 26) * 0.012 : 0), 0.99);
          bit.visible = i >= eaten;
          bit.scale.setScalar(pop((age - 0.1) / 0.4));
        }
      },
      at: [[0.1, act('gnaw', 2.9, 0)], [0.4, tell('plank', 0, 2.8)], [3, act('gnaw', 5, 0)], ...[0, 1, 2, 3, 4, 5].map((i) => [3.5 + i * 0.8, play('wood', 0.25)]), [8.2, act('awkward', 5)], [8.9, tell('plank', 1)]],
    },
    // Every beaver says it is the tree's fault.
    timber: {
      come: 0, ready: awake, seconds: 15.5, props: ['gnawedStump', 'gnawedTop'],
      tick(now, age) {
        const here = 0.38, falls = max(0, age - 8.3), lies = falls > 0.62, gone = max(0, age - 10.5);
        put(prop('gnawedStump'), here, ROAD - 0.05).scale.setScalar(pop(age / 0.4) * max(0.01, min(1, (15.2 - age) * 2)));
        const top = put(prop('gnawedTop'), here, ROAD - 0.05, 0.5), shakes = age > 0.9 && age < 3.6 ? sin(now * 24) * 0.012 : age > 7.2 && falls === 0 ? sin(now * 30) * 0.03 : 0;
        top.rotation.z = lies ? 1.42 + abs(sin((falls - 0.62) * 9)) * 0.12 * max(0, 1 - (falls - 0.62) * 2) : min(1.42, falls * falls * 3.7) + shakes;
        top.scale.setScalar(pop(age / 0.4) * max(0.01, 1 - gone * 3));
        top.visible = gone < 0.33;
      },
      after(now, age) { press(age < 8.85 || age > 10.9 ? 1 : age < 10.5 ? 0.3 : 0.3 + 0.7 * pop((age - 10.5) / 0.4)); },
      at: [[0.2, act('gnaw', 3.3, 1)], [1, play('wood', 0.3)], [2, play('wood', 0.3)], [3, play('wood', 0.3)], [3.5, act('halt', 2)], [3.7, tell('timber', 0, 2)], [5.5, act('awkward', 3)], [6, tell('timber', 1, 1.8)], [7.3, play('wood', 0.5)], [8.9, (now) => { sound.play('thunder', 0.25); sound.play('wood', 0.7); him().act('flail', now, 1.7); }], [10.6, act('dizzy', 3.6)], [11.4, tell('timber', 2)]],
    },
    // Mother, four children, and then the last one.
    parade: {
      come: 0, ready: awake, seconds: 17, props: ['motherGoose', 'gosling', 'gosling1', 'gosling2', 'gosling3', 'gosling4', 'stopSign'],
      tick(now, age) {
        const walk = (object, t, pace, size) => {
          const a = 0.62 - t, shown = min(1, max(0.01, t * 8), max(0.01, (1.24 - t) * 8));
          put(object, a, ROAD + 0.55, abs(sin(now * pace)) * 0.05, -PI / 2);
          object.rotation.z = sin(now * pace) * 0.1;
          object.scale.setScalar(shown * size);
          object.visible = t > 0 && t < 1.24;
        };
        walk(prop('motherGoose'), (age - 1.6) * 0.15, 7, 1);
        for (let i = 0; i < 4; i++) walk(prop('gosling', i), (age - 2.55 - i * 0.55) * 0.15, 11 + i * 0.7, 1.15);
        // It saw something interesting. It falls over. It runs.
        const late = prop('gosling', 4), t = age - 9, trips = t > 1.5 && t < 2.5;
        walk(late, t < 1.5 ? t * 0.38 : t < 2.5 ? 0.57 : 0.57 + (t - 2.5) * 0.3, 19, 1.15);
        if (trips) { late.position.y = 0.06; late.rotation.set(0, front() - PI / 2, 0); late.rotateX(1.35 * min(1, (t - 1.5) * 7, (2.5 - t) * 5)); }
      },
      after() {
        const { root } = him();
        root.position.multiplyScalar(1 - 0.32 / ROAD); // he steps back for them
        at(prop('stopSign'), -0.68, 1.55, 0.22);
      },
      at: [[0.1, act('halt', 16.6)], [0.5, tell('parade', 0)], [1.8, play('squeak', 0.2)], [9.2, play('squeak', 0.3)], [10.5, play('squeak', 0.4)], [11.6, tell('parade', 1, 5)]],
    },
    // He has always wanted to be a landmark.
    perch: {
      come: 0, ready: awake, seconds: 14.5, props: ['pigeon', 'pigeon1', 'pigeon2'],
      start() { this.top = 0; },
      after(now, age) {
        if (!this.top || age < 1) this.top = tall();
        for (const i of [0, 1, 2]) {
          const from = 1 + i * 1.9, lands = ease((age - from) / 1.1), leaves = max(0, age - 9.6 - (2 - i) * 0.35), way = i % 2 ? 1 : -1;
          const sits = lands === 1 && !leaves, bird = at(prop('pigeon', i), ((1 - lands) * 4 + leaves * leaves * 1.6 + leaves) * way, this.top - 0.04 + i * 0.47 + (1 - lands) * 1.6 + leaves * 1.5, 0.03);
          bird.visible = age > from && leaves < 2;
          bird.rotation.y += sits ? sin(now * 1.1 + i * 2) * 0.7 : leaves ? way * 1.3 : -way * 1.3;
          bird.rotation.z = sits ? sin(now * 1.7 + i) * 0.05 : sin(now * 28) * 0.28;
          bird.position.x += sits ? sin(now * 1.7) * 0.02 * i : 0;
          bird.scale.setScalar(1.3 * max(0.01, min(1, (2 - leaves) * 2)));
        }
      },
      at: [[0.1, act('still', 10)], [2.1, play('squeak', 0.15)], [2.5, tell('perch', 0)], [4, play('squeak', 0.15)], [5.9, play('squeak', 0.15)], [10.3, act('awkward', 4)], [10.9, tell('perch', 1)]],
    },
    // It has to go somewhere.
    hiccups: {
      come: 0, ready: () => life.dog.visible && awake(), seconds: 16, props: [],
      start() { this.mark = ''; },
      hops: [1.7, 3, 4.1, 5, 5.8],
      theirs: [9.6, 10.9, 12.1, 13.2, 14.2],
      after(now, age) {
        const jump = (list, high) => { const last = list.findLast((each) => each <= age), t = last === undefined ? 9 : age - last; return t < 0.42 ? sin((t / 0.42) * PI) * high : 0; };
        him().root.position.y += jump(this.hops, 0.42);
        life.dog.position.y += jump(this.theirs, 0.6);
        this.mark = this.hops.some((each) => age > each && age < each + 0.55) ? 'hic!' : '';
      },
      tick(now, age) { life.lead = { angle: front() + 0.27 + (1 - ease(age / 2)) * 0.35, radius: ROAD + 0.1, way: -1 }; },
      at: [[0.7, tell('hiccups', 0, 1.2)], ...[1.7, 3, 4.1, 5, 5.8].map((each) => [each, play('squeak', 0.45)]), [6.5, act('still', 2.6)], ...[9.6].map((each) => [each, play('bark', 0.35)]), [10.2, act('awkward', 5.6)], [10.9, play('bark', 0.35)], [11.1, tell('hiccups', 1)], [12.1, play('bark', 0.3)]],
      end() { life.lead = null; },
    },
    // Archaeology.
    dig: {
      come: 0, ready: () => life.dog.visible && awake(), seconds: 15, props: ['mound', 'clod', 'clod1', 'clod2', 'clod3', 'clod4', 'boot', 'junk', 'stolenHammer1'],
      tick(now, age) {
        const here = 0.46;
        life.lead = { angle: front() + here + 0.09 + (1 - ease(age / 1.4)) * 0.4, radius: ROAD, way: -1 };
        put(prop('mound'), here - 0.07, ROAD + 0.12).scale.setScalar(0.01 + 0.9 * ease((age - 1.2) / 5) * max(0.01, min(1, (14.8 - age) * 2)));
        // Everything flies over his shoulder, out of the hole
        const fly = (object, t, long, to, high) => {
          const u = t / long;
          object.visible = u > 0 && (u < 1 || to !== null);
          put(object, here + (to ?? 0.3) * min(1, u), ROAD + 0.1, max(0.1, sin(min(1, u) * PI) * high));
          object.rotation.z = u < 1 ? u * 9 : 1.4;
          object.scale.setScalar(max(0.01, min(1, u * 6, (14.8 - age) * 2)));
        };
        for (let i = 0; i < 5; i++) fly(prop('clod', i), age > 1.6 && age < 7.2 ? (now * 1.5 + i * 0.37) % 1.8 : 0, 0.8, null, 1 + i * 0.14);
        fly(prop('boot'), age - 3, 0.9, 0.24, 1.7);
        prop('boot').position.y += 0.1;
        fly(prop('junk'), age - 4.8, 0.9, 0.38, 1.9);
        // This one goes the other way
        fly(prop('stolenHammer', 1), age - 6.9, 0.85, -here, 2.9);
        if (age < 7.75) prop('stolenHammer', 1).position.y += ease((age - 7.2) / 0.5) * 1.5; else prop('stolenHammer', 1).position.add(spot.set(sin(front()), 0, cos(front())).multiplyScalar(0.75));
      },
      after(now, age) { if (age > 1.4 && age < 7.2) { life.dog.rotation.set(0, front() - PI / 2, 0); life.dog.rotateX(0.3 + sin(now * 16) * 0.05); this.dug = true; } else this.rise(); },
      at: [[0.5, play('bark', 0.4)], [1.6, tell('dig', 0, 3.6)], [3, play('stone', 0.3)], [4.8, play('metal', 0.3)], [6.9, play('bark', 0.4)], [7.75, (now) => { sound.play('wood', 0.7); him().act('dizzy', now, 5); press(1); }], [9.4, tell('dig', 1, 5)], [12.8, (now) => life.pet(now)]],
      // Back on all fours
      rise() { if (this.dug) life.dog.rotation.set(0, front() - PI / 2, 0); this.dug = false; },
      end() { life.lead = null; this.rise(); },
    },
    balloons: {
      come: 0, ready: awake, seconds: 15.5, props: ['partyBalloon'],
      up: (age) => (age < 8.6 ? ease((age - 2.2) / 4.6) * 2.1 : max(0, 2.1 - (age - 8.6) ** 2 * 13)),
      after(now, age) {
        const { root } = him(), up = this.up(age), flies = up > 0.02;
        root.position.y += up;
        if (flies && age < 8.6) { root.rotation.z = sin(now * 1.7) * 0.13; root.position.x += sin(now * 0.9) * 0.14 * min(1, up); } else root.rotation.z = 0;
        const since = age - 9.01;
        press(since > 0 && since < 0.5 ? 0.45 + 0.55 * pop(since / 0.5) : 1);
        const bunch = at(prop('partyBalloon'), -0.5, 1.5, 0.12);
        bunch.visible = age < 8.6;
        bunch.scale.setScalar(1.25 * pop(age / 0.5));
        bunch.rotation.z = sin(now * 2.3) * 0.06;
      },
      at: [[0.1, act('hang', 8.5)], [0.6, tell('balloons', 0, 3)], [5, tell('balloons', 1, 3)], [8.6, play('firework', 0.3)], [8.61, act('flail', 0.5)], [9.02, (now) => { sound.play('stone', 0.6); him().act('dizzy', now, 4); }], [10.6, tell('balloons', 2)]],
    },
    // It only wanted to say hello.
    bee: {
      come: 0, warm: true, ready: awake, seconds: 13.5, props: ['bee'],
      after(now, age) {
        const near = ease((age - 0.2) / 1.4), leaves = max(0, age - 7.5), lands = ease((age - 5.3) / 0.7) * (leaves ? 0 : 1), a = now * 3.1, r = 1.05 + sin(now * 2.3) * 0.18 + (1 - near) * 3 + leaves * leaves * 1.8;
        const x = sin(a) * r * (1 - lands), y = 1.35 + sin(now * 5.1) * 0.22 * (1 - lands) + (1 - near) * 1.5 + leaves * 1.1 + lands * 0.06, z = cos(a) * r * 0.75 * (1 - lands) + lands * 0.86 + 0.1;
        const one = at(prop('bee'), x, y, z);
        one.rotation.y += lands > 0.9 ? PI : a + PI / 2;
        one.rotation.z = lands > 0.9 ? 0 : sin(now * 40) * 0.16;
        one.scale.setScalar(1.9 * max(0.01, min(1, near * 3, (10 - age) * 2)));
        one.visible = age < 10;
      },
      at: [[0.1, act('awkward', 1.6)], [1.6, act('flail', 3.6)], [1.9, tell('bee', 0, 3)], [5.2, act('still', 2.2)], [7.4, (now) => { sound.play('wood', 0.5); him().act('ouch', now, 2.6); }], [7.6, play('ouch', 0.45)], [10, act('awkward', 3)], [10.1, tell('bee', 1, 3.3)]],
    },
  };
}
