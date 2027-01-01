// Every model in every era. One plot is about 2 units wide. The door faces +z.
// k is the kit from kit.js and r() gives a random number between 0 and 1.

import { BoxGeometry, CylinderGeometry, OctahedronGeometry, RingGeometry, TorusGeometry } from './three.module.js';
import { face } from './person.js';
import { blanket, COATS, eyeballs, potHat, skull, snout, teeth } from './beaver.js';
import { sheep } from './creatures.js';
import { canalBoat, car, goose, sailingBoat } from './things.js';
import { orb, roughOrb, tube } from './sculpt.js';
import { leafyTree as tree } from './village.js';

export * from './creatures.js';
export * from './landmarks.js';
export * from './oldtown.js';
export * from './homes.js';
export * from './works.js';
export * from './modern.js';
export * from './food.js';
export * from './choices.js';
export * from './skyline.js';
export * from './props.js';
export * from './village.js';
export * from './weather.js';
export * from './festive.js';
export { biplane, boot, campfire, drone, droneBlade, dryingRack, fish, heart, heartTree, mealFish, robot, ship, totem, umbrella, paddlingPool,
  iceSnow, bushLow, bushMid, bushTop, crow, braveScarecrow, huggingTree, treeArm, telePod, teleFlash, gravitySwitch, gravityButton, frozenLunch, suspiciousBush, treeHug, gravityLever,
} from './things.js';

const TAU = Math.PI * 2;
const wood = '#a8703f', darkWood = '#7a4b2a', hide = '#d9b48a', stone = '#b9b4ab', darkStone = '#8f8a86';
const straw = '#e8c65a', leaf = '#6fae4e', darkLeaf = '#4c8c46', red = '#d9483b', cream = '#f6ead0';
const steel = '#8d99a6', dark = '#3c4152', glass = '#8ecae6', white = '#f7f5ee', neon = '#3ff0e0', pink = '#ff6fb5', gold = '#f2b632';

const around = (count, radius, place) => {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU;
    place(Math.sin(angle) * radius, Math.cos(angle) * radius, angle, i);
  }
};

const spin = (axis, speed) => (object, time) => { object.rotation[axis] = time * speed; };

const smoke = (k, x, y, z, delay = 0) => [0, 0.33, 0.66].forEach((later) => k.move(
  (p) => { for (const [px, py, pz, r] of [[0, 0, 0, 0.115], [0.09, 0.02, 0.02, 0.08], [-0.085, -0.015, 0.03, 0.075], [0.01, 0.075, 0.01, 0.08]]) p.add(roughOrb(r * 1.35), '#e6e2da', px * 1.35, py * 1.35, pz * 1.35, { line: 0.5 }); }, x, y, z,
  (object, time) => {
    const life = (time * 0.3 + delay + later) % 1;
    object.position.set(x + Math.sin(life * 5) * 0.12 + life * 0.35, y + life * 1.3, z);
    object.scale.setScalar(Math.sin(life ** 0.6 * Math.PI) * 1.3 + 0.01);
  }));

// ---------- Farms ----------

export function sheepPen(k) {
  k.step(() => { for (const z of [-0.8, 0.8]) for (const y of [0.2, 0.45]) k.box(1.8, 0.07, 0.06, wood, 0, y, z); });
  k.step(() => { for (const x of [-0.9, 0.9]) for (const y of [0.2, 0.45]) k.box(0.06, 0.07, 1.6, wood, x, y, 0); });
  k.step(() => { for (const x of [-0.9, 0.9]) for (const z of [-0.8, 0.8]) k.box(0.12, 0.62, 0.12, darkWood, x, 0, z); });
  for (const [x, z, ry] of [[-0.35, 0.2, 0.5], [0.4, -0.25, 2.5]]) {
    k.move((p) => {
      sheep(p, 0, 0, 0.85);
    }, x, 0, z, (object, time) => {
      object.position.y = Math.max(0, Math.sin(time * 1.3 + ry * 3) - 0.85) * 1.6;
      object.rotation.y = ry + Math.sin(time * 0.3 + ry) * 0.6;
    });
  }
}

// ---------- Kingdom ----------

function battlements(k, radius, y, count = 8) {
  k.step(() => around(count, radius, (x, z, ry) => k.box(0.2, 0.22, 0.16, stone, x, y, z, { ry })));
}

// He is the only one here, so he is the only one with a statue.
export function statue(k) {
  k.box(1.4, 0.2, 1.4, darkStone); k.box(1, 0.5, 1, stone, 0, 0.2, 0); k.box(0.6, 0.18, 0.05, gold, 0, 0.36, 0.51);
  // The dog, in gold, in four pieces
  const pieces = [];
  if (!k.counting) dogSitting({ add: (shape, _color, x = 0, y = 0, z = 0, options) => pieces.push([shape.translate(x, y, z).scale(1.75, 1.75, 1.75), options]) });
  for (let i = 0; i < 4; i++) k.step(() => pieces.slice((i * pieces.length) / 4, ((i + 1) * pieces.length) / 4).forEach(([shape, options]) => k.add(shape, options?.line === 0 ? '#b9801f' : gold, 0, 0.7, 0, options)));
}

// ---------- Factories ----------

export function rails(k, _r, radius) {
  for (let part = 0; part < 12; part++) {
    k.step(() => {
      const length = (TAU * radius) / 36;
      for (let i = 0; i < 3; i++) {
        const angle = ((part * 3 + i) / 36) * TAU;
        const x = Math.sin(angle) * radius, z = Math.cos(angle) * radius;
        k.box(0.16, 0.06, 0.75, darkWood, x, 0.02, z, { ry: angle, line: 0.6 });
        for (const side of [-0.2, 0.2]) k.box(length, 0.06, 0.06, '#8d99a7', Math.sin(angle) * (radius + side), 0.08, Math.cos(angle) * (radius + side), { ry: angle, line: 0.4 });
      }
    });
  }
  const cars = [[red, true], [wood, false], ['#4a6fa5', false]];
  for (const [i, [color, engine]] of cars.entries()) {
    k.move((p) => {
      p.box(0.85, 0.16, 0.48, dark, 0, 0.14, 0);
      if (engine) {
        p.box(0.34, 0.6, 0.48, color, -0.24, 0.3, 0); p.box(0.42, 0.08, 0.56, dark, -0.24, 0.9, 0);
        p.box(0.5, 0.36, 0.38, color, 0.16, 0.3, 0); p.cyl(0.09, 0.07, 0.34, dark, 0.26, 0.62, 0); p.ball(0.07, straw, 0.42, 0.46, 0, { glow: 2 });
      } else p.box(0.78, 0.42, 0.46, color, 0, 0.3, 0);
      for (const x of [-0.26, 0.26]) p.box(0.22, 0.2, 0.52, '#2b2d38', x, 0.05, 0);
    }, 0, 0, 0, (object, time) => {
      const angle = time * 0.16 - i * 0.118;
      object.position.set(Math.sin(angle) * radius, 0.06, Math.cos(angle) * radius);
      object.rotation.y = angle;
    });
  }
}

// ---------- City ----------

export function skyscraper(k, r, floors = 8, width = 1.45) {
  const color = ['#4f8fd6', '#5fb3cf', '#f0965f', '#2f9fa8', '#9880e0'][Math.floor(r() * 5)];
  k.box(width + 0.25, 0.3, width + 0.25, darkStone);
  let y = 0.3;
  for (let i = 0; i < floors; i++) {
    const w = width * (i > floors * 0.75 ? 0.62 : i > floors * 0.45 ? 0.82 : 1);
    const at = y;
    k.step(() => {
      k.box(w, 0.56, w, color, 0, at, 0);
      k.windows(w, w, at + 0.14, 1, 4, r, { height: 0.3 });
    });
    y += 0.56;
  }
  k.box(width * 0.72, 0.12, width * 0.72, white, 0, y, 0);
  k.step(() => { k.cyl(0.03, 0.06, 1, dark, 0, y + 0.12, 0); k.ball(0.08, red, 0, y + 1.15, 0, { glow: 2 }); });
}

// Trees and street lamps in the gaps between the outer plots
export function avenue(k, _r, radius) {
  around(24, radius, (x, z, _angle, i) => {
    if (i % 2 === 0) return;
    if (i % 4 === 1) tree(k, x, z, 0.75);
    else k.step(() => { k.cyl(0.04, 0.07, 1.15, dark, x, 0, z, { seg: 8 }); k.ball(0.14, '#fff1b8', x, 1.25, z, { glow: 1 }); });
  });
}

export function apartments(k, r) {
  const color = [cream, '#e3a98a', '#a9c8b8'][Math.floor(r() * 3)];
  for (let i = 0; i < 5; i++) {
    k.step(() => {
      k.box(1.6, 0.52, 1.15, color, 0, i * 0.52, 0);
      k.windows(1.6, 1.15, i * 0.52 + 0.14, 1, 4, r, { height: 0.26 });
      k.box(1.3, 0.06, 0.22, white, 0, i * 0.52 + 0.04, 0.66, { line: 0.6 });
    });
  }
  k.box(1.72, 0.12, 1.27, dark, 0, 2.6, 0);
  k.step(() => { k.box(0.4, 0.3, 0.4, steel, 0.4, 2.72, 0); k.cyl(0.03, 0.03, 0.6, dark, -0.4, 2.72, 0); });
}

export function park(k) {
  k.cyl(1.05, 1.05, 0.07, '#8fce6a', 0, 0, 0, { seg: 24 });
  k.step(() => { k.cyl(0.5, 0.55, 0.2, white, 0, 0.05, 0, { seg: 20 }); k.cyl(0.42, 0.42, 0.05, '#4f9ec9', 0, 0.22, 0, { line: 0 }); });
  tree(k, -0.75, -0.35, 0.95); tree(k, 0.72, -0.42, 0.85);
  k.step(() => { k.box(0.55, 0.08, 0.2, wood, 0.6, 0.2, 0.55); k.box(0.45, 0.16, 0.08, dark, 0.6, 0.05, 0.55); });
  k.move((p) => { p.cyl(0.05, 0.1, 0.5, '#bfe6f5', 0, 0, 0, { line: 0.4 }); p.ball(0.15, '#e3f6fc', 0, 0.5, 0, { line: 0.4 }); }, 0, 0.25, 0,
    (object, time) => { object.scale.y = 1 + Math.sin(time * 5) * 0.2; });
}

// ---------- Future ----------

export function hoverCars(k, _r, radius) {
  around(6, radius, (x, z) => k.step(() => { k.cyl(0.05, 0.08, 1.2, white, x, 0, z); k.ball(0.09, '#fff0c4', x, 1.28, z, { glow: 2, line: 0.5 }); }));
  for (let i = 0; i < 6; i++) {
    const color = [white, '#5f7f95', '#c9ccca', dark, '#a8473c', white][i];
    k.move((p) => {
      p.ball(0.27, color, 0, 0, 0, { flat: 0.5 }); p.ball(0.15, glass, 0.03, 0.12, 0, { line: 0.7 }); p.ball(0.06, '#ff7a5c', -0.25, 0, 0, { flat: 0.6, glow: 2, line: 0 });
      p.box(0.56, 0.08, 0.24, color, 0, -0.04, 0);
    }, 0, 0, 0, (object, time) => {
      const way = i % 2 ? 1 : -1;
      const angle = way * time * (0.22 + i * 0.015) + i * 1.1;
      const out = 4.65 + way * 0.31; // right above the road, every direction on its own side
      object.position.set(Math.sin(angle) * out, 2.7 + Math.floor(i / 2) * 0.75 + Math.sin(time + i) * 0.1, Math.cos(angle) * out);
      object.rotation.y = angle + (way < 0 ? Math.PI : 0);
    });
  }
}

export function sign(k) {
  k.box(0.12, 1, 0.12, darkWood); k.box(1.9, 0.85, 0.12, wood, 0, 0.7, 0);
}

// ---------- The first days ----------

export function firewood(k) {
  for (const [x, y] of [[-0.4, 0.15], [0, 0.15], [0.4, 0.15], [-0.2, 0.42], [0.2, 0.42], [0, 0.69]]) {
    k.step(() => { k.add(disc(0.16, 0.9), wood, x, y, 0); k.add(disc(0.1, 0.92), cream, x, y, 0, { line: 0 }); });
  }
}

// ---------- Bronze ----------


// ---------- Discovery ----------


// There is no sea. He built it anyway.

// ---------- Electric ----------

export function poles(k, _r, radius) {
  around(8, radius, (x, z, ry) => k.step(() => {
    k.cyl(0.05, 0.07, 1.9, darkWood, x, 0, z, { seg: 7 }); k.box(0.6, 0.07, 0.07, darkWood, x, 1.6, z, { ry: ry + Math.PI / 2 });
    k.ball(0.09, '#fff1b8', x, 1.95, z, { glow: 1, line: 0.7 });
  }));
  k.step(() => around(8, radius * Math.cos(Math.PI / 8), (x, z, ry) => k.add(bar(2 * radius * Math.sin(Math.PI / 8), 0.025).rotateY(ry + Math.PI / 8), dark, Math.sin(ry + Math.PI / 8) * radius * Math.cos(Math.PI / 8), 1.66, Math.cos(ry + Math.PI / 8) * radius * Math.cos(Math.PI / 8), { line: 0 })));
}

// ---------- City ----------


// ---------- Space ----------

// The last thing he puts up in the square is a picture of a stick.

// ---------- True to their time ----------

const mudbrick = '#d2a878', darkMud = '#c0956a', marble = '#ddd6c6', roofTile = '#c96f4a', concrete = '#b8b8b2';

// People really did build houses out of mammoth bones, about 15,000 years ago.
export function mammothHut(k) {
  k.step(() => around(12, 0.82, (x, z) => k.ball(0.17, white, x, 0.12, z, { flat: 0.8 })));
  k.step(() => around(12, 0.7, (x, z) => k.ball(0.17, '#efe6d2', x, 0.36, z, { flat: 0.8 })));
  k.cyl(0.35, 0.78, 0.75, hide, 0, 0.3, 0, { seg: 10 });
  k.ball(0.38, '#c99f70', 0, 1.02, 0, { flat: 0.5 });
  k.step(() => { for (const side of [-1, 1]) k.add(new TorusGeometry(0.48, 0.065, 6, 14, Math.PI * 0.6), white, side * 0.08, 0.35, 0.78, { ry: side > 0 ? 0 : Math.PI }); });
  k.box(0.34, 0.5, 0.12, dark, 0, 0, 0.75, { line: 0.6 });
  k.step(() => { for (const x of [-0.45, 0.4]) k.cyl(0.03, 0.04, 0.9, white, x, 0.75, 0, { rz: 0, seg: 6 }); });
}


// Sharpened logs all the way round. Nobody has ever attacked.
export function palisade(k, _r, radius) {
  for (let part = 0; part < 12; part++) {
    if (part === 0) continue; // the gate
    k.step(() => {
      for (let i = 0; i < 6; i++) {
        const angle = ((part * 6 + i + 0.5 - 3) / 72) * TAU;
        const x = Math.sin(angle) * radius, z = Math.cos(angle) * radius;
        k.cyl(0.13, 0.15, 0.75, i % 2 ? wood : darkWood, x, 0, z, { seg: 6, line: 0.8 });
        k.cone(0.13, 0.25, cream, x, 0.75, z, { seg: 6, line: 0.8 });
      }
    });
  }
  k.step(() => { for (const x of [-1.9, 1.9]) k.box(0.3, 1.5, 0.3, darkWood, x, 0, radius - 0.25); });
}

// ---------- 1950 ----------


// ---------- 1985 ----------

export function billboard(k) {
  k.step(() => { for (const x of [-0.5, 0.5]) k.box(0.12, 1.1, 0.12, steel, x, 0, 0); });
  k.box(1.8, 0.95, 0.14, dark, 0, 1, 0);
  k.step(() => { k.box(1.66, 0.82, 0.05, '#7fb8c9', 0, 1.07, 0.08, { glow: 1, line: 0 }); if (!k.counting) { const face = { add: (shape, color, x = 0, y = 0, z = 0, options) => k.add(shape.translate(x, y, z).scale(0.72, 0.72, 0.4), color, -0.42, 1.47, 0.14, { ...options, line: (options?.line ?? 1) * 0.6 }) }; for (const part of [skull, snout, teeth, eyeballs]) part(face, COATS.him); } });
  k.step(() => { k.box(0.7, 0.1, 0.05, white, 0.35, 1.6, 0.12, { line: 0 }); k.box(0.5, 0.1, 0.05, white, 0.25, 1.4, 0.12, { line: 0 }); k.box(0.36, 0.14, 0.05, gold, 0.18, 1.18, 0.12, { line: 0.5 }); });
}

// ---------- 2040 ----------

export function treeTower(k) {
  k.box(1.35, 0.2, 1.35, concrete);
  for (let i = 0; i < 6; i++) {
    k.step(() => {
      const turn = i * 0.22;
      k.box(1, 0.52, 1, '#eef0ea', 0, 0.2 + i * 0.56, 0, { ry: turn });
      k.box(1.35, 0.08, 1.35, white, 0, 0.72 + i * 0.56, 0, { ry: turn, line: 0.8 });
      for (let side = 0; side < 4; side++) {
        const at = turn + side * (Math.PI / 2);
        k.add(new BoxGeometry(0.6, 0.3, 0.05).translate(0, 0, 0.51).rotateY(at), glass, 0, 0.45 + i * 0.56, 0, { glow: (i + side) % 3 ? 1 : 0, line: 0 });
        const corner = at + Math.PI / 4 + (i % 2 ? 0.25 : -0.2);
        k.ball(0.17, (i + side) % 2 ? leaf : darkLeaf, Math.sin(corner) * 0.78, 0.88 + i * 0.56, Math.cos(corner) * 0.78, { line: 0.8 });
      }
    });
  }
  k.step(() => { k.ball(0.35, darkLeaf, 0.15, 3.75, 0); k.ball(0.28, leaf, -0.25, 3.7, 0.15); });
}

export function maglev(k, _r, radius) {
  for (let part = 0; part < 12; part++) k.step(() => {
    const length = (TAU * radius) / 36;
    const middle = ((part * 3 + 1) / 36) * TAU;
    k.cyl(0.09, 0.13, 0.55, white, Math.sin(middle) * radius, 0, Math.cos(middle) * radius);
    for (let i = 0; i < 3; i++) {
      const angle = ((part * 3 + i) / 36) * TAU;
      const x = Math.sin(angle) * radius, z = Math.cos(angle) * radius;
      k.box(length + 0.05, 0.1, 0.34, white, x, 0.52, z, { ry: angle, line: 0.7 });
      k.box(length + 0.05, 0.03, 0.08, neon, x, 0.62, z, { ry: angle, glow: 2, line: 0 });
    }
  });
  for (let i = 0; i < 3; i++) k.move((p) => {
    p.box(0.86, 0.36, 0.42, white, 0, 0, 0); p.box(0.7, 0.13, 0.45, dark, 0, 0.17, 0, { line: 0 });
    if (i === 0) p.ball(0.23, white, 0.42, 0.17, 0, { flat: 0.75 });
  }, 0, 0, 0, (object, time) => {
    const angle = time * 0.3 - i * 0.112;
    object.position.set(Math.sin(angle) * radius, 0.7, Math.cos(angle) * radius);
    object.rotation.y = angle;
  });
}

// ---------- One of a kind ----------
// Every era gets shapes and colours no other era has, so a glance is enough to know when you are.

const iron = '#2f4f4a', black = '#2b2d38', beige = '#e8d9b5', mint = '#9fdcc8', coral = '#ff8f78', teal = '#1fa8a0', frost = '#d6ecf5';

export function hedgeGarden(k) {
  k.box(1.95, 0.06, 1.95, '#e0cfa0', 0, 0, 0, { line: 0.6 });
  for (const half of [0.88, 0.5]) k.step(() => { for (const side of [-1, 1]) { k.box(half * 1.4, 0.3, 0.16, '#4d8c47', side * half * 0.3, 0.05, side * half); k.box(0.16, 0.3, half * 1.4, '#4d8c47', side * half, 0.05, -side * half * 0.3); } });
  k.step(() => { for (const x of [-0.88, 0.88]) for (const z of [-0.88, 0.88]) k.cone(0.2, 0.75, '#70ae4f', x, 0.05, z); });
  k.step(() => { k.cyl(0.18, 0.24, 0.25, white, 0, 0.05, 0); k.ball(0.17, gold, 0, 0.45, 0); });
}
// A model of the planets. He put himself in the middle.
export function orrery(k) {
  k.cyl(0.85, 0.95, 0.25, marble, 0, 0, 0, { seg: 20 }); k.cyl(0.07, 0.1, 1.2, gold, 0, 0.25, 0); k.ball(0.27, gold, 0, 1.55, 0, { glow: 1 });
  [[0.5, 0.1, '#c96f4a'], [0.78, 0.14, '#4f9ec9'], [1.05, 0.17, '#d8b48c']].forEach(([out, size, color], i) => k.move((p) => { p.ring(out, 0.025, gold, 0, 0, 0, { rx: Math.PI / 2 }); p.ball(size, color, out, 0, 0); }, 0, 1.55, 0, (o, t) => { o.rotation.set(0.2 * (i - 1), t * (0.9 - i * 0.25), 0); }));
}

export function gasometer(k) {
  k.cyl(0.8, 0.8, 0.6, '#54606e', 0, 0, 0, { seg: 22 }); k.cyl(0.72, 0.72, 0.8, '#6a7785', 0, 0.6, 0, { seg: 22 }); k.ball(0.72, '#54606e', 0, 1.4, 0, { flat: 0.3 });
  k.step(() => around(8, 0.95, (x, z) => k.cyl(0.05, 0.05, 1.9, iron, x, 0, z, { seg: 6 })));
  k.step(() => { for (const y of [0.95, 1.88]) k.ring(0.95, 0.045, iron, 0, y, 0, { rx: Math.PI / 2 }); });
}

// 1920: gold, cream and black
export function decoTower(k, r) {
  k.box(1.8, 0.7, 1.8, beige); k.step(() => k.box(0.6, 0.6, 0.08, gold, 0, 0, 0.9, { glow: 1 }));
  [[1.4, 1.5], [1.05, 1.2], [0.7, 0.8]].reduce((y, [w, h]) => {
    k.box(w, h, w, beige, 0, y, 0);
    k.step(() => { for (let side = 0; side < 4; side++) for (let i = -1; i <= 1; i++) k.add(new BoxGeometry(w * 0.13, h * 0.86, 0.06).translate(i * w * 0.28, 0, w / 2), black, 0, y + h * 0.45, 0, { ry: side * Math.PI / 2, glow: r() < 0.5 ? 1 : 0, line: 0 }); });
    k.box(w + 0.1, 0.09, w + 0.1, gold, 0, y + h, 0);
    return y + h + 0.09;
  }, 0.7);
  k.add(pyramid(0.3, 0.7, 0.1), gold, 0, 4.47, 0); k.cone(0.09, 1, gold, 0, 5.1, 0);
}
export function airship(k) {
  k.step(() => { for (const x of [-0.25, 0.25]) for (const z of [-0.25, 0.25]) k.box(0.07, 2, 0.07, steel, x, 0, z); }); k.step(() => { for (const y of [0.6, 1.2, 1.9]) k.box(0.62, 0.06, 0.62, steel, 0, y, 0); }); k.cone(0.14, 0.7, red, 0, 1.95, 0);
  k.move((p) => {
    p.ball(0.52, '#c9ced6', 0.85, 0, 0); p.cyl(0.52, 0.52, 1.5, '#c9ced6', 0.85, 0, 0, { rz: -Math.PI / 2 }); p.add(new CylinderGeometry(0.14, 0.52, 0.9, 14).rotateZ(-Math.PI / 2), '#c9ced6', 2.8, 0, 0);
    for (const rx of [0, Math.PI / 2]) p.add(new BoxGeometry(0.42, 1, 0.06), red, 3.05, 0, 0, { rx });
    p.box(0.7, 0.2, 0.26, dark, 1.4, -0.7, 0, { glow: 1 });
  }, 0, 3, 0, (o, t) => { o.position.y = 3 + Math.sin(t * 0.5) * 0.08; o.rotation.y = Math.sin(t * 0.13) * 0.5; });
}

// 1955: atoms, boomerangs and a very large bowling pin
export function atomium(k) {
  const spots = [[0, 0.55, 0], [-0.8, 1.5, 0.2], [0.8, 1.5, 0.2], [0, 1.5, -0.8], [0, 2, 0.2], [-0.75, 2.75, -0.1], [0.75, 2.75, -0.1], [0, 3.65, 0]];
  const tube = (from, to) => {
    const [x, y, z] = to.map((v, i) => v - from[i]); const length = Math.hypot(x, y, z);
    k.add(new CylinderGeometry(0.06, 0.06, length, 8).rotateX(Math.acos(y / length)).rotateY(Math.atan2(x, z)), steel, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2);
  };
  k.cyl(0.7, 0.85, 0.2, white, 0, 0, 0, { seg: 20 });
  spots.forEach((spot, i) => k.step(() => { k.ball(0.38, i % 2 ? '#dfe7ec' : '#c6d3dc', ...spot); k.ring(0.385, 0.035, coral, ...spot, { rx: Math.PI / 2, line: 0, glow: 1 }); if (i > 0) tube(spots[i < 4 ? 0 : i === 4 ? 0 : i === 7 ? 4 : i - 4], spot); }));
  k.step(() => { tube(spots[5], spots[7]); tube(spots[6], spots[7]); tube(spots[3], spots[4]); });
}

export function cornTower(k) {
  k.cyl(0.42, 0.42, 3.9, '#e8946e', 0, 0, 0);
  for (let i = 0; i < 9; i++) k.step(() => { const y = 0.45 + i * 0.38; k.cyl(0.55, 0.55, 0.2, '#ffd9a0', 0, y, 0, { glow: 1, line: 0 }); around(9, 0.52, (x, z) => k.cyl(0.24, 0.24, 0.12, '#ffe2a6', x, y + 0.2, z, { seg: 10, line: 0.6 })); });
  k.cyl(0.3, 0.3, 0.4, '#e8946e', 0, 3.9, 0);
}
export function slabTower(k) {
  k.box(1.7, 0.15, 1.3, '#d8b48c');
  for (let i = 0; i < 6; i++) k.step(() => { k.box(1.35, 0.7, 0.6, black, 0, 0.15 + i * 0.7, 0); for (let j = 0; j < 7; j++) for (const z of [-0.32, 0.32]) k.box(0.035, 0.7, 0.05, '#b08a4a', -0.6 + j * 0.2, 0.15 + i * 0.7, z, { line: 0 }); for (let j = 0; j < 6; j++) if ((i * 5 + j * 3) % 4 === 0) k.box(0.14, 0.2, 0.04, '#ffd98a', -0.5 + j * 0.2, 0.4 + i * 0.7, 0.31, { glow: 1, line: 0 }); });
}
// A stack of washing machines that people were meant to live in
export function capsuleTower(k, r) {
  k.box(0.6, 3.4, 0.6, '#c98a6a');
  for (let i = 0; i < 6; i++) k.step(() => { for (let side = 0; side < 4; side++) { const at = (side + (i % 2) * 0.08) * (Math.PI / 2); const out = 0.52 + (r() < 0.4 ? 0.13 : 0); const x = Math.sin(at) * out, z = Math.cos(at) * out; k.box(0.62, 0.44, 0.5, '#ffe2a6', x, 0.25 + i * 0.5, z, { ry: at }); k.add(disc(0.14, 0.06), dark, x + Math.sin(at) * 0.26, 0.47 + i * 0.5, z + Math.cos(at) * 0.26, { ry: at, glow: 1, line: 0.5 }); } });
}
export function parkingDeck(k) {
  for (let i = 0; i < 4; i++) { k.box(1.5, 0.1, 1.5, '#e3c08d', -0.15, 0.4 + i * 0.45, 0); k.step(() => { for (const x of [-0.8, 0.5]) for (const z of [-0.65, 0.65]) k.box(0.12, 0.4, 0.12, '#c98f6a', x, i * 0.45, z); car(k, [red, '#e08a2f', '#7a9b3a', '#5b7f9e'][i], { x: -0.4 + i * 0.2, y: 0.5 + i * 0.45, z: 0.48, s: 0.5 }); }); }
  k.step(() => { for (let i = 0; i < 5; i++) k.cyl(0.42, 0.42, 0.1, '#f0d29c', 0.72, 0.05 + i * 0.4, 0, { seg: 18 }); });
}

// 1986: pink, teal and neon
export function neonPyramid(k) {
  for (let i = 0; i < 6; i++) { k.add(pyramid(1 - i * 0.16, 0.5, 0.84 - i * 0.16), '#33285e', 0, i * 0.5, 0); k.step(() => { for (let side = 0; side < 4; side++) k.add(new BoxGeometry(1.95 - i * 0.32, 0.05, 0.05).translate(0, 0, 1 - i * 0.16), i % 2 ? neon : '#ff9a4d', 0, i * 0.5 + 0.03, 0, { ry: side * Math.PI / 2, glow: 2, line: 0 }); }); }
  k.move((p) => { p.cyl(0.05, 0.2, 2.6, '#fff3b0', 0, 0, 0, { glow: 2, line: 0 }); }, 0, 3, 0, (o, t) => { o.rotation.z = Math.sin(t * 0.7) * 0.5; });
}
// Business on the bottom, grandfather clock on top
export function postmodern(k, r) {
  k.box(1.4, 0.8, 1.3, '#cf9a7c'); k.step(() => { for (const x of [-0.5, 0, 0.5]) k.cyl(0.13, 0.13, 0.7, teal, x, 0, 0.7); });
  for (let i = 0; i < 3; i++) { k.box(1.25, 0.8, 1.1, i % 2 ? '#deb193' : '#cf9a7c', 0, 0.8 + i * 0.8, 0); k.step(() => k.windows(1.25, 1.1, 0.9 + i * 0.8, 2, 4, r, { height: 0.24, gap: 0.36, color: '#8ec3dd' })); }
  k.step(() => { for (const side of [-1, 1]) k.box(0.62, 0.17, 1.15, teal, side * 0.36, 3.33, 0, { rz: side * -0.5 }); }); k.ball(0.24, gold, 0, 3.65, 0);
}

// 2015: white, glass and round corners
export function twistTower(k, r) {
  k.cyl(0.95, 0.95, 0.15, white, 0, 0, 0, { seg: 22 });
  for (let i = 0; i < 14; i++) k.step(() => { const w = 1.15 - i * 0.03; k.box(w, 0.27, w, i % 2 ? '#7fc4e8' : '#9ad4f0', 0, 0.15 + i * 0.32, 0, { ry: i * 0.12, glow: r() < 0.5 ? 1 : 0, line: 0.7 }); k.box(w + 0.07, 0.05, w + 0.07, white, 0, 0.42 + i * 0.32, 0, { ry: i * 0.12, line: 0.5 }); });
}
// The head office. It is a ring, so nobody can ever get a corner office.
export function ringOffice(k) {
  k.cyl(0.5, 0.5, 0.08, '#70ae4f', 0, 0, 0, { seg: 20 });
  k.step(() => around(20, 0.83, (x, z, ry) => k.box(0.29, 0.42, 0.42, '#9ad4f0', x, 0, z, { ry, glow: 1, line: 0.6 }))); k.step(() => around(20, 0.83, (x, z, ry) => k.box(0.31, 0.09, 0.52, white, x, 0.42, z, { ry, line: 0.6 }))); tree(k, 0, 0, 1);
}

// 2045: everything has a garden on it
export function timberTower(k) {
  for (let i = 0; i < 5; i++) { k.step(() => { k.cyl(0.8 - i * 0.05, 0.72 - i * 0.05, 0.42, '#d9a866', 0, i * 0.62, 0, { seg: 6 }); k.cyl(0.95 - i * 0.05, 0.95 - i * 0.05, 0.08, '#b97f4c', 0, 0.42 + i * 0.62, 0, { seg: 6 }); around(6, 0.82 - i * 0.05, (x, z) => k.ball(0.13, darkLeaf, x, 0.56 + i * 0.62, z, { line: 0.6 })); }); }
}

// 2150: things stopped touching the ground
export function gate(k) {
  k.box(1.6, 0.18, 0.9, '#c3c5c2'); k.ring(0.95, 0.13, '#8d99a6', 0, 1.15, 0, { seg: 30 }); k.step(() => k.ring(0.84, 0.05, neon, 0, 1.15, 0.05, { seg: 30, glow: 2, line: 0 }));
  k.step(() => k.add(disc(0.8, 0.02), '#5f9fb8', 0, 1.15, 0, { glow: 1, line: 0 })); k.move((p) => { for (const a of [0, 2.1, 4.2]) p.ball(0.08, white, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0, { glow: 2, line: 0 }); }, 0, 1.15, 0.06, spin('z', 1));
}

// 2300: a lift that goes all the way up
export function spaceLift(k) {
  k.cyl(0.8, 1.05, 0.5, '#c3c5c2', 0, 0, 0, { seg: 8 }); k.step(() => around(4, 0.75, (x, z) => k.box(0.2, 1, 0.2, '#7d868d', x, 0.3, z))); k.step(() => { for (const x of [-0.12, 0.12]) k.cyl(0.03, 0.03, 6.4, frost, x, 0.5, 0, { seg: 6, glow: 2 }); });
  k.step(() => { k.cyl(0.7, 0.4, 0.25, '#c3c5c2', 0, 6.7, 0, { seg: 8 }); k.ring(0.8, 0.07, '#7d868d', 0, 6.95, 0, { rx: Math.PI / 2 }); });
  k.move((p) => { p.cyl(0.3, 0.3, 0.5, white, 0, 0, 0); p.cyl(0.31, 0.31, 0.13, neon, 0, 0.2, 0, { glow: 2, line: 0 }); }, 0, 1, 0, (o, t) => { o.position.y = 3.6 - Math.cos(t * 0.35) * 2.5; });
}

// ---------- The land itself ----------

const water = '#4fa8d0';

// The hill behind the village. It rises and sinks, so its height is 1 here.
export function hill(k) {
  const mounds = [[5, 1.75], [6, 1.85], [7, 1.75], [5.5, 1.45], [6.5, 1.45]];
  k.step(() => { for (const [i, radius] of mounds) { const a = (i / 12) * TAU; k.cyl(radius - 0.12, radius, 0.8, '#9a9088', Math.sin(a) * 6.2, 0, Math.cos(a) * 6.2, { seg: 16 }); k.cyl(radius - 0.14, radius - 0.1, 0.2, '#8fca62', Math.sin(a) * 6.2, 0.8, Math.cos(a) * 6.2, { seg: 16 }); } });
}
const band = (from, to, color, y, part, parts) => [new RingGeometry(from, to, 8, 1, (part / parts) * TAU, TAU / parts).rotateX(-Math.PI / 2), color, 0, y, 0, { line: 0 }];

// He digs it one piece at a time, all the way round.
export function moat(k) {
  for (let part = 0; part < 12; part++) k.step(() => { k.add(...band(8.72, 8.86, '#cdb488', 0.03, part, 12)); k.add(...band(8.86, 10.22, water, 0.02, part, 12)); });
}
// The moat turned out to be a whole ocean.
export function voyage(k, _r, radius) {
  k.step(() => { for (const [a, size] of [[0.5, 0.42], [2.5, 0.5], [4.4, 0.4]]) { k.ball(size, '#f0dca0', Math.sin(a) * 9.6, 0, Math.cos(a) * 9.6, { flat: 0.35 }); k.cyl(0.04, 0.06, 0.6, '#b98a5a', Math.sin(a) * 9.6, 0.1, Math.cos(a) * 9.6); around(5, 0.17, (x, z) => k.ball(0.16, '#70ae4f', Math.sin(a) * 9.6 + x, 0.72, Math.cos(a) * 9.6 + z, { flat: 0.35 })); } });
  for (const i of [0, 1, 2]) k.move((p) => {
    sailingBoat(p, i === 1 ? red : white);
  }, 0, 0, 0, (o, t) => { const a = t * 0.05 + i * 2.1; o.position.set(Math.sin(a) * radius, 0.02 + Math.sin(t * 1.6 + i) * 0.03, Math.cos(a) * radius); o.rotation.set(0, a, Math.sin(t * 1.3 + i) * 0.05); });
}
export function ringRoad(k) {
  for (let part = 0; part < 12; part++) k.step(() => { k.add(...band(8.7, 10.24, '#8fca62', 0.022, part, 12)); k.add(...band(8.42, 9, '#5b606b', 0.026, part, 12)); for (const j of [0.25, 0.75]) k.add(new RingGeometry(8.68, 8.74, 4, 1, ((part + j) / 12) * TAU, TAU / 45).rotateX(-Math.PI / 2), '#ffe9a9', 0, 0.032, 0, { line: 0 }); });
}
export function traffic(k, _r, radius) {
  k.step(() => { for (const a of [0.2, 2.3, 4.4]) { const x = Math.sin(a) * 9.25, z = Math.cos(a) * 9.25; k.cyl(0.03, 0.03, 0.7, dark, x, 0, z); k.ball(0.13, red, x, 0.78, z); } });
  ['#f2b632', '#5fc0c9', red, '#e4ddcb'].forEach((color, i) => k.move((p) => car(p, color, { bus: !i, s: 0.5 }), 0, 0, 0, (o, t) => { const a = t * (i % 2 ? 0.11 : -0.09) + i * 1.7; const out = radius + (i % 2 ? 0.17 : -0.17); o.position.set(Math.sin(a) * out, 0.03, Math.cos(a) * out); o.rotation.y = a + (i % 2 ? 0 : Math.PI); }));
}
// The road becomes a river again.
export function canal(k) {
  for (let part = 0; part < 12; part++) k.step(() => { k.add(...band(8.4, 8.5, '#cdb488', 0.042, part, 12)); k.add(...band(8.5, 9.05, water, 0.038, part, 12)); k.add(...band(9.05, 9.15, '#cdb488', 0.042, part, 12)); });
}
export function boats(k, _r, radius) {
  k.step(() => { for (const a of [1.05, 3.14, 5.24]) { k.add(new TorusGeometry(0.42, 0.07, 6, 16, Math.PI), white, Math.sin(a) * radius, 0, Math.cos(a) * radius, { ry: a + Math.PI / 2 }); } });
  for (const i of [0, 1, 2]) k.move((p) => canalBoat(p, ['#2f5fa8', '#d9483b', '#3f8f6b'][i]), 0, 0, 0, (o, t) => { const a = t * 0.08 + i * 2.1; o.position.set(Math.sin(a) * radius, 0.04, Math.cos(a) * radius); o.rotation.y = a; });
}

// ---------- Animals, seasons and holidays ----------

const fur = '#c98a4b', furDark = '#8a5a36';
// One leg, hanging from the hip. The paw points forward.
export function dogLeg(k, back = false) {
  if (back) k.add(orb(0.105, 0.75, 1.1, 1.05), fur, 0, -0.03, -0.01); // a strong thigh
  k.add(tube([[0, 0.09, 0], [0, 0.03, 0], [0, -0.06, back ? -0.035 : 0], [0, -0.15, back ? -0.02 : 0], [0, -0.2, 0]], [0.012, 0.066, 0.068, 0.05, 0.05], 16), fur);
  k.add(tube([[0, -0.135, back ? -0.02 : 0], [0, -0.17, -0.005], [0, -0.215, 0]], [0.054, 0.057, 0.056], 16), '#fff4e2', 0, 0, 0, { line: 0.8 });
  k.add(orb(0.07, 0.95, 0.66, 1.25), '#fff4e2', 0, -0.225, 0.028);
  for (const x of [-0.022, 0.022]) k.add(tube([[x, -0.2, 0.104], [x, -0.222, 0.114], [x, -0.245, 0.106]], [0.006, 0.007, 0.006], 6), dark, 0, 0, 0, { line: 0 });
}
function dogHead(k, y, z, asleep = false) {
  k.add(orb(0.235, 1.08, 0.96, 0.98), fur, 0, y, z);
  k.add(orb(0.085, 1, 1.15, 0.5), furDark, 0.1, y + 0.05, z + 0.18, { line: 0 }); // a patch round one eye
  k.add(orb(0.112, 1.2, 0.82, 0.9), '#fff4e2', 0, y - 0.065, z + 0.175);
  k.add(orb(0.04, 1.3, 0.9, 0.8), dark, 0, y - 0.02, z + 0.27, { line: 0 });
  k.add(orb(0.011), white, 0.014, y - 0.002, z + 0.298, { line: 0 });
  for (const x of [-1, 1]) k.add(tube([[0, y - 0.088, z + 0.279], [x * 0.012, y - 0.106, z + 0.279], [x * 0.034, y - 0.112, z + 0.273], [x * 0.056, y - 0.097, z + 0.262]], [0.008, 0.0095, 0.0095, 0.006], 8), dark, 0, 0, 0, { line: 0 });
  for (const x of [-1, 1]) {
    if (asleep) k.add(tube([[x * 0.1 - 0.035, y + 0.04, z + 0.215], [x * 0.1, y + 0.02, z + 0.222], [x * 0.1 + 0.035, y + 0.04, z + 0.215]], [0.009, 0.01, 0.009], 6), dark, 0, 0, 0, { line: 0 });
    else { k.add(orb(0.036, 0.85, 1.2, 0.6), dark, x * 0.1, y + 0.045, z + 0.215, { line: 0 }); k.add(orb(0.012), white, x * 0.1 + 0.01, y + 0.062, z + 0.236, { line: 0, glow: 2 }); }
    k.add(tube([[x * 0.13, y + 0.17, z - 0.02], [x * 0.25, y + 0.16, z], [x * 0.3, y + 0.02, z + 0.03], [x * 0.275, y - 0.12, z + 0.05]], [0.03, 0.055, 0.066, 0.04], 18, 1.6, { closed: true }), furDark);
  }
}
const dogCollar = (k, y, z, tilt) => { k.add(new TorusGeometry(0.135, 0.03, 10, 28).rotateX(Math.PI / 2 + tilt), red, 0, y, z, { line: 0.7 }); k.add(orb(0.035, 1, 1, 0.5), gold, 0, y - 0.05, z + 0.15, { line: 0.6 }); };
// Everything but the legs, which move: see life.js
export function dogBody(k) {
  k.add(tube([[0, 0.345, -0.345], [0, 0.35, -0.31], [0, 0.355, -0.2], [0, 0.35, -0.04], [0, 0.37, 0.12], [0, 0.42, 0.22]], [0.01, 0.11, 0.17, 0.16, 0.175, 0.1], 24), fur);
  k.add(orb(0.12, 0.85, 1.05, 0.6), '#fff4e2', 0, 0.35, 0.215, { line: 0 });
  dogCollar(k, 0.48, 0.17, 0.35); dogHead(k, 0.68, 0.24);
}
export const DOG_LEGS = [[-0.1, 0.15, false], [0.1, 0.15, false], [-0.105, -0.19, true], [0.105, -0.19, true]];
export const dogFrontLeg = (k) => dogLeg(k), dogBackLeg = (k) => dogLeg(k, true);
const legsOf = (k, wanted) => DOG_LEGS.forEach(([x, z, back], i) => { if (wanted.includes(i)) dogLeg({ add: (shape, color, _x, _y, _z, options) => k.add(shape.translate(_x ?? 0, _y ?? 0, _z ?? 0), color, x, 0.27, z, options) }, back); });
export function dogStanding(k) { dogBody(k); legsOf(k, [0, 1, 2, 3]); }
export function dogSitting(k) {
  k.add(tube([[0, 0.08, -0.26], [0, 0.17, -0.2], [0, 0.32, -0.08], [0, 0.46, 0.04], [0, 0.52, 0.08]], [0.06, 0.2, 0.185, 0.15, 0.09], 24), fur);
  k.add(orb(0.13, 0.86, 1.18, 0.62), '#fff4e2', 0, 0.36, 0.125, { line: 0 });
  for (const x of [-1, 1]) { k.add(orb(0.13, 0.7, 1, 1.2), fur, x * 0.15, 0.13, -0.12); k.add(orb(0.07, 0.95, 0.66, 1.4), '#fff4e2', x * 0.185, 0.045, 0.06); }
  legsOf(k, [0, 1]);
  dogCollar(k, 0.56, 0.07, 0.15); dogHead(k, 0.77, 0.12);
}
// Rolled up, with his nose on his paws
export function dogSleeping(k) {
  k.add(orb(0.3, 1.1, 0.62, 0.95), fur, 0, 0.17, -0.06);
  k.add(orb(0.14, 0.9, 0.85, 1.1), fur, -0.2, 0.13, 0.05);
  for (const x of [-0.07, 0.08]) k.add(orb(0.07, 0.95, 0.66, 1.4), '#fff4e2', x, 0.045, 0.34);
  k.add(tube([[0.27, 0.12, -0.14], [0.38, 0.09, 0.02], [0.33, 0.08, 0.19], [0.22, 0.08, 0.26]], [0.05, 0.055, 0.05, 0.02], 14), fur);
  dogHead(k, 0.2, 0.16, true);
}
export function dogHelmet(k) { k.ring(0.27, 0.035, white, 0, 0.5, 0.18, { rx: Math.PI / 2 }); k.cyl(0.02, 0.02, 0.2, steel, 0, 0.89, 0.2); k.ball(0.05, red, 0, 1.12, 0.2, { glow: 2 }); }
export function dogTail(k) { k.add(tube([[0, -0.03, 0.03], [0, 0.06, -0.06], [0, 0.18, -0.08], [0, 0.27, -0.02]], [0.045, 0.05, 0.042, 0.012], 14), fur); k.add(orb(0.034, 0.9, 1.2, 0.9), '#fff4e2', 0, 0.25, -0.03, { line: 0.6 }); }

export function flowerBed(k, r) {
  k.cyl(0.62, 0.66, 0.1, '#7a4b2a', 0, 0, 0, { seg: 18 });
  for (let i = 0; i < 13; i++) {
    const a = i * 2.399, d = Math.sqrt(i / 13) * 0.52, h = 0.25 + r() * 0.2, x = Math.sin(a) * d, z = Math.cos(a) * d, color = [red, gold, white, '#8f7fc9', '#e58a3a'][i % 5];
    k.cyl(0.016, 0.02, h, darkLeaf, x, 0.08, z, { seg: 6, line: 0.3 }); k.add(roughOrb(0.07, 1, 0.25, 0.45), leaf, x + 0.05, 0.16, z, { ry: a, line: 0.3 });
    if (i % 3) { for (let p = 0; p < 5; p++) { const t = (p / 5) * TAU + i; k.add(roughOrb(0.062, 1, 0.45, 1), color, x + Math.sin(t) * 0.072, h + 0.1 + Math.cos(t) * 0.02, z + Math.cos(t) * 0.072, { line: 0.5 }); } k.add(roughOrb(0.045, 1, 0.8, 1), i % 5 === 1 ? '#8a5a36' : gold, x, h + 0.125, z, { line: 0.4 }); }
    else { k.add(roughOrb(0.085, 0.85, 1.15, 0.85), color, x, h + 0.13, z, { line: 0.6 }); for (const t of [0, 2.1, 4.2]) k.add(roughOrb(0.05, 0.8, 1.5, 0.8), color, x + Math.sin(t + i) * 0.045, h + 0.17, z + Math.cos(t + i) * 0.045, { line: 0.4 }); } // a tulip
  }
  for (const i of [0, 1]) k.move((p) => { // butterflies
    p.add(tube([[0, 0, -0.08], [0, 0, 0.09]], [0.014, 0.018], 6), dark, 0, 0, 0, { line: 0.3 });
    for (const side of [-1, 1]) { p.add(roughOrb(0.09, 1, 0.09, 0.8), i ? '#e58a3a' : '#7fa8d8', side * 0.085, 0.03, 0.035, { rz: side * 0.35, ry: side * -0.4, line: 0.6 }); p.add(roughOrb(0.062, 1, 0.09, 0.9), i ? '#f2b632' : '#a9c8e8', side * 0.065, 0.02, -0.06, { rz: side * 0.35, ry: side * 0.4, line: 0.6 }); p.add(roughOrb(0.02, 1, 0.4, 1), white, side * 0.13, 0.055, 0.045, { line: 0 }); }
  }, 0, 1, 0, (o, t) => { const x = (s) => Math.sin(s * 0.9 + i * 3) * 0.6, z = (s) => Math.cos(s * 0.7 + i * 2) * 0.5; o.position.set(x(t), 0.95 + Math.sin(t * 1.7 + i) * 0.2, z(t)); o.rotation.set(0, Math.atan2(x(t + 0.1) - x(t), z(t + 0.1) - z(t)), 0); o.scale.x = 0.35 + Math.abs(Math.sin(t * 12)) * 0.75; });
}
// ---------- Troubles, and what the user can do about them ----------

const puffs = (k, color) => { for (const [x, y, z, size] of [[-0.75, 0, 0, 0.5], [0, 0.18, 0, 0.75], [0.75, 0, 0, 0.55], [0.3, -0.05, 0.4, 0.5], [-0.35, -0.05, 0.4, 0.5]]) k.ball(size, color, x, y, z); };
const sleepy = (k, z) => { for (const x of [-0.2, 0.2]) k.ball(0.07, dark, x, 0.12, z, { line: 0 }); };
export function rainCloud(k) { puffs(k, '#a9c3d9'); sleepy(k, 0.9); }
export function stormCloud(k) { puffs(k, '#6c7391'); sleepy(k, 0.9); }
export function windCloud(k) { puffs(k, white); sleepy(k, 0.9); k.ball(0.14, '#eab69c', -0.42, -0.02, 0.86, { line: 0 }); k.ball(0.14, '#eab69c', 0.42, -0.02, 0.86, { line: 0 }); k.ring(0.1, 0.05, dark, 0, -0.1, 0.92, { line: 0 }); }
export function smogCloud(k) { puffs(k, '#8c8780'); }
export function coffee(k) { k.cyl(0.36, 0.26, 0.62, white, 0, -0.3, 0); k.cyl(0.31, 0.31, 0.04, '#5c3a22', 0, 0.3, 0, { line: 0 }); k.ring(0.18, 0.05, white, 0.4, 0, 0); k.cyl(0.35, 0.3, 0.2, '#c99f78', 0, -0.12, 0); }
export function puff(k) { for (const [x, y, z, r] of [[0, 0, 0, 0.26], [0.24, 0.1, 0.05, 0.19], [-0.22, 0.08, 0, 0.2], [0.04, 0.24, -0.04, 0.2]]) k.ball(r, '#a9c95a', x, y, z, { line: 0.7 }); }
export function marker(k) { k.ring(1.25, 0.06, gold, 0, 0.12, 0, { rx: Math.PI / 2, glow: 2, line: 0.6 }); }
export function snowdrifts(k, r) { for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 1.2 + r() * 7; k.ball(0.25 + r() * 0.35, white, Math.sin(a) * d, 0, Math.cos(a) * d, { flat: 0.45 }); } }
export function snowflakes(k, r) { for (let i = 0; i < 40; i++) k.ball(0.06, white, (r() - 0.5) * 14, r() * 6, (r() - 0.5) * 14, { line: 0.5 }); }

// ---------- What the big hand drops, and what is left of it afterwards ----------

export function ball(k) { k.ball(0.45, '#e8402f', 0, 0, 0); k.ring(0.45, 0.05, white, 0, 0, 0, { line: 0.4 }); k.ring(0.45, 0.05, white, 0, 0, 0, { ry: Math.PI / 2, line: 0.4 }); }
export function puddle(k) { k.cyl(0.75, 0.75, 0.03, '#6db9e8', 0, 0.01, 0, { seg: 22 }); k.cyl(0.4, 0.4, 0.03, '#6db9e8', 0.6, 0.01, 0.25, { seg: 18 }); k.cyl(0.35, 0.35, 0.03, '#6db9e8', -0.6, 0.01, -0.2, { seg: 18 }); k.cyl(0.22, 0.22, 0.02, '#c9ecff', -0.2, 0.035, 0.2, { line: 0 }); }
export function egg(k) { k.ball(0.5, white, 0, 0.05, 0, { flat: 0.16 }); k.ball(0.32, white, 0.35, 0.05, 0.15, { flat: 0.2 }); k.ball(0.2, '#ffb52e', 0, 0.13, 0, { flat: 0.75 }); }
export function soot(k) { for (const [x, y, z, r] of [[0, 0, 0, 0.3], [0.28, 0.2, 0.05, 0.24], [-0.24, 0.25, 0, 0.26], [0.05, 0.5, 0, 0.22]]) k.ball(r, '#8c8780', x, y, z, { line: 0.7 }); }
export function coin(k) { k.cyl(0.24, 0.24, 0.07, gold, 0, 0.02, 0, { seg: 20 }); for (const [x, z] of [[-0.06, -0.06], [0.06, 0.06], [-0.06, 0.06], [0.06, -0.06]]) k.ball(0.03, dark, x, 0.1, z, { line: 0 }); }

// ---------- His day: what he eats, where he sleeps, and what he does when nobody is counting ----------

export function mealBerries(k) { k.ball(0.28, '#5fae48', 0, -0.08, 0, { flat: 0.25 }); for (let i = 0; i < 7; i++) k.ball(0.085, i % 3 ? '#b5304f' : '#5b4fa8', Math.sin(i * 2.4) * 0.05 * i * 0.6, 0.04 + (i % 2) * 0.05, Math.cos(i * 2.4) * 0.05 * i * 0.6, { line: 0.6 }); }
export function mealGrapes(k) { for (const [x, y, z] of [[0, -0.2, 0], [-0.08, -0.08, 0], [0.08, -0.08, 0], [0, -0.08, 0.09], [-0.15, 0.05, 0], [0, 0.05, 0.06], [0.15, 0.05, 0], [0, 0.06, -0.08]]) k.ball(0.095, '#7a4fa3', x, y, z, { line: 0.7 }); k.cyl(0.02, 0.02, 0.16, '#5b7a3a', 0, 0.1, 0); }

// Beds lie along z. His feet are at the front.
const bed = (k, frame, cover, legs = 0.2) => { k.box(0.95, 0.16, 2.1, frame, 0, legs, 0); k.box(0.85, 0.14, 2, white, 0, legs + 0.16, 0); k.box(0.6, 0.12, 0.35, white, 0, legs + 0.28, -0.78); for (const x of [-0.4, 0.4]) for (const z of [-0.95, 0.95]) k.cyl(0.05, 0.05, legs, frame, x, 0, z); k.box(0.98, 0.1, 0.45, cover, 0, legs + 0.24, 0.78); };
export function bedStraw(k, r) { k.box(0.95, 0.22, 2, straw, 0, 0, 0); for (let i = 0; i < 16; i++) k.box(0.04, 0.03, 0.4, '#b98f3a', -0.42 + r() * 0.84, 0.21, -0.85 + r() * 1.7, { ry: r() * 3, line: 0 }); k.ball(0.28, '#8d5a34', 0, 0.26, -0.75, { flat: 0.4 }); }
export function bedWood(k) { bed(k, darkWood, '#a33b52'); k.box(1, 0.75, 0.1, darkWood, 0, 0, -1.05); }
export function bedBrass(k) { bed(k, gold, '#4a6fa5'); for (const [z, h] of [[-1.05, 0.95], [1.05, 0.6]]) { for (let i = 0; i < 5; i++) k.cyl(0.03, 0.03, h, gold, -0.42 + i * 0.21, 0, z, { line: 0.6 }); k.box(0.95, 0.06, 0.06, gold, 0, h, z); } }
export function bedFuton(k) { k.box(0.95, 0.16, 2.1, '#dfe7ec', 0, 0, 0); k.box(0.6, 0.12, 0.35, white, 0, 0.16, -0.78); k.box(0.98, 0.1, 0.5, '#7fc4a0', 0, 0.14, 0.78); }
export { blanket };

// ---------- What he makes for the big hand, and against it ----------

// A hand that points up, from the wrist
function handUp(k, color, y, size = 1) {
  const at = (points, sizes) => {
    k.add(tube(points.map(([a, b, c]) => [a * size, y + b * size, c * size]), sizes.map((each) => each * size), 18, 0.8), color);
    const [a, b, c] = points.at(-1); // a round end
    k.add(orb(sizes.at(-1) * size, 1, 0.8, 0.8), color, a * size, y + b * size, c * size, { line: 0.8 });
  };
  at([[0, 0, 0], [0, 0.2, 0], [0.02, 0.5, 0], [0.01, 0.78, 0], [0, 0.86, 0]], [0.2, 0.22, 0.36, 0.33, 0.16]);
  for (const [x, high, lean] of [[-0.24, 0.5, -0.09], [-0.08, 0.62, -0.02], [0.09, 0.58, 0.03], [0.25, 0.42, 0.1]]) at([[x, 0.72, 0], [x + lean * 0.5, 0.72 + high * 0.5, 0.02], [x + lean, 0.72 + high, 0.03]], [0.095, 0.1, 0.088]);
  at([[-0.24, 0.34, 0.02], [-0.44, 0.5, 0.05], [-0.55, 0.72, 0.07]], [0.12, 0.115, 0.095]);
}
// For the menu
export function bigHand(k) { handUp(k, white, 0, 1); k.cyl(0.26, 0.3, 0.26, '#d9483b', 0, -0.2, 0, { seg: 20 }); }
export function stopwatch(k) {
  k.cyl(0.6, 0.6, 0.2, '#d9483b', 0, 0, 0, { rx: Math.PI / 2, seg: 28 }); k.cyl(0.48, 0.48, 0.06, white, 0, 0, 0.2, { rx: Math.PI / 2, seg: 28, line: 0.5 });
  k.cyl(0.1, 0.1, 0.16, dark, 0, 0.6, 0.1); k.cyl(0.18, 0.18, 0.12, '#d9483b', 0, 0.76, 0.1);
  k.box(0.07, 0.36, 0.04, dark, 0, 0, 0.28, { line: 0 }); k.box(0.27, 0.07, 0.04, dark, 0.12, -0.035, 0.28, { line: 0 }); k.ball(0.06, dark, 0, 0, 0.29, { line: 0 });
}
export function handStatue(k) {
  k.box(1.5, 0.2, 1.3, darkStone); k.box(1.15, 0.5, 0.95, stone, 0, 0.2, 0); k.box(0.62, 0.2, 0.05, gold, 0, 0.36, 0.49);
  handUp(k, '#fff3dc', 0.7, 1.25);
  k.ring(0.27, 0.06, '#d9483b', 0, 0.8, 0, { rx: Math.PI / 2 });
  for (const [x, z, color] of [[-0.62, 0.52, pink], [0.62, 0.52, '#ffd23f'], [-0.45, 0.6, '#ffd23f'], [0.46, 0.6, '#ff8a5c']]) { k.cyl(0.02, 0.02, 0.18, '#5fae48', x, 0.2, z, { line: 0.5 }); k.ball(0.085, color, x, 0.42, z, { line: 0.7 }); }
}
// He painted it himself. It is very clear.
export function noHands(k) {
  k.box(0.13, 1.1, 0.13, darkWood); k.box(1.5, 1.45, 0.12, wood, 0, 0.75, 0); k.box(1.32, 1.27, 0.03, '#fff3dc', 0, 0.84, 0.065, { line: 0 });
  k.add(tube([[0, 0, 0], [0, 0.12, 0], [0.01, 0.3, 0], [0, 0.42, 0]], [0.1, 0.13, 0.19, 0.12], 14), '#2f2a33', 0, 1.13, 0.1, { line: 0, sz: 1 });
  for (const [x, high, lean] of [[-0.12, 0.27, -0.05], [-0.04, 0.33, -0.01], [0.05, 0.31, 0.02], [0.13, 0.23, 0.06]]) k.add(tube([[x, 0.36, 0], [x + lean, 0.36 + high, 0]], [0.05, 0.045], 8), '#2f2a33', 0, 1.13, 0.1, { line: 0 });
  k.add(tube([[-0.1, 0.2, 0], [-0.24, 0.32, 0], [-0.29, 0.44, 0]], [0.06, 0.055, 0.045], 10), '#2f2a33', 0, 1.13, 0.1, { line: 0 });
  k.ring(0.52, 0.055, '#e8402f', 0, 1.47, 0.24, { line: 0.5 });
  k.box(1.0, 0.1, 0.06, '#e8402f', 0, 1.42, 0.25, { rz: -0.785, line: 0.5 });
}
export function woodenHand(k) { k.cyl(0.24, 0.28, 0.1, darkWood); handUp(k, '#d9a566', 0.08, 0.62); }
export function bittenCookie(k) { // he saved you some
  k.cyl(0.36, 0.3, 0.06, white, 0, 0, 0, { seg: 24 }); k.add(new CylinderGeometry(0.29, 0.29, 0.1, 20, 1, false, Math.PI / 2, Math.PI), '#d39a55', 0, 0.11, 0); k.box(0.58, 0.1, 0.02, '#e8b878', 0, 0.06, 0, { line: 0.6 });
  for (const [x, z] of [[-0.15, -0.07], [0.02, -0.19], [0.14, -0.08], [-0.01, -0.06]]) k.ball(0.04, darkWood, x, 0.165, z, { line: 0.4 });
  for (const [x, z] of [[-0.14, 0.12], [0.06, 0.17], [0.17, 0.1], [-0.03, 0.09]]) k.ball(0.025, '#d39a55', x, 0.08, z, { line: 0.4 }); // the other half
}
export function medal(k) { k.box(0.5, 0.06, 0.34, '#7a4a2c', 0, 0, 0); for (const [x, color] of [[-0.09, '#d9483b'], [0.09, '#3f7fd0']]) k.box(0.15, 0.42, 0.03, color, x, 0.42, 0, { rz: x * 3.2 }); k.cyl(0.2, 0.2, 0.06, gold, 0, 0.27, 0.05, { rx: Math.PI / 2, seg: 24 }); k.ball(0.07, '#fff3b0', 0, 0.27, 0.1, { flat: 0.6, line: 0 }); }
export function pot(k) { potHat({ add: (shape, color, x = 0, y = 0, z = 0, options) => k.add(shape.translate(x, y - 0.2, z), color, 0, 0, 0, options) }); }

export function fishingRod(k) { k.cyl(0.015, 0.035, 1.5, '#a8703f', 0.24, 0.9, 0.4, { rx: 0.9, line: 0.6 }); k.box(0.012, 2.3, 0.012, white, 0.24, -0.45, 1.57, { line: 0.25 }); k.ball(0.07, '#e8402f', 0.24, -0.45, 1.57); }
export function easel(k) {
  k.step(() => { for (const x of [-0.35, 0.35]) k.cyl(0.035, 0.045, 1.65, wood, x, 0, 0); k.box(0.95, 0.07, 0.14, wood, 0, 0.6, 0.04); k.box(0.95, 0.85, 0.06, white, 0, 0.67, 0.05); });
  // The dog, as he sees it
  k.step(() => k.box(0.85, 0.3, 0.02, '#8fca62', 0, 0.71, 0.085, { line: 0 }));
  k.step(() => k.box(0.85, 0.42, 0.02, '#a9d8f0', 0, 1.01, 0.085, { line: 0 }));
  k.step(() => k.box(0.4, 0.22, 0.03, '#c98a4a', -0.05, 0.93, 0.09, { line: 0.3 }));
  k.step(() => k.box(0.22, 0.22, 0.03, '#c98a4a', 0.2, 1.08, 0.09, { line: 0.3 }));
  k.step(() => { for (const x of [-0.2, -0.1, 0.03, 0.12, 0.2]) k.box(0.04, 0.17, 0.03, '#c98a4a', x, 0.78, 0.09, { line: 0 }); });
  k.step(() => { for (const x of [0.16, 0.25]) k.ball(0.025, dark, x, 1.21, 0.12, { line: 0 }); k.ball(0.06, gold, -0.32, 1.33, 0.1, { line: 0 }); });
}
export function drum(k) { k.cyl(0.4, 0.3, 0.5, '#a8553a'); k.cyl(0.41, 0.41, 0.06, '#f1ead8', 0, 0.49, 0); around(8, 0.36, (x, z) => k.box(0.04, 0.4, 0.04, '#f1ead8', x, 0.05, z, { line: 0 })); }
export function chess(k) { k.cyl(0.07, 0.12, 0.5, darkWood); k.box(0.8, 0.07, 0.8, darkWood, 0, 0.5, 0); for (let i = 0; i < 16; i++) if ((i + Math.floor(i / 4)) % 2) k.box(0.17, 0.02, 0.17, white, -0.27 + (i % 4) * 0.18, 0.57, -0.27 + Math.floor(i / 4) * 0.18, { line: 0 }); for (const [x, z, c] of [[-0.27, -0.27, dark], [0.09, -0.27, dark], [0.27, -0.1, dark], [-0.09, 0.27, white], [0.27, 0.27, white], [-0.27, 0.1, white]]) { k.cone(0.07, 0.2, c, x, 0.58, z); k.ball(0.05, c, x, 0.79, z); } }
export function stoneStack(k) { for (const [i, size] of [0.36, 0.31, 0.27, 0.22, 0.18, 0.14].entries()) k.ball(size, i % 2 ? darkStone : stone, (i % 2 ? 0.04 : -0.03), 0.14 + i * 0.24, 0, { flat: 0.55 }); }

// A field that isn't ready yet: the ground, and what grows on it

// What he is thinking about when he is hungry
export function thought(k) { k.ball(0.5, white, 0, 0, 0, { flat: 0.8 }); k.ball(0.32, white, -0.42, -0.05, 0); k.ball(0.32, white, 0.42, -0.05, 0); k.ball(0.12, white, 0.15, -0.55, 0); k.ball(0.07, white, 0.05, -0.76, 0); }

// ---------- What he builds instead, if you tell him to ----------

export function swing(k) {
  for (const x of [-0.75, 0.75]) k.step(() => { for (const lean of [-0.28, 0.28]) k.cyl(0.07, 0.09, 1.85, darkWood, x, 0, lean * 1.6, { rx: -lean }); });
  k.add(bar(1.9, 0.14), wood, 0, 1.8, 0);
  k.move((p) => { for (const x of [-0.28, 0.28]) p.cyl(0.025, 0.025, 1.35, hide, x, -1.35, 0, { seg: 6, line: 0.6 }); p.box(0.75, 0.08, 0.3, wood, 0, -1.42, 0); }, 0, 1.8, 0, (o, t) => { o.rotation.x = Math.sin(t * 1.9) * 0.55; });
  k.step(() => { k.ball(0.13, red, -0.95, 1.8, 0); k.ball(0.13, red, 0.95, 1.8, 0); });
}
export function smoothPyramid(k) {
  k.box(2.1, 0.12, 2.1, '#d9b877');
  for (let i = 0; i < 5; i++) k.add(pyramid(0.98 - i * 0.175, 0.42, 0.805 - i * 0.175), i % 2 ? '#e8cb8b' : '#e0bf7c', 0, 0.12 + i * 0.42, 0);
  k.add(pyramid(0.14, 0.32), gold, 0, 2.22, 0, { glow: 1 });
  k.step(() => { k.box(0.5, 0.62, 0.3, '#c9a667', 0, 0.1, 0.92); k.box(0.3, 0.45, 0.06, dark, 0, 0.1, 1.08); });
}
export function geese(k, _r, radius) {
  for (let part = 0; part < 12; part++) k.step(() => {
    for (let i = 0; i < 2; i++) {
      const a = ((part * 2 + i + 0.5) / 24) * TAU;
      goose(k, Math.sin(a) * radius, Math.cos(a) * radius, a); // looking outwards, of course
    }
  });
}
export function chocolateWorks(k, r) {
  const choc = '#6b3f2a', milk = '#9a6240', icing = '#f3e3c4';
  k.box(1.9, 0.65, 1.5, choc); k.box(1.9, 0.65, 1.5, milk, 0, 0.65, 0);
  k.step(() => { for (const x of [-0.63, 0, 0.63]) for (const y of [0.12, 0.77]) k.box(0.5, 0.42, 0.06, y > 0.5 ? choc : milk, x, y, 0.76); });
  k.box(2, 0.16, 1.6, icing, 0, 1.3, 0); k.step(() => { for (const [x, h] of [[-0.75, 0.3], [-0.35, 0.18], [0.1, 0.34], [0.5, 0.2], [0.82, 0.28]]) k.cyl(0.11, 0.07, h, icing, x, 1.32 - h, 0.78, { seg: 8 }); });
  for (const [i, x] of [-0.55, 0.5].entries()) { k.step(() => { for (let b = 0; b < 6; b++) k.cyl(0.19, 0.19, 0.27, b % 2 ? white : red, x, 1.46 + b * 0.27, -0.4); k.ring(0.17, 0.06, gold, x, 3.1, -0.4, { rx: Math.PI / 2 }); }); smoke(k, x, 3.3, -0.4, i * 0.17); }
  k.step(() => k.windows(1.9, 1.5, 0.75, 1, 3, r, { height: 0.2 }));
}
export function giantLamp(k) {
  k.cyl(0.85, 0.98, 0.35, '#2f6f63', 0, 0, 0, { seg: 24 }); k.step(() => { k.box(0.34, 0.5, 0.08, darkWood, 0, 0, 0.94); });
  k.cyl(0.12, 0.12, 2, gold, 0, 0.3, -0.3, { rx: -0.18 }); k.ball(0.22, gold, 0, 2.25, -0.65);
  k.cyl(0.1, 0.1, 1.7, gold, 0, 2.25, -0.65, { rx: 0.45 }); k.ball(0.2, gold, 0, 3.8, 0.1);
  k.step(() => k.cyl(0.25, 0.85, 0.9, '#2f6f63', 0, 3.05, 0.35, { rx: -0.25, seg: 20 }));
  k.step(() => k.ball(0.34, '#fff1b8', 0, 3.05, 0.42, { glow: 2, line: 0.5 }));
}
export function giantToaster(k) {
  for (const x of [-0.7, 0.7]) k.step(() => { for (const z of [-0.4, 0.4]) k.cyl(0.13, 0.13, 0.15, dark, x, 0, z); });
  k.box(1.9, 0.5, 1.3, mint, 0, 0.15, 0); k.box(1.9, 0.9, 1.3, '#dfe6ea', 0, 0.65, 0); k.box(1.7, 0.18, 1.1, mint, 0, 1.55, 0);
  k.step(() => { for (const z of [-0.25, 0.25]) k.box(1.35, 0.05, 0.24, dark, 0, 1.72, z); });
  k.step(() => { k.box(0.12, 0.3, 0.3, red, 0.98, 0.95, 0); k.cyl(0.14, 0.14, 0.1, red, -0.55, 0.8, 0.65, { rx: Math.PI / 2 }); });
  k.step(() => { for (const x of [-0.15, 0.2, 0.55]) k.box(0.22, 0.26, 0.05, glass, x, 0.85, 0.65, { glow: 1, line: 0.6 }); k.box(0.4, 0.42, 0.06, dark, 0, 0.15, 0.65); });
  for (const [i, z] of [-0.25, 0.25].entries()) k.move((p) => { p.box(1, 0.8, 0.16, '#e9b56b', 0, 0, 0); p.box(0.85, 0.66, 0.18, '#f7dca6', 0, 0.06, 0, { line: 0 }); p.box(0.16, 0.16, 0.2, '#ffe27a', 0.1, 0.35, 0, { line: 0.4 }); }, 0, 1.4, z, (o, t) => { const up = Math.max(0, Math.sin(t * 0.8 + i * 0.35)); o.position.y = 1.15 + up ** 0.4 * 1.05; });
}
export function giantJoystick(k) {
  k.box(1.95, 0.75, 1.7, black); k.step(() => k.box(1.97, 0.1, 1.72, '#ff9a4d', 0, 0.55, 0, { glow: 2, line: 0 }));
  k.cyl(0.55, 0.65, 0.25, '#474a5e', -0.35, 0.75, -0.1);
  k.step(() => { k.cyl(0.24, 0.24, 0.16, red, 0.62, 0.75, 0.4, { glow: 1 }); k.cyl(0.24, 0.24, 0.16, neon, 0.62, 0.75, -0.25, { glow: 1 }); });
  k.step(() => { k.box(0.36, 0.42, 0.06, neon, 0, 0, 0.86, { glow: 1 }); });
  k.move((p) => { p.cyl(0.11, 0.14, 2.2, steel, 0, 0, 0); p.ball(0.52, red, 0, 2.5, 0); p.ball(0.13, white, -0.2, 2.72, 0.36, { line: 0 }); }, -0.35, 0.95, -0.1, (o, t) => { o.rotation.set(Math.sin(t * 1.3) * 0.16, 0, Math.sin(t * 0.9) * 0.22); });
}
export function moonCatapult(k) {
  k.box(1.6, 0.2, 1.9, '#59607a'); k.step(() => { for (const x of [-0.78, 0.78]) for (const z of [-0.6, 0.6]) k.add(new CylinderGeometry(0.33, 0.33, 0.16, 16).rotateZ(Math.PI / 2), '#e8763a', x, 0.33, z); });
  for (const x of [-0.55, 0.55]) k.step(() => { for (const lean of [-0.42, 0.42]) k.cyl(0.08, 0.09, 1.9, white, x, 0.2, lean * 1.7, { rx: -lean * 0.95 }); });
  k.add(bar(1.4, 0.18), neon, 0, 1.95, 0, { glow: 1 }); k.step(() => k.box(0.5, 0.45, 0.4, '#e8763a', 0, 0.2, 0.7));
  k.step(() => { k.add(disc(0.3), white, 0, 1.45, 0.82); k.add(disc(0.16), red, 0, 1.45, 0.88); });
  k.move((p) => { p.box(0.16, 3.2, 0.16, steel, 0, -0.8, 0); p.box(0.55, 0.55, 0.4, dark, 0, -1.05, 0); p.cyl(0.45, 0.2, 0.3, '#e8763a', 0, 2.35, 0); p.ball(0.3, stone, 0, 2.75, 0); }, 0, 1.95, 0, (o, t) => { const u = (t * 0.22) % 1; o.rotation.x = u < 0.08 ? -1 + (u / 0.08) * 1.5 : u < 0.2 ? 0.5 : 0.5 - ((u - 0.2) / 0.8) * 1.5; });
}

// ---------- Only for the album ----------

export function groundPatch(k) { k.cyl(0.9, 0.8, 0.35, '#a8713f', 0, 0, 0, { seg: 20 }); k.cyl(0.92, 0.92, 0.12, '#8fca62', 0, 0.35, 0, { seg: 20 }); for (const [x, z] of [[-0.4, 0.2], [0.3, 0.4], [0.2, -0.3]]) for (const lean of [-0.08, 0.08]) k.cone(0.06, 0.3, '#5f9e45', x + lean, 0.46, z, { seg: 5 }); }
export function snowCloud(k) { puffs(k, '#dbe9f3'); for (let i = 0; i < 9; i++) k.ball(0.1, white, -0.75 + (i % 5) * 0.38, -0.75 - Math.floor(i / 5) * 0.4 - (i % 2) * 0.15, 0.2, { line: 0.6 }); }

// ---------- A few shapes the kit doesn't have ----------

const disc = (radius, depth = 0.08) => new CylinderGeometry(radius, radius, depth, 20).rotateX(Math.PI / 2);
const pyramid = (half, height, top = 0) => new CylinderGeometry(top * Math.SQRT2, half * Math.SQRT2, height, 4).rotateY(Math.PI / 4).translate(0, height / 2, 0);
const bar = (length, width) => new BoxGeometry(length, width, width);
const diamond = (radius) => new OctahedronGeometry(radius);

// ---------- One big moment for every age in the middle (moments.js) ----------

export function roundWheel(k) { // the good one
  k.add(new TorusGeometry(0.53, 0.09, 10, 36), wood); k.add(new CylinderGeometry(0.625, 0.625, 0.13, 36, 1, true), darkWood, 0, 0, 0, { rx: Math.PI / 2, line: 0.6 });
  for (let i = 0; i < 4; i++) k.add(new BoxGeometry(1.02, 0.085, 0.085), '#c08a58', 0, 0, 0, { rz: (i / 4) * Math.PI, line: 0.6 });
  k.add(new CylinderGeometry(0.15, 0.15, 0.3, 20), darkWood, 0, 0, 0, { rx: Math.PI / 2 }); k.add(new CylinderGeometry(0.075, 0.075, 0.36, 14), gold, 0, 0, 0, { rx: Math.PI / 2, line: 0.6 });
}
export function cauldron(k) {
  k.ball(0.68, black, 0, 0.62, 0, { flat: 0.82 }); k.ring(0.6, 0.07, '#3c4152', 0, 0.96, 0, { rx: Math.PI / 2 }); k.cyl(0.55, 0.55, 0.05, '#c96f4a', 0, 0.95, 0, { seg: 20, line: 0 });
  for (const x of [-0.72, 0.72]) k.ring(0.13, 0.04, steel, x, 0.75, 0, { ry: Math.PI / 2 });
  for (const [x, z, ry] of [[-0.3, 0.45, 0.5], [0.3, 0.45, -0.5], [0, 0.6, 1.57]]) k.box(0.7, 0.13, 0.13, darkWood, x, 0, z, { ry });
  for (const x of [-0.25, 0.02, 0.28]) k.cone(0.13, 0.36, '#ff8a2a', x, 0.08, 0.5, { glow: 2 });
}
export function potLid(k) { k.ball(0.62, steel, 0, 0, 0, { flat: 0.36 }); k.ring(0.6, 0.05, '#6b7580', 0, 0, 0, { rx: Math.PI / 2 }); k.ball(0.12, '#6b7580', 0, 0.28, 0); }
export function steamPuff(k) { k.ball(0.26, white, 0, 0, 0, { line: 0.7 }); k.ball(0.19, white, 0.2, 0.08, 0, { line: 0.7 }); k.ball(0.17, white, -0.19, 0.05, 0.03, { line: 0.7 }); }
export function turnipLeaves(k) {
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU, out = i % 2 ? 0.55 : 0.38, high = i % 2 ? 1.25 : 1.7;
    k.add(tube([[0, 0, 0], [Math.sin(a) * out * 0.35, high * 0.45, Math.cos(a) * out * 0.35], [Math.sin(a) * out * 0.8, high * 0.85, Math.cos(a) * out * 0.8], [Math.sin(a) * out * 1.3, high, Math.cos(a) * out * 1.3]], [0.05, 0.1, 0.24, 0.05], 14), i % 2 ? '#70ae4f' : '#4d8c47');
  }
}
export function tinyTurnip(k) { k.ball(0.13, '#f7f5ee', 0, -0.09, 0); k.ball(0.115, '#b0579a', 0, -0.045, 0, { line: 0.6 }); k.cone(0.03, 0.14, '#f7f5ee', 0, -0.33, 0, { rx: 0 }); for (const x of [-0.045, 0.045]) k.ball(0.018, dark, x, -0.1, 0.13, { line: 0 }); }
export function mound(k) { k.ball(0.62, '#84552f', 0, 0, 0, { flat: 0.3 }); for (const [x, z] of [[0.5, 0.3], [-0.55, 0.2], [0.1, 0.62]]) k.ball(0.13, '#a8713f', x, 0.04, z); }
export function giantTurnip(k) { mound(k); turnipLeaves(k); }
const onStick = (k, color, top) => { k.add(new CylinderGeometry(0.025, 0.025, 0.75, 7), darkWood, 0.3, 0.05, 0, { rz: -1.2 }); k.cyl(0.13, 0.13, 0.22, color, 0.66, 0.08, 0, { seg: 14 }); k.cyl(0.115, 0.115, 0.03, top, 0.66, 0.3, 0, { seg: 14, line: 0.4 }); };
export function marshmallow(k) { onStick(k, white, '#fffef6'); }
export function toasted(k) { onStick(k, '#c98b4a', '#8a5a36'); }
export function teaCup(k) { k.cyl(0.4, 0.4, 0.04, white, 0, 0, 0, { seg: 18 }); k.cyl(0.27, 0.17, 0.3, white, 0, 0.05, 0, { seg: 18 }); k.cyl(0.23, 0.23, 0.02, '#a8602f', 0, 0.345, 0, { seg: 16, line: 0 }); k.ring(0.1, 0.03, white, 0.3, 0.21, 0); }
export function giantEgg(k) { k.ball(0.5, '#fff4e2', 0, 0, 0, { flat: 1.22 }); }
export function bigBurger(k) {
  k.cyl(0.62, 0.56, 0.2, '#d9954a', 0, 0, 0, { seg: 20 }); k.cyl(0.68, 0.68, 0.16, '#6b3b26', 0, 0.2, 0, { seg: 20 }); k.box(1.02, 0.05, 1.02, gold, 0, 0.36, 0, { ry: 0.4 }); k.cyl(0.72, 0.66, 0.08, '#70ae4f', 0, 0.41, 0, { seg: 12 });
  k.ball(0.64, '#d9954a', 0, 0.5, 0, { flat: 0.62 }); for (const [x, z] of [[0, 0.1], [0.3, 0.2], [-0.28, 0.15], [0.12, -0.25], [-0.15, 0.38]]) k.ball(0.05, cream, x, 0.5 + 0.62 * Math.sqrt(0.41 - x * x - z * z), z, { line: 0, flat: 0.6 });
}
export const DISCO = ['#ff4fa3', '#3ff0e0', '#ffd23f', '#7dff6b', '#a66bff', '#ff8a2a'];
export function discoBall(k) {
  k.cyl(0.03, 0.03, 5, dark, 0, 0.7, 0, { line: 0.4 }); k.ball(0.75, '#8d99a6', 0, 0, 0); k.cyl(0.14, 0.18, 0.14, dark, 0, 0.7, 0);
  for (let row = -3; row <= 3; row++) { const y = Math.sin(row * 0.36) * 0.77, out = Math.cos(row * 0.36) * 0.77, many = Math.max(6, Math.round(out * 17)); around(many, out, (x, z, a, i) => k.add(new BoxGeometry(0.2, 0.2, 0.03), ['#ffffff', '#cfe8ff', '#ffd6ef', '#b8c4d6'][(i * 7 + row + 9) % 4], x, y, z, { ry: a, glow: (i + row) % 3 ? 0 : 2, line: 0 })); }
}
export function discoLight(k, _r, i) { k.cyl(0.55, 0.55, 0.02, DISCO[i ?? 0], 0, 0, 0, { seg: 22, glow: 2, line: 0 }); }
// Big enough for the hard hat underneath
export function afro(k) { k.ball(0.8, '#3a241c', 0, 0.12, -0.16, { flat: 0.86 }); for (let i = 0; i < 20; i++) { const up = 1 - (i / 19) * 1.15, out = Math.sqrt(Math.max(0, 1 - up * up)), a = i * 2.4; k.ball(0.26, '#3a241c', Math.sin(a) * out * 0.72, 0.14 + up * 0.6, Math.cos(a) * out * 0.72 - 0.18, { line: 0.6 }); } for (const x of [-0.08, 0, 0.08]) k.box(0.03, 0.24, 0.04, '#ffd23f', 0.66 + x * 0.7, 0.62 - x * 0.7, -0.05, { rz: -0.75, line: 0.4 }); k.box(0.3, 0.09, 0.06, '#ffd23f', 0.8, 0.76, -0.05, { rz: -0.75, line: 0.4 }); }
// Our own little monsters, drawn on squared paper
// Two ducks from an arcade game that nobody ever made: # = feathers, x = eye, o = beak and feet
const DUCKS = [
  ['..###....', '.#x###...', 'oo####...', '..###...#', '.########', '.#######.', '..#####..', '...o.o...'],
  ['..###....', '.#x###...', 'oo####..#', '..###..##', '.########', '.#######.', '..#####..', '..o...o..'],
];
export function pixelDuck(k, _r, copy) {
  const i = (copy ?? 0) % 2, size = 0.092, paint = { '#': i ? '#ffd25e' : '#fff3d0', x: '#2b2a33', o: '#ff9a4d' };
  DUCKS[i].forEach((row, y) => {
    for (let from = 0; from < row.length; from++) {
      const color = paint[row[from]];
      if (!color) continue;
      let to = from;
      while (row[to + 1] === row[from]) to++;
      k.box((to - from + 1) * size, size, size, color, ((from + to) / 2 - (row.length - 1) / 2) * size, (DUCKS[i].length / 2 - y - 1) * size, 0, { glow: 2, line: 0.7 });
      from = to;
    }
  });
}
export function insertCoin(k) {
  k.add(disc(0.2, 0.05), gold, 0, 0, 0, { glow: 1, line: 0 }); k.add(new TorusGeometry(0.19, 0.026, 8, 30), '#e0a02a', 0, 0, 0, { glow: 1 });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.add(new BoxGeometry(0.052, 0.13, 0.02), '#fff1b8', Math.sin((i / 5) * TAU) * 0.055, Math.cos((i / 5) * TAU) * 0.055, s * 0.026, { rz: (-i / 5) * TAU, line: 0, glow: 1 }); // a star
}
export function parcel(k) { k.box(1.3, 1.15, 1.2, '#c9965f', 0, 0, 0); k.box(0.24, 1.17, 1.22, '#e8d2a4', 0, 0, 0, { line: 0 }); k.box(0.42, 0.26, 0.03, white, 0.36, 0.62, 0.6, { line: 0.4 }); for (const y of [0.2, 0.3]) k.box(0.3, 0.05, 0.02, dark, -0.4, y, 0.61, { line: 0 }); }
