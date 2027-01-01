// What he puts out for autumn and for the holidays.
import { CylinderGeometry, TorusGeometry } from './three.module.js';
import { orb, roughOrb, roughTube as tube, sheet, spot } from './sculpt.js';
import { cutout, outline } from './things.js';
import { skin } from './props.js';

const { sin, cos, PI, abs, exp } = Math;
const TAU = PI * 2, SIDES = [-1, 1];
const wood = '#a8703f', darkWood = '#7a4b2a', gold = '#f2b632', red = '#d9483b', white = '#f7f5ee', steel = '#8d99a6', lacquer = '#8f3a2c';
const flat = { line: 0 }, thin = { line: 0.5 };

const star = (r, points = 5, inner = 0.45) => outline(Array.from({ length: points * 2 }, (_, i) => { const a = (i / points) * PI, d = i % 2 ? r * inner : r; return [sin(a) * d, cos(a) * d]; }));

// A heap of leaves, and the rake that gave up
export function leafPile(k, random) {
  const leaf = () => cutout(outline([[0, -0.15], [0.12, -0.08, 0.1, 0.02], [0.08, 0.1, 0, 0.17], [-0.08, 0.1, -0.1, 0.02], [-0.12, -0.08, 0, -0.15]]), 0.022, 0.008).rotateX(-PI / 2);
  const colors = ['#d9622b', '#e89a2f', '#c94a2e', '#edbb45', '#b8572c'];
  k.add(roughOrb(0.52, 1.1, 0.68, 1), '#c96a2c', 0, 0.02, 0, { line: 0.5 });
  for (let i = 0; i < 46; i++) {
    const a = i * 2.399, t = Math.sqrt((i + 0.5) / 46) * 1.5, out = sin(t), up = cos(t); // from the top of the heap down to its foot
    k.add(leaf().rotateY(random() * TAU), colors[i % 5], sin(a) * out * 0.58, 0.03 + up * 0.37, cos(a) * out * 0.53, { rx: t * 0.72 + (random() - 0.5) * 0.5, ry: a, line: 0.4 });
  }
  for (const [x, z] of [[-0.72, 0.3], [0.3, 0.74], [0.78, -0.12], [-0.45, -0.66]]) k.add(leaf().rotateY(random() * TAU), colors[Math.floor(random() * 5)], x, 0.02, z, { line: 0.4 });
  k.add(tube([[0.66, 0, 0.1], [0.6, 0.6, 0.06], [0.54, 1.22, 0.02]], [0.03, 0.028, 0.026], 8), wood, 0, 0, 0, thin);
  k.add(tube([[0.34, 1.24, 0.02], [0.54, 1.27, 0.02], [0.74, 1.24, 0.02]], [0.024, 0.03, 0.024], 7), steel, 0, 0, 0, thin);
  for (let i = 0; i < 6; i++) { const x = 0.35 + i * 0.076; k.add(tube([[x, 1.25, 0.02], [x, 1.36, 0.02], [x, 1.4, 0.08]], [0.012, 0.012, 0.007], 5), steel, 0, 0, 0, { line: 0.3 }); }
}

const bulbs = ['#ff5c5c', '#ffd23f', '#5ac8ff', '#ff9a4a'];
export function christmasTree(k) {
  k.cyl(0.09, 0.13, 0.32, darkWood, 0, 0, 0, { line: 0.7 });
  const tiers = [[0.72, 0.24, 0.72], [0.57, 0.62, 0.66], [0.42, 0.99, 0.6], [0.27, 1.34, 0.5]];
  const wave = (a, i) => sin(a * 9 + i * 1.7);
  tiers.forEach(([r, y, h], i) => {
    const skirt = (a, b, out) => { const wide = r * Math.max(0, 1 - b) ** 0.85 * (1 + 0.08 * (1 - b) * wave(a, i)); return out.set(sin(a) * wide, b * h - 0.05 * (1 - b) * wave(a, i), cos(a) * wide); };
    k.add(sheet(skirt, 54, 6, (u, v) => [u * TAU, v * 0.9999, 0]), i % 2 ? '#3a8a52' : '#2f7d4a', 0, y, 0, { line: i ? 0.5 : 0.9 });
    // A golden chain, hanging in bows round every tier
    const chain = Array.from({ length: 25 }, (_, j) => { const a = (j / 24) * TAU, b = 0.3 - 0.07 * abs(sin(a * 2.5 + i)); return [sin(a) * r * (1 - b) ** 0.85 * 1.05, y + b * h, cos(a) * r * (1 - b) ** 0.85 * 1.05]; });
    for (const [x, up, z] of chain) k.add(roughOrb(0.02), gold, x, up, z, flat);
  });
  k.add(cutout(star(0.2), 0.07, 0.015), '#ffd23f', 0, 1.95, 0, { glow: 2, line: 0.7 });
  for (const half of [0, 1]) k.move((p) => {
    tiers.forEach(([r, y], i) => { const many = 9 - i * 2; for (let j = 0; j < many; j++) if ((i + j) % 2 === half) { const a = (j / many) * TAU + i * 0.5; p.add(roughOrb(0.052), bulbs[(j + i) % 4], sin(a) * r * 1.0, y + 0.01, cos(a) * r * 1.0, { glow: 2, line: 0.4 }); } });
  }, 0, 0, 0, (o, t) => { o.scale.setScalar(Math.floor(t * 1.4) % 2 === half ? 1.015 : 0.98); });
  for (const [x, z, color, s, ry] of [[-0.52, 0.5, red, 1, 0.3], [0.46, 0.56, '#4a7fb5', 0.85, -0.25], [-0.03, 0.8, '#e9e2d2', 0.75, 0.1]]) {
    k.box(0.28 * s, 0.24 * s, 0.28 * s, color, x, 0, z, { ry, line: 0.7 }); for (const [w, d] of [[0.29, 0.06], [0.06, 0.29]]) k.box(w * s, 0.247 * s, d * s, gold, x, 0, z, { ry, line: 0 });
    for (const side of SIDES) k.add(new TorusGeometry(0.045 * s, 0.016 * s, 6, 12), gold, x + side * 0.045 * s, 0.28 * s, z, { ry: ry + side * 0.5, line: 0.3 });
  }
}

// Ribs, a dent in the top, and a light inside
export function pumpkins(k) {
  for (const [x, z, size, turn] of [[0, 0, 0.44, 0], [-0.56, 0.34, 0.25, -0.25], [0.52, 0.38, 0.3, 0.25]]) {
    const body = (a, b, out) => { const far = size * (0.9 + 0.12 * abs(cos(a * 5)) ** 0.7 * cos(b)); return out.set(sin(a + turn) * cos(b) * far, sin(b) * far * 0.8 - size * 0.16 * (b > 0 ? 1 : 0) * exp(-(cos(b) ** 2) * 9), cos(a + turn) * cos(b) * far); };
    const y = size * 0.66;
    k.add(skin(body, 50, 18), '#dd7a2c', x, y, z, { line: 0.8 });
    k.add(tube([[0, 0, 0], [0.01, size * 0.2, 0], [size * 0.14, size * 0.34, 0.01]], [size * 0.13, size * 0.085, size * 0.07], 8), '#5c7a3c', x, y + size * 0.6, z, thin);
    for (const side of SIDES) k.add(spot(body, side * 0.37, 0.24, 0.17, 0.19, 0.012, { power: 1.15 }), '#ffd84a', x, y, z, { glow: 2, line: 0 });
    k.add(spot(body, 0, -0.26, 0.52, 0.15, 0.012, { power: 1.5 }), '#ffd84a', x, y, z, { glow: 2, line: 0 });
    for (const [a, b] of [[-0.18, -0.15], [0.2, -0.15], [0.01, -0.38]]) k.add(spot(body, a, b, 0.055, 0.06, 0.02, { power: 5 }), '#dd7a2c', x, y, z, flat);
  }
}

// Lanterns on a rope between two poles
export function lanterns(k) {
  for (const x of SIDES) {
    k.add(tube([[x * 0.72, 0, 0], [x * 0.71, 0.9, 0], [x * 0.68, 1.78, 0]], [0.055, 0.045, 0.04], 9), wood, 0, 0, 0, { line: 0.7 }); k.add(roughOrb(0.06), gold, x * 0.68, 1.82, 0, thin);
    for (let i = 0; i < 4; i++) k.add(roughOrb(0.085, 1.1, 0.75, 1), i % 2 ? '#b9b4ab' : '#8f8a86', x * 0.72 + sin(i * 1.57 + 0.6) * 0.09, 0.04, cos(i * 1.57 + 0.6) * 0.09, thin);
    k.add(tube([[x * 0.69, 1.66, 0.03], [x * 0.86, 1.56, 0.05], [x * 0.82, 1.36, 0.04], [x * 0.93, 1.2, 0.06]], [0.022, 0.05, 0.05, 0.02], 7, 0.25), x > 0 ? '#4a7fb5' : '#e9c04f', 0, 0, 0, { line: 0.4 });
  }
  k.add(tube([[-0.68, 1.68, 0], [-0.33, 1.56, 0], [0, 1.52, 0], [0.33, 1.56, 0], [0.68, 1.68, 0]], [0.014, 0.014, 0.014, 0.014, 0.014], 5), '#c9a877', 0, 0, 0, { line: 0.4 });
  for (const x of [-0.33, 0, 0.33]) k.move((p) => {
    p.add(new CylinderGeometry(0.008, 0.008, 0.1, 5), darkWood, 0, -0.03, 0, flat); p.add(orb(0.165, 1, 0.92, 1), '#ff5a42', 0, -0.26, 0, { glow: 2, line: 0.6 });
    for (let i = 0; i < 4; i++) p.add(new TorusGeometry(0.1655, 0.006, 4, 26).scale(1, 0.92, 1), '#c93c2c', 0, -0.26, 0, { ry: (i / 4) * PI, line: 0 });
    for (const y of [-0.11, -0.41]) p.add(new CylinderGeometry(0.075, 0.075, 0.045, 16), gold, 0, y, 0, thin);
    for (const a of [-0.02, 0, 0.02]) p.add(tube([[a, -0.43, 0], [a * 1.6, -0.55, 0], [a * 2, -0.66, 0]], [0.012, 0.012, 0.005], 5), gold, 0, 0, 0, { line: 0.3 });
  }, x, x ? 1.56 : 1.52, 0, (o, t) => { o.rotation.z = sin(t * 1.5 + x * 4) * 0.14; });
}

// A low table with a plate of rice cakes and something warm to drink
export function riceCakes(k) {
  k.add(cutout(outline([[-0.5, -0.33], [0.5, -0.33], [0.5, 0.33], [-0.5, 0.33]]), 0.07, 0.02).rotateX(-PI / 2), lacquer, 0, 0.4, 0, { line: 0.8 }); k.box(0.86, 0.1, 0.5, '#73291f', 0, 0.27, 0, { line: 0.5 });
  for (const x of SIDES) for (const z of SIDES) k.add(tube([[x * 0.39, 0.34, z * 0.22], [x * 0.47, 0.18, z * 0.27], [x * 0.4, 0.0, z * 0.24]], [0.05, 0.042, 0.03], 8), lacquer, 0, 0, 0, { line: 0.6 });
  k.add(new CylinderGeometry(0.33, 0.24, 0.05, 28), '#d8b35c', -0.08, 0.46, 0, { line: 0.6 });
  const cake = (i, x, y, z) => { const color = ['#f7f1e3', '#eebfc4', '#bcd49a'][i % 3]; k.add(orb(0.115, 1, 0.66, 1), color, x - 0.08, y, z, { line: 0.6 }); k.add(new TorusGeometry(0.034, 0.01, 5, 14).rotateX(PI / 2), ['#c9483b', '#c9483b', '#7d9a55'][i % 3], x - 0.08, y + 0.073, z, flat); };
  for (let i = 0; i < 6; i++) cake(i, sin((i / 6) * TAU) * 0.19, 0.55, cos((i / 6) * TAU) * 0.19);
  for (let i = 0; i < 3; i++) cake(i + 1, sin((i / 3) * TAU + 0.5) * 0.105, 0.685, cos((i / 3) * TAU + 0.5) * 0.105);
  cake(0, 0, 0.815, 0);
  k.add(new CylinderGeometry(0.065, 0.045, 0.1, 18), white, 0.37, 0.49, 0.14, { line: 0.5 }); k.add(new CylinderGeometry(0.055, 0.055, 0.01, 18), '#b98a3c', 0.37, 0.538, 0.14, flat);
}
