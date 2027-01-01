// Buildings people travel far to see. No two of them are alike, so there is always a reason to wait for the next one.
import { CylinderGeometry, TorusGeometry } from './three.module.js';
import { eye } from './creatures.js';
import { cutout, heartShape, outline } from './things.js';
import { roughOrb as orb, roughTube as tube } from './sculpt.js';

const { sin, cos, PI, max, sqrt } = Math;
const TAU = PI * 2, SIDES = [-1, 1];
const white = '#f7f5ee', cream = '#f6ead0', gold = '#f2b632', red = '#d9483b', stone = '#a8a198', wood = '#a8703f', darkWood = '#7a4b2a', leaf = '#70ae4f', glass = '#a8d8ea', neon = '#3ff0e0', orange = '#f3922c';
const flat = { line: 0 }, thin = { line: 0.55 }, lit = { glow: 1, line: 0.5 };

// A door with a round top, and a round window. a: which way round the house, out: how far from the middle
function door(k, a, out, { color = darkWood, w = 0.36, h = 0.58, y = 0, x = 0 } = {}) {
  const arch = (width, high) => outline([[-width / 2, 0], [width / 2, 0], [width / 2, high - width / 2], [width / 2, high, 0, high], [-width / 2, high, -width / 2, high - width / 2]]);
  const put = (shape, tone, z, options) => k.add(shape.translate(x, y, out + z).rotateY(a), tone, 0, 0, 0, options);
  put(cutout(arch(w + 0.12, h + 0.06), 0.09, 0.02), cream, 0, thin); put(cutout(arch(w, h), 0.09, 0.02), color, 0.03, flat); k.add(orb(0.03).translate(x + w * 0.3, y + h * 0.42, out + 0.09).rotateY(a), gold, 0, 0, 0, flat);
}
const pane = (k, a, y, out, r = 0.15, color = glass, tilt = 0) => { k.add(new TorusGeometry(r, r * 0.22, 5, 16).rotateX(-tilt).translate(0, y, out).rotateY(a), cream, 0, 0, 0, thin); k.add(new CylinderGeometry(r, r, 0.03, 20).rotateX(PI / 2 - tilt).translate(0, y, out).rotateY(a), color, 0, 0, 0, { glow: 1, line: 0 }); };
const base = (k, r, color = stone, h = 0.14) => k.cyl(r, r + 0.06, h, color, 0, 0, 0, { seg: 28 });

// ---------- Bronze, iron, empire ----------


// ---------- Village, kingdom, discovery ----------

export function leaningTower(k) {
  const lean = 0.17, at = (y) => y * lean;
  k.step(() => base(k, 0.75)); for (let i = 0; i < 5; i++) { const y = 0.14 + i * 0.52, s = 0.5 - i * 0.02; k.step(() => { k.cyl(s * 0.82, s * 0.82, 0.46, cream, at(y), y, 0, { seg: 22, rz: 0 }); k.cyl(s + 0.03, s + 0.03, 0.07, white, at(y + 0.45), y + 0.45, 0, { seg: 24, line: 0.7 }); for (let n = 0; n < 9; n++) { const a = (n / 9) * TAU; k.cyl(0.035, 0.035, 0.45, white, at(y + 0.2) + sin(a) * s * 0.95, y, cos(a) * s * 0.95, { seg: 8, line: 0.45 }); } }); }
  k.step(() => { k.cyl(0.27, 0.29, 0.3, cream, at(2.8), 2.76, 0, { seg: 20 }); k.add(orb(0.29, 1, 0.75, 1), '#c2553d', at(3.06), 3.06, 0); }); k.step(() => door(k, 0, 0.42, { h: 0.42, w: 0.24, y: 0.12 }));
  // A stick. It will hold.
  k.step(() => k.add(tube([[1.05, 0, 0.1], [0.92, 0.75, 0.08], [0.78, 1.5, 0.05]], [0.05, 0.045, 0.045], 10), darkWood));
}

// ---------- Steam, atomic, concrete ----------

export function duckShop(k) {
  const yellow = '#ffd23f';
  k.step(() => { k.cyl(1, 1.04, 0.06, '#7fc4e8', 0, 0, 0, { seg: 28, line: 0.6 }); }); k.step(() => k.add(tube([[0, 0.98, -0.95], [0, 0.72, -0.72], [0, 0.55, -0.15], [0, 0.55, 0.35], [0, 0.7, 0.62]], [0.05, 0.36, 0.66, 0.6, 0.25], 28), yellow)); k.step(() => k.add(orb(0.46, 1, 0.98, 0.98), yellow, 0, 1.42, 0.35));
  k.step(() => { k.add(orb(0.23, 1.1, 0.32, 1), orange, 0, 1.34, 0.86, thin); k.add(orb(0.18, 1.1, 0.25, 1), '#d9771c', 0, 1.27, 0.82, thin); for (const x of SIDES) eye(k, x * 0.21, 1.52, 0.73, 0.075, { a: x * 0.45 }); }); k.step(() => { for (const x of SIDES) k.add(orb(0.36, 0.3, 0.75, 1.15), '#f2b632', x * 0.63, 0.66, -0.1, { rx: 0.25 }); });
  k.step(() => { k.add(cutout(outline([[-0.17, 0], [0.17, 0], [0.17, 0.3], [0.17, 0.46, 0, 0.46], [-0.17, 0.46, -0.17, 0.3]]), 0.1, 0.02), darkWood, 0, 0.05, 0.9, thin); pane(k, 0.95, 0.62, 0.72, 0.12); }); k.step(() => { for (const x of [-0.05, 0.02, 0.08]) k.add(orb(0.06, 0.6, 1.6, 0.6), yellow, x, 1.9, 0.33, { rz: -x * 6, line: 0.5 }); });
}
export function donutShop(k) {
  k.step(() => k.box(1.5, 0.62, 1.0, cream, 0, 0, 0)); k.step(() => { k.box(1.65, 0.09, 1.15, '#e8746a', 0, 0.62, 0); k.box(0.62, 0.34, 0.04, glass, -0.36, 0.18, 0.5, lit); }); k.step(() => door(k, 0, 0.5, { x: 0.38, h: 0.5, w: 0.3, color: '#5fa8a0' }));
  k.step(() => { for (let i = 0; i < 6; i++) k.add(orb(0.14, 1, 0.45, 1.5), i % 2 ? white : '#e8746a', -0.6 + i * 0.24, 0.6, 0.62, thin); });
  k.step(() => k.add(new TorusGeometry(0.56, 0.27, 12, 28), '#d99a4a', 0, 1.5, 0)); k.step(() => { k.add(new TorusGeometry(0.56, 0.262, 12, 28).scale(1, 1, 0.9), '#ff7f8f', 0, 1.5, 0.07, { line: 0.4 }); }); k.step(() => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.56 + ((i % 5) - 2) * 0.075, z = 0.07 + 0.24 * sqrt(max(0, 1 - ((r - 0.56) / 0.27) ** 2)); k.add(orb(0.032, 2.1, 0.8, 0.8), [white, '#ffd23f', neon, '#7a4fa3'][i % 4], sin(a) * r, 1.5 + cos(a) * r, z, { rz: i * 1.7, line: 0 }); } });
}

// ---------- Neon and online ----------

// ---------- Green ----------

export function beaverLodge(k) {
  const logs = [wood, '#8d5a34', '#b97f4c'];
  k.step(() => { k.cyl(1.0, 1.04, 0.07, '#4fa8cf', 0, 0, 0, { seg: 28, line: 0.6 }); }); k.step(() => k.add(orb(0.72, 1, 0.95, 1), darkWood, 0, 0.12, -0.05));
  for (let layer = 0; layer < 5; layer++) k.step(() => { const n = 13 - layer * 2, y = 0.16 + layer * 0.19, r = 0.74 * sqrt(max(0.05, 1 - (layer * 0.2) ** 2)); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + layer * 0.5, wild = sin(i * 7.3 + layer) * 0.5; if (layer < 3 && cos(a) > 0.87) continue; k.add(tube([[-0.27, -0.05 - wild * 0.1, 0], [0, 0, 0.03], [0.27, 0.05 + wild * 0.1, 0]], [0.06, 0.065, 0.055], 8).rotateX(-layer * 0.25).translate(0, y, r).rotateY(a), logs[(i + layer) % 3], 0, 0, 0, { line: 0.6 }); } });
  k.step(() => { door(k, 0, 0.68, { h: 0.5, y: 0.06, color: '#3f7f5f' }); k.add(heartShape(0.06, 0.03), red, 0, 0.36, 0.77, flat); }); k.step(() => { k.add(orb(0.2, 1, 0.28, 0.9), leaf, 0.15, 1.05, 0.05, thin); k.add(tube([[0, 0.98, 0], [0, 1.4, 0], [0, 1.75, 0]], [0.02, 0.02, 0.018], 6), darkWood, 0, 0, 0, { line: 0.4 }); k.add(tube([[0.02, 1.62, 0], [0.22, 1.64, 0.03], [0.42, 1.6, -0.02]], [0.1, 0.11, 0.09], 8, 0.14), orange, 0, 0, 0, thin); });
}

// ---------- Future and space ----------

