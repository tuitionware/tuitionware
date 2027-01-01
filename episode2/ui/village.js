// Trees, fields and gardens, and a few places people stop at: a well, a fountain, a slide, a rocket.
import { CylinderGeometry, TorusGeometry } from './three.module.js';
import { roughOrb as orb, sheet, stroke, spot, roughTube as tube, tube as fineTube } from './sculpt.js';
import { cutout, outline } from './things.js';
import { ringOf, rock, skin, turned } from './props.js';
import { palm } from './choices.js';
import { antBody, krakenHead } from './creatures.js';

const { sin, cos, PI, abs, max } = Math;
const TAU = PI * 2, SIDES = [-1, 1];
const leaf = '#6fae4e', darkLeaf = '#4c8c46', soil = '#7a5a3c', darkSoil = '#5e432d', wood = '#a8703f', darkWood = '#7a4b2a', straw = '#e8c65a', stone = '#b9b4ab', darkStone = '#8f8a86', water = '#4fa8d0', foam = '#d5ecf2';
const red = '#d9483b', gold = '#f2b632', white = '#f7f5ee', steel = '#8d99a6', dark = '#3c4152', glass = '#a8d8ea', neon = '#3ff0e0', INK = '#2a1a1f';
const flat = { line: 0 }, thin = { line: 0.55 };

// ---------- Trees ----------

// Where a place on a surface is
const on = (surface, a, b, out = 1) => surface(a, b, { set: (x, y, z) => [x * out, y * out, z * out] });
// Leaves in one soft, lumpy piece
export const crown = (r, turn = 0, tall = 0.9) => (a, b, out) => {
  const far = r * (1 + 0.1 * sin(a * 4 + turn) * cos(b) * cos(b * 2.2 + turn) + 0.075 * sin(a * 3 - turn * 2 + b * 4) * cos(b) + 0.05 * sin(b * 5 + turn));
  return out.set(sin(a) * cos(b) * far, sin(b) * far * tall, cos(a) * cos(b) * far);
};
const leaves = (r, turn, tall) => skin(crown(r, turn, tall), r > 0.5 ? 30 : 22, r > 0.5 ? 18 : 13);
export function leafyTree(k, x, z, size = 1) {
  k.step(() => {
    k.add(tube([[0, 0, 0], [0.02, 0.22, 0], [-0.01, 0.5, 0]].map((each) => each.map((v) => v * size)), [0.13, 0.075, 0.065].map((v) => v * size), 9), darkWood, x, 0, z);
    k.add(leaves(0.4 * size, x * 5 + z * 3), leaf, x, 0.8 * size, z);
    k.add(leaves(0.25 * size, x * 3 + 2), darkLeaf, x + 0.24 * size, 0.62 * size, z + 0.13 * size, thin);
  });
}
// Three skirts of branches, the lowest the widest
export function firTree(k, x, z, size = 1) {
  k.step(() => {
    k.cyl(0.06 * size, 0.085 * size, 0.3 * size, darkWood, x, 0, z);
    [[0.42, 0.2, 0.5], [0.33, 0.48, 0.44], [0.22, 0.76, 0.42]].forEach(([r, y, h], i) => {
      const skirt = (a, b, out) => { const wide = r * max(0, 1 - b) ** 0.85 * (1 + 0.1 * (1 - b) * sin(a * 8 + i)); return out.set(sin(a) * wide * size, (b * h - 0.05 * (1 - b) * sin(a * 8 + i)) * size, cos(a) * wide * size); };
      k.add(sheet(skirt, 24, 4, (u, v) => [u * TAU, v * 0.9999, 0]), i % 2 ? '#70ae4f' : '#4d8c47', x, y * size, z, { line: i ? 0.6 : 1 });
    });
  });
}
export function grove(k) { leafyTree(k, -0.5, 0.35, 1.05); firTree(k, 0.45, 0.4, 1.15); leafyTree(k, 0.12, -0.45, 1.35); firTree(k, -0.68, -0.45, 1.35); firTree(k, 0.8, -0.4, 1); }
export function bushes(k) {
  for (const [x, z, size, turn] of [[-0.5, 0.3, 0.44, 1], [0.45, 0.35, 0.5, 2.6], [0, -0.45, 0.58, 4]]) {
    const shape = crown(size, turn, 0.8);
    k.add(skin(shape, 26, 15), darkLeaf, x, size * 0.6, z);
    k.step(() => { for (let i = 0; i < 9; i++) { const [dx, dy, dz] = on(shape, i * 2.4 + turn, 0.1 + (i % 4) * 0.28); k.add(orb(0.048), i % 3 ? '#c9453c' : '#8e3550', x + dx, size * 0.6 + dy, z + dz, { line: 0.4 }); } });
  }
}
export function bigTree(k) {
  k.add(tube([[0, 0, 0], [0.03, 0.4, 0], [-0.02, 0.95, 0], [0, 1.45, 0]], [0.3, 0.17, 0.15, 0.17], 14), darkWood);
  for (const a of [0.4, 2.3, 4.4]) k.add(tube([[sin(a) * 0.1, 0.12, cos(a) * 0.1], [sin(a) * 0.27, 0.06, cos(a) * 0.27], [sin(a) * 0.42, 0, cos(a) * 0.42]], [0.09, 0.07, 0.03], 8), darkWood, 0, 0, 0, thin);
  k.add(tube([[0, 0.95, 0.05], [0.25, 1.15, 0.15], [0.45, 1.35, 0.2]], [0.08, 0.06, 0.05], 8), darkWood, 0, 0, 0, thin);
  const top = crown(0.86, 1.2, 0.85), side = crown(0.5, 3, 0.85);
  k.add(skin(top, 36, 22), '#57a044', 0, 1.95, 0); k.add(skin(side, 26, 15), '#4c9040', 0.62, 1.5, 0.22, thin); k.add(skin(crown(0.45, 5, 0.85), 26, 15), '#4c9040', -0.6, 1.55, 0.2, thin);
  for (const [a, b] of [[0.2, 0.15], [-0.6, 0.35], [0.75, 0.5], [-0.15, -0.3], [2.6, 0.2], [-2.2, 0.1]]) { const [x, y, z] = on(top, a, b, 1.02); k.add(orb(0.105, 1, 0.92, 1), red, x, 1.95 + y, z, thin); k.add(orb(0.03, 1.5, 0.4, 0.8), '#5f9e45', x + 0.03, 2.05 + y, z, { line: 0.3 }); }
}
const sprout = (k, y, s, color) => { for (const x of SIDES) { k.add(orb(0.17 * s, 1.35, 0.28, 0.8), color, x * 0.19 * s, y + (x > 0 ? 0 : 0.05 * s), 0, { rz: x * 0.45, line: 0.8 }); k.add(tube([[x * 0.04 * s, 0, 0], [x * 0.19 * s, 0.06 * s, 0], [x * 0.34 * s, 0.13 * s, 0]], [0.012, 0.014, 0.006], 5), '#4f8f3d', 0, y + 0.015 * s, 0.02, flat); } };
export function sapling(k) {
  k.add(skin(rock(0.32, { lumps: 0.09, tall: 0.42 }), 22, 12), soil, 0, 0.02, 0); for (const [x, z] of [[0.24, 0.2], [-0.2, 0.26], [-0.28, -0.1]]) k.add(orb(0.045, 1.2, 0.8, 1), darkSoil, x, 0.06, z, thin);
  k.add(tube([[0, 0.05, 0], [0.02, 0.3, 0], [0, 0.56, 0]], [0.05, 0.036, 0.03], 8), '#6f9f45'); sprout(k, 0.56, 1.05, '#69b04b');
}
export function seed(k) {
  const shell = (a, b, out) => out.set(sin(a) * cos(b) * 0.34 * (1 - sin(b) * 0.16), sin(b) * 0.45, cos(a) * cos(b) * 0.3 * (1 - sin(b) * 0.16));
  k.add(skin(shell, 28, 18), '#a86f38');
  for (const a of [-1.5, -0.75, 0, 0.75, 1.5]) k.add(stroke(shell, [[a, -1.1], [a * 1.04, 0], [a, 1.1]], 0.09, 0.006), '#8a5729', 0, 0, 0, flat);
  k.add(tube([[0, 0.4, 0], [0.02, 0.52, 0], [0, 0.66, 0]], [0.035, 0.03, 0.028], 7), '#6f9f45'); sprout(k, 0.66, 0.85, '#69b04b');
}
const petals = (k, x, y, z, r, color, middle = gold, tilt = 0) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; k.add(orb(r * 0.52, 0.72, 0.3, 1.1).translate(0, 0, r * 0.6).rotateY(a).rotateX(tilt), color, x, y, z, { line: 0.45 }); } k.add(orb(r * 0.36, 1, 0.65, 1).rotateX(tilt), middle, x, y + r * 0.1, z + tilt * r * 0.08, { line: 0.35 }); };
export function flowers(k) {
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, d = 0.13 * i, x = sin(a) * d, z = cos(a) * d, h = 0.3 + (i % 3) * 0.12;
    k.add(tube([[0, 0, 0], [0.02, h * 0.5, 0], [0, h, 0]], [0.024, 0.02, 0.018], 5), '#5f9e45', x, 0, z, { line: 0.4 }); k.add(orb(0.09, 1.4, 0.25, 0.6), '#5f9e45', x + 0.09, h * 0.35, z, { rz: 0.5, line: 0.4 });
    petals(k, x, h, z, 0.17, ['#d9584a', '#eeb040', white, '#8a78c0'][i % 4], i % 4 === 1 ? '#8a5729' : gold, 0.35);
  }
}
export function headFlower(k) { k.add(tube([[0, 0, 0], [0.015, 0.2, 0], [0, 0.42, 0]], [0.035, 0.03, 0.028], 7), '#5f9e45'); k.add(orb(0.1, 1.4, 0.3, 0.6), '#5f9e45', 0.11, 0.16, 0, { rz: 0.5, line: 0.6 }); petals(k, 0, 0.47, 0, 0.27, '#d9584a', gold, PI / 2); }
export function laurel(k) {
  for (const side of SIDES) for (let i = 0; i < 7; i++) { const a = side * (0.42 + i * 0.41); for (const [out, up] of [[0.2, 0.025], [0.155, -0.015]]) k.add(orb(0.062, 0.45, 0.3, 1.25), i % 2 ? '#4d8c47' : '#5f9e45', sin(a) * out, up, cos(a) * out, { ry: a + side * (out > 0.18 ? 1.05 : 2), line: 0.5 }); }
  for (const x of SIDES) k.add(orb(0.024), gold, x * 0.04, 0.015, 0.2, { line: 0.4 });
}

// ---------- Fields ----------

const wheat = (k, x, z, h) => { k.add(tube([[0, 0, 0], [0.015, h * 0.6, 0], [0.05, h, 0]], [0.014, 0.012, 0.01], 5), '#c9a94c', x, 0.07, z, flat); k.add(orb(0.055, 0.75, 1.75, 0.75), straw, x + 0.06, 0.1 + h, z, { rz: -0.3, line: 0.5 }); };
const greens = (k, x, z, h, color = '#70ae4f') => { for (let i = 0; i < 4; i++) { const a = i * 1.57 + x * 9; k.add(orb(h * 0.42, 0.42, 1.25, 0.16).translate(0, h * 0.45, 0).rotateX(0.55).rotateY(a), color, x + sin(a) * 0.02, 0.07, z + cos(a) * 0.02, { line: 0.45 }); } };
const beds = (k) => { k.box(1.9, 0.08, 1.7, soil); for (let row = 0; row < 5; row++) k.add(orb(0.095, 9.6, 0.55, 1.05), darkSoil, 0, 0.075, -0.64 + row * 0.32, flat); };
function scarecrow(k) {
  const x = 0.5, z = 0.1;
  k.add(tube([[x, 0, z], [x, 0.5, z], [x, 1, z]], [0.045, 0.04, 0.04], 7), darkWood); k.add(tube([[x - 0.46, 0.8, z], [x, 0.82, z], [x + 0.46, 0.8, z]], [0.03, 0.03, 0.03], 7), darkWood, 0, 0, 0, thin);
  k.add(turned([[0.23, 0.36], [0.2, 0.5], [0.16, 0.8], [0.1, 0.9], [0.001, 0.92]], 14).scale(1, 1, 0.75), red, x, 0, z); for (const side of SIDES) { k.add(tube([[x + side * 0.1, 0.83, z], [x + side * 0.24, 0.82, z], [x + side * 0.38, 0.77, z]], [0.085, 0.085, 0.095], 9), red, 0, 0, 0, thin); for (const a of [-0.35, 0, 0.35]) k.add(tube([[0, 0, 0], [side * 0.05, a * 0.06, 0], [side * 0.11, a * 0.14, 0]], [0.014, 0.014, 0.008], 5), straw, x + side * 0.38, 0.77, z, { line: 0.3 }); }
  k.box(0.11, 0.1, 0.02, '#e0b45a', x - 0.05, 0.48, z + 0.155, { rz: 0.15, line: 0.3 });
  k.add(orb(0.15, 1, 1.05, 0.95), '#e3c58c', x, 1.06, z); for (const side of SIDES) k.add(orb(0.021), INK, x + side * 0.055, 1.08, z + 0.137, flat); k.add(tube([[x - 0.05, 1.01, z + 0.13], [x, 0.99, z + 0.14], [x + 0.05, 1.01, z + 0.13]], [0.007, 0.009, 0.007], 5), INK, 0, 0, 0, flat);
  k.add(turned([[0.3, 1.13], [0.28, 1.16], [0.15, 1.17], [0.11, 1.32], [0.001, 1.38]], 16), '#a9793f', x, 0, z);
}
export function field(k, r) {
  k.step(() => beds(k));
  for (let row = 0; row < 5; row++) k.step(() => { for (let i = 0; i < 6; i++) { const x = -0.78 + i * 0.31, z = -0.64 + row * 0.32, h = 0.28 + r() * 0.1; if (row % 2) wheat(k, x, z, h); else greens(k, x, z, h * 0.85); } });
  k.step(() => scarecrow(k));
}
export function fieldGround(k) { beds(k); scarecrow(k); }
export function fieldCrop(k) { for (let i = 0; i < 30; i++) greens(k, -0.78 + (i % 6) * 0.31, -0.64 + Math.floor(i / 6) * 0.32, 0.32, '#7cb852'); }

// ---------- Stones ----------

export function paintedRock(k) {
  const face = rock(0.92, { lumps: 0.07, tall: 0.86, turn: 2.1 }), paint = (shape, color) => k.add(shape, color, 0, 0.42, 0, flat);
  k.add(skin(face, 40, 26), '#aaa49a', 0, 0.42, 0); k.add(skin(rock(0.44, { lumps: 0.09, tall: 0.8, turn: 5 }), 24, 15), '#96908a', 0.86, 0.2, -0.12);
  // A self-portrait: big teeth, flat tail. Then a bison he claims to have seen.
  k.step(() => { const c = '#a8432f'; paint(spot(face, -0.52, 0.42, 0.1, 0.095, 0.012), c); paint(spot(face, -0.52, 0.14, 0.095, 0.15, 0.012), c); for (const x of SIDES) { paint(stroke(face, [[-0.52 + x * 0.06, 0.22], [-0.52 + x * 0.17, 0.3], [-0.52 + x * 0.22, 0.42]], 0.045, 0.012, true), c); paint(stroke(face, [[-0.52 + x * 0.05, 0.02], [-0.52 + x * 0.07, -0.06], [-0.52 + x * 0.12, -0.12]], 0.05, 0.012, true), c); } paint(spot(face, -0.73, 0.06, 0.1, 0.05, 0.012, { turn: 0.4 }), '#5d3526'); });
  k.step(() => { const c = '#5d3526'; paint(spot(face, 0.3, 0.3, 0.24, 0.12, 0.012, { turn: 0.1 }), c); paint(spot(face, 0.16, 0.4, 0.13, 0.1, 0.012), c); paint(spot(face, 0.03, 0.26, 0.085, 0.08, 0.012), c); for (const a of [0.12, 0.2, 0.42, 0.5]) paint(stroke(face, [[a, 0.22], [a + 0.01, 0.12], [a, 0.03]], 0.04, 0.012, true), c); paint(stroke(face, [[0.02, 0.33], [-0.05, 0.38], [-0.04, 0.46]], 0.03, 0.012), white); paint(stroke(face, [[0.52, 0.34], [0.6, 0.3], [0.63, 0.2]], 0.025, 0.012), c); });
  k.step(() => { for (const [a, b] of [[-0.12, 0.74], [0.42, 0.72]]) { paint(spot(face, a, b, 0.07, 0.055, 0.012), '#c98a3a'); for (const t of [-0.6, -0.2, 0.2, 0.6]) paint(stroke(face, [[a + sin(t) * 0.06, b + 0.04], [a + sin(t) * 0.12, b + 0.09], [a + sin(t) * 0.16, b + 0.13]], 0.03, 0.012, true), '#c98a3a'); } });
}
export function snowPile(k) {
  const heap = (a, b, out) => { const far = 1 + 0.09 * sin(a * 3 + 1) + 0.05 * sin(a * 5) + 0.04 * sin(b * 7 + a); return out.set(sin(a) * max(0, 1 - b) ** 0.75 * 1.02 * far, (b ** 0.9) * 0.98 * (1 + 0.05 * sin(a * 2)), cos(a) * max(0, 1 - b) ** 0.75 * 0.72 * far); };
  k.add(sheet(heap, 34, 12, (u, v) => [u * TAU, v * 0.9999, 0]), '#eaf0f2');
  for (const [x, z, r] of [[-0.95, 0.42, 0.13], [0.55, 0.72, 0.1], [-0.35, 0.78, 0.08]]) k.add(orb(r, 1.1, 0.85, 1), '#eaf0f2', x, r * 0.6, z, thin);
  k.add(tube([[0.98, 1.4, 0.3], [0.83, 0.9, 0.36], [0.7, 0.42, 0.42]], [0.034, 0.034, 0.034], 7), wood); k.add(tube([[0.86, 1.42, 0.25], [0.98, 1.41, 0.3], [1.1, 1.38, 0.35]], [0.035, 0.035, 0.035], 7), wood, 0, 0, 0, thin);
  k.add(cutout(outline([[-0.17, 0.42], [0.17, 0.42], [0.19, 0.15], [0.17, 0, 0, -0.03], [-0.17, 0, -0.19, 0.15]]), 0.06, 0.015), '#5b84a0', 0.6, 0.06, 0.46, { rz: -0.28, rx: 0.06 });
}

// ---------- Places ----------

export function well(k) {
  k.add(turned([[0.47, 0], [0.45, 0.4], [0.48, 0.42], [0.48, 0.5], [0.34, 0.5], [0.33, 0.3]], 24), stone); k.cyl(0.34, 0.34, 0.03, water, 0, 0.32, 0, flat);
  k.step(() => { for (const x of SIDES) k.box(0.085, 0.95, 0.1, darkWood, x * 0.41, 0.4, 0); k.add(tube([[-0.5, 0.98, 0], [0, 0.98, 0], [0.5, 0.98, 0]], [0.045, 0.05, 0.045], 9), wood, 0, 0, 0, thin); k.add(tube([[0.5, 0.98, 0], [0.56, 0.9, 0], [0.56, 0.82, 0], [0.66, 0.82, 0]], [0.022, 0.022, 0.022, 0.026], 6), dark, 0, 0, 0, thin); });
  k.step(() => { k.cyl(0.012, 0.012, 0.3, '#d3b27c', 0.05, 0.68, 0.03, { seg: 5, line: 0.2 }); k.add(turned([[0.075, 0.5], [0.105, 0.68], [0.085, 0.68], [0.06, 0.55]], 12), wood, 0.05, 0, 0.03, thin); });
  k.step(() => { k.roof(1.14, 0.36, 0.88, '#b5523f', 0, 1.3, 0); k.add(tube([[-0.6, 1.665, 0], [0, 1.67, 0], [0.6, 1.665, 0]], [0.035, 0.035, 0.035], 7), '#8d3d30', 0, 0, 0, thin); for (const z of SIDES) for (const t of [0.33, 0.66]) k.box(1.15, 0.02, 0.03, '#8d3d30', 0, 1.3 + 0.36 * (1 - t), z * 0.44 * t + z * 0.012, flat); });
}
export function fountain(k) {
  k.add(turned([[1.02, 0], [1, 0.08], [0.94, 0.12], [0.94, 0.22], [1, 0.26], [1, 0.31], [0.84, 0.31], [0.83, 0.18]], 32), stone); k.cyl(0.84, 0.84, 0.03, water, 0, 0.2, 0, { seg: 26, line: 0 });
  k.add(turned([[0.27, 0.2], [0.25, 0.3], [0.12, 0.4], [0.1, 0.62], [0.17, 0.72], [0.5, 0.86], [0.53, 0.93], [0.47, 0.93], [0.3, 0.86]], 28), '#c9c3b8'); k.cyl(0.47, 0.47, 0.02, water, 0, 0.895, 0, { seg: 22, line: 0 });
  k.add(turned([[0.12, 0.88], [0.07, 0.98], [0.07, 1.12], [0.24, 1.22], [0.25, 1.27], [0.001, 1.25]], 20), '#c9c3b8');
  k.move((p) => { ringOf(6, (x, z) => { p.add(tube([[x * 0.45, 0.94, z * 0.45], [x * 0.58, 0.98, z * 0.58], [x * 0.68, 0.7, z * 0.68], [x * 0.72, 0.24, z * 0.72]], [0.018, 0.026, 0.024, 0.02], 6), foam, 0, 0, 0, { line: 0.3 }); }); }, 0, 0, 0, (o, t) => { o.scale.set(1 + sin(t * 5) * 0.012, 1, 1 + sin(t * 5) * 0.012); });
  k.move((p) => { p.add(turned([[0.07, 0], [0.045, 0.2], [0.03, 0.34], [0.001, 0.4]], 10), foam, 0, 0, 0, { line: 0.4 }); ringOf(5, (x, z) => p.add(tube([[0, 0.34, 0], [x * 0.1, 0.36, z * 0.1], [x * 0.19, 0.02, z * 0.19]], [0.02, 0.022, 0.016], 6), foam, 0, 0, 0, { line: 0.3 })); }, 0, 1.24, 0, (o, t) => { o.scale.y = 1 + sin(t * 6) * 0.14; });
}
export function hillHouse(k) {
  const hill = (a, b, out) => { const far = 1 + 0.05 * sin(a * 3 + 1) * (1 - b) + 0.03 * sin(a * 5 + b * 3); return out.set(sin(a) * 1.12 * far * max(0, 1 - b ** 2.1) ** 0.62, b * 0.98, cos(a) * 1.02 * far * max(0, 1 - b ** 2.1) ** 0.62 - 0.12); };
  k.add(sheet(hill, 40, 14, (u, v) => [u * TAU, v * 0.9999, 0]), '#86bd5c');
  // The front is cut out of the hill and lined with stone
  k.step(() => { k.add(cutout(outline([[-0.62, 0], [0.62, 0], [0.62, 0.38], [0.6, 0.74, 0.2, 0.8], [-0.24, 0.8], [-0.6, 0.74, -0.62, 0.38]]), 0.22, 0.03), '#d8c7a2', 0, 0, 0.8); });
  k.step(() => { k.add(new TorusGeometry(0.29, 0.055, 7, 22), darkStone, -0.2, 0.36, 0.92, thin); k.add(new CylinderGeometry(0.27, 0.27, 0.06, 22).rotateX(PI / 2), '#3f7a58', -0.2, 0.36, 0.92, thin); for (const x of [-0.13, 0, 0.13]) k.box(0.012, 0.46, 0.01, '#2f5d43', -0.2 + x, 0.13, 0.955, flat); k.add(orb(0.03), gold, -0.03, 0.36, 0.97, { line: 0.3 }); });
  k.step(() => { k.add(new TorusGeometry(0.145, 0.03, 6, 18), darkWood, 0.36, 0.46, 0.92, thin); k.add(new CylinderGeometry(0.14, 0.14, 0.04, 18).rotateX(PI / 2), glass, 0.36, 0.46, 0.92, { glow: 1, line: 0 }); k.box(0.28, 0.02, 0.05, darkWood, 0.36, 0.45, 0.92, flat); k.box(0.02, 0.28, 0.05, darkWood, 0.36, 0.32, 0.92, flat); k.box(0.36, 0.08, 0.1, darkWood, 0.36, 0.2, 0.96, thin); for (const x of [0.24, 0.36, 0.48]) k.add(orb(0.05), x === 0.36 ? gold : '#d9584a', x, 0.31, 0.97, { line: 0.35 }); });
  k.step(() => { k.cyl(0.085, 0.1, 0.34, '#a9614a', 0.42, 0.74, -0.25); k.cyl(0.11, 0.11, 0.05, darkStone, 0.42, 1.08, -0.25, thin); for (const [x, z, r] of [[-0.2, 1.06, 0.17], [-0.12, 1.24, 0.15]]) k.add(orb(r, 1.2, 0.16, 0.8), darkStone, x, 0.02, z, thin); });
  k.step(() => { for (const [a, b, c] of [[-0.7, 0.72, 0], [-0.1, 0.9, 1], [0.5, 0.88, 2], [-1.4, 0.5, 1], [1.3, 0.55, 0], [2.4, 0.6, 2], [-2.4, 0.7, 0]]) k.add(spot(hill, a, b, 0.09, 0.035, 0.035, { rings: 2 }), [white, gold, '#d9584a'][c], 0, 0, 0, { line: 0.3 }); });
}
export function bigSlide(k) {
  for (const y of [0, 0.9, 1.8]) k.box(0.75, 0.9, 0.9, y === 0.9 ? '#a8a49c' : '#b8b4ac', -0.6, y, -0.5);
  k.box(0.95, 0.12, 1.1, '#8f8b84', -0.6, 2.7, -0.5);
  k.step(() => { for (const x of [-1, -0.2]) for (const z of [-0.95, -0.05]) k.box(0.07, 0.5, 0.07, red, x, 2.8, z, thin); for (const y of [3.02, 3.25]) { k.box(0.87, 0.06, 0.06, red, -0.6, y, -0.95, thin); k.box(0.06, 0.06, 0.9, red, -1, y, -0.5, thin); } });
  k.step(() => { k.cyl(0.075, 0.075, 2.5, steel, 0.28, 0, 0.12); });
  // One long half pipe, one and a half times round the pole. b walks round its cross-section.
  const way = (u) => { const a = 0.75 + u * 8.7, wide = 0.62; return [0.28 + sin(a) * -wide, 2.72 - u * 2.55, 0.12 - cos(a) * wide, a]; };
  const pipe = (a, b, out) => { const [x, y, z, t] = way(a), round = b % 1, inner = round >= 0.5, s = inner ? 1 - (round - 0.5) * 2 : round * 2, r = inner ? 0.25 : 0.31, c = PI * (1 + s), side = cos(c) * r; return out.set(x - sin(t) * side, y + 0.1 + sin(c) * r * 0.75, z - cos(t) * side); };
  for (let part = 0; part < 3; part++) k.step(() => k.add(sheet(pipe, 20, 14, (u, v) => [(part + u) / 3, v * 0.998, 0], true), ['#e8b53a', '#d9584a', '#e8b53a'][part]));
  k.step(() => { k.add(orb(0.5, 1, 0.12, 0.8), '#e3cd9c', 0.2, 0.03, 0.82); });
}
export function windTrees(k) {
  for (const [x, z, h, turn] of [[-0.55, 0.2, 1.7, 0], [0.55, 0.35, 1.4, 1.2], [0.05, -0.5, 2.3, 2.2]]) {
    const tips = [[0, h, 0]];
    k.step(() => { k.add(tube([[0, 0, 0], [0.02, h * 0.35, 0], [-0.02, h * 0.7, 0], [0, h, 0]], [0.09, 0.055, 0.045, 0.025], 9), white, x, 0, z); for (let i = 0; i < 4; i++) { const a = turn + i * 1.65, from = h * (0.36 + i * 0.13), out = 0.34 - i * 0.025; k.add(tube([[0, from, 0], [sin(a) * out * 0.55, from + 0.1, cos(a) * out * 0.55], [sin(a) * out, from + 0.3, cos(a) * out]], [0.035, 0.026, 0.02], 6), white, x, 0, z, thin); tips.push([sin(a) * out, from + 0.3, cos(a) * out]); } });
    for (const [i, [dx, dy, dz]] of tips.entries()) k.move((p) => { for (const s of SIDES) p.add(orb(0.13, 0.62, 1.35, 0.2), s > 0 ? '#7cb852' : '#5f9e45', s * 0.075, 0.12, 0, { ry: s * 0.6, line: 0.6 }); }, x + dx, dy, z + dz, (o, t) => { o.rotation.y = t * (1.2 + i * 0.35 + turn * 0.2); });
  }
}
export function biodome(k) {
  k.add(turned([[1.1, 0], [1.08, 0.2], [1.0, 0.22], [0.001, 0.22]], 28), '#c9b48a'); k.cyl(0.95, 0.95, 0.03, '#86bd5c', 0, 0.21, 0, { seg: 24, line: 0 });
  k.step(() => { k.add(orb(0.3, 1.2, 0.06, 0.8), water, 0.4, 0.24, 0.42, { line: 0.3 }); }); leafyTree(k, -0.38, 0.08, 0.92); leafyTree(k, 0.3, -0.25, 1.08); firTree(k, -0.05, 0.55, 0.62);
  k.step(() => { for (let i = 0; i < 6; i++) k.add(new TorusGeometry(1.02, 0.026, 5, 26, PI), white, 0, 0.2, 0, { ry: i * PI / 6, line: 0.45 }); });
  k.step(() => { for (const b of [0.38, 0.76, 1.15]) k.add(new TorusGeometry(1.02 * cos(b), 0.026, 5, 28).rotateX(PI / 2), white, 0, 0.2 + sin(b) * 1.02, 0, { line: 0.45 }); });
  k.step(() => { k.add(cutout(outline([[-0.17, 0], [0.17, 0], [0.17, 0.3], [0.16, 0.45, 0, 0.45], [-0.16, 0.45, -0.17, 0.3]]), 0.3, 0.02), white, 0.45, 0.02, 0.98, { ry: 0.43 }); k.box(0.22, 0.32, 0.02, dark, 0.515, 0.04, 1.12, { ry: 0.43, line: 0 }); });
}
export function palmClub(k) {
  const teal = '#3f8f8a', rose = '#e3a08e';
  k.box(1.5, 0.7, 0.9, rose, 0, 0, -0.3); k.step(() => { for (const [y, w, color] of [[0.7, 1.58, white], [0.8, 1.25, teal], [0.98, 0.86, white], [1.08, 0.5, teal]]) k.box(w, color === teal ? 0.18 : 0.1, 0.9, color, 0, y, -0.3); });
  k.step(() => { for (const x of [-0.5, 0.5]) { k.box(0.42, 0.32, 0.04, white, x, 0.18, 0.15, thin); k.box(0.36, 0.26, 0.04, glass, x, 0.21, 0.165, { glow: 1, line: 0 }); } for (const x of SIDES) k.add(turned([[0.11, 0], [0.11, 0.66]], 12), white, x * 0.75, 0, 0.13, thin); });
  k.step(() => { k.box(0.34, 0.48, 0.05, teal, 0, 0, 0.15); k.box(0.24, 0.38, 0.05, '#e8c07a', 0, 0.03, 0.16, { glow: 1, line: 0 }); k.box(0.6, 0.05, 0.34, white, 0, 0.55, 0.3, thin); k.box(1.4, 0.035, 0.03, '#e2604f', 0, 0.64, 0.165, { glow: 2, line: 0 }); });
  k.step(() => { k.add(tube([[0, 1.3, -0.2], [0, 1.5, -0.2], [0.03, 1.72, -0.2]], [0.035, 0.03, 0.026], 7), '#e8b53a', 0, 0, 0, { glow: 2, line: 0.4 }); for (const a of [-1.5, -0.7, 0.15, 0.95, 1.7]) k.add(tube([[0.03, 1.72, -0.2], [0.03 + sin(a) * 0.15, 1.78 + cos(a) * 0.1, -0.2], [0.03 + sin(a) * 0.27, 1.7 + cos(a) * 0.1, -0.2]], [0.022, 0.034, 0.008], 6), '#5fb07a', 0, 0, 0, { glow: 2, line: 0.4 }); });
  k.step(() => palm(k, -0.78, 0.5, 1.3, 0.12)); k.step(() => palm(k, 0.78, 0.55, 1.05, -0.12));
}
export function hologram(k) { // It isn't really there
  k.add(turned([[0.72, 0], [0.7, 0.1], [0.58, 0.16], [0.56, 0.24], [0.44, 0.28], [0.36, 0.22], [0.001, 0.22]], 26), dark); k.add(new TorusGeometry(0.4, 0.03, 7, 26).rotateX(PI / 2), neon, 0, 0.27, 0, { glow: 2, line: 0.3 });
  for (const a of [0.4, 2.5, 4.6]) k.add(orb(0.045), neon, sin(a) * 0.62, 0.15, cos(a) * 0.62, { glow: 2, line: 0.3 });
  // The Earth, in lines of light
  k.move((p) => { for (let i = 0; i < 4; i++) p.add(new TorusGeometry(0.44, 0.014, 5, 30).rotateY((i / 4) * PI), neon, 0, 0, 0, { glow: 2, line: 0 }); for (const b of [-0.6, 0, 0.6]) p.add(new TorusGeometry(0.44 * cos(b), 0.014, 5, 28).rotateX(PI / 2), neon, 0, sin(b) * 0.44, 0, { glow: 2, line: 0 }); const ball = (a, b, out) => out.set(sin(a) * cos(b) * 0.42, sin(b) * 0.42, cos(a) * cos(b) * 0.42); for (const [a, b, w, h, turn] of [[0, 0.35, 0.42, 0.24, 0.2], [0.2, -0.3, 0.22, 0.34, 0.1], [2, 0.5, 0.6, 0.26, 0], [2.6, -0.4, 0.24, 0.16, 0], [-1.7, 0.45, 0.4, 0.28, 0.3], [-1.4, -0.35, 0.2, 0.36, -0.2]]) p.add(spot(ball, a, b, w, h, 0.01), '#2fb0a8', 0, 0, 0, { glow: 2, line: 0.3 }); }, 0, 0.98, 0, (o, t) => { o.rotation.set(0.3, t * 0.8, 0); o.position.y = 0.98 + sin(t * 1.3) * 0.05; });
}
export function launchPad(k) {
  k.add(turned([[1.18, 0], [1.1, 0.22], [0.6, 0.22], [0.5, 0.1], [0.001, 0.08]], 28), darkStone); k.add(new TorusGeometry(0.85, 0.035, 6, 32).rotateX(PI / 2), gold, 0, 0.23, 0, { glow: 2, line: 0.3 }); ringOf(4, (x, z, a) => k.box(0.16, 0.2, 0.22, dark, x * 0.6, 0.18, z * 0.6, { ry: a, line: 0.6 }));
  const x = -0.98, z = -0.3, w = 0.2;
  for (let i = 0; i < 6; i++) k.step(() => {
    const y = 0.2 + i * 0.62; k.box(0.54, 0.05, 0.54, '#b8402f', x, y + 0.57, z, thin);
    for (const a of SIDES) for (const b of SIDES) k.box(0.055, 0.62, 0.055, red, x + a * w, y, z + b * w, thin);
    for (const s of SIDES) { k.add(tube([[-w, y + 0.03, 0], [0, y + 0.3, 0], [w, y + 0.56, 0]].map(([a, h]) => [x + a * (i % 2 ? 1 : -1), h, z + s * w]), [0.02, 0.02, 0.02], 5), red, 0, 0, 0, { line: 0.4 }); k.add(tube([[-w, y + 0.03, 0], [0, y + 0.3, 0], [w, y + 0.56, 0]].map(([a, h]) => [x + s * w, h, z + a * (i % 2 ? -1 : 1)]), [0.02, 0.02, 0.02], 5), red, 0, 0, 0, { line: 0.4 }); }
    if (i === 3) { k.box(0.42, 0.09, 0.14, white, x + 0.38, y + 0.2, z + 0.12, { ry: -0.35, line: 0.6 }); }
    if (i === 5) { k.add(tube([[x, y + 0.6, z], [x, y + 0.85, z], [x, y + 1.05, z]], [0.04, 0.03, 0.02], 6), red, 0, 0, 0, thin); k.add(orb(0.055), '#ff5a45', x, y + 1.08, z, { glow: 2, line: 0.4 }); }
  });
}
export function rocket(k) {
  const fin = outline([[0, 0.72], [0.05, 0.75], [0.36, 0.38, 0.4, -0.14], [0.36, -0.16], [0.2, 0.04, 0, 0.06]]);
  k.step(() => { k.add(turned([[0.31, 0], [0.24, 0.2], [0.2, 0.36], [0.001, 0.36]], 20), dark); k.add(turned([[0.2, 0.2], [0.26, 0.02], [0.001, 0.12]], 18), '#5b6675', 0, 0, 0, flat); });
  k.step(() => ringOf(4, (x, z, a) => k.add(cutout(fin, 0.075, 0.015).translate(0.4, 0.16, 0).rotateY(a), red)));
  const hull = [[[0.34, 0.32], [0.44, 0.55], [0.485, 0.85]], [[0.485, 0.85], [0.51, 1.2], [0.515, 1.5]], [[0.515, 1.5], [0.51, 1.9], [0.49, 2.2]], [[0.49, 2.2], [0.46, 2.5], [0.41, 2.8], [0.375, 2.98]]];
  hull.forEach((part, i) => k.step(() => { k.add(turned(part, 26), i % 2 ? '#ebe7dc' : white); if (i < 3) k.add(turned([[part.at(-1)[0] + 0.008, part.at(-1)[1] - 0.03], [part.at(-1)[0] + 0.008, part.at(-1)[1] + 0.03]], 26), i === 1 ? red : '#c9c5ba', 0, 0, 0, flat); }));
  k.step(() => { k.add(turned([[0.38, 2.96], [0.3, 3.3], [0.18, 3.62], [0.06, 3.86], [0.001, 3.92]], 24), red); k.add(tube([[0, 3.88, 0], [0, 4, 0], [0, 4.14, 0]], [0.02, 0.016, 0.012], 5), dark, 0, 0, 0, thin); });
  k.step(() => { k.add(new TorusGeometry(0.19, 0.045, 8, 24), steel, 0, 2.28, 0.475, { rx: -0.06, line: 0.7 }); k.add(new CylinderGeometry(0.18, 0.18, 0.05, 22).rotateX(PI / 2), glass, 0, 2.28, 0.47, { glow: 1, line: 0 }); k.add(new TorusGeometry(0.1, 0.028, 7, 18), steel, 0, 1.74, 0.505, thin); k.add(new CylinderGeometry(0.1, 0.1, 0.04, 16).rotateX(PI / 2), glass, 0, 1.74, 0.5, { glow: 1, line: 0 }); });
}

// ---------- What he eats ----------

export function mealHotDog(k) {
  for (const z of SIDES) k.add(tube([[-0.29, 0.01, z * 0.07], [-0.15, 0, z * 0.09], [0.15, 0, z * 0.09], [0.29, 0.01, z * 0.07]], [0.07, 0.098, 0.098, 0.07], 16, 1, { closed: true, steps: 14 }), '#d09a55'); k.add(orb(0.1, 2.6, 0.6, 1), '#ecca8c', 0, -0.03, 0, flat);
  k.add(tube([[-0.35, 0.095, 0], [-0.18, 0.075, 0], [0.18, 0.075, 0], [0.35, 0.095, 0]], [0.056, 0.066, 0.066, 0.056], 16, 1, { closed: true, steps: 14 }), '#a9472f');
  k.add(tube(Array.from({ length: 13 }, (_, i) => [-0.29 + i * 0.0483, 0.143 + abs(i - 6) * 0.0022, i % 2 ? 0.03 : -0.03]), [0.013, 0.015, 0.013], 7, 1, { steps: 48 }), '#f0bf38', 0, 0, 0, flat);
}
export function mealBread(k) {
  const loaf = (a, b, out) => out.set(sin(a) * cos(b) * 0.36, sin(b) * (b > 0 ? 0.2 : 0.11), cos(a) * cos(b) * 0.23);
  k.add(skin(loaf, 28, 16), '#c98a45'); for (const [a, b] of [[-0.95, 0.75], [-0.25, 0.85], [0.6, 0.8]]) k.add(stroke(loaf, [[a - 0.16, b - 0.42], [a, b], [a + 0.3, b + 0.34]], 0.17, 0.008), '#f0d6a2', 0, 0, 0, flat);
}
export function mealPie(k) {
  k.add(turned([[0.24, -0.1], [0.33, 0.05], [0.29, 0.06], [0.001, 0.045]], 24), '#9aa2a8'); k.add(orb(0.29, 1, 0.3, 1), '#a03a3a', 0, 0.05, 0, flat); ringOf(18, (x, z) => k.add(orb(0.048, 1, 0.75, 1), '#d6a052', x * 0.295, 0.075, z * 0.295, { line: 0.45 }));
  for (const d of [-0.16, 0, 0.16]) { const w = Math.sqrt(0.27 ** 2 - d * d), h = 0.135 - d * d * 1.2; k.add(tube([[d, 0.075, -w], [d, h, 0], [d, 0.075, w]], [0.028, 0.03, 0.028], 6), '#dfae62', 0, 0, 0, { line: 0.4 }); k.add(tube([[-w, 0.08, d], [0, h + 0.008, d], [w, 0.08, d]], [0.028, 0.03, 0.028], 6), '#dfae62', 0, 0, 0, { line: 0.4 }); }
}
export function mealTube(k) {
  const squeezed = (a, b, out) => { const t = (b + 1) / 2; return out.set(sin(a) * (0.15 - t * 0.04) * (1 + 0.05 * sin(b * 7)), -0.2 + t * 0.4, cos(a) * (0.012 + t * 0.085)); };
  k.add(sheet(squeezed, 24, 10, (u, v) => [u * TAU, v * 2 - 1, 0]), '#cdd3d8'); k.box(0.31, 0.045, 0.03, '#aeb6bd', 0, -0.23, 0, thin); k.add(turned([[0.105, 0.19], [0.05, 0.23], [0.045, 0.25]], 14), '#cdd3d8', 0, 0, 0, thin); k.cyl(0.055, 0.062, 0.09, red, 0, 0.25, 0, { seg: 12, line: 0.8 });
  k.add(spot(squeezed, 0, 0.05, 0.85, 0.42, 0.008, { power: 5 }), '#e8903a', 0, 0, 0, flat); k.add(spot(squeezed, 0, 0.05, 0.32, 0.22, 0.014), '#f3ecd8', 0, 0, 0, flat);
}

// ---------- And the rest ----------

export function oneScrew(k) {
  k.add(turned([[0.075, 0.4], [0.2, 0.47], [0.21, 0.51], [0.17, 0.55], [0.001, 0.56]], 20), steel); for (const ry of [0, PI / 2]) k.box(0.24, 0.02, 0.045, dark, 0, 0.55, 0, { ry, line: 0 });
  k.add(turned([[0.001, -0.16], [0.06, 0], [0.07, 0.12], [0.07, 0.42]], 14), '#aab4c0');
  for (let i = 0; i < 6; i++) k.add(new TorusGeometry(0.078 - max(0, 2 - i) * 0.014, 0.02, 6, 18).rotateX(PI / 2 + 0.16), steel, 0, 0.02 + i * 0.066, 0, { line: 0.4 });
}
export function kite(k) {
  k.add(tube([[0.28, 1.5, 0.4], [0.3, 2.7, 1.05], [0.28, 4.2, 2.08]], [0.008, 0.008, 0.008], 5), white, 0, 0, 0, { line: 0.25 });
  const sail = (list, color) => k.add(cutout(outline(list), 0.03, 0.006), color, 0.28, 4.3, 2.1, { line: 0.7 });
  sail([[0, 0.52], [0.4, 0.1], [0, 0.1]], '#d9483b'); sail([[0, 0.52], [0, 0.1], [-0.4, 0.1]], '#eeb040'); sail([[0, 0.1], [0.4, 0.1], [0, -0.58]], '#eeb040'); sail([[0, 0.1], [0, -0.58], [-0.4, 0.1]], '#d9483b');
  k.box(0.025, 1.08, 0.025, darkWood, 0.28, 3.73, 2.125, flat); k.box(0.78, 0.025, 0.025, darkWood, 0.28, 4.39, 2.125, flat);
  k.add(tube([[0.28, 3.72, 2.1], [0.42, 3.5, 2.12], [0.16, 3.22, 2.08], [0.32, 2.95, 2.1]], [0.01, 0.01, 0.01, 0.01], 5), white, 0, 0, 0, { line: 0.25 });
  for (const [x, y, c] of [[0.4, 3.5, '#5b93b5'], [0.22, 3.28, '#d9483b'], [0.31, 3.0, '#eeb040']]) for (const s of SIDES) k.add(orb(0.075, 1.1, 0.55, 0.35), c, x + s * 0.07, y, 2.1, { rz: s * 0.35, line: 0.4 });
}
export function chariot(k) {
  const front = (a, b, out) => out.set(sin(a) * 0.45, b * (0.56 - abs(sin(a)) ** 3 * 0.16), cos(a) * 0.46 - 0.05);
  k.add(cutout(outline([[-0.45, -0.4], [0.45, -0.4], [0.45, 0], [0.45, 0.46, 0, 0.46], [-0.45, 0.46, -0.45, 0]]), 0.08, 0.02), darkWood, 0, 0.3, 0, { rx: PI / 2 });
  for (const inside of [false, true]) k.add(sheet(front, 26, 4, (u, v) => [(inside ? -1 : 1) * (u - 0.5) * PI * 1.12, v, inside ? 0.03 : 0]), inside ? '#a03328' : red, 0, 0.34, 0, inside ? flat : {});
  k.add(tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * PI * 1.12; return [sin(a) * 0.45, 0.9 - abs(sin(a)) ** 3 * 0.16, cos(a) * 0.46 - 0.05]; }), [0.036, 0.04, 0.036], 8), gold);
  k.add(spot(front, 0, 0.52, 0.27, 0.23, 0.03), gold, 0, 0.34, 0, thin); k.add(spot(front, 0, 0.52, 0.15, 0.13, 0.05), red, 0, 0.34, 0, flat);
  for (const x of SIDES) { const at = [x * 0.56, 0.34, -0.05]; k.add(new TorusGeometry(0.31, 0.045, 8, 24).rotateY(PI / 2), gold, ...at); for (let i = 0; i < 3; i++) k.add(new CylinderGeometry(0.024, 0.024, 0.6, 6).rotateX((i / 3) * PI), wood, ...at, { line: 0.4 }); k.add(orb(0.075, 1.2, 1, 1), gold, ...at, thin); }
  k.add(tube([[0, 0.3, 0.3], [0, 0.33, 0.8], [0, 0.46, 1.3]], [0.045, 0.038, 0.034], 8), wood);
}
export function partyBalloon(k) {
  [[0.38, 2.58, 0.02, red], [-0.12, 2.72, -0.1, '#eeb040'], [0.16, 3.16, 0, '#5b9fc4']].forEach(([x, y, z, color]) => {
    k.add(tube([[0.35, 0.65, 0.05], [0.35 + (x - 0.35) * 0.35, 1.4, 0.05], [x, y - 0.5, z]], [0.009, 0.009, 0.009], 5), dark, 0, 0, 0, { line: 0.2 });
    k.add(turned([[0.045, -0.53], [0.02, -0.49], [0.12, -0.42], [0.31, -0.18], [0.385, 0.08], [0.33, 0.3], [0.18, 0.43], [0.001, 0.47]], 20), color, x, y, z); k.add(orb(0.06, 0.8, 1.4, 0.4), white, x - 0.15, y + 0.2, z + 0.28, { ...flat, rz: -0.4 });
  });
}
export function krakenHello(k) {
  krakenHead(k);
  for (const x of SIDES) { k.add(tube([[x * 0.95, -0.05, 0.1], [x * 1.4, 0.15, 0.1], [x * 1.55, 0.8, 0.05], [x * 1.25, 1.35, 0.05], [x * 1.45, 1.85, 0.05], [x * 1.75, 1.8, 0.05]], [0.34, 0.31, 0.25, 0.19, 0.12, 0.05], 16), '#8a5fc0'); for (const [a, b, r] of [[1.4, 0.35, 0.085], [1.46, 0.72, 0.075], [1.3, 1.08, 0.06], [1.26, 1.4, 0.05]]) k.add(new TorusGeometry(r, r * 0.4, 7, 16), '#e6b8e8', x * a, b, 0.1 + 0.26 - b * 0.09, { line: 0.35 }); }
}

// ---------- Things with a face ----------

// A stone head with a red hat. He carved it from memory, of himself, without the teeth.
export function stoneFace(k) {
  const rockGrey = '#aaa49a', deep = '#8a857d';
  const head = (a, b, out) => { const s = sin(a), c = cos(a), wide = 0.56 + 0.1 * max(0, 0.25 - b) * 4 * (1 - b) + 0.05 * sin(b * PI) - 0.07 * b, deepness = 0.5 + 0.05 * sin(b * PI), p = 0.72; return out.set(Math.sign(s) * abs(s) ** p * wide, 0.2 + b * 2.0, Math.sign(c) * abs(c) ** p * deepness - 0.12 * b + (c > 0 ? 0.07 * Math.exp(-(((b - 0.2) / 0.1) ** 2)) * c : 0)); };
  k.add(turned([[0.98, 0], [0.96, 0.18], [0.88, 0.24], [0.001, 0.24]], 9), darkStone);
  for (const [from, to] of [[0, 0.36], [0.36, 0.7], [0.7, 1]]) k.step(() => k.add(sheet(head, 32, 7, (u, v) => [u * TAU, from + (to - from) * v, 0]), rockGrey));
  k.step(() => { k.add(tube([[-0.5, 1.86, 0.3], [-0.25, 1.9, 0.44], [0, 1.85, 0.47], [0.25, 1.9, 0.44], [0.5, 1.86, 0.3]], [0.07, 0.115, 0.1, 0.115, 0.07], 10), rockGrey, 0, 0, 0, thin); k.add(tube([[0, 1.84, 0.42], [0, 1.5, 0.52], [0, 1.24, 0.55]], [0.085, 0.115, 0.17], 12), rockGrey, 0, 0, 0, thin); });
  k.step(() => { k.add(tube([[-0.24, 0.98, 0.45], [0, 1.0, 0.53], [0.24, 0.98, 0.45]], [0.04, 0.075, 0.04], 9), deep, 0, 0, 0, thin); k.add(tube([[-0.22, 0.86, 0.45], [0, 0.85, 0.53], [0.22, 0.86, 0.45]], [0.04, 0.07, 0.04], 9), deep, 0, 0, 0, thin); for (const x of SIDES) k.add(tube([[x * 0.55, 1.85, 0], [x * 0.62, 1.5, 0.02], [x * 0.6, 1.12, 0.04]], [0.07, 0.085, 0.1], 9), rockGrey, 0, 0, 0, thin); });
  k.step(() => { for (const x of SIDES) { k.add(orb(0.13, 1.15, 0.8, 0.6), white, x * 0.27, 1.65, 0.41, thin); k.add(orb(0.055, 1, 1, 0.6), dark, x * 0.27 - 0.02, 1.665, 0.475, flat); } });
  k.step(() => k.add(turned([[0.4, 2.15], [0.56, 2.18], [0.6, 2.35], [0.56, 2.52], [0.3, 2.56], [0.27, 2.68], [0.001, 2.71]], 22), '#a85a42', 0, 0, -0.08));
}

// A kettle that ran away
export function kettleBody(k) {
  const copper = '#4f9e7c', brass = '#c98f5a';
  k.add(turned([[0.001, 0.03], [0.3, 0.04], [0.5, 0.22], [0.59, 0.48], [0.54, 0.78], [0.4, 0.98], [0.36, 1.02]], 30), copper); k.add(turned([[0.4, 0.99], [0.42, 1.02], [0.34, 1.09], [0.16, 1.14], [0.06, 1.16], [0.001, 1.16]], 26), brass); k.add(orb(0.085), gold, 0, 1.23, 0);
  k.add(tube([[0.48, 0.42, 0], [0.76, 0.52, 0], [0.86, 0.82, 0], [1.04, 1.02, 0]], [0.16, 0.12, 0.085, 0.075], 14), copper); k.add(new TorusGeometry(0.078, 0.022, 7, 18).rotateX(PI / 2), brass, 1.04, 1.02, 0, { rz: -0.75, line: 0.6 });
  k.add(fineTube([[-0.44, 0.86, 0], [-0.78, 0.94, 0], [-0.98, 0.66, 0], [-0.82, 0.36, 0], [-0.52, 0.34, 0]], [0.055, 0.07, 0.075, 0.07, 0.055], 11), darkWood);
  for (const x of SIDES) { k.add(orb(0.125, 1, 1.12, 0.6), white, x * 0.19, 0.68, 0.51, { ry: x * 0.3, line: 0.6 }); k.add(orb(0.07, 0.95, 1.15, 0.5), INK, x * 0.19 + 0.01, 0.68, 0.58, { ry: x * 0.3, line: 0 }); k.add(orb(0.024), '#ffffff', x * 0.19 + 0.035, 0.715, 0.61, { glow: 2, line: 0 }); }
  k.add(tube([[-0.13, 0.44, 0.565], [0, 0.37, 0.57], [0.13, 0.44, 0.565]], [0.014, 0.026, 0.014], 7), INK, 0, 0, 0, flat);
  k.add(turned([[0.5, 0.19], [0.545, 0.21], [0.565, 0.27]], 30), brass, 0, 0, 0, { line: 0.4 });
}
const boot = (k, x, y) => { k.add(tube([[x, y + 0.5, 0], [x, y + 0.25, 0.01], [x, y + 0.02, 0]], [0.055, 0.05, 0.055], 9), steel, 0, 0, 0, thin); k.add(tube([[x, y + 0.03, -0.09], [x, y, 0.03], [x, y - 0.01, 0.2]], [0.08, 0.1, 0.085], 11), dark); };
export function kettleLeg(k) { boot(k, 0, -0.48); }
export function teaKettle(k) { kettleBody(k); for (const x of SIDES) boot(k, x * 0.25, -0.4); }

// He only came for the burger
export function giantAnt(k) {
  antBody(k);
  for (const [x, lean] of [[-0.42, -0.5], [0.02, 0.05], [0.34, 0.5]]) for (const side of SIDES) { k.add(tube([[x, 0, side * 0.2], [x + lean * 0.45, 0.42, side * 0.62], [x + lean * 0.8, -0.2, side * 0.9], [x + lean, -0.86, side * 1.02], [x + lean * 1.1 + 0.1, -0.92, side * 1.1]], [0.1, 0.085, 0.07, 0.05, 0.05], 10), '#5f241c', 0, 0, 0, { line: 0.8 }); }
  k.add(turned([[0.3, 0.42], [0.46, 0.45], [0.5, 0.54], [0.47, 0.58]], 22), '#d6a052', -0.12, 0, 0); k.add(turned([[0.49, 0.57], [0.52, 0.62], [0.49, 0.68]], 22), '#6b3f28', -0.12, 0, 0, thin); k.add(turned([[0.5, 0.67], [0.56, 0.69], [0.5, 0.72]], 16), '#7cb852', -0.12, 0, 0, thin);
  k.add(turned([[0.48, 0.71], [0.5, 0.78], [0.4, 0.94], [0.2, 1.02], [0.001, 1.04]], 24), '#d6a052', -0.12, 0, 0); for (const [x, z] of [[0, 0], [0.18, 0.12], [-0.16, 0.16], [0.08, -0.2], [-0.2, -0.08]]) k.add(orb(0.028, 1.3, 0.6, 0.8), '#f6ead0', x - 0.12, 1.04 - (x * x + z * z) * 1.3, z, flat);
}
