// Everybody on the island who isn't a beaver or the dog: animals, visitors, and the stars of the big moments.
// Sculpted the same way as he is: soft bodies made of one piece, and eyes that shine. They all look at +z.
import { ConeGeometry, CylinderGeometry, ExtrudeGeometry, Shape, TorusGeometry } from './three.module.js';
import { eyes, face, mouth } from './person.js';
import { orb, roughOrb, spot, tube as sausage } from './sculpt.js';
import { skin, turned } from './props.js';

const { sin, cos, PI, abs, max } = Math;
const INK = '#2a1a1f', cream = '#f6ead0', white = '#f7f5ee', gold = '#f2b632', red = '#d9483b', steel = '#8d99a6', dark = '#3c4152', wood = '#a8703f', darkWood = '#7a4b2a', beak = '#f3a02c';
const SIDES = [-1, 1];
// Round ends, and no more corners than somebody this small needs
export function tube(points, radii, round = 12, flat = 1) {
  const r = max(...radii);
  return sausage(points, radii, r < 0.03 ? 6 : r < 0.08 ? 10 : r < 0.2 ? Math.min(round, 16) : Math.min(round, 26), flat, { closed: max(radii[0], radii.at(-1)) > 0.012, steps: r < 0.02 ? 14 : r < 0.12 ? 10 : 16 });
}
const flat = { line: 0 }, thin = { line: 0.55 };

// ---------- Faces ----------

// a: how far the eye is turned to the side. ball: the colour of a big round eye with a pupil in it
export function eye(k, x, y, z, r, { a = 0, ball = null, slit = 1, iris = INK } = {}) {
  const [ox, oz] = [sin(a), cos(a)];
  if (ball) { k.add(orb(r * 1.6, 1, 1.12, 0.62), ball, x, y, z, { ry: a, line: 0.5 }); x += ox * r * 0.62; z += oz * r * 0.62; }
  if (iris !== INK) { k.add(orb(r * 1.12, 1, 1.12, 0.5), iris, x, y, z, { ry: a, line: 0 }); x += ox * r * 0.18; z += oz * r * 0.18; }
  k.add(orb(r * (slit < 1 ? 0.95 : 1), 0.9 * slit, 1.15, 0.5), INK, x, y, z, { ry: a, line: 0 });
  k.add(orb(r * 0.36, 1, 1.1, 0.6), '#ffffff', x + oz * r * 0.3 + ox * r * 0.42, y + r * 0.42, z - ox * r * 0.3 + oz * r * 0.42, { ry: a, line: 0, glow: 2 });
  k.add(orb(r * 0.17), '#ffffff', x - oz * r * 0.32 + ox * r * 0.45, y - r * 0.42, z + ox * r * 0.32 + oz * r * 0.45, { line: 0, glow: 2 });
}
// The mouth every animal has: two little curves under the nose
function snoutLine(k, y, z, w, back = 0.4) {
  k.add(tube([[-w, y + w * 0.35, z - w * back], [-w * 0.5, y - w * 0.15, z - w * 0.1], [0, y + w * 0.25, z], [w * 0.5, y - w * 0.15, z - w * 0.1], [w, y + w * 0.35, z - w * back]], [w * 0.1, w * 0.13, w * 0.1], 6), INK, 0, 0, 0, flat);
}
const brow = (k, x, y, z, w, tilt, color = INK, a = 0) => k.add(tube([[-w, -tilt * w, 0], [0, w * 0.22, 0.004], [w, tilt * w, 0]], [w * 0.14, w * 0.24, w * 0.14], 6), color, x, y, z, { ry: a, line: 0 });
const nose = (k, y, z, r, color = INK) => { k.add(orb(r, 1.3, 0.9, 0.8), color, 0, y, z, flat); k.add(orb(r * 0.28), '#ffffff', r * 0.35, y + r * 0.45, z + r * 0.55, { line: 0, glow: 2 }); };
const hoof = (k, x, z, r, color) => k.cyl(r * 0.95, r * 1.2, r * 1.6, color, x, 0, z, { seg: 14 });

// ---------- Animals ----------

export function mammoth(k) {
  const wool = '#8a5231', deep = '#6b3c22', light = '#a86c42';
  k.add(tube([[0, 0.78, -0.92], [0, 0.9, -0.7], [0, 1.0, -0.25], [0, 1.08, 0.2], [0, 1.15, 0.5]], [0.05, 0.42, 0.62, 0.58, 0.3], 26), wool);
  // A skirt of wool, one lock next to the other
  for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; k.add(orb(0.15, 0.95, 1.75, 0.65), i % 2 ? deep : wool, sin(a) * 0.5, 0.56 + (i % 3) * 0.03, -0.2 + cos(a) * 0.62, { ry: a, line: 0.6 }); }
  for (const x of SIDES) for (const z of [-0.55, 0.22]) {
    k.add(tube([[x * 0.29, 0.6, z], [x * 0.29, 0.3, z], [x * 0.29, 0.03, z]], [0.18, 0.17, 0.2], 18), deep);
    for (const t of [-0.1, 0, 0.1]) k.add(orb(0.045, 1, 0.8, 0.7), cream, x * 0.29 + t, 0.07, z + 0.185 - abs(t) * 0.35, thin);
  }
  k.add(orb(0.47, 0.98, 1.08, 0.92), wool, 0, 1.36, 0.56);
  for (const [x, y, z, r] of [[0, 1.86, 0.5, 0.2], [-0.17, 1.76, 0.6, 0.16], [0.17, 1.76, 0.6, 0.16], [-0.1, 1.72, 0.76, 0.12], [0.1, 1.74, 0.77, 0.12], [0, 1.74, 0.3, 0.2]]) k.add(orb(r, 1, 1.1, 1), deep, x, y, z, { line: 0.6 });
  k.add(tube([[0, 1.3, 0.9], [0, 0.98, 1.12], [0, 0.62, 1.12], [0, 0.38, 1.24], [0, 0.44, 1.42], [0, 0.56, 1.44]], [0.21, 0.17, 0.13, 0.105, 0.095, 0.085], 20), wool);
  for (const y of [1.0, 0.86, 0.73, 0.61]) k.add(tube([[-0.12, y + 0.02, 1.2], [0, y, 1.27], [0.12, y + 0.02, 1.2]], [0.008, 0.013, 0.008], 6), deep, 0, 0, 0, flat);
  for (const x of SIDES) {
    k.add(tube([[x * 0.23, 1.08, 0.88], [x * 0.38, 0.76, 1.08], [x * 0.42, 0.58, 1.4], [x * 0.28, 0.68, 1.68], [x * 0.16, 0.86, 1.74]], [0.085, 0.085, 0.07, 0.045, 0.012], 16), cream);
    k.add(orb(0.24, 0.38, 1.2, 0.88), wool, x * 0.5, 1.32, 0.42, { rz: x * 0.22 }); k.add(orb(0.16, 0.3, 1.2, 0.85), light, x * 0.565, 1.3, 0.47, { rz: x * 0.22, line: 0 });
    eye(k, x * 0.215, 1.45, 0.95, 0.062, { a: x * 0.4 }); brow(k, x * 0.215, 1.57, 0.95, 0.075, -x * 0.4, deep, x * 0.4);
  }
  k.add(tube([[0, 1.0, -0.86], [0, 0.85, -1.04], [0, 0.62, -1.08]], [0.05, 0.035, 0.03], 10), deep); k.add(orb(0.08, 0.8, 1.4, 0.8), deep, 0, 0.55, -1.08);
}

export function deer(k) {
  const coat = '#bf7f45', deep = '#8a5a36';
  k.add(tube([[0, 0.76, -0.5], [0, 0.77, -0.36], [0, 0.74, -0.1], [0, 0.76, 0.14], [0, 0.95, 0.34], [0, 1.16, 0.42], [0, 1.27, 0.44]], [0.04, 0.2, 0.235, 0.23, 0.15, 0.115, 0.1], 22), coat);
  k.add(tube([[0, 0.62, -0.2], [0, 0.6, 0.05], [0, 0.72, 0.28], [0, 0.95, 0.42], [0, 1.1, 0.49]], [0.06, 0.16, 0.15, 0.1, 0.06], 16), cream, 0, 0, 0, flat);
  for (const x of SIDES) for (const z of [-0.33, 0.17]) { k.add(tube([[x * 0.13, 0.74, z], [x * 0.14, 0.42, z - 0.02], [x * 0.14, 0.24, z + 0.01], [x * 0.14, 0.06, z]], [0.11, 0.055, 0.042, 0.045], 14), coat); hoof(k, x * 0.14, z, 0.045, '#4b3024'); }
  k.add(orb(0.185, 0.98, 0.95, 1.05), coat, 0, 1.36, 0.5); k.add(tube([[0, 1.33, 0.58], [0, 1.3, 0.7], [0, 1.28, 0.79]], [0.12, 0.095, 0.06], 16), cream); nose(k, 1.31, 0.83, 0.035); snoutLine(k, 1.235, 0.79, 0.045);
  for (const x of SIDES) {
    eye(k, x * 0.12, 1.4, 0.645, 0.045, { a: x * 0.55 });
    k.add(orb(0.13, 1.25, 0.55, 0.35), coat, x * 0.26, 1.47, 0.42, { rz: x * 0.45 }); k.add(orb(0.085, 1.25, 0.5, 0.3), '#ffd9c2', x * 0.27, 1.475, 0.455, { rz: x * 0.45, line: 0 });
    k.add(tube([[x * 0.08, 1.5, 0.46], [x * 0.16, 1.72, 0.38], [x * 0.33, 1.9, 0.4], [x * 0.33, 2.14, 0.46]], [0.038, 0.034, 0.028, 0.012], 12), '#e8d2a4');
    k.add(tube([[x * 0.17, 1.74, 0.38], [x * 0.12, 1.88, 0.5], [x * 0.1, 2.02, 0.53]], [0.028, 0.022, 0.01], 10), '#e8d2a4'); k.add(tube([[x * 0.31, 1.88, 0.4], [x * 0.45, 1.98, 0.38], [x * 0.5, 2.1, 0.4]], [0.026, 0.02, 0.01], 10), '#e8d2a4');
    for (const [y, z] of [[0.92, -0.3], [0.87, -0.12], [0.93, 0.02], [0.84, -0.4]]) k.add(orb(0.03, 0.5, 1, 1), '#fff4e2', x * (0.24 - (y - 0.8) * 0.75), y, z, flat);
  }
  k.add(orb(0.085, 0.9, 1.25, 0.7), white, 0, 0.83, -0.5, { rx: 0.4, line: 0.6 }); k.add(orb(0.05, 0.9, 1.3, 0.5), deep, 0, 0.87, -0.53, { rx: 0.4, line: 0 });
}

export function horse(k) {
  const coat = '#8a5a36', deep = '#4b3024';
  k.add(tube([[0, 0.56, 0.24], [0, 0.57, 0.36], [0, 0.54, 0.58], [0, 0.57, 0.8], [0, 0.76, 0.95], [0, 0.96, 1.04]], [0.05, 0.17, 0.19, 0.18, 0.125, 0.1], 20), coat);
  k.add(tube([[0, 1.08, 0.98], [0, 1.02, 1.12], [0, 0.9, 1.27], [0, 0.84, 1.35]], [0.08, 0.115, 0.085, 0.05], 18), coat); k.add(orb(0.085, 0.95, 0.85, 1), '#d9b48a', 0, 0.875, 1.31, { line: 0.6 });
  for (const x of SIDES) {
    for (const z of [0.4, 0.8]) { k.add(tube([[x * 0.1, 0.5, z], [x * 0.105, 0.28, z - 0.01], [x * 0.105, 0.06, z]], [0.085, 0.048, 0.045], 14), coat); hoof(k, x * 0.105, z, 0.05, deep); }
    eye(k, x * 0.092, 1.03, 1.18, 0.03, { a: x * 0.85 }); k.add(orb(0.012), INK, x * 0.035, 0.89, 1.385, flat);
    k.add(orb(0.055, 0.5, 1.5, 0.5), coat, x * 0.055, 1.17, 1.02, thin);
    k.add(tube([[x * 0.1, 0.98, 1.2], [x * 0.14, 0.7, 0.9], [x * 0.2, 0.5, 0.45]], [0.013, 0.013, 0.013], 6), red, 0, 0, 0, flat);
  }
  for (const [y, z, r] of [[1.17, 1.08, 0.06], [1.13, 0.95, 0.075], [1.0, 0.88, 0.08], [0.88, 0.82, 0.08], [0.77, 0.74, 0.07]]) k.add(orb(r, 0.6, 1.1, 1), deep, 0, y, z, thin);
  k.add(tube([[0, 0.66, 0.26], [0, 0.6, 0.16], [0, 0.36, 0.14]], [0.035, 0.06, 0.015], 12), deep, 0, 0, 0, thin);
  // The cart
  k.box(0.52, 0.07, 0.78, darkWood, 0, 0.3, -0.27); for (const x of SIDES) { for (const y of [0.37, 0.47]) k.box(0.05, 0.08, 0.8, wood, x * 0.25, y, -0.27, thin); k.box(0.045, 0.045, 0.62, darkWood, x * 0.18, 0.42, 0.38, thin); }
  for (const z of [-0.65, 0.11]) for (const y of [0.37, 0.47]) k.box(0.5, 0.08, 0.05, wood, 0, y, z, thin);
  for (const x of SIDES) { k.add(new TorusGeometry(0.22, 0.035, 8, 22), darkWood, x * 0.32, 0.25, -0.27, { ry: PI / 2 }); for (let i = 0; i < 3; i++) k.add(new CylinderGeometry(0.018, 0.018, 0.42, 6), wood, x * 0.32, 0.25, -0.27, { rx: (i * PI) / 3, line: 0.3 }); k.add(orb(0.05), gold, x * 0.33, 0.25, -0.27, thin); }
  for (const [x, z, r] of [[-0.11, -0.42, 0.17], [0.12, -0.3, 0.18], [-0.05, -0.12, 0.17], [0.02, -0.28, 0.2]]) k.add(orb(r, 1, 0.8, 1), '#e8c65a', x, 0.58 + (r - 0.17) * 3, z, thin);
}

function fowl(k, s, { coat, wing = coat, line = 0.55 }) {
  const on = { line }, p = (list) => list.map((each) => each.map((v) => v * s)), r = (list) => list.map((v) => v * s);
  const add = (shape, color, x, y, z, options) => k.add(shape, color, x * s, y * s, z * s, options);
  k.add(tube(p([[0, 0.13, -0.02], [0, 0.22, -0.02], [0, 0.44, -0.02], [0, 0.66, 0.08], [0, 0.86, 0.15], [0, 1.0, 0.16], [0, 1.05, 0.16]]), r([0.03, 0.22, 0.34, 0.25, 0.185, 0.13, 0.03]), 24), coat, 0, 0, 0, on);
  for (const x of [-0.16, -0.08, 0, 0.08, 0.16]) k.add(tube(p([[x * 0.5, 0.42, -0.24], [x * 1.1, 0.68, -0.4], [x * 1.6, 0.86 - abs(x) * 0.8, -0.54], [x * 1.7, 0.84 - abs(x), -0.62]]), r([0.09, 0.09, 0.075, 0.02]), 12), x % 0.16 ? wing : coat, 0, 0, 0, on);
  for (const x of SIDES) {
    add(orb(0.21 * s, 0.38, 0.86, 1.15), wing, x * 0.315, 0.47, -0.02, on);
    for (const [y, z] of [[0.42, -0.2], [0.34, -0.17], [0.51, -0.21]]) k.add(tube(p([[x * 0.35, y + 0.03, z + 0.18], [x * 0.375, y, z], [x * 0.35, y - 0.02, z - 0.12]]), r([0.05, 0.06, 0.015]), 10), wing, 0, 0, 0, { line: line * 0.7 });
    eye(k, x * 0.1 * s, 0.9 * s, 0.305 * s, 0.037 * s, { a: x * 0.55 });
    k.add(tube(p([[x * 0.12, 0.2, 0], [x * 0.125, 0.1, 0.01], [x * 0.125, 0.03, 0]]), r([0.05, 0.026, 0.03]), 10), beak, 0, 0, 0, on);
    for (const t of [-0.09, 0, 0.09]) k.add(tube(p([[x * 0.125, 0.03, 0], [x * 0.125 + t * 0.7, 0.028, 0.09], [x * 0.125 + t, 0.02, 0.17 - abs(t) * 0.3]]), r([0.028, 0.025, 0.012]), 8), beak, 0, 0, 0, on);
  }
  k.add(tube(p([[0, 0.84, 0.3], [0, 0.835, 0.4], [0, 0.8, 0.475]]), r([0.075, 0.055, 0.008]), 14), beak, 0, 0, 0, on); k.add(tube(p([[0, 0.79, 0.31], [0, 0.775, 0.39], [0, 0.77, 0.42]]), r([0.05, 0.035, 0.008]), 12), '#d9801c', 0, 0, 0, on);
  return { add, on };
}
function hen(k, s, coat, wing, line) {
  const { add, on } = fowl(k, s, { coat, wing, line });
  for (const [y, z, r] of [[1.09, 0.25, 0.06], [1.13, 0.16, 0.075], [1.08, 0.07, 0.06]]) add(orb(r * s, 0.62, 1.25, 1), red, 0, y, z, on);
  for (const x of SIDES) add(orb(0.043 * s, 0.75, 1.45, 0.8), red, x * 0.035, 0.69, 0.35, on);
}
export function chicken(k, r) { const [coat, wing] = [[white, '#ece4d2'], ['#cf7a48', '#a8562f'], [white, '#ece4d2']][Math.floor(r() * 3)]; hen(k, 0.5, coat, wing, 0.5); }
export function racer(k) { hen(k, 1, white, '#ece4d2', 0.8); k.add(new CylinderGeometry(0.17, 0.17, 0.02, 18), '#5ac8ff', 0, 0.5, 0.33, { rx: PI / 2 - 0.15, line: 0.5 }); k.box(0.035, 0.17, 0.02, white, 0, 0.42, 0.35, flat); }
export function bigChicken(k) { hen(k, 2.1, white, '#ece4d2', 1.1); }
export function pigeon(k) {
  const s = 0.42, { add } = fowl(k, s, { coat: '#9aa3b5', wing: '#7b8499', line: 0.5 });
  k.add(tube([[0, 0.7, 0.09], [0, 0.8, 0.13], [0, 0.875, 0.15]].map((each) => each.map((v) => v * s)), [0.27 * s, 0.225 * s, 0.19 * s], 22), '#4f9a86', 0, 0, 0, flat);
  for (const x of SIDES) add(orb(0.13 * s, 0.3, 0.3, 1.1), dark, x * 0.375, 0.42, -0.08, flat);
}
export function bird(k) {
  k.add(tube([[0, 0, -0.32], [0, 0.01, -0.12], [0, 0.02, 0.08], [0, 0.05, 0.22], [0, 0.05, 0.27]], [0.02, 0.1, 0.13, 0.085, 0.02], 16), white, 0, 0, 0, { line: 0.7 }); k.add(tube([[0, 0.05, 0.25], [0, 0.04, 0.31], [0, 0.02, 0.36]], [0.03, 0.022, 0.005], 8), beak, 0, 0, 0, thin);
  for (const x of SIDES) { k.add(tube([[x * 0.06, 0.05, 0.04], [x * 0.28, 0.17, 0.05], [x * 0.52, 0.13, -0.03], [x * 0.68, 0.06, -0.13]], [0.05, 0.075, 0.06, 0.008], 12), white, 0, 0, 0, { line: 0.7 }); k.add(tube([[x * 0.5, 0.135, -0.03], [x * 0.62, 0.1, -0.09], [x * 0.7, 0.05, -0.15]], [0.05, 0.045, 0.005], 10), dark, 0, 0, 0, thin); k.add(orb(0.018), INK, x * 0.065, 0.075, 0.2, flat); }
}

export function whale(k) {
  const skin = '#4a7aa5', belly = '#e6f0f4';
  k.add(tube([[0, 0.06, 0.86], [0, 0.08, 0.74], [0, 0.12, 0.3], [0, 0.12, -0.15], [0, 0.12, -0.6], [0, 0.26, -0.95], [0, 0.46, -1.14]], [0.03, 0.36, 0.6, 0.6, 0.38, 0.17, 0.1], 30), skin);
  k.add(tube([[0, -0.08, 0.84], [0, -0.1, 0.7], [0, -0.1, 0.3], [0, -0.09, -0.15], [0, 0.0, -0.55]], [0.03, 0.32, 0.53, 0.5, 0.05], 28), belly, 0, 0, 0, { line: 0.6 });
  for (const x of [-0.3, -0.15, 0, 0.15, 0.3]) k.add(tube([[x * 0.6, -0.27, 0.79 - abs(x) * 0.2], [x, -0.46 + abs(x) * 0.32, 0.55], [x * 1.1, -0.6 + abs(x) * 0.38, 0.2]], [0.008, 0.014, 0.006], 6), '#a9c0cc', 0, 0, 0, flat);
  for (const x of SIDES) {
    eye(k, x * 0.47, 0.2, 0.53, 0.062, { a: x * 0.95 });
    k.add(tube([[x * 0.3, -0.0, 0.79], [x * 0.46, 0.0, 0.6], [x * 0.55, 0.07, 0.42]], [0.01, 0.018, 0.01], 6), INK, 0, 0, 0, flat);
    k.add(tube([[x * 0.48, -0.08, 0.12], [x * 0.78, -0.16, 0.0], [x * 0.94, -0.14, -0.18]], [0.15, 0.12, 0.02], 16, 0.45), skin);
    k.add(tube([[0, 0.48, -1.12], [x * 0.24, 0.6, -1.22], [x * 0.46, 0.68, -1.38], [x * 0.52, 0.7, -1.48]], [0.09, 0.13, 0.09, 0.012], 16, 0.5), skin);
  }
  k.add(orb(0.07, 1, 0.35, 1), '#34587a', 0, 0.71, 0.08, flat);
  k.move((p) => { p.add(tube([[0, 0, 0], [0, 0.2, 0], [0, 0.42, 0]], [0.035, 0.03, 0.05], 10), '#c8ecff', 0, 0, 0, thin); for (const a of [0, 1.57, 3.14, 4.71]) { p.add(tube([[0, 0.38, 0], [sin(a) * 0.12, 0.5, cos(a) * 0.12], [sin(a) * 0.23, 0.36, cos(a) * 0.23]], [0.05, 0.05, 0.03], 10), '#c8ecff', 0, 0, 0, thin); } }, 0, 0.72, 0.08, (o, t) => { o.scale.setScalar(max(0.01, sin(t * 2.4)) * 1.3); });
}

// Nobody taught the cat this.
export function vacuumCat(k) {
  const coat = '#45424f', soft = '#6a6677';
  k.cyl(0.33, 0.35, 0.1, '#eceff2', 0, 0.025, 0, { seg: 32, line: 0.7 }); k.cyl(0.29, 0.31, 0.025, '#d5dbe0', 0, 0.125, 0, { seg: 30, line: 0.4 }); k.add(new TorusGeometry(0.335, 0.022, 8, 34), dark, 0, 0.07, 0, { rx: PI / 2, line: 0 }); k.add(orb(0.026, 1, 0.6, 1), '#3ff0e0', 0, 0.15, 0.255, { glow: 2, line: 0 });
  k.add(tube([[0, 0.13, -0.05], [0, 0.18, -0.05], [0, 0.31, -0.04], [0, 0.45, 0.02], [0, 0.52, 0.04]], [0.04, 0.17, 0.155, 0.1, 0.06], 20), coat, 0, 0, 0, thin); k.add(orb(0.08, 0.85, 1.25, 0.55), '#e4e1ea', 0, 0.33, 0.095, flat);
  k.add(orb(0.158, 1.12, 0.92, 0.95), coat, 0, 0.6, 0.06, thin);
  for (const x of SIDES) {
    k.add(tube([[x * 0.07, 0.36, 0.07], [x * 0.075, 0.24, 0.12], [x * 0.075, 0.165, 0.13]], [0.045, 0.036, 0.04], 12), coat, 0, 0, 0, thin); k.add(orb(0.04, 1, 0.65, 1.25), '#e4e1ea', x * 0.075, 0.16, 0.155, thin);
    k.add(tube([[x * 0.095, 0.68, 0.05], [x * 0.125, 0.76, 0.045], [x * 0.14, 0.83, 0.04]], [0.062, 0.042, 0.006], 12), coat, 0, 0, 0, thin); k.add(tube([[x * 0.1, 0.69, 0.085], [x * 0.123, 0.75, 0.075], [x * 0.133, 0.79, 0.06]], [0.035, 0.022, 0.004], 8), '#d99a86', 0, 0, 0, flat);
    eye(k, x * 0.075, 0.615, 0.192, 0.036, { a: x * 0.4, iris: '#c9f26b', slit: 0.45 });
    k.add(orb(0.042, 1.05, 0.8, 0.8), soft, x * 0.028, 0.56, 0.19, flat);
    for (const y of [0.565, 0.545]) k.add(tube([[x * 0.06, y, 0.205], [x * 0.14, y + 0.008, 0.2], [x * 0.21, y + (y - 0.55) * 1.6, 0.17]], [0.004, 0.004, 0.003], 5), white, 0, 0, 0, flat);
  }
  k.add(orb(0.014, 1.3, 0.9, 0.8), '#d99a86', 0, 0.582, 0.226, flat);
  k.add(new TorusGeometry(0.1, 0.016, 8, 24), red, 0, 0.475, 0.035, { rx: PI / 2 + 0.2, line: 0.3 }); k.add(orb(0.024), gold, 0, 0.45, 0.14, thin);
  k.move((p) => p.add(tube([[0, 0, 0], [0, 0.14, -0.05], [0.02, 0.28, 0.0], [0.07, 0.38, 0.02]], [0.032, 0.032, 0.03, 0.022], 12), coat, 0, 0, 0, thin), 0, 0.22, -0.2, (o, t) => { o.rotation.set(-0.35, 0, sin(t * 2) * 0.4); });
}

const wool = (k, x, y, z, s, on) => { for (let i = 0; i < 22; i++) { const up = 1 - (i / 21) * 1.75, out = Math.sqrt(max(0, 1 - up * up)), a = i * 2.4; k.add(roughOrb(0.115 * s), i % 4 ? '#fffaf0' : '#f1e9da', x + sin(a) * out * 0.21 * s, y + up * 0.17 * s, z + cos(a) * out * 0.27 * s, on); } };
export function sheep(k, x = 0, z = 0, s = 1) {
  const on = { line: 0.6 }, skin = '#4a4652', q = (list) => list.map(([a, b, c]) => [x + a * s, b * s, z + c * s]);
  k.add(orb(0.26 * s, 0.95, 0.8, 1.15), '#fffaf0', x, 0.41 * s, z, on); wool(k, x, 0.43 * s, z, s, on);
  for (const side of SIDES) {
    for (const w of [-0.15, 0.15]) { k.add(tube(q([[side * 0.12, 0.3, w], [side * 0.12, 0.14, w], [side * 0.12, 0.03, w]]), [0.05 * s, 0.038 * s, 0.045 * s], 10), skin, 0, 0, 0, on); }
    k.add(tube(q([[side * 0.09, 0.6, 0.35], [side * 0.18, 0.6, 0.34], [side * 0.24, 0.53, 0.35]]), [0.03 * s, 0.045 * s, 0.015 * s], 10), skin, 0, 0, 0, on);
    eye({ add: (g, c, a, b, d, o) => k.add(g, c, x + a, b, z + d, o) }, side * 0.062 * s, 0.57 * s, 0.475 * s, 0.024 * s, { a: side * 0.45, ball: white });
  }
  k.add(tube(q([[0, 0.65, 0.3], [0, 0.59, 0.37], [0, 0.48, 0.45], [0, 0.43, 0.48]]), [0.04 * s, 0.115 * s, 0.09 * s, 0.03 * s], 18), skin, 0, 0, 0, on);
  for (const [a, b, c] of [[0, 0.69, 0.37], [-0.07, 0.67, 0.33], [0.07, 0.67, 0.33], [0, 0.68, 0.28]]) k.add(orb(0.065 * s), '#fffaf0', x + a * s, b * s, z + c * s, on);
}
export function coolSheep(k) { sheep(k); }

// ---------- Visitors ----------

export function bear(k) {
  const coat = '#8a5c3a', light = '#d9ab78', deep = '#5e3c25';
  const trunk = (a, b, out) => { const r = 0.64 * max(0, cos(b)) ** 0.62 * (1 - 0.17 * sin(b) - 0.09 * sin(b) ** 2); return out.set(sin(a) * r, 0.76 + sin(b) * 0.68, cos(a) * r + 0.02); };
  k.add(skin(trunk, 34, 22), coat); k.add(spot(trunk, 0, -0.12, 0.72, 0.62, 0.014, { rings: 5 }), light, 0, 0, 0, flat);
  k.add(orb(0.47, 1.08, 0.94, 0.95), coat, 0, 1.68, 0.06); k.add(orb(0.21, 1.15, 0.85, 0.9), light, 0, 1.55, 0.45, { line: 0.6 }); nose(k, 1.63, 0.63, 0.068, deep); snoutLine(k, 1.5, 0.64, 0.075);
  for (const x of SIDES) {
    k.add(orb(0.155, 1, 1, 0.6), coat, x * 0.36, 2.05, 0.02); k.add(orb(0.095, 1, 1, 0.5), light, x * 0.36, 2.05, 0.085, flat);
    eye(k, x * 0.19, 1.74, 0.475, 0.058, { a: x * 0.4 }); brow(k, x * 0.2, 1.88, 0.45, 0.07, x * -0.25, deep, x * 0.4);
    k.add(tube([[x * 0.42, 1.18, 0.05], [x * 0.66, 0.98, 0.14], [x * 0.66, 0.76, 0.3], [x * 0.58, 0.72, 0.4]], [0.13, 0.17, 0.16, 0.08], 18), coat);
    k.add(orb(0.22, 1, 0.75, 1.25), coat, x * 0.31, 0.15, 0.2); k.add(orb(0.1, 1, 0.8, 0.4), light, x * 0.31, 0.16, 0.46, flat); for (const t of [-0.1, 0, 0.1]) k.add(orb(0.036, 1, 1, 0.5), light, x * 0.31 + t, 0.26 - abs(t) * 0.3, 0.45, flat);
  }
  // It brought a honey pot. It always does.
  k.cyl(0.13, 0.15, 0.24, '#f2b632', 0.62, 0.72, 0.5, { seg: 20 }); k.cyl(0.155, 0.155, 0.05, '#ffe08a', 0.62, 0.95, 0.5, { seg: 20 }); k.add(orb(0.05, 0.8, 1.8, 0.6), '#ffe08a', 0.66, 0.9, 0.635, flat);
}

export function penguin(k) {
  const coat = '#343a4d', orange = '#f3922c';
  k.add(tube([[0, 0.06, 0], [0, 0.16, 0], [0, 0.45, 0], [0, 0.78, 0], [0, 1.0, 0.01], [0, 1.2, 0.02], [0, 1.4, 0.01], [0, 1.45, 0]], [0.08, 0.34, 0.44, 0.36, 0.31, 0.32, 0.16, 0.03], 30), coat); k.add(orb(0.35, 0.92, 1.2, 0.55), white, 0, 0.5, 0.25, flat);
  for (const x of SIDES) {
    k.add(orb(0.165, 0.95, 1.15, 0.5), white, x * 0.105, 1.15, 0.245, flat); eye(k, x * 0.12, 1.2, 0.325, 0.045, { a: x * 0.3 });
    k.add(tube([[x * 0.36, 0.88, 0], [x * 0.52, 0.62, 0.03], [x * 0.58, 0.36, 0.08]], [0.09, 0.13, 0.03], 16, 0.5), coat);
    k.add(orb(0.14, 1, 0.42, 1.35), orange, x * 0.17, 0.045, 0.16); for (const t of [-0.075, 0, 0.075]) k.add(orb(0.045, 1, 0.75, 1.1), orange, x * 0.17 + t, 0.04, 0.33 - abs(t) * 0.4, { line: 0.6 });
  }
  k.add(tube([[0, 1.1, 0.3], [0, 1.09, 0.4], [0, 1.05, 0.49]], [0.09, 0.07, 0.01], 14), orange, 0, 0, 0, { line: 0.6 });
  k.add(new TorusGeometry(0.31, 0.075, 12, 34), red, 0, 0.93, 0.01, { rx: PI / 2 }); k.add(tube([[0.17, 0.9, 0.3], [0.21, 0.72, 0.41], [0.19, 0.5, 0.45]], [0.07, 0.095, 0.09], 14, 0.5), red); for (const y of [0.66, 0.56]) k.add(tube([[0.12, y, 0.475], [0.2, y - 0.01, 0.495], [0.28, y, 0.46]], [0.016, 0.018, 0.016], 6), cream, 0, 0, 0, flat);
  for (const t of [-0.06, 0, 0.06]) k.add(orb(0.05, 0.7, 1.3, 0.7), coat, t, 1.47 - abs(t), 0, { rz: -t * 6, line: 0.6 });
}

// Somebody like you
function guest(k, coat, { skin = '#ffdcc2', legs = '#4b3a35', hair = '#4b3a35', belt = '#4b3024', trim = null, boots = '#3a2a26', arms = [] } = {}) {
  for (const x of SIDES) { k.add(tube([[x * 0.14, 0.5, 0], [x * 0.14, 0.28, 0], [x * 0.14, 0.1, 0]], [0.1, 0.1, 0.09], 18), legs); k.add(orb(0.125, 0.92, 0.75, 1.35), boots, x * 0.14, 0.08, 0.05); k.add(new TorusGeometry(0.095, 0.022, 8, 20), boots, x * 0.14, 0.17, 0.005, { rx: PI / 2, line: 0.4 }); }
  k.add(tube([[0, 0.34, 0], [0, 0.4, 0], [0, 0.62, 0], [0, 0.95, 0], [0, 1.14, 0]], [0.02, 0.35, 0.35, 0.26, 0.12], 30), coat);
  if (trim) k.add(new TorusGeometry(0.335, 0.035, 10, 32), trim, 0, 0.415, 0, { rx: PI / 2, line: 0.5 });
  if (belt) { k.add(new TorusGeometry(0.335, 0.034, 10, 32), belt, 0, 0.66, 0, { rx: PI / 2, line: 0.4 }); k.box(0.1, 0.09, 0.03, gold, 0, 0.615, 0.355, { line: 0.4 }); }
  for (const [i, x] of SIDES.entries()) {
    const [hx, hy, hz] = arms[i] ?? [x * 0.35, 0.51, 0.08];
    k.add(tube([[x * 0.21, 1.03, 0], [x * 0.34, 0.86, hz * 0.3], [hx * 0.98, hy + 0.09, hz * 0.88]], [0.06, 0.1, 0.092], 16), coat); if (trim) k.add(orb(0.098, 1, 0.55, 1), trim, hx * 0.985, hy + 0.075, hz * 0.9, { line: 0.4 });
    k.add(orb(0.092, 1, 0.95, 1), skin, hx, hy, hz); k.add(orb(0.038, 1, 1.3, 1), skin, hx - x * 0.07, hy + 0.035, hz + 0.05, { line: 0.5 });
  }
  const head = { add: (shape, color, x = 0, y = 0, z = 0, options) => k.add(shape.translate(x, y, z), color, 0, 1.5, 0, options) };
  face(head, { skin, cheeks: '#f5b08e', hair });
  eyes(head);
  mouth(head);
  k.add(orb(0.04, 1.05, 0.85, 0.9), '#f3b795', 0, 1.44, 0.445, flat);
}
// A round brim that isn't a plate, and a crown that isn't a pipe
const brim = (k, r, y, color, bend = 0.05) => k.add(tube([[0, y + bend, 0], [0, y + bend * 0.6, 0], [0, y, 0], [0, y - bend * 0.5, 0]], [r * 0.6, r * 0.8, r, r * 0.97], 36), color);
const crown = (k, points, radii, color, z = -0.01) => k.add(tube(points.map((y) => [0, y, z]), radii, 32), color);
const shortHair = (k, color) => { for (const [x, y, z, r] of [[-0.36, 1.56, -0.1, 0.16], [0.36, 1.56, -0.1, 0.16], [-0.2, 1.5, -0.33, 0.19], [0.2, 1.5, -0.33, 0.19], [0, 1.45, -0.38, 0.17]]) k.add(orb(r, 1, 1.15, 1), color, x, y, z, { line: 0.6 }); };
const moustache = (k, y, z, w, color) => { for (const x of SIDES) k.add(tube([[x * 0.01, y, z], [x * w * 0.5, y - 0.015, z - 0.01], [x * w, y + 0.045, z - 0.07]], [0.05, 0.055, 0.01], 12), color, 0, 0, 0, { line: 0.5 }); };

export function trader(k) {
  guest(k, '#7a4fa3', { trim: gold, belt: gold, arms: [[-0.36, 0.72, 0.24], null] }); shortHair(k, '#3a2a26'); moustache(k, 1.37, 0.47, 0.2, '#3a2a26');
  brim(k, 0.66, 1.76, '#d9b565'); crown(k, [1.76, 1.8, 1.98, 2.1, 2.13], [0.38, 0.38, 0.32, 0.24, 0.04], '#d9b565'); k.add(new TorusGeometry(0.365, 0.035, 10, 34), red, 0, 1.84, -0.01, { rx: PI / 2, line: 0.4 });
  // A pack with everything in it
  k.add(orb(0.4, 0.95, 1.15, 0.7), wood, 0, 0.88, -0.45); k.add(tube([[-0.34, 1.3, -0.44], [0, 1.32, -0.44], [0.34, 1.3, -0.44]], [0.12, 0.13, 0.12], 16), '#5fa8a0'); for (const x of [-0.2, 0.2]) k.add(new TorusGeometry(0.135, 0.02, 8, 18), darkWood, x, 1.32, -0.44, { ry: PI / 2, line: 0.3 });
  for (const x of SIDES) k.add(tube([[x * 0.2, 1.12, -0.2], [x * 0.21, 1.06, 0.17], [x * 0.24, 0.8, 0.29], [x * 0.3, 0.6, 0.12]], [0.03, 0.034, 0.034, 0.03], 8), darkWood, 0, 0, 0, { line: 0.4 });
  k.add(orb(0.12, 1, 0.95, 1), steel, 0.42, 0.82, -0.36); k.add(new TorusGeometry(0.07, 0.016, 8, 16), steel, 0.42, 0.95, -0.36, { line: 0.4 });
  k.add(tube([[-0.36, 0.68, 0.32], [-0.36, 0.8, 0.36], [-0.36, 0.93, 0.36]], [0.12, 0.1, 0.05], 14), '#e8d2a4'); k.add(orb(0.05), gold, -0.36, 0.97, 0.38, thin);
}
export function viking(k) {
  const beard = '#e08a3a';
  guest(k, '#8a5a36', { trim: '#e8dcc4', hair: '#c9702a' }); shortHair(k, beard);
  crown(k, [1.66, 1.7, 1.86, 2.0, 2.06], [0.475, 0.475, 0.42, 0.24, 0.03], steel); k.add(new TorusGeometry(0.47, 0.045, 10, 36), gold, 0, 1.69, -0.01, { rx: PI / 2, line: 0.5 }); k.add(tube([[0, 1.69, 0.47], [0, 1.88, 0.41], [0, 2.05, 0.06]], [0.035, 0.035, 0.03], 8), gold, 0, 0, 0, { line: 0.4 });
  for (const x of SIDES) { k.add(tube([[x * 0.4, 1.8, 0], [x * 0.62, 1.86, 0], [x * 0.7, 2.08, 0.02], [x * 0.62, 2.26, 0.05]], [0.11, 0.095, 0.06, 0.008], 16), cream); k.add(new TorusGeometry(0.105, 0.024, 8, 18), gold, x * 0.43, 1.81, 0, { ry: PI / 2, line: 0.4 }); }
  k.add(tube([[0, 1.36, 0.33], [0, 1.2, 0.36], [0, 1.02, 0.35], [0, 0.9, 0.36]], [0.29, 0.24, 0.13, 0.03], 20, 0.62), beard); moustache(k, 1.375, 0.49, 0.24, '#f0a050');
  for (const x of SIDES) { k.add(tube([[x * 0.14, 1.16, 0.45], [x * 0.17, 0.98, 0.46], [x * 0.16, 0.8, 0.43]], [0.055, 0.05, 0.045], 12), beard, 0, 0, 0, { line: 0.6 }); k.add(orb(0.04), gold, x * 0.16, 0.8, 0.44, thin); }
  k.add(new CylinderGeometry(0.42, 0.42, 0.07, 34), red, 0.45, 0.72, 0.3, { rx: PI / 2 }); for (const a of [0, PI / 2]) k.add(new CylinderGeometry(0.42, 0.42, 0.075, 12, 1, false, a * 2 + 0.4, 0.8), cream, 0.45, 0.72, 0.302, { rx: PI / 2, line: 0 });
  k.add(new TorusGeometry(0.42, 0.035, 10, 36), steel, 0.45, 0.72, 0.31, { line: 0.5 }); k.add(orb(0.11, 1, 1, 0.6), gold, 0.45, 0.72, 0.35, { line: 0.6 });
}
export function taxMan(k) {
  guest(k, '#4a5268', { belt: null, arms: [[-0.33, 0.78, 0.3], null] }); shortHair(k, '#6b6470');
  brim(k, 0.53, 1.77, '#2f3340', 0.03); crown(k, [1.76, 1.8, 2.05, 2.24, 2.26], [0.36, 0.36, 0.35, 0.37, 0.34], '#2f3340'); k.add(new TorusGeometry(0.355, 0.04, 10, 32), red, 0, 1.85, -0.01, { rx: PI / 2, line: 0.3 });
  k.add(tube([[0, 1.13, 0.16], [0, 0.98, 0.265], [0, 0.72, 0.345]], [0.15, 0.11, 0.02], 14, 0.35), white, 0, 0, 0, flat); k.add(orb(0.05, 1.1, 0.9, 0.7), red, 0, 1.06, 0.235, thin); k.add(tube([[0, 1.04, 0.24], [0, 0.88, 0.32], [0, 0.72, 0.37]], [0.03, 0.05, 0.012], 10, 0.5), red, 0, 0, 0, thin);
  for (const x of SIDES) k.add(tube([[x * 0.07, 1.14, 0.15], [x * 0.15, 0.95, 0.24], [x * 0.03, 0.7, 0.35]], [0.035, 0.05, 0.02], 10), '#363c4e', 0, 0, 0, { line: 0.4 }); for (const y of [0.6, 0.5]) k.add(orb(0.022), gold, 0, y, 0.36, thin);
  for (const x of SIDES) k.add(new TorusGeometry(0.115, 0.018, 8, 26), gold, x * 0.185, 1.475, 0.44, { ry: x * 0.35, line: 0.3 }); k.add(tube([[-0.075, 1.48, 0.47], [0, 1.5, 0.485], [0.075, 1.48, 0.47]], [0.012, 0.012, 0.012], 6), gold, 0, 0, 0, flat);
  // The list. It is a long list.
  k.add(tube([[-0.5, 0.92, 0.36], [-0.33, 0.92, 0.37], [-0.16, 0.92, 0.36]], [0.045, 0.045, 0.045], 12), cream, 0, 0, 0, { line: 0.6 }); k.box(0.34, 0.86, 0.02, '#fff8e6', -0.33, 0.06, 0.4, { line: 0.6 }); for (let i = 0; i < 8; i++) k.box(i % 3 ? 0.24 : 0.17, 0.022, 0.012, i === 4 ? red : '#8a8494', -0.34 - (i % 3 ? 0 : 0.03), 0.78 - i * 0.085, 0.415, flat);
  k.box(0.42, 0.3, 0.15, '#8a5a36', 0.44, 0.16, 0.12); k.box(0.44, 0.05, 0.17, '#6b4327', 0.44, 0.34, 0.12, { line: 0.4 }); k.box(0.08, 0.08, 0.03, gold, 0.44, 0.3, 0.2, thin); k.add(new TorusGeometry(0.07, 0.018, 8, 16, PI), '#6b4327', 0.42, 0.46, 0.12, { line: 0.4 });
}
export function ghost(k) {
  const cloth = '#f4f5ff', shade = '#d5daf0';
  k.add(tube([[0, 0.24, 0], [0, 0.55, 0], [0, 1.0, 0], [0, 1.45, 0]], [0.6, 0.54, 0.485, 0.47], 26), cloth); k.add(orb(0.478, 1, 1, 1), cloth, 0, 1.46, 0);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; k.add(orb(0.19, 1, i % 2 ? 1.25 : 0.9, 0.75), cloth, sin(a) * 0.47, 0.28, cos(a) * 0.47, { ry: a }); }
  for (const x of SIDES) { eye(k, x * 0.17, 1.5, 0.445, 0.095, { a: x * 0.35 }); brow(k, x * 0.19, 1.7, 0.4, 0.07, x * -0.5, '#8f97b8', x * 0.4); k.add(tube([[x * 0.4, 1.2, 0.12], [x * 0.62, 1.12, 0.28], [x * 0.66, 1.24, 0.44]], [0.15, 0.13, 0.1], 18), cloth); }
  k.add(orb(0.075, 0.9, 1.3, 0.5), INK, 0, 1.24, 0.475, flat); k.add(orb(0.045, 1, 0.8, 0.4), '#e0705e', 0, 1.19, 0.505, flat);
}
export function explorer(k) {
  guest(k, '#c9a667', { trim: '#a8854a', arms: [null, [0.44, 0.86, 0.22]] }); shortHair(k, '#8a5a36'); moustache(k, 1.37, 0.48, 0.22, '#8a5a36');
  brim(k, 0.6, 1.72, '#eaddbb', 0.07); crown(k, [1.74, 1.78, 1.95, 2.1, 2.15], [0.43, 0.43, 0.39, 0.22, 0.05], '#eaddbb'); k.add(orb(0.05), '#d3c08f', 0, 2.17, -0.01, thin); k.add(new TorusGeometry(0.425, 0.035, 10, 34), '#8a5a36', 0, 1.8, -0.01, { rx: PI / 2, line: 0.3 });
  k.add(tube([[0.44, 0.02, 0.24], [0.44, 1.0, 0.22], [0.44, 2.05, 0.2]], [0.028, 0.026, 0.024], 10), darkWood); k.add(orb(0.045), gold, 0.44, 2.08, 0.2, thin);
  k.add(tube([[0.46, 1.8, 0.2], [0.68, 1.85, 0.25], [0.9, 1.76, 0.17], [1.12, 1.82, 0.22]], [0.19, 0.19, 0.19, 0.18], 14, 0.09), '#5ac8ff', 0, 0, 0, { line: 0.7 }); k.add(orb(0.085, 1, 1, 0.45), '#ffd23f', 0.78, 1.81, 0.225, flat);
  for (const x of [-0.17, 0.17]) { k.box(0.15, 0.15, 0.06, '#a8854a', x, 0.82, 0.25, { line: 0.5 }); k.add(orb(0.016), gold, x, 0.9, 0.315, flat); } for (const x of SIDES) k.add(tube([[x * 0.05, 0.99, 0.29], [x * 0.055, 0.97, 0.36], [x * 0.055, 0.96, 0.41]], [0.05, 0.045, 0.058], 14), dark, 0, 0, 0, { line: 0.5 });
  k.add(tube([[-0.26, 1.12, -0.02], [-0.05, 1.1, 0.23], [0.02, 1.02, 0.29]], [0.014, 0.014, 0.014], 6), dark, 0, 0, 0, flat); k.add(orb(0.28, 1, 1.1, 0.65), '#7f8a4a', 0, 0.86, -0.34); k.add(tube([[-0.28, 1.18, -0.34], [0, 1.2, -0.34], [0.28, 1.18, -0.34]], [0.1, 0.1, 0.1], 14), '#e0705e');
}
export function postman(k) {
  const blue = '#3d6fd9', deep = '#2b4f9e';
  guest(k, blue, { trim: deep, belt: null, legs: '#2f3b5c', arms: [null, [0.36, 0.76, 0.3]] }); shortHair(k, '#6b4327');
  crown(k, [1.68, 1.72, 1.86, 1.97, 2.0], [0.44, 0.44, 0.47, 0.44, 0.1], blue); k.add(new TorusGeometry(0.445, 0.04, 10, 34), deep, 0, 1.73, -0.01, { rx: PI / 2, line: 0.3 }); k.add(orb(0.31, 1.05, 0.13, 0.8), '#2f3340', 0, 1.7, 0.4, { rx: 0.12 }); k.add(orb(0.075, 1, 1, 0.45), gold, 0, 1.86, 0.455, thin);
  k.add(tube([[0.17, 1.12, -0.05], [0.08, 0.98, 0.27], [-0.2, 0.72, 0.32], [-0.38, 0.6, 0.12]], [0.032, 0.034, 0.034, 0.032], 8), '#8a5a36', 0, 0, 0, { line: 0.4 });
  k.add(orb(0.28, 1, 0.85, 0.5), '#a8703f', -0.46, 0.46, 0.1, { ry: -0.5 }); k.add(orb(0.285, 1, 0.5, 0.55), '#8a5a36', -0.46, 0.58, 0.11, { ry: -0.5, line: 0.6 }); k.add(orb(0.035), gold, -0.53, 0.47, 0.26, thin); for (const [x, rz] of [[-0.55, 0.2], [-0.42, -0.15]]) k.box(0.2, 0.2, 0.025, white, x, 0.62, 0.06, { rz, line: 0.5 });
  k.box(0.34, 0.23, 0.03, '#fffaf0', 0.38, 0.8, 0.36, { line: 0.7 }); for (const x of SIDES) k.add(tube([[0.38 + x * 0.16, 1.02, 0.38], [0.38 + x * 0.08, 0.95, 0.382], [0.38, 0.9, 0.384]], [0.007, 0.007, 0.007], 5), '#b9b0a0', 0, 0, 0, flat); k.add(orb(0.035, 1, 1, 0.4), red, 0.38, 0.9, 0.385, flat);
  for (const y of [0.98, 0.82, 0.66, 0.5]) k.add(orb(0.026), gold, 0, y, 0.355 - max(0, y - 0.65) * 0.25, thin);
}
export function pizzaGuy(k) {
  guest(k, red, { trim: cream, belt: null, legs: '#3f5a86', arms: [[-0.36, 0.72, 0.42], [0.36, 0.72, 0.42]] }); shortHair(k, '#c98b4a');
  crown(k, [1.67, 1.71, 1.85, 1.98, 2.02], [0.45, 0.455, 0.43, 0.26, 0.04], red); k.add(orb(0.32, 1.02, 0.13, 0.9), red, 0, 1.7, 0.42, { rx: 0.08 }); k.add(orb(0.13, 1, 0.85, 0.4), white, 0, 1.85, 0.41, { rx: -0.25, line: 0 }); k.add(orb(0.06, 1, 0.85, 0.4), '#f2b632', 0, 1.85, 0.455, flat); k.add(orb(0.04), white, 0, 2.03, -0.01, thin);
  for (let i = 0; i < 3; i++) { const turn = [0.05, -0.08, 0.03][i]; k.box(0.8, 0.1, 0.72, i % 2 ? '#ecd9ac' : '#fbf1d8', 0, 0.76 + i * 0.12, 0.64, { ry: turn, line: 0.8 }); k.box(0.81, 0.02, 0.73, red, 0, 0.8 + i * 0.12, 0.64, { ry: turn, line: 0 }); }
  k.cyl(0.24, 0.24, 0.015, red, 0, 1.105, 0.66, { seg: 28, line: 0 }); k.cyl(0.19, 0.19, 0.02, '#f2b632', 0, 1.107, 0.66, { seg: 26, line: 0 }); for (const [x, z] of [[0.08, 0.05], [-0.07, 0.07], [0, -0.09]]) k.cyl(0.042, 0.042, 0.015, '#c2362b', x, 1.125, 0.66 + z, { seg: 14, line: 0 });
  for (const x of [-0.16, 0.16]) k.add(tube([[x, 1.16, 0.62], [x + 0.05, 1.27, 0.62], [x - 0.02, 1.38, 0.62], [x + 0.03, 1.48, 0.62]], [0.012, 0.024, 0.02, 0.004], 8), white, 0, 0, 0, { line: 0.3 });
}
export function alien(k) {
  const green = '#8fdc7a', deep = '#5fb457', suit = '#5b6fae';
  k.add(tube([[0, 0.3, 0], [0, 0.36, 0], [0, 0.62, 0], [0, 0.9, 0], [0, 1.02, 0]], [0.05, 0.24, 0.27, 0.18, 0.1], 26), suit); k.add(new TorusGeometry(0.26, 0.03, 10, 28), '#dfe6ea', 0, 0.56, 0, { rx: PI / 2, line: 0.4 }); k.add(orb(0.075, 1, 1, 0.4), '#ffd23f', 0, 0.74, 0.225, { glow: 1, line: 0.4 }); k.add(new TorusGeometry(0.14, 0.04, 10, 26), '#dfe6ea', 0, 0.98, 0, { rx: PI / 2, line: 0.5 });
  k.add(orb(0.5, 1.02, 0.86, 0.94), green, 0, 1.45, 0);
  for (const x of SIDES) {
    eye(k, x * 0.215, 1.42, 0.405, 0.135, { a: x * 0.42 }); k.add(tube([[x * 0.12, 0.42, 0], [x * 0.13, 0.22, 0], [x * 0.13, 0.08, 0.01]], [0.1, 0.075, 0.07], 14), suit); k.add(orb(0.1, 0.95, 0.7, 1.35), '#dfe6ea', x * 0.13, 0.065, 0.05);
    k.add(tube([[x * 0.16, 0.9, 0], [x * 0.34, 0.8, 0.05], [x * 0.42, 0.98, 0.16]], [0.055, 0.06, 0.05], 12), suit); for (const t of [-0.05, 0, 0.05]) k.add(tube([[x * 0.42, 1.0, 0.17], [x * 0.43 + t, 1.09, 0.19], [x * 0.43 + t * 1.4, 1.14, 0.2]], [0.036, 0.026, 0.022], 10), green, 0, 0, 0, { line: 0.6 });
    k.add(tube([[x * 0.18, 1.78, 0], [x * 0.24, 1.94, 0.02], [x * 0.33, 2.06, 0.05]], [0.035, 0.022, 0.02], 10), deep, 0, 0, 0, { line: 0.6 }); k.add(orb(0.072), '#ffd23f', x * 0.35, 2.1, 0.06, { glow: 2, line: 0.6 });
  }
  k.add(tube([[-0.07, 1.21, 0.4], [0, 1.185, 0.415], [0.07, 1.21, 0.4]], [0.01, 0.014, 0.01], 6), INK, 0, 0, 0, flat);
}
export function caveman(k) {
  const hair = '#5a3a2a', pelt = '#d08f45';
  guest(k, pelt, { legs: '#f5c9a5', boots: '#f5c9a5', belt: '#8a5a36', hair, arms: [null, [0.42, 0.82, 0.22]] });
  for (const [x, y, z, r] of [[0, 1.9, -0.08, 0.32], [-0.26, 1.82, 0.0, 0.24], [0.26, 1.82, 0.0, 0.24], [-0.42, 1.62, -0.06, 0.19], [0.42, 1.62, -0.06, 0.19], [-0.12, 1.86, 0.24, 0.17], [0.13, 1.88, 0.24, 0.17], [-0.32, 1.45, -0.26, 0.22], [0.32, 1.45, -0.26, 0.22], [0, 1.45, -0.36, 0.25], [0.02, 1.8, 0.35, 0.11]]) k.add(orb(r, 1, 1.05, 1), hair, x, y, z, { line: 0.7 });
  k.add(tube([[0, 1.37, 0.33], [0, 1.2, 0.36], [0, 1.03, 0.33], [0, 0.95, 0.32]], [0.28, 0.27, 0.16, 0.04], 20, 0.62), hair); for (const x of SIDES) { k.add(orb(0.13, 0.9, 1.3, 0.9), hair, x * 0.34, 1.32, 0.23, { line: 0.6 }); k.add(orb(0.1, 0.9, 1.35, 0.7), hair, x * 0.13, 1.08, 0.42, { line: 0.6 }); } k.add(tube([[-0.07, 1.33, 0.535], [0, 1.31, 0.55], [0.07, 1.33, 0.535]], [0.012, 0.018, 0.012], 6), cream, 0, 0, 0, flat);
  for (const [x, y, z] of [[-0.14, 0.55, 0.335], [0.12, 0.84, 0.275], [0.2, 0.5, 0.31], [-0.2, 0.8, 0.24], [-0.02, 0.48, 0.355]]) k.add(orb(0.045, 1.2, 0.9, 0.4), '#7a4b2a', x, y, z, { ry: x * 2, line: 0 }); for (let i = 0; i < 11; i++) { const a = (i / 11) * PI * 2; k.add(orb(0.085, 1, 1.2, 0.6), pelt, sin(a) * 0.32, 0.38, cos(a) * 0.32, { ry: a, line: 0.6 }); }
  k.add(tube([[0.42, 0.62, 0.24], [0.44, 0.95, 0.22], [0.47, 1.3, 0.18], [0.49, 1.56, 0.15], [0.49, 1.63, 0.15]], [0.055, 0.075, 0.13, 0.17, 0.06], 18), wood); for (const [x, y, z] of [[0.37, 1.45, 0.28], [0.58, 1.35, 0.27], [0.52, 1.58, 0.26]]) k.add(orb(0.04), darkWood, x, y, z, thin);
  k.add(tube([[-0.16, 2.12, 0.12], [0, 2.15, 0.13], [0.16, 2.12, 0.12]], [0.03, 0.03, 0.03], 10), cream); for (const x of SIDES) for (const y of [2.09, 2.16]) k.add(orb(0.045), cream, x * 0.18, y, 0.12, thin);
}

// Rounded metal
export const shell = (k, w, h, d, r, color, y, options, z0 = 0) => { const s = new Shape(), x = w / 2 - r, z = d / 2 - r; s.absarc(x, z, r, 0, PI / 2); s.absarc(-x, z, r, PI / 2, PI); s.absarc(-x, -z, r, PI, PI * 1.5); s.absarc(x, -z, r, PI * 1.5, PI * 2); const g = new ExtrudeGeometry(s, { depth: h - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelOffset: -0.035, bevelSegments: 2, curveSegments: 5 }); k.add(g.translate(0, 0, 0.04).rotateX(-PI / 2), color, 0, y, z0, options); };
export function robotSeller(k) {
  const paintwork = '#e8763a', metal = '#dfe6ea', neon = '#3ff0e0';
  for (const x of SIDES) { k.add(tube([[x * 0.2, 0.5, 0], [x * 0.2, 0.3, 0], [x * 0.2, 0.1, 0]], [0.07, 0.065, 0.07], 14), steel); for (const y of [0.22, 0.3, 0.38]) k.add(new TorusGeometry(0.07, 0.018, 8, 18), dark, x * 0.2, y, 0, { rx: PI / 2, line: 0 }); k.add(orb(0.16, 0.9, 0.62, 1.25), dark, x * 0.2, 0.08, 0.05); }
  shell(k, 0.8, 0.68, 0.54, 0.14, paintwork, 0.42); k.box(0.5, 0.32, 0.03, dark, 0, 0.62, 0.26, { line: 0.5 }); k.box(0.43, 0.25, 0.02, neon, 0, 0.655, 0.28, { glow: 1, line: 0 }); for (const [x, h] of [[-0.13, 0.08], [-0.03, 0.13], [0.07, 0.1], [0.16, 0.18]]) k.box(0.06, h, 0.012, '#0f7f86', x, 0.68, 0.295, flat);
  for (const x of [-0.24, -0.14, -0.04]) k.add(orb(0.026), x < -0.2 ? red : gold, x, 0.53, 0.28, { line: 0.3, glow: 1 });
  k.cyl(0.13, 0.13, 0.12, steel, 0, 1.08, 0, { seg: 20 }); shell(k, 0.78, 0.56, 0.54, 0.16, metal, 1.17); k.box(0.62, 0.36, 0.03, '#2b3040', 0, 1.28, 0.26, { line: 0.4 });
  for (const x of SIDES) { k.add(orb(0.085, 1, 1.15, 0.4), neon, x * 0.16, 1.49, 0.285, { glow: 2, line: 0 }); k.add(orb(0.026), '#ffffff', x * 0.16 + 0.03, 1.53, 0.32, { glow: 2, line: 0 }); k.cyl(0.09, 0.09, 0.09, paintwork, x * 0.39, 1.46, 0, { rz: -x * PI / 2, seg: 18 }); }
  k.add(tube([[-0.1, 1.36, 0.285], [0, 1.325, 0.29], [0.1, 1.36, 0.285]], [0.012, 0.018, 0.012], 6), neon, 0, 0, 0, { glow: 2, line: 0 });
  k.add(tube([[0, 1.72, 0], [0.02, 1.86, 0], [0, 1.98, 0]], [0.022, 0.018, 0.018], 8), steel); k.add(orb(0.075), red, 0, 2.03, 0, { glow: 2, line: 0.7 });
  k.add(tube([[-0.42, 0.95, 0], [-0.58, 0.78, 0.04], [-0.52, 0.56, 0.16]], [0.075, 0.06, 0.06], 14), steel); k.add(tube([[0.42, 0.95, 0], [0.62, 0.92, 0.08], [0.62, 1.12, 0.24]], [0.075, 0.06, 0.06], 14), steel); for (const [x, y, z] of [[-0.51, 0.5, 0.18], [0.62, 1.19, 0.27]]) { k.add(orb(0.095), paintwork, x, y, z, { line: 0.7 }); }
}

// ---------- The stars of the big moments ----------

export function dragon(k) {
  const skin = '#e0573c', deep = '#b83c2a', belly = '#ffe3a3', horn = '#fff0d0';
  k.add(tube([[0, 0.12, 0.02], [0, 0.24, 0.02], [0, 0.6, 0.02], [0, 0.95, 0.02], [0, 1.25, 0.06], [0, 1.45, 0.1]], [0.12, 0.45, 0.55, 0.42, 0.26, 0.2], 30), skin);
  // Plates on its belly
  k.add(tube([[0, 0.2, 0.26], [0, 0.42, 0.33], [0, 0.72, 0.28], [0, 1.0, 0.2], [0, 1.24, 0.17]], [0.16, 0.32, 0.34, 0.25, 0.12], 24, 0.82), belly, 0, 0, 0, flat);
  for (const [y, w, z] of [[0.45, 0.28, 0.62], [0.68, 0.3, 0.6], [0.9, 0.24, 0.5]]) k.add(tube([[-w, y + 0.03, z - w * 0.5], [0, y, z], [w, y + 0.03, z - w * 0.5]], [0.006, 0.012, 0.006], 6), '#dcae5e', 0, 0, 0, flat);
  // Tail
  k.add(tube([[0, 0.5, -0.35], [0.02, 0.26, -0.75], [0.12, 0.17, -1.15], [0.36, 0.3, -1.45], [0.52, 0.58, -1.52]], [0.3, 0.21, 0.14, 0.09, 0.05], 20), skin); k.add(tube([[0.5, 0.54, -1.52], [0.58, 0.72, -1.54], [0.66, 0.94, -1.5]], [0.05, 0.15, 0.008], 14, 0.4), gold);
  // Head
  k.add(orb(0.47, 1.06, 0.95, 0.95), skin, 0, 1.76, 0.2); k.add(tube([[0, 1.68, 0.42], [0, 1.63, 0.66], [0, 1.6, 0.84], [0, 1.59, 0.9]], [0.3, 0.29, 0.21, 0.05], 24, 0.8), '#ec7657'); k.add(tube([[0, 1.5, 0.4], [0, 1.45, 0.66], [0, 1.46, 0.8]], [0.22, 0.22, 0.05], 20, 0.55), belly, 0, 0, 0, { line: 0.6 });
  k.add(tube([[-0.26, 1.6, 0.6], [-0.15, 1.515, 0.8], [0, 1.5, 0.865], [0.15, 1.515, 0.8], [0.26, 1.6, 0.6]], [0.01, 0.016, 0.01], 6), INK, 0, 0, 0, flat);
  for (const x of SIDES) {
    k.add(orb(0.04, 1, 0.75, 0.7), deep, x * 0.1, 1.71, 0.855, flat); k.add(tube([[x * 0.16, 1.515, 0.79], [x * 0.165, 1.46, 0.8], [x * 0.165, 1.42, 0.79]], [0.032, 0.022, 0.004], 8), white, 0, 0, 0, { line: 0.4 });
    eye(k, x * 0.225, 1.87, 0.56, 0.1, { a: x * 0.42 });
    k.add(tube([[x * 0.22, 2.08, 0.12], [x * 0.29, 2.24, 0.05], [x * 0.28, 2.38, -0.04]], [0.1, 0.075, 0.02], 16), horn);
    k.add(tube([[x * 0.42, 1.84, 0.1], [x * 0.58, 1.92, 0.02], [x * 0.7, 1.99, -0.06]], [0.09, 0.12, 0.03], 14, 0.4), deep);
    k.add(tube([[x * 0.36, 1.12, 0.12], [x * 0.52, 0.94, 0.28], [x * 0.45, 0.9, 0.48]], [0.11, 0.1, 0.085], 16), skin);
    k.add(orb(0.25, 0.75, 1.05, 1), skin, x * 0.38, 0.36, 0.06); k.add(orb(0.19, 0.9, 0.6, 1.4), skin, x * 0.36, 0.1, 0.28); for (const t of [-0.09, 0, 0.09]) k.add(tube([[x * 0.36 + t, 0.08, 0.5 - abs(t) * 0.4], [x * 0.36 + t, 0.08, 0.57 - abs(t) * 0.4], [x * 0.36 + t, 0.04, 0.62 - abs(t) * 0.4]], [0.04, 0.03, 0.005], 8), horn, 0, 0, 0, { line: 0.4 });
  }
  // Fins, all the way down its back
  for (const [x, y, z, s, rx] of [[0, 2.2, 0.12, 0.8, -0.2], [0, 2.12, -0.14, 1, -0.7], [0, 1.86, -0.3, 1, -1.2], [0, 1.4, -0.3, 1.05, -1.1], [0, 1.0, -0.42, 1.1, -1.1], [0, 0.66, -0.56, 1, -1], [0.02, 0.44, -0.8, 0.85, -0.6], [0.09, 0.3, -1.08, 0.65, -0.4]]) k.add(new ConeGeometry(0.12 * s, 0.26 * s, 16).scale(0.45, 1, 1).translate(0, 0.09 * s, 0), gold, x, y, z, { rx, line: 0.7 });
}
// Skin between three long fingers. The left one is the same, turned round.
export function dragonWing(k) {
  const s = new Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.45, 0.42, 1.25, 0.34); s.quadraticCurveTo(1.0, 0.12, 1.02, -0.2); s.quadraticCurveTo(0.78, -0.12, 0.66, -0.42); s.quadraticCurveTo(0.44, -0.22, 0.2, -0.46); s.quadraticCurveTo(0.14, -0.2, 0, -0.14);
  k.add(new ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.015).rotateX(PI / 2), '#ffc65a', 0, 0, 0, { line: 0.8 });
  for (const list of [[[0, 0, 0], [0.45, 0.03, 0.29], [0.9, 0.03, 0.37], [1.27, 0, 0.35]], [[0.02, 0, 0.02], [0.5, 0.04, 0.06], [1.02, 0, -0.2]], [[0.02, 0, 0], [0.36, 0.04, -0.14], [0.66, 0, -0.42]]]) k.add(tube(list, [0.06, 0.045, 0.012], 12), '#e0573c', 0, 0, 0, { line: 0.6 });
}
const squid = '#8a5fc0', squidDeep = '#6d469f', squidLight = '#ecc9ee';
export function krakenArm(k) { k.add(orb(0.37, 1, 1, 1), squid, 0, 0.1, 0); for (const x of SIDES) { k.add(new TorusGeometry(0.075, 0.032, 10, 20), squidLight, x * 0.14, 0.1, 0.335, { ry: x * 0.38, line: 0.4 }); k.add(orb(0.05, 1, 1, 0.4), squidDeep, x * 0.14, 0.1, 0.335, { ry: x * 0.38, line: 0 }); } }
export function krakenHead(k) {
  k.add(turned([[0.9, -0.1], [0.92, 0.12], ...Array.from({ length: 16 }, (_, i) => { const t = -0.62 + (i / 15) * (PI / 2 + 0.62); return [max(0.001, 1.03 * cos(t)), 0.88 + sin(t) * (t > 0 ? 0.98 : 0.95)]; })], 38).scale(1, 1, 0.95), squid);
  for (const [x, y, z, r] of [[-0.5, 1.58, 0.56, 0.13], [0.44, 1.68, 0.46, 0.1], [-0.12, 1.77, 0.42, 0.08]]) k.add(orb(r, 1, 0.9, 0.35), squidLight, x, y, z, { rx: -0.75, ry: x, line: 0 });
  for (const x of SIDES) eye(k, x * 0.36, 0.95, 0.87, 0.16, { a: x * 0.38, ball: white });
  k.add(tube([[-0.13, 0.62, 0.945], [0, 0.55, 0.955], [0.13, 0.62, 0.945]], [0.016, 0.026, 0.016], 8), INK, 0, 0, 0, flat);
}
const shellRed = '#8a3a2c', shellDeep = '#5f241c';
export function antBody(k) {
  k.add(tube([[-1.72, 0.2, 0], [-1.6, 0.18, 0], [-1.15, 0.14, 0], [-0.75, 0.06, 0], [-0.5, 0.02, 0]], [0.05, 0.36, 0.62, 0.42, 0.12], 30), shellRed); for (const [x, r] of [[-1.42, 0.535], [-1.15, 0.63], [-0.9, 0.555]]) k.add(new TorusGeometry(r, 0.025, 8, 36), shellDeep, x, 0.135, 0, { ry: PI / 2, line: 0 });
  k.add(tube([[-0.52, 0.02, 0], [-0.3, 0.05, 0], [0.05, 0.04, 0], [0.38, 0.04, 0], [0.5, 0.06, 0]], [0.1, 0.27, 0.36, 0.26, 0.12], 26), shellRed);
  k.add(tube([[0.42, 0.1, 0], [0.55, 0.14, 0], [0.92, 0.2, 0], [1.25, 0.12, 0], [1.36, 0.08, 0]], [0.1, 0.36, 0.48, 0.32, 0.06], 28), shellRed);
  k.add(orb(0.2, 1.4, 0.25, 0.7), '#c96a52', -1.1, 0.71, 0.12, flat); k.add(orb(0.13, 1.2, 0.3, 0.7), '#c96a52', 0.85, 0.65, 0.1, flat);
  for (const z of SIDES) {
    eye(k, 1.08, 0.36, z * 0.32, 0.12, { a: PI / 2 - z * 0.75, ball: white }); k.add(tube([[0.98, 0.62, z * 0.17], [1.16, 1.0, z * 0.3], [1.5, 1.12, z * 0.42], [1.78, 0.98, z * 0.46]], [0.045, 0.04, 0.036, 0.055], 12), shellDeep); k.add(orb(0.075), shellDeep, 1.8, 0.96, z * 0.46);
    k.add(tube([[1.2, -0.06, z * 0.2], [1.46, -0.12, z * 0.26], [1.6, -0.1, z * 0.08]], [0.075, 0.065, 0.01], 12), cream);
  }
  k.add(tube([[1.33, 0.05, -0.12], [1.39, 0.02, 0], [1.33, 0.05, 0.12]], [0.01, 0.016, 0.01], 6), INK, 0, 0, 0, flat);
}
// The knee is higher than the ant
export function antLeg(k) { k.add(tube([[0, 0, 0], [0, 0.32, 0.4], [0, 0.42, 0.62]], [0.1, 0.1, 0.075], 14), shellRed); k.add(orb(0.1), shellDeep, 0, 0.43, 0.64, { line: 0.7 }); k.add(tube([[0, 0.42, 0.64], [0, -0.4, 0.92], [0, -1.6, 1.02]], [0.08, 0.075, 0.05], 14), shellRed); k.add(orb(0.07), shellDeep, 0, -1.6, 1.02, { line: 0.7 }); k.add(tube([[0, -1.6, 1.02], [0, -2.1, 1.04], [0, -2.3, 1.15]], [0.05, 0.045, 0.06], 12), shellDeep); }

export function snowman(k) {
  const snow = '#fffdf6', shade = '#e6edf5';
  k.add(tube([[0, 0, 0], [0, 0.06, 0], [0, 0.36, 0], [0, 0.66, 0], [0, 0.72, 0]], [0.3, 0.41, 0.48, 0.34, 0.2], 30), snow); k.add(orb(0.35, 1, 0.94, 1), snow, 0, 0.95, 0); k.add(orb(0.27, 1.02, 0.95, 1), snow, 0, 1.42, 0); k.add(orb(0.6, 1, 0.12, 0.9), shade, 0, 0.02, 0.02, { line: 0.6 });
  k.add(tube([[0, 1.41, 0.24], [0, 1.4, 0.4], [0.01, 1.37, 0.56]], [0.052, 0.036, 0.005], 14), '#f08a3c', 0, 0, 0, { line: 0.6 }); for (const x of SIDES) eye(k, x * 0.1, 1.49, 0.235, 0.036, { a: x * 0.35 }); for (const [x, y] of [[-0.11, 1.335], [-0.06, 1.3], [0, 1.288], [0.06, 1.3], [0.11, 1.335]]) k.add(orb(0.016), INK, x, y, 0.245 - abs(x) * 0.25, flat);
  for (const y of [1.06, 0.92, 0.78]) k.add(orb(0.035, 1, 1, 0.6), dark, 0, y, 0.34, { line: 0.3 });
  k.add(new TorusGeometry(0.225, 0.065, 12, 30), red, 0, 1.2, 0, { rx: PI / 2 }); k.add(tube([[0.12, 1.18, 0.23], [0.17, 1.02, 0.36], [0.16, 0.84, 0.4]], [0.05, 0.075, 0.07], 14, 0.5), red); for (const y of [0.96, 0.89]) k.add(tube([[0.1, y, 0.41], [0.17, y, 0.435], [0.23, y, 0.4]], [0.012, 0.014, 0.012], 6), cream, 0, 0, 0, flat);
  brim(k, 0.33, 1.63, dark, 0.02); crown(k, [1.63, 1.66, 1.84, 1.98, 2.0], [0.2, 0.205, 0.2, 0.215, 0.19], dark, 0); k.add(new TorusGeometry(0.205, 0.028, 8, 28), red, 0, 1.7, 0, { rx: PI / 2, line: 0 }); k.add(orb(0.04, 1, 0.8, 0.6), '#70ae4f', 0.1, 1.71, 0.19, thin);
  for (const x of SIDES) { k.add(tube([[x * 0.3, 1.0, 0.02], [x * 0.52, 1.12, 0.04], [x * 0.76, 1.32, 0.06]], [0.028, 0.024, 0.014], 8), darkWood, 0, 0, 0, { line: 0.6 }); k.add(tube([[x * 0.6, 1.18, 0.045], [x * 0.7, 1.2, 0.08], [x * 0.8, 1.2, 0.1]], [0.018, 0.014, 0.008], 6), darkWood, 0, 0, 0, { line: 0.5 }); }
}
