// The small things: what falls from the sky, what the big hand drops, what visitors leave behind, and what he puts on.
import { CylinderGeometry, LatheGeometry, DoubleSide, Mesh, MeshBasicMaterial, Path, TorusGeometry, Vector2 } from './three.module.js';
import { orb, sheet, spot, roughOrb, roughTube as tube } from './sculpt.js';
import { cutout, goose, outline } from './things.js';

const { sin, cos, PI, max, hypot } = Math;
const TAU = PI * 2, INK = '#2a1a1f', white = '#f7f5ee', gold = '#f2b632', red = '#d9483b', dark = '#3c4152', wood = '#a8703f', darkWood = '#7a4b2a', iron = '#5b6675', silver = '#c3cbd4';
const flat = { line: 0 }, thin = { line: 0.55 };
// Something turned on a wheel. The outline runs from the bottom to the top.
export const turned = (list, sides = 22) => new LatheGeometry(list.map(([r, y]) => new Vector2(r, y)), sides);
export const ringOf = (count, place) => { for (let i = 0; i < count; i++) { const a = (i / count) * TAU; place(sin(a), cos(a), a, i); } };

// ---------- Rocks ----------

// Lumps, dents and real craters with a rim. holes: [to the side, up, how wide]
export function rock(r, { lumps = 0.07, holes = [], tall = 1, turn = 0 } = {}) {
  const dents = holes.map(([a, b, wide]) => [sin(a) * cos(b), sin(b), cos(a) * cos(b), wide]);
  return (a, b, out) => {
    const x = sin(a) * cos(b), y = sin(b), z = cos(a) * cos(b);
    let far = 1 + lumps * (sin(x * 3.1 + turn) * cos(z * 2.7 - turn) + 0.7 * sin(y * 4.3 + x * 2.1 + turn * 2) + 0.45 * sin(z * 5.7 + y * 3.3 + turn));
    for (const [dx, dy, dz, wide] of dents) {
      const t = hypot(x - dx, y - dy, z - dz) / wide;
      if (t < 1.7) far += wide * (t < 1 ? 0.42 * t * t - 0.32 : 0.1 * (1 - (t - 1) / 0.7) ** 2);
    }
    return out.set(x * far * r, y * far * r * tall, z * far * r);
  };
}
export const skin = (surface, across = 40, up = 26) => {
  const geometry = sheet(surface, across, up, (u, v) => [u * TAU, (v - 0.5) * PI * 0.998, 0]);
  // At the very top and the very bottom all corners become one, or the black line gets a knot there
  const row = geometry.index.array[2] - 1; // how many corners lie in one circle
  for (const from of [0, geometry.attributes.position.count - row]) for (const name of ['position', 'normal']) {
    const all = geometry.attributes[name], sum = [0, 0, 0];
    for (let i = from; i < from + row; i++) { sum[0] += all.getX(i); sum[1] += all.getY(i); sum[2] += all.getZ(i); }
    const share = name === 'normal' ? Math.hypot(...sum) || 1 : row;
    for (let i = from; i < from + row; i++) all.setXYZ(i, sum[0] / share, sum[1] / share, sum[2] / share);
  }
  return geometry;
};

// ---------- Fire ----------

// One flame, thick at the bottom, its tip blown to one side
const tongue = (s, lean = 0.12, fat = 1) => tube([[0, 0, 0], [0, 0.2 * s, 0], [lean * 0.7 * s, 0.52 * s, 0], [-lean * 0.35 * s, 0.8 * s, 0], [lean * s, 1.04 * s, 0]], [0.13, 0.26, 0.19, 0.08, 0.004].map((v) => v * s * fat), 14);
const [ember, orange, yellow] = ['#c2430c', '#d2600c', '#dc9c1e'];

export function blaze(k) {
  k.move((p) => {
    p.add(tongue(1.45, 0.13, 1.15), ember, 0, 0, -0.12, { glow: 2 });
    for (const [x, z, s, ry] of [[-0.42, 0.05, 0.95, 2.6], [0.44, 0, 1.05, 0.4], [-0.72, 0.12, 0.55, 3], [0.74, 0.1, 0.6, 0]]) p.add(tongue(s, 0.16), ember, x, 0, z, { ry, glow: 2 });
  }, 0, 0, 0, (o, t) => { o.scale.set(1 + sin(t * 8) * 0.03, 1 + sin(t * 11) * 0.07, 1); });
  k.move((p) => { for (const [x, z, s, ry] of [[0.02, 0.2, 1, 3], [-0.36, 0.28, 0.62, 0.3], [0.4, 0.26, 0.68, 2.8]]) p.add(tongue(s, 0.14), orange, x, 0, z, { ry, glow: 2, line: 0 }); }, 0, 0, 0, (o, t) => { o.scale.set(1, 1 + sin(t * 14 + 1) * 0.1, 1); });
  k.move((p) => { for (const [x, z, s] of [[0, 0.42, 0.6], [-0.33, 0.42, 0.36], [0.37, 0.4, 0.4]]) p.add(tongue(s, 0.1), yellow, x, 0, z, { glow: 2, line: 0 }); }, 0, 0, 0, (o, t) => { o.scale.set(1, 1 + sin(t * 17 + 2) * 0.13, 1); });
  // Without this there would be nothing to build
  k.add(roughOrb(0.4, 1.7, 0.12, 0.8), '#4a332c', 0, 0.02, 0.05, flat);
}

// The fire under a rocket. It points down.
export function flames(k) {
  k.add(turned([[0.004, -1.5], [0.07, -1.25], [0.19, -0.75], [0.27, -0.3], [0.24, 0.02], [0.02, 0.06]]), ember, 0, 0, 0, { glow: 2 });
  ringOf(7, (x, z, a, i) => k.add(tongue(0.62 + (i % 2) * 0.2, 0.1, 0.62), orange, x * 0.19, 0.04, z * 0.19, { rx: PI, ry: a, glow: 2, line: 0 }));
  k.add(turned([[0.004, -0.95], [0.08, -0.7], [0.15, -0.3], [0.12, 0.08]]), yellow, 0, 0, 0.17, { glow: 2, line: 0 });
}

// What a dragon breathes out, towards +z: thin at the mouth, rolling at the end
export function dragonFire(k) {
  k.add(turned([[0.04, 0], [0.09, 0.3], [0.21, 0.7], [0.27, 0.98], [0.16, 1.15], [0.001, 1.18]]), ember, 0, 0, 0, { rx: PI / 2, glow: 2 });
  ringOf(6, (x, z, a, i) => k.add(tongue(0.62 + (i % 2) * 0.16, 0.14, 0.8).rotateY(a).translate(x * 0.13, 0.72, z * 0.13).rotateX(PI / 2), i % 2 ? orange : ember, 0, 0, 0, { glow: 2, line: 0.6 }));
  k.add(turned([[0.03, 0], [0.07, 0.35], [0.13, 0.75], [0.07, 1.05], [0.001, 1.15]]), yellow, 0, 0.13, 0.1, { rx: PI / 2, glow: 2, line: 0 });
}

// ---------- From the sky ----------

// It falls towards -y, with the fire behind it
export function meteor(k) {
  const holes = [[0.35, -0.12, 0.38], [-0.62, -0.42, 0.27], [0.95, -0.62, 0.25], [-0.25, -0.98, 0.24], [-0.95, 0.12, 0.22], [1.5, -0.1, 0.3], [2.7, -0.3, 0.36], [-2.1, -0.2, 0.32], [0.05, 0.42, 0.16]];
  const stone = rock(0.74, { lumps: 0.055, holes, turn: 1.3 });
  k.add(skin(stone, 48, 32), '#75635c');
  for (const [a, b, wide] of holes) k.add(spot(stone, a, b, (wide * 0.72) / cos(b), wide * 0.72, 0.006), '#4a3a38', 0, 0, 0, flat);
  // Red hot where the fire touches it
  k.add(sheet(stone, 40, 5, (u, v) => [u * TAU, 0.42 + v * 1.1 + sin(u * TAU * 5) * 0.1 * (1 - v), 0.012]), ember, 0, 0, 0, { glow: 2, line: 0 });
  k.move((p) => {
    p.add(turned([[0.5, 0.2], [0.6, 0.45], [0.5, 0.85], [0.3, 1.4], [0.13, 1.85], [0.004, 2.25]]), orange, 0, 0, 0, { glow: 2, line: 0.8 });
    ringOf(9, (x, z, a, i) => p.add(tongue([1.5, 0.95, 1.2][i % 3], i % 2 ? 0.1 : -0.08, 0.62), i % 3 === 1 ? yellow : ember, x * 0.55, 0.16, z * 0.55, { ry: a, glow: 2, line: i % 3 === 1 ? 0 : 0.7 }));
  }, 0, 0, 0, (o, t) => { o.scale.set(1 + sin(t * 21) * 0.025, 1 + sin(t * 17) * 0.07, 1); o.rotation.y = t * 1.2; });
  k.move((p) => { for (const [x, y, z, r] of [[0.62, 1.15, 0.2, 0.085], [-0.6, 1.5, 0.1, 0.07], [0.36, 2.05, 0, 0.055], [-0.28, 2.4, 0.1, 0.045]]) p.add(roughOrb(r, 1.2, 0.9, 1), '#75635c', x, y, z, thin); }, 0, 0, 0, (o, t) => { o.position.set(sin(t * 19) * 0.03, sin(t * 23) * 0.05, 0); });
}

export function crater(k) {
  k.add(turned([[0.98, 0], [0.86, 0.1], [0.72, 0.19], [0.62, 0.17], [0.5, 0.07], [0.3, 0.03], [0.001, 0.02]], 30), '#7b5f4d');
  k.add(turned([[0.5, 0.085], [0.3, 0.05], [0.001, 0.04]], 26), '#3d302f', 0, 0, 0, flat);
  k.add(skin(rock(0.2, { lumps: 0.1, holes: [[0.3, 0.5, 0.4]] }), 20, 14), '#5d4f4c', 0.05, 0.12, 0, thin);
  ringOf(7, (x, z, a, i) => k.add(roughOrb(0.07 + (i % 3) * 0.03, 1.15, 0.8, 0.95), i % 2 ? '#6b5244' : '#8a6d59', x * (0.92 + (i % 2) * 0.14), 0.06, z * (0.92 + (i % 2) * 0.14), { ry: a, ...thin }));
}

export function boulder(k) {
  const stone = rock(0.98, { lumps: 0.085, tall: 0.86, turn: 0.4, holes: [[0.75, 0.1, 0.26], [-1.9, 0.2, 0.3]] });
  k.add(skin(stone, 44, 28), '#a8a197', 0, 0.76, 0);
  // Moss on top, hanging over the edge
  k.add(sheet(stone, 44, 6, (u, v) => [u * TAU, 0.72 + v * 0.848 + sin(u * TAU * 4 + 1) * 0.16 * (1 - v) + sin(u * TAU * 7) * 0.06 * (1 - v), 0.03]), '#7fae5a', 0, 0.76, 0, thin);
  for (const [a, b, wide, high] of [[-0.55, -0.15, 0.13, 0.09], [-0.3, -0.42, 0.09, 0.06], [0.2, -0.3, 0.1, 0.07]]) k.add(spot(stone, a, b, wide, high, 0.008), '#8d867d', 0, 0.76, 0, flat);
  for (const [x, z, r] of [[-0.95, 0.35, 0.17], [0.92, 0.45, 0.22], [0.68, 0.74, 0.12]]) k.add(skin(rock(r, { lumps: 0.1, tall: 0.8, turn: r * 20 }), 18, 12), '#9a938a', x, r * 0.6, z, thin);
}

export function ufo(k) {
  k.add(turned([[0.3, -0.27], [0.5, -0.25], [0.85, -0.12], [1.1, -0.02], [1.13, 0.03], [1.08, 0.08], [0.8, 0.17], [0.52, 0.25], [0.5, 0.27]], 34), '#a3adba');
  k.add(turned([[0.001, -0.33], [0.24, -0.32], [0.32, -0.26]], 24), '#bff0d6', 0, 0, 0, { glow: 2, line: 0.5 });
  k.add(new TorusGeometry(1.1, 0.045, 8, 34).rotateX(PI / 2), '#6c7685', 0, 0.03, 0, flat);
  k.add(new TorusGeometry(0.52, 0.05, 8, 28).rotateX(PI / 2), '#6c7685', 0, 0.26, 0, thin);
  ringOf(10, (x, z, a, i) => k.add(orb(0.075, 1, 0.8, 1), i % 2 ? gold : '#e2604f', x * 0.86, 0.17, z * 0.86, { glow: 2, line: 0.4 }));
  // Whoever is driving, and half a glass roof behind them
  k.add(orb(0.2, 1, 1.12, 0.95), '#8fc06a', 0, 0.52, 0.06, { line: 0.6 });
  for (const x of [-1, 1]) { k.add(orb(0.065, 0.8, 1.25, 0.5), INK, x * 0.09, 0.54, 0.235, flat); k.add(orb(0.018), white, x * 0.09 + 0.015, 0.58, 0.268, flat); k.add(tube([[x * 0.08, 0.7, 0.06], [x * 0.12, 0.8, 0.06], [x * 0.17, 0.85, 0.08]], [0.014, 0.012, 0.012], 6), '#8fc06a', 0, 0, 0, { line: 0.3 }); k.add(orb(0.035), '#8fc06a', x * 0.17, 0.86, 0.08, { line: 0.4 }); }
  k.add(turned([[0.5, 0.27], [0.49, 0.36], [0.45, 0.42]], 28), '#a8d8ea', 0, 0, 0, thin);
}

// The light under it, 3.1 long. You have to be able to see the sheep in it.
export function lightBeam() {
  const light = new Mesh(new CylinderGeometry(0.35, 0.95, 3.1, 24, 1, true).translate(0, -1.55, 0), new MeshBasicMaterial({ color: '#c8ffe4', transparent: true, opacity: 0.45, depthWrite: false, side: DoubleSide }));
  light.visible = false;
  return light;
}

// A flash of lightning, one piece with sharp corners
export function bolt(k) {
  k.add(cutout(outline([[0.16, 2.3], [0.5, 2.3], [0.2, 1.42], [0.5, 1.46], [-0.16, -0.5], [0.0, 0.86], [-0.34, 0.8]]), 0.2, 0.03), '#f5cf3d', 0, 0, 0, { glow: 2 });
}

const drop = (r) => turned([[0.001, -r], [r * 0.62, -r * 0.78], [r, -r * 0.1], [r * 0.82, r * 0.55], [r * 0.32, r * 1.5], [0.001, r * 2.3]], 10);
export function drops(k) { for (let i = 0; i < 12; i++) k.add(drop(0.062), '#5aa9d8', sin(i * 2.4) * (0.25 + (i % 4) * 0.22), (i % 5) * 0.42, cos(i * 2.4) * (0.25 + (i % 4) * 0.22), { line: 0.4 }); }
export function splash(k) {
  k.add(turned([[0.66, 0], [0.6, 0.05], [0.45, 0.04], [0.32, 0.075], [0.001, 0.05]], 26), '#5aa9d8', 0, 0, 0, thin);
  for (let i = 0; i < 9; i++) { const a = i * 0.7, d = 0.35 + (i % 2) * 0.25; k.add(drop(0.08 + (i % 3) * 0.02), '#5aa9d8', sin(a) * d, 0.5 + (i % 3) * 0.24, cos(a) * d, { line: 0.6 }); }
}

export function sunBall(k) {
  k.add(orb(0.6), '#f5c03a', 0, 0, 0, { glow: 2 });
  ringOf(12, (x, y, a, i) => k.add(new CylinderGeometry(0, 0.12, i % 2 ? 0.24 : 0.36, 10), '#ee9a2a', x * (i % 2 ? 0.83 : 0.89), y * (i % 2 ? 0.83 : 0.89), 0, { rz: -a, glow: 2, line: 0.8 }));
  for (const x of [-0.2, 0.2]) { k.add(orb(0.062, 0.85, 1.2, 0.5), INK, x, 0.09, 0.55, flat); k.add(orb(0.07, 1.2, 0.7, 0.3), '#ec8f4a', x * 1.65, -0.08, 0.5, flat); }
  k.add(tube([[-0.09, -0.06, 0.59], [0, -0.12, 0.595], [0.09, -0.06, 0.59]], [0.014, 0.018, 0.014], 6), INK, 0, 0, 0, flat);
}
export function rainbow(k) {
  ['#d9584a', '#ec9a3c', '#f0cf4e', '#76b452', '#4f97cf', '#8a6bb8'].forEach((color, i) => k.add(new TorusGeometry(1.5 - i * 0.125, 0.07, 8, 40, PI), color, 0, 0, 0, { glow: 1, line: i === 0 || i === 5 ? 0.7 : 0 }));
  for (const x of [-1, 1]) for (const [a, y, z, r] of [[1.19, 0.03, 0.05, 0.3], [0.88, -0.02, 0.1, 0.23], [1.5, -0.02, 0.05, 0.24]]) k.add(orb(r, 1, 0.8, 0.9), white, x * a, y, z, thin);
}
export function sunsetPiece(k) {
  k.add(orb(0.55), '#ec8436', 0, 0.12, -0.2, { glow: 1 });
  k.add(orb(0.95, 1, 0.5, 0.7), '#5f9e45', -0.25, -0.55, 0.1); k.add(orb(0.7, 1, 0.5, 0.7), '#7fae5a', 0.55, -0.62, 0.4);
  for (const [x, y, z, s] of [[-0.62, -0.18, 0.35, 0.8], [-0.4, -0.14, 0.35, 1]]) { k.add(new CylinderGeometry(0.02, 0.025, 0.14 * s, 6), darkWood, x, y, z, flat); k.add(new CylinderGeometry(0, 0.1 * s, 0.32 * s, 9), '#4d8c47', x, y + 0.2 * s, z, thin); }
  for (const [x, y, w] of [[-0.62, 0.36, 0.2], [0.6, 0.5, 0.16]]) k.add(orb(w, 1.5, 0.45, 0.7), '#f6dcc0', x, y, 0.05, thin);
}

// ---------- What visitors leave, and what is left lying about ----------

export function anchor(k) {
  k.add(turned([[0.075, 0.1], [0.06, 0.6], [0.05, 1.22]], 12), iron);
  k.add(tube([[-0.52, 0.5, 0], [-0.4, 0.24, 0], [0, 0.08, 0], [0.4, 0.24, 0], [0.52, 0.5, 0]], [0.045, 0.075, 0.1, 0.075, 0.045], 12), iron);
  for (const x of [-1, 1]) k.add(cutout(outline([[0, 0.24], [0.15, -0.06], [0, 0.0], [-0.15, -0.06]]), 0.09, 0.02).rotateZ(x * -0.42), iron, x * 0.54, 0.5, 0, thin);
  k.add(tube([[-0.36, 1.06, 0], [0, 1.06, 0], [0.36, 1.06, 0]], [0.04, 0.055, 0.04], 10), darkWood);
  for (const x of [-0.37, 0.37]) k.add(orb(0.07), iron, x, 1.06, 0, thin);
  k.add(new TorusGeometry(0.13, 0.035, 8, 20), iron, 0, 1.34, 0, thin);
  k.add(tube([[0.1, 1.3, 0.03], [0.28, 1.18, 0.12], [0.2, 0.72, 0.16], [-0.14, 0.5, 0.15], [0.1, 0.16, 0.2], [0.55, 0.05, 0.3]], [0.035, 0.035, 0.035, 0.035, 0.035, 0.035], 8), '#d3b27c', 0, 0, 0, thin);
}
export function junk(k) { // A nail, a spoon and a fork
  k.add(turned([[0.001, 0], [0.035, 0.12], [0.035, 0.6], [0.12, 0.61], [0.12, 0.66], [0.001, 0.68]], 12), iron, -0.38, 0.03, 0);
  k.add(tube([[0.03, 0.02, 0.15], [0.03, 0.25, 0.15], [0.03, 0.46, 0.15]], [0.045, 0.026, 0.03], 8), silver); k.add(orb(0.13, 0.85, 1.25, 0.28), silver, 0.03, 0.58, 0.15); k.add(orb(0.1, 0.85, 1.25, 0.2), '#9aa5b1', 0.03, 0.59, 0.175, flat);
  k.add(tube([[0.4, 0.02, 0.15], [0.4, 0.25, 0.15], [0.4, 0.42, 0.15]], [0.045, 0.026, 0.035], 8), silver); k.add(orb(0.11, 1, 0.7, 0.3), silver, 0.4, 0.48, 0.15, thin);
  for (const x of [-0.08, 0, 0.08]) k.add(tube([[0.4 + x, 0.5, 0.15], [0.4 + x, 0.62, 0.16], [0.4 + x, 0.74, 0.17]], [0.022, 0.02, 0.012], 7), silver, 0, 0, 0, thin);
}
export function stolenHammer(k) {
  k.add(tube([[-0.42, 0.04, 0], [-0.1, 0.05, 0], [0.42, 0.04, 0]], [0.05, 0.037, 0.045], 10), wood);
  k.add(turned([[0.07, -0.2], [0.1, -0.18], [0.1, -0.09], [0.072, -0.05], [0.072, 0.1]], 14), '#8d929b', 0.42, 0.04, 0);
  k.add(cutout(outline([[-0.072, 0.08], [0.072, 0.08], [0.05, 0.28], [-0.02, 0.28]]), 0.13, 0.015), '#8d929b', 0.42, 0.04, 0);
}
export function soreThumb(k) { // His own paw. You can tell which finger it was.
  const fur = '#b0713f', sore = '#d9584a';
  k.add(turned([[0.001, 0], [0.19, 0.01], [0.2, 0.2], [0.18, 0.3]], 18), fur); k.add(orb(0.31, 1, 1.05, 0.62), fur, 0, 0.5, 0);
  for (const [x, y] of [[-0.2, 0.86], [0.0, 0.94], [0.2, 0.86]]) k.add(tube([[x * 0.8, 0.6, 0], [x, 0.74, 0.01], [x * 1.15, y, 0.02]], [0.1, 0.105, 0.1], 12), fur);
  k.add(tube([[0.2, 0.42, 0.06], [0.42, 0.52, 0.1], [0.56, 0.7, 0.12]], [0.12, 0.16, 0.21], 16), sore); k.add(orb(0.235), sore, 0.57, 0.73, 0.12); k.add(orb(0.05, 1.3, 0.8, 0.5), '#f0a294', 0.52, 0.86, 0.32, flat);
  for (const a of [-0.35, 0.25, 0.85, 1.45]) k.add(new CylinderGeometry(0.006, 0.03, 0.16, 7), gold, 0.58 + sin(a) * 0.44, 0.76 + cos(a) * 0.44, 0.12, { rz: -a, line: 0.5 });
}

// ---------- What the big hand drops ----------

export function magnet(k) {
  k.add(new TorusGeometry(0.42, 0.18, 16, 22, PI), red, 0, 0.1, 0); for (const x of [-0.42, 0.42]) k.add(turned([[0.18, -0.25], [0.18, 0.1]], 16), red, x, 0, 0);
  for (const x of [-0.42, 0.42]) k.add(turned([[0.001, -0.48], [0.17, -0.47], [0.19, -0.44], [0.19, -0.23], [0.17, -0.21]], 18), silver, x, 0, 0);
}
export function giantCarrot(k) {
  k.add(turned([[0.001, 0], [0.09, 0.1], [0.2, 0.5], [0.33, 1], [0.45, 1.45], [0.47, 1.65], [0.38, 1.8], [0.16, 1.84], [0.001, 1.8]], 22), '#e87f2c');
  for (const [a, y, r] of [[0.1, 1.38, 0.435], [-0.6, 1.1, 0.36], [0.5, 0.9, 0.31], [-0.1, 0.6, 0.23]]) k.add(tube([-0.34, 0, 0.34].map((d) => [sin(a + d) * r, y, cos(a + d) * r]), [0.008, 0.02, 0.008], 6), '#c4631c', 0, 0, 0, flat);
  ringOf(5, (x, z, a, i) => { k.add(tube([[x * 0.06, 1.75, z * 0.06], [x * 0.16, 2.1, z * 0.16], [x * 0.42, 2.4 + (i % 2) * 0.14, z * 0.42]], [0.04, 0.035, 0.015], 7), '#5f9e45', 0, 0, 0, thin); for (const t of [0.5, 0.75, 1]) k.add(roughOrb(0.13 * (1.25 - t * 0.35), 1, 0.7, 1), i % 2 ? '#5f9e45' : '#6fae4e', x * 0.42 * t, 1.85 + t * (0.55 + (i % 2) * 0.14), z * 0.42 * t, thin); });
}
export function apples(k) {
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05, x = sin(a) * (0.7 + (i % 2) * 0.4), z = 0.6 + cos(a) * 0.5;
    k.add(turned([[0.001, 0.015], [0.07, 0], [0.13, 0.07], [0.162, 0.18], [0.13, 0.27], [0.06, 0.285], [0.001, 0.25]], 16), i % 3 ? '#cf4636' : '#a9b84a', x, 0, z);
    k.add(tube([[0, 0.25, 0], [0.01, 0.31, 0], [0.035, 0.36, 0]], [0.012, 0.012, 0.015], 6), darkWood, x, 0, z, flat); k.add(orb(0.055, 1.3, 0.3, 0.7), '#5f9e45', x + 0.075, 0.335, z, thin);
  }
}
export function popcorn(k) { for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 0.24 * Math.sqrt(i), y = 0.1 + (i % 4) * 0.09; for (const [x, up, z, r] of [[0, 0, 0, 0.085], [0.07, 0.03, 0.02, 0.066], [-0.06, 0.035, 0.03, 0.07], [0.01, 0.075, -0.02, 0.066]]) k.add(roughOrb(r, 1, 1, 1), i % 3 ? '#faf0d2' : '#f1dc98', sin(a) * d + x, y + up, cos(a) * d + z, { line: 0.4 }); k.add(roughOrb(0.03, 1, 1, 1), '#c98a3a', sin(a) * d + 0.02, y + 0.01, cos(a) * d + 0.085, flat); } }

// ---------- What he wears and uses ----------

const lens = (wide, high) => outline([[-wide, high], [wide, high], [wide, -high * 0.2], [wide * 0.8, -high, 0, -high], [-wide * 0.8, -high, -wide, -high * 0.2]]);
export function shades(k) {
  for (const x of [-0.1, 0.1]) { k.add(cutout(lens(0.085, 0.062), 0.045, 0.012), INK, x, 0.49, 0.41, { line: 0.7 }); k.add(cutout(outline([[-0.05, 0.035], [-0.01, 0.035], [-0.035, -0.02], [-0.06, -0.01]]), 0.02, 0.004), '#7d8fa6', x, 0.49, 0.43, flat); k.add(tube([[x * 1.8, 0.53, 0.4], [x * 2.1, 0.53, 0.25], [x * 2, 0.5, 0.08]], [0.018, 0.018, 0.022], 7), INK, 0, 0, 0, { line: 0.4 }); }
  k.add(tube([[-0.04, 0.53, 0.42], [0, 0.545, 0.425], [0.04, 0.53, 0.42]], [0.016, 0.016, 0.016], 6), INK, 0, 0, 0, { line: 0.4 });
}
export function goggles(k) {
  k.add(cutout(outline([[-0.24, -0.02], [-0.32, -0.02, -0.32, 0.06], [-0.32, 0.17], [-0.32, 0.23, -0.24, 0.23], [0.24, 0.23], [0.32, 0.23, 0.32, 0.17], [0.32, 0.06], [0.32, -0.02, 0.24, -0.02], [0.07, -0.02], [0, 0.05, -0.07, -0.02]]), 0.2, 0.035), '#e6e8ea', 0, 0, 0.43);
  k.add(cutout(outline([[-0.2, 0.05], [-0.25, 0.05, -0.25, 0.1], [-0.25, 0.14], [-0.25, 0.18, -0.2, 0.18], [0.2, 0.18], [0.25, 0.18, 0.25, 0.14], [0.25, 0.1], [0.25, 0.05, 0.2, 0.05]]), 0.05, 0.012), '#2f3b4d', 0, 0, 0.53, flat);
  k.add(tube([[-0.18, 0.15, 0.56], [-0.05, 0.155, 0.56], [0.03, 0.15, 0.56]], [0.008, 0.011, 0.006], 6), '#8fd3df', 0, 0, 0, { line: 0, glow: 2 });
  for (const x of [-1, 1]) k.add(tube([[x * 0.31, 0.11, 0.42], [x * 0.43, 0.12, 0.25], [x * 0.45, 0.13, 0.02]], [0.045, 0.04, 0.035], 8), dark, 0, 0, 0, thin);
}
export function spyglass(k) {
  ringOf(3, (x, z) => k.add(tube([[x * 0.05, 1.05, z * 0.05], [x * 0.2, 0.55, z * 0.2], [x * 0.34, 0, z * 0.34]], [0.035, 0.032, 0.04], 8), darkWood)); k.add(orb(0.09, 1, 0.8, 1), dark, 0, 1.08, 0, thin);
  k.add(turned([[0.001, -0.62], [0.09, -0.62], [0.09, -0.54], [0.065, -0.52], [0.065, -0.2], [0.095, -0.18], [0.095, 0.2], [0.125, 0.22], [0.125, 0.56], [0.155, 0.58], [0.155, 0.68], [0.12, 0.68], [0.12, 0.64], [0.001, 0.64]], 20), '#c99a3a', 0, 1.2, 0, { rx: 1 });
  k.add(turned([[0.098, -0.14], [0.1, 0], [0.098, 0.16]], 20), darkWood, 0, 1.2, 0, { rx: 1, line: 0 });
}
export function gramophone(k) {
  for (const x of [-0.24, 0.24]) for (const z of [-0.24, 0.24]) k.add(turned([[0.03, 0], [0.045, 0.05], [0.03, 0.16], [0.04, 0.36]], 9), darkWood, x, 0, z, thin);
  k.add(cutout(outline([[-0.34, 0.34], [0.34, 0.34], [0.34, 0.4], [0.3, 0.42], [0.3, 0.64], [0.35, 0.66], [0.35, 0.71], [-0.35, 0.71], [-0.35, 0.66], [-0.3, 0.64], [-0.3, 0.42], [-0.34, 0.4]]), 0.66, 0.02), darkWood);
  k.add(turned([[0.27, 0.72], [0.27, 0.75], [0.001, 0.755]], 26), INK, 0, 0, 0.03, thin); k.add(turned([[0.08, 0.75], [0.08, 0.762], [0.001, 0.765]], 16), red, 0, 0, 0.03, flat);
  // The horn: a bent neck, then petals
  k.add(tube([[0.08, 0.78, 0.12], [0.2, 0.86, -0.02], [0.14, 1.0, -0.24], [0, 1.16, -0.26]], [0.025, 0.03, 0.04, 0.06], 10), gold);
  const horn = (a, b, out) => { const r = 0.05 + 0.44 * b ** 2.3 + 0.035 * b ** 4 * Math.abs(sin(a * 4)); return out.set(sin(a) * r, cos(a) * r, b * 0.56); };
  k.add(sheet(horn, 40, 9, (u, v) => [u * TAU, v, 0]), '#c08a2c', 0, 1.14, -0.27, { rx: -0.35, line: 0 }); k.add(sheet(horn, 40, 9, (u, v) => [-u * TAU, v, 0.006]), gold, 0, 1.14, -0.27, { rx: -0.35, line: 0 });
  k.add(tube([[0.33, 0.52, 0], [0.46, 0.52, 0], [0.46, 0.4, 0], [0.52, 0.4, 0]], [0.016, 0.016, 0.016, 0.022], 6), gold, 0, 0, 0, thin);
}
export function book(k) { // He holds it with the pages towards him
  for (const x of [-1, 1]) {
    const cover = cutout(outline([[0.005, 0], [0.32, 0], [0.34, 0, 0.34, 0.02], [0.34, 0.42], [0.34, 0.44, 0.32, 0.44], [0.005, 0.44]]), 0.045, 0.01); if (x < 0) cover.rotateY(PI);
    k.add(cover, '#3d6398', 0, -0.2, 0, { ry: x * -0.35 });
    k.box(0.29, 0.38, 0.06, '#f3ecd8', x * 0.155, -0.17, -0.05 + 0.055, { ry: x * -0.35, line: 0 });
    k.box(0.2, 0.025, 0.012, gold, x * 0.17, 0.14, 0.09, { ry: x * -0.35, line: 0 }); k.box(0.2, 0.025, 0.012, gold, x * 0.17, -0.12, 0.09, { ry: x * -0.35, line: 0 });
  }
  k.add(tube([[0, -0.2, 0.01], [0, 0, 0.015], [0, 0.24, 0.01]], [0.03, 0.03, 0.03], 8), '#335482', 0, 0, 0, thin);
  k.add(tube([[0.03, -0.16, -0.03], [0.035, -0.26, -0.02], [0.05, -0.32, 0]], [0.014, 0.014, 0.018], 6), red, 0, 0, 0, { line: 0.3 });
}
export function phone(k) {
  k.add(cutout(outline([[-0.09, -0.2], [0.09, -0.2], [0.13, -0.2, 0.13, -0.16], [0.13, 0.18], [0.13, 0.22, 0.09, 0.22], [-0.09, 0.22], [-0.13, 0.22, -0.13, 0.18], [-0.13, -0.16], [-0.13, -0.2, -0.09, -0.2]]), 0.045, 0.012), '#4a5262');
  k.box(0.21, 0.35, 0.02, '#a8e4ff', 0, -0.165, -0.022, { glow: 2, line: 0 });
  k.add(cutout(outline([[-0.1, 0.09], [0.0, 0.09], [0.0, 0.19], [-0.1, 0.19]]), 0.03, 0.008), '#333a47', 0, 0, 0.03, { line: 0.3 }); for (const [x, y] of [[-0.072, 0.162], [-0.028, 0.118]]) k.add(orb(0.019, 1, 1, 0.5), '#8fa6b8', x, y, 0.048, flat);
}
export function mat(k) { // Half unrolled, it never lies quite flat
  k.add(cutout(outline([[-0.4, -0.72], [0.4, -0.72], [0.43, -0.72, 0.43, -0.69], [0.43, 0.66], [-0.43, 0.66], [-0.43, -0.69], [-0.43, -0.72, -0.4, -0.72]]), 0.04, 0.012), '#5f8fa0', 0, 0.025, 0, { rx: -PI / 2 });
  for (const x of [-0.34, 0.34]) k.box(0.03, 0.006, 1.26, '#dfe8e4', x, 0.046, 0.05, flat);
  k.add(new CylinderGeometry(0.065, 0.065, 0.86, 14).rotateZ(PI / 2), '#5f8fa0', 0, 0.075, -0.68); for (const x of [-0.435, 0.435]) k.add(new TorusGeometry(0.035, 0.008, 5, 14).rotateY(PI / 2), '#3f6675', x, 0.075, -0.68, flat);
}
export function squareWheel(k) { // The first wheel. So close.
  const block = outline([[-0.5, -0.62], [0.5, -0.62], [0.62, -0.62, 0.62, -0.5], [0.62, 0.5], [0.62, 0.62, 0.5, 0.62], [-0.5, 0.62], [-0.62, 0.62, -0.62, 0.5], [-0.62, -0.5], [-0.62, -0.62, -0.5, -0.62]]);
  block.holes.push(new Path().absarc(0, 0, 0.17, 0, TAU, true));
  k.add(cutout(block, 0.34, 0.05), '#a8a197'); k.add(new CylinderGeometry(0.17, 0.17, 0.2, 18).rotateX(PI / 2), '#5d5751', 0, 0, 0, flat);
  for (const [x, y, w, rz] of [[-0.34, 0.32, 0.2, 0.7], [0.36, -0.36, 0.24, 0.5], [0.38, 0.28, 0.14, -0.6]]) k.box(w, 0.025, 0.01, '#857d74', x, y, 0.17, { rz, line: 0 });
}
export function glove(k) { // The big hand's own glove, lying flat
  k.add(orb(0.45, 1, 0.5, 1.12), white, 0, 0, -0.06);
  for (const [x, z] of [[-0.28, 0.62], [0, 0.74], [0.28, 0.62]]) k.add(tube([[x * 0.8, 0, 0.15], [x, 0, 0.42], [x * 1.08, -0.02, z]], [0.14, 0.15, 0.14], 14), white);
  k.add(tube([[0.3, 0, -0.18], [0.52, 0, -0.02], [0.6, 0.0, 0.2]], [0.14, 0.14, 0.12], 14), white);
  for (const x of [-0.16, 0, 0.16]) k.add(tube([[x, 0.2, -0.16], [x, 0.235, 0], [x, 0.215, 0.14]], [0.012, 0.018, 0.012], 6), '#b9b3a6', 0, 0, 0, flat);
  k.add(turned([[0.29, -0.13], [0.35, -0.11], [0.35, 0.11], [0.29, 0.13], [0.001, 0.13]], 24).scale(1, 1, 0.65), red, 0, 0, -0.5, { rx: PI / 2 });
}
export function bedFloat(k) { // Nothing holds it up. He checked.
  k.add(cutout(outline([[-0.4, -1.05], [0.4, -1.05], [0.5, -1.05, 0.5, -0.95], [0.5, 0.95], [0.5, 1.05, 0.4, 1.05], [-0.4, 1.05], [-0.5, 1.05, -0.5, 0.95], [-0.5, -0.95], [-0.5, -1.05, -0.4, -1.05]]), 0.12, 0.03), '#dfe3e6', 0, 0.22, 0, { rx: -PI / 2 });
  k.add(cutout(outline([[-0.4, -0.98], [0.4, -0.98], [0.45, -0.98, 0.45, -0.9], [0.45, 0.9], [0.45, 0.98, 0.4, 0.98], [-0.4, 0.98], [-0.45, 0.98, -0.45, 0.9], [-0.45, -0.9], [-0.45, -0.98, -0.4, -0.98]]), 0.12, 0.05), white, 0, 0.33, 0, { rx: -PI / 2, line: 0.7 });
  k.add(orb(0.32, 1, 0.26, 0.6), '#cfe3e0', 0, 0.42, -0.72); k.add(cutout(outline([[-0.48, -0.95], [0.48, -0.95], [0.48, -0.05], [-0.48, -0.05]]), 0.09, 0.035), '#4f8f94', 0, 0.385, 0, { rx: -PI / 2, line: 0.7 }); k.box(0.97, 0.03, 0.12, '#e8efec', 0, 0.42, 0.1, flat);
  for (const z of [-0.6, 0.6]) k.add(new TorusGeometry(0.2, 0.035, 8, 22).rotateX(PI / 2), '#8fd3df', 0, 0.12, z, { glow: 2, line: 0.4 });
}
export function bedWater(k) {
  k.add(cutout(outline([[-0.6, -1.12], [0.6, -1.12], [0.6, 1.12], [-0.6, 1.12]]), 0.3, 0.03), darkWood, 0, 0.15, 0, { rx: -PI / 2 });
  const water = (a, b, out) => out.set(a * 0.52, 0.29 + 0.13 * (1 - a ** 6) * (1 - b ** 6) + 0.025 * sin(a * 4) * sin(b * 7), -b * 1.02);
  k.add(sheet(water, 18, 26, (u, v) => [u * 2 - 1, v * 2 - 1, 0]), '#5aa9d8', 0, 0, 0, thin);
  for (const [x, z, w] of [[-0.2, 0.5, 0.2], [0.2, -0.05, 0.16], [-0.1, 0.12, 0.1]]) k.add(tube([[x - w, 0.435, z], [x, 0.445, z + 0.04], [x + w, 0.435, z]], [0.006, 0.016, 0.006], 6), '#c9ecf5', 0, 0, 0, flat);
  k.add(orb(0.34, 1, 0.3, 0.55), white, 0, 0.48, -0.74);
}

// ---------- Stars, sparks, crumbs and dust ----------

const star = (r, depth) => cutout(outline(Array.from({ length: 10 }, (_, i) => [sin((i / 10) * TAU) * (i % 2 ? r * 0.48 : r), cos((i / 10) * TAU) * (i % 2 ? r * 0.48 : r)])), depth, depth * 0.3);
export function dizzyStars(k) { ringOf(5, (x, z, a, i) => k.add(star(i % 2 ? 0.1 : 0.13, 0.06), i % 2 ? '#f6e3a0' : gold, x * 0.5, (i % 2) * 0.06, z * 0.5, { ry: a, line: 0.8 })); }
export function fireworks(k) {
  for (const [cx, cy, size, color, tip] of [[-0.4, 0.3, 0.75, '#d9584a', '#f5cf3d'], [0.45, 0.75, 0.6, '#ec9a3c', '#f7f5ee'], [0.4, -0.15, 0.5, '#4f97cf', '#f5cf3d']]) {
    ringOf(12, (x, y, a, i) => { const from = 0.22 * size, to = (i % 2 ? 0.62 : 0.85) * size; k.add(tube([[cx + x * from, cy + y * from, 0], [cx + x * (from + to) * 0.5, cy + y * (from + to) * 0.5 + 0.02, 0.02], [cx + x * to, cy + y * to - 0.03, 0.03]], [0.008, 0.02, 0.036], 7), color, 0, 0, 0, { glow: 2, line: 0.5 }); k.add(roughOrb(0.045 * size + 0.01, 1, 1, 1), tip, cx + x * (to + 0.1), cy + y * (to + 0.1) - 0.04, 0.03, { glow: 2, line: 0.5 }); });
  }
}
export function cookie(k) {
  const dough = (a, b, out) => { const r = 0.56 * (1 + 0.02 * sin(a * 5 + 1) + 0.015 * sin(a * 9)) * Math.abs(cos(b)) ** 0.5; return out.set(sin(a) * r, 0.105 * Math.sign(sin(b)) * Math.abs(sin(b)) ** 0.75 + 0.012 * sin(a * 3) * cos(b), cos(a) * r); };
  k.add(sheet(dough, 40, 14, (u, v) => [u * TAU, (v - 0.5) * PI * 0.9999, 0]), '#cf9550');
  for (let i = 0; i < 8; i++) { const a = i * 2.4, d = 0.158 * Math.sqrt(i); k.add(roughOrb(0.075 + (i % 3) * 0.012, 1.1, 0.75, 0.9), '#5c3a22', sin(a) * d, 0.1, cos(a) * d, { ry: a, line: 0.5 }); }
  for (const [x, z, w, ry] of [[0.2, -0.24, 0.18, 0.4], [-0.3, 0.12, 0.14, 1.9], [0.08, 0.33, 0.12, -0.5]]) k.box(w, 0.008, 0.018, '#a87035', x, 0.103, z, { ry, line: 0 });
}
export function dryField(k) { // Cracked earth, and what used to be dinner
  k.box(1.9, 0.08, 1.7, '#c2a072');
  for (const [x, z, w, ry] of [[-0.62, -0.5, 0.5, 0.3], [-0.38, -0.3, 0.34, -1.1], [-0.2, -0.12, 0.42, 0.5], [0.1, -0.3, 0.4, 1.2], [0.42, -0.45, 0.5, -0.3], [0.25, 0.12, 0.44, -0.5], [0.6, 0.2, 0.4, 0.8], [-0.5, 0.25, 0.46, -0.4], [-0.28, 0.5, 0.36, 1.1], [0.1, 0.58, 0.44, 0.15], [0.68, 0.58, 0.3, -0.9]]) k.box(w, 0.008, 0.035, '#7d5c3c', x, 0.08, z, { ry, line: 0 });
  for (let i = 0; i < 12; i++) {
    const x = -0.72 + (i % 4) * 0.48, z = -0.58 + Math.floor(i / 4) * 0.56, way = i % 2 ? 1 : -1, high = 0.26 + (i % 3) * 0.05;
    k.add(tube([[0, 0.05, 0], [0.01 * way, high, 0], [0.09 * way, high + 0.07, 0.02], [0.17 * way, high - 0.03, 0.03]], [0.022, 0.02, 0.018, 0.012], 6), '#a98748', x, 0, z, thin);
    k.add(roughOrb(0.075, 1.5, 0.35, 0.7), '#b99a55', x - 0.06 * way, 0.17, z, { rz: 0, line: 0.5 }); k.add(roughOrb(0.05, 0.8, 1.2, 0.7), '#8f6d38', x + 0.17 * way, high - 0.06, z + 0.03, thin);
  }
}

// ---------- For the small scenes in antics.js ----------

export function plankBit(k) { k.box(0.235, 0.3, 0.07, '#c98f55', 0, -0.15, 0, { line: 0.6 }); for (const y of [-0.06, 0.05]) k.box(0.236, 0.012, 0.074, '#a8703f', 0, y, 0, flat); }
export function bittenPlank(k) {
  k.add(cutout(outline([[-0.75, -0.16], [0.42, -0.16], [0.5, -0.1, 0.36, -0.04], [0.52, 0.0, 0.38, 0.06], [0.5, 0.12, 0.3, 0.16], [-0.75, 0.16]]), 0.08, 0.01), '#c98f55'); for (const y of [-0.055, 0.055]) k.box(1.02, 0.012, 0.085, wood, -0.2, y, 0, flat);
  for (const [x, y] of [[0.62, -0.1], [0.7, 0.05], [0.58, 0.13]]) k.add(roughOrb(0.03, 1.4, 0.7, 1), '#e6c48f', x, y, 0, { line: 0.4 });
}
// The tree he has been working on: a stump and a top that hangs on by a thread
export function gnawedStump(k) {
  k.add(turned([[0.27, 0], [0.2, 0.1], [0.17, 0.3]], 14), darkWood, 0, 0, 0); k.add(turned([[0.17, 0.3], [0.045, 0.52], [0.001, 0.525]], 14), '#e6c48f', 0, 0, 0, thin);
  for (let i = 0; i < 7; i++) k.add(roughOrb(0.045, 1.5, 0.4, 0.9), '#e6c48f', sin(i * 2.4) * (0.3 + (i % 3) * 0.06), 0.02, cos(i * 2.4) * (0.3 + (i % 3) * 0.06), { ry: i, line: 0.4 });
}
export function gnawedTop(k) {
  k.add(turned([[0.001, 0], [0.04, 0.005], [0.15, 0.2]], 14), '#e6c48f', 0, 0, 0, thin); k.add(tube([[0, 0.2, 0], [0.02, 0.6, 0], [0, 1.05, 0]], [0.15, 0.13, 0.1], 12), darkWood);
  for (const [x, y, z, r, color] of [[0, 1.45, 0, 0.56, '#6fae4e'], [-0.38, 1.18, 0.08, 0.36, '#5f9e46'], [0.38, 1.22, -0.05, 0.38, '#5f9e46'], [0.05, 1.92, 0, 0.36, '#7cba58']]) k.add(skin(rock(r, { lumps: 0.1, turn: x * 5 + y }), 22, 14), color, x, y, z, { line: 0.8 });
}
export function motherGoose(k) { goose(k, 0, 0, 0); }
export function gosling(k) {
  const down = '#f3d465', bill = '#f08a3c';
  k.add(tube([[0, 0.2, -0.17], [0, 0.17, -0.08], [0, 0.16, 0.03], [0, 0.22, 0.1], [0, 0.32, 0.11]], [0.02, 0.1, 0.12, 0.085, 0.07], 14), down, 0, 0, 0, { line: 0.6 }); k.add(orb(0.088), down, 0, 0.37, 0.12, { line: 0.6 });
  k.add(tube([[0, 0.36, 0.19], [0, 0.35, 0.24], [0, 0.345, 0.26]], [0.032, 0.025, 0.01], 8), bill, 0, 0, 0, { line: 0.4 });
  for (const x of [-1, 1]) { k.add(orb(0.016), INK, x * 0.055, 0.395, 0.185, flat); k.add(orb(0.06, 0.4, 0.7, 1.1), '#dfb93f', x * 0.1, 0.18, -0.01, { line: 0.4 }); k.add(tube([[x * 0.05, 0.08, 0], [x * 0.05, 0.015, 0], [x * 0.05, 0.012, 0.06]], [0.016, 0.016, 0.024], 6), bill, 0, 0, 0, { line: 0.3 }); }
}
export function stopSign(k) { // a paw, because he can't spell in every age
  k.add(tube([[0, -0.5, 0], [0, 0.1, 0], [0, 0.5, 0]], [0.03, 0.028, 0.026], 8), wood, 0, 0, 0, thin); k.add(new CylinderGeometry(0.3, 0.3, 0.05, 8).rotateX(PI / 2).rotateZ(PI / 8), red, 0, 0.68, 0, { line: 0.8 }); k.add(new TorusGeometry(0.27, 0.016, 5, 8).rotateZ(PI / 8), white, 0, 0.68, 0.028, flat);
  k.add(orb(0.1, 1, 0.9, 0.3), white, 0, 0.64, 0.03, flat); for (let i = 0; i < 4; i++) k.add(orb(0.038, 0.8, 1.3, 0.5), white, -0.1 + i * 0.067, 0.755 + (i === 1 || i === 2 ? 0.03 : 0), 0.03, flat);
}
export function clod(k) { k.add(skin(rock(0.11, { lumps: 0.16 }), 10, 7), '#7c5334', 0, 0, 0, { line: 0.5 }); }
export function bee(k) {
  k.add(orb(0.1, 0.9, 0.85, 1.25), '#f2b632', 0, 0, 0, { line: 0.6 }); for (const [z, r] of [[-0.05, 0.084], [0.03, 0.089]]) k.add(new TorusGeometry(r, 0.017, 6, 18).scale(0.98, 0.94, 1), INK, 0, 0, z, flat);
  k.add(roughOrb(0.07), INK, 0, 0.015, 0.12, thin); k.add(tube([[0, 0, -0.11], [0, 0, -0.15], [0, 0, -0.18]], [0.02, 0.012, 0.002], 6), INK, 0, 0, 0, flat);
  for (const x of [-1, 1]) { k.add(orb(0.024), white, x * 0.035, 0.035, 0.175, flat); k.add(orb(0.011), INK, x * 0.036, 0.036, 0.196, flat); k.add(orb(0.085, 0.75, 0.14, 1), '#dfeef5', x * 0.09, 0.1, -0.02, { rz: x * 0.6, line: 0.4 }); }
}

// ---------- Who lives under the ground (ground.js) ----------

export function mole(k) {
  const fur = '#5a5260', pink = '#e3a3a0';
  k.add(tube([[0, 0, 0], [0, 0.35, 0], [0, 0.68, 0.02], [0, 0.86, 0.02]], [0.3, 0.33, 0.27, 0.12], 20), fur); k.add(orb(0.19, 0.95, 1.25, 0.5), '#8b8090', 0, 0.3, 0.2, flat);
  k.add(tube([[0, 0.6, 0.2], [0, 0.58, 0.34], [0, 0.58, 0.42]], [0.13, 0.085, 0.045], 12), '#7b7080', 0, 0, 0, thin); k.add(orb(0.068), pink, 0, 0.59, 0.46, thin);
  for (const x of [-1, 1]) {
    k.add(orb(0.05), white, x * 0.125, 0.705, 0.235, flat); k.add(orb(0.027), INK, x * 0.122, 0.705, 0.276, flat);
    for (const y of [0.56, 0.52]) k.add(tube([[x * 0.06, y, 0.38], [x * 0.16, y + 0.01, 0.38], [x * 0.25, y + (y - 0.54), 0.35]], [0.007, 0.006, 0.004], 5), INK, 0, 0, 0, flat);
    k.add(orb(0.115, 1, 0.6, 1.1), pink, x * 0.31, 0.33, 0.25, thin); for (const i of [-1, 0, 1]) k.add(orb(0.034, 0.8, 0.7, 1.9), '#f5e3d0', x * 0.31 + i * 0.065, 0.32, 0.38, { line: 0.3 });
  }
  for (const x of [-0.035, 0.035]) k.box(0.06, 0.07, 0.02, white, x, 0.465, 0.35, { line: 0.3 });
  k.add(turned([[0.38, 0], [0.38, 0.03], [0.265, 0.05], [0.25, 0.15], [0.15, 0.25], [0.001, 0.28]], 24), gold, 0, 0.84, -0.05, { rx: -0.16, line: 0.8 }); k.box(0.07, 0.05, 0.4, '#d99a22', 0, 1.08, -0.08, { rx: -0.16, line: 0.5 });
  k.add(orb(0.06, 1, 1, 0.6), '#fff3c0', 0, 0.99, 0.2, { glow: 2, line: 0.5 });
}
export function moleHole(k) {
  k.add(new CylinderGeometry(0.4, 0.4, 0.02, 22), '#38261a', 0, 0.02, 0, flat);
  ringOf(11, (x, z, a, i) => k.add(roughOrb(0.15 + (i % 3) * 0.025, 1.15, 0.72, 1), i % 2 ? '#7c5334' : '#8d6040', x * 0.45, 0.04, z * 0.45, { ry: a, line: 0.6 }));
}
export function whiteFlag(k) { k.add(tube([[0.42, 0.25, 0.3], [0.44, 0.7, 0.3], [0.46, 1.25, 0.3]], [0.024, 0.022, 0.02], 7), wood, 0, 0, 0, thin); k.add(cutout(outline([[0, 0], [0.2, 0.05], [0.42, -0.01], [0.42, 0.27], [0.2, 0.33], [0, 0.28]]), 0.025, 0.006), white, 0.46, 0.94, 0.3, { line: 0.7 }); }
export function littleFlower(k, which = 0) {
  const color = ['#e88aa0', '#f2b632', '#7f8fd0', '#f7f5ee', '#d9584a'][which % 5 || 0];
  k.add(tube([[0, 0, 0], [0.02, 0.2, 0], [0, 0.42, 0.02]], [0.022, 0.02, 0.018], 7), '#5f9e46', 0, 0, 0, thin); for (const x of [-1, 1]) k.add(orb(0.1, 1.2, 0.35, 0.55), '#6fae4e', x * 0.1, 0.13, 0, { rz: x * 0.6, line: 0.5 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; k.add(orb(0.085, 1, 1, 0.45), color, sin(a) * 0.115, 0.47 + cos(a) * 0.1, 0.05 - cos(a) * 0.045, { rx: -0.4, line: 0.5 }); } k.add(orb(0.065), which % 5 === 1 ? '#8a5a36' : gold, 0, 0.475, 0.085, thin);
}
export { coolSun, fallingStar } from './heaven.js';
