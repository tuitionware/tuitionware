// What he wears on his head in every age, and what he works with.
import { TorusGeometry } from './three.module.js';
import { brim, crown, headband, potHat, quiff, tuft, turned } from './beaver.js';
import { cutout, outline } from './things.js';
import { orb, sheet, tube } from './sculpt.js';

const { sin, cos, PI, abs, hypot } = Math;
const TAU = PI * 2, SIDES = [-1, 1], flat = { line: 0 }, thin = { line: 0.55 };
const bone = '#fffaf0', gold = '#f2b632', iron = '#8d99a6', darkIron = '#6d7884';

// A feather: thin, a little bent, with its quill showing
function feather(k, x, y, z, long, wide, turn, color, tip) {
  const put = (shape, tone, options) => k.add(shape.rotateX(turn.rx ?? 0).rotateY(turn.ry ?? 0).rotateZ(turn.rz ?? 0), tone, x, y, z, options);
  const blade = (a, b, out) => { const t = (b + 1) / 2, w = wide * (sin(PI * t ** 0.8) * 0.92 + 0.08 * (1 - t)); return out.set(sin(a) * w, long * t, cos(a) * w * 0.28 - 0.1 * long * t * t); };
  put(sheet(blade, 18, 14, (u, v) => [u * TAU, v * 2 - 1, 0], true), color, { line: 0.8 });
  if (tip) put(sheet(blade, 18, 6, (u, v) => [u * TAU, 0.42 + v * 0.58, 0.006], true), tip, flat);
  put(tube([[0, -0.03, 0], [0, long * 0.4, wide * 0.27 - long * 0.016], [0, long * 0.72, wide * 0.2 - long * 0.05]], [0.012, 0.009, 0.004], 6), '#c9b48a', flat);
}
// A raised line over the top of a hat from front to back. profile: the same as the hat's
function ridge(k, color, profile, x, thick) {
  const high = (r) => { for (let i = 1; i < profile.length; i++) { const [a, y] = profile[i - 1], [b, z] = profile[i]; if (r <= a && r >= b) return z + ((r - b) / (a - b || 1)) * (y - z); } return profile[0][1]; };
  k.add(tube(Array.from({ length: 9 }, (_, i) => { const z = (i / 4 - 1) * 0.4; return [x, high(hypot(x, z)) + 0.012, z]; }), [0.012, thick, thick, 0.012], 8), color, 0, 0, 0, thin);
}
const antenna = (k, x, y, z, h) => { k.add(tube([[x, y, z], [x * 1.05, y + h * 0.5, z], [x * 1.15, y + h, z]], [0.028, 0.018, 0.016], 8), iron, 0, 0, 0, thin); k.add(orb(0.055), '#2fc4b8', x * 1.15, y + h + 0.03, z, { glow: 2, line: 0.7 }); };

// Headphones. Nobody here is listening to anything.
export function headphones(k, color) {
  k.add(tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * PI; return [sin(a) * 0.49, -0.01 + cos(a) * 0.53, 0]; }), [0.032, 0.05, 0.032], 12), '#3c4152');
  for (const x of SIDES) { k.add(orb(0.15, 0.45, 1.1, 1), '#2f3342', x * 0.47, -0.02, 0); k.add(orb(0.15, 0.5, 1.05, 0.95), color, x * 0.535, -0.02, 0); k.add(orb(0.06, 0.4, 1, 1), '#f7f5ee', x * 0.6, -0.02, 0, { line: 0.4 }); }
}
const hard = [[0.5, 0.17], [0.495, 0.32], [0.4, 0.51], [0.22, 0.6], [0, 0.62]];
export const HATS = {
  nothing: tuft,
  stone: (k, coat) => { // a bone through his hair
    k.add(orb(0.15, 1, 0.95, 1), coat.fur, 0, 0.5, -0.02); k.add(tube([[-0.29, 0.5, 0], [0, 0.505, 0], [0.29, 0.5, 0]], [0.045, 0.03, 0.045], 12), bone);
    for (const x of SIDES) for (const y of [-0.036, 0.036]) k.add(orb(0.05), bone, x * 0.31, 0.5 + y, 0);
  },
  tribe: (k) => {
    for (const [x, color, long] of [[-1, '#fffef6', 0.42], [1, '#e8b53a', 0.42], [0, '#4a93b5', 0.5]]) feather(k, x * 0.12, 0.34, -0.3, long, 0.085, { rz: -x * 0.42 }, color, '#3a2c28');
    headband(k, '#d9483b');
  },
  empire: (k) => { // laurels. He awarded them to himself.
    for (const side of SIDES) for (let i = 0; i < 7; i++) {
      const a = side * (0.3 + i * 0.39);
      for (const [r, y, turn] of [[0.44, 0.235, 0.95], [0.395, 0.29, 1.75]]) k.add(orb(0.092, 0.46, 0.3, 1.3), i % 2 ? '#4c8c46' : '#5f9e45', sin(a) * r, y + i * 0.006, cos(a) * r, { ry: a + side * turn, rx: -0.15, line: 0.6 });
    }
    k.add(orb(0.05, 1, 1, 0.7), gold, 0, 0.23, 0.44, thin);
  },
  bronze: (k) => { // a pharaoh's cloth
    turned(k, '#f1ead8', [[0.5, 0.1], [0.505, 0.26], [0.42, 0.44], [0.2, 0.53], [0, 0.54]]); turned(k, '#4a6fa5', [[0.508, 0.1], [0.52, 0.15], [0.512, 0.21]], { line: 0.7 });
    for (const x of SIDES) { k.add(tube([[x * 0.44, 0.16, -0.1], [x * 0.52, -0.04, -0.08], [x * 0.55, -0.26, -0.04], [x * 0.54, -0.42, 0]], [0.1, 0.13, 0.15, 0.13], 16, 0.42, { closed: true }), '#f1ead8'); }
    k.add(orb(0.055, 0.8, 1.3, 0.8), gold, 0, 0.23, 0.51, thin);
  },
  iron: (k) => {
    const dome = [[0.5, 0.09], [0.505, 0.25], [0.42, 0.45], [0.2, 0.555], [0, 0.57]];
    turned(k, iron, dome); turned(k, darkIron, [[0.508, 0.07], [0.52, 0.12], [0.512, 0.18]], { line: 0.7 }); ridge(k, darkIron, dome, 0, 0.035);
    k.add(cutout(outline([[-0.05, 0.2], [0.05, 0.2], [0.055, 0], [0.05, -0.05, 0, -0.06], [-0.05, -0.05, -0.055, 0]]), 0.05, 0.012), darkIron, 0, 0, 0.525, { line: 0.7 });
    for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * TAU; k.add(orb(0.024, 1, 1, 0.7), '#c3cbd4', sin(a) * 0.52, 0.125, cos(a) * 0.52, { ry: a, line: 0.35 }); }
  },
  village: (k) => { // a beret, and somebody's feather
    turned(k, '#b85f45', [[0.47, 0.17], [0.52, 0.28], [0.45, 0.42], [0.22, 0.5], [0, 0.51]]); turned(k, '#8a4331', [[0.485, 0.12], [0.5, 0.17], [0.485, 0.22]]);
    feather(k, 0.4, 0.24, 0.24, 0.56, 0.085, { rx: -0.75, ry: 0.5, rz: -0.35 }, '#fffef6');
  },
  kingdom: (k) => crown(k, '#f7bd35'),
  discovery: (k) => {
    brim(k, '#2f3448', 0.24, (a) => { const fold = abs(cos(a * 1.5)); return [0.5 + 0.2 * fold ** 3, 0.3 - 0.17 * fold ** 2]; }, 0.4); turned(k, '#2f3448', [[0.44, 0.22], [0.42, 0.36], [0.32, 0.5], [0, 0.56]]);
    feather(k, 0.32, 0.42, 0.42, 0.56, 0.095, { rx: -0.8, ry: 0.5, rz: -0.3 }, '#fffef6'); k.add(orb(0.07, 1, 1, 0.6), gold, 0.32, 0.43, 0.46, { ry: 0.6 });
  },
  steam: (k) => { turned(k, '#7a6657', [[0.465, 0.2], [0.53, 0.3], [0.47, 0.43], [0.25, 0.49], [0, 0.5]]); brim(k, '#66544a', 0.21, () => [0.68, -0.05], 0.42, -0.7, 0.7); k.add(orb(0.055, 1, 0.55, 1), '#66544a', 0, 0.505, 0, thin); },
  electric: (k) => { brim(k, '#6a4f3c', 0.26, (a) => [0.62, 0.05 - cos(a) * 0.05], 0.36); turned(k, '#6a4f3c', [[0.42, 0.25], [0.41, 0.4], [0.36, 0.53], [0.22, 0.56], [0, 0.555]]); turned(k, '#e8c65a', [[0.435, 0.26], [0.43, 0.31], [0.425, 0.36]], { line: 0.4 }); },
  farm: (k) => { brim(k, '#e8c65a', 0.27, (a) => [0.72, -0.03 + cos(a * 2) * 0.05], 0.36); turned(k, '#e8c65a', [[0.41, 0.26], [0.4, 0.38], [0.36, 0.52], [0.24, 0.58], [0, 0.57]]); turned(k, '#d9483b', [[0.425, 0.27], [0.42, 0.32], [0.412, 0.37]], { line: 0.4 }); },
  atomic: quiff,
  city: (k) => { turned(k, '#f2c230', hard); brim(k, '#f2c230', 0.18, (a) => [0.54 + 0.13 * Math.max(0, cos(a)), -0.02], 0.46); for (const x of [-0.15, 0, 0.15]) ridge(k, '#f2c230', hard, x, x ? 0.03 : 0.042); },
  neon: (k) => { headband(k, '#ff8a3c'); headband(k, '#3ff0e0', 0.03, 0.006); },
  online: (k) => headphones(k, '#d9584a'),
  green: (k) => {
    turned(k, '#5da271', [[0.49, 0.14], [0.485, 0.3], [0.38, 0.47], [0.2, 0.545], [0, 0.56]]); brim(k, '#4c8c46', 0.18, () => [0.75, -0.04], 0.42, -0.75, 0.75);
    k.add(tube([[0, 0.55, 0], [0.01, 0.62, 0], [0, 0.68, 0]], [0.02, 0.018, 0.016], 8), '#5f8f3a', 0, 0, 0, thin); for (const x of SIDES) k.add(orb(0.1, 1.25, 0.32, 0.75), '#8bc45e', x * 0.1, 0.71, 0, { rz: x * 0.35, line: 0.8 });
  },
  future: (k) => { // a thin band that knows the weather
    headband(k, '#eef1f6', 0.09); headband(k, '#2fc4b8', 0.024, 0.008); for (const x of SIDES) k.add(orb(0.085, 0.5, 1, 1), '#eef1f6', x * 0.475, 0.21, 0, { line: 0.8 }); antenna(k, 0.49, 0.26, 0, 0.3);
  },
  space: (k) => { // the hood of his suit, with the helmet left at home
    const hood = (a, b, out) => { const e = b * PI; return out.set(sin(e) * sin(a) * 0.53, -0.03 + cos(e) * sin(a) * 0.5, -0.03 - cos(a) * 0.5); };
    k.add(sheet(hood, 14, 40, (u, v) => [PI * 0.5 * (1 - u) + 0.01, v * 2, 0]), '#eef1f6'); k.add(new TorusGeometry(0.515, 0.052, 12, 44).scale(1.03, 0.98, 1), '#ffffff', 0, -0.03, -0.03);
    for (const x of SIDES) k.add(orb(0.12, 0.5, 1, 1), '#e08a4a', x * 0.56, -0.05, -0.03, { line: 0.8 }); antenna(k, 0.3, 0.42, -0.05, 0.26);
  },
};
// How high they sit, for hats that don't sit on his brow
export const HIGH = { stone: 0.03, tribe: 0, neon: 0, atomic: 0.02, empire: 0.05, online: 0.03, space: 0.03, leaving: 0.03, future: 0 };
// His ears are folded under these
export const EARS_IN = ['bronze', 'iron', 'village', 'steam', 'electric', 'city', 'green', 'farm', 'discovery', 'space', 'leaving'];

// ---------- What he carries ----------

export function hammer(k) {
  const stone = '#8f8a86';
  k.add(tube([[0, 0.01, -0.06], [0, 0, 0.25], [0, 0, 0.68]], [0.048, 0.036, 0.042], 12, 1, { closed: true }), '#a8703f');
  k.add(tube([[0, 0.17, 0.6], [0, 0.13, 0.6], [0, -0.13, 0.6], [0, -0.18, 0.6]], [0.1, 0.135, 0.135, 0.105], 18, 1, { closed: true }), stone);
  for (const z of [0.53, 0.67]) k.add(new TorusGeometry(0.062, 0.016, 6, 16), '#6b4a30', 0, 0, z, { line: 0.35 });
}
export function crate(k) { // planks, and corners that hold them together
  k.box(0.56, 0.42, 0.42, '#c0935f', 0, 0.02, 0); for (const y of [0.15, 0.295]) { k.box(0.57, 0.012, 0.43, '#8a5f38', 0, y, 0, flat); }
  for (const z of SIDES) { for (const y of [0, 0.39]) k.box(0.62, 0.07, 0.05, '#a8703f', 0, y, z * 0.215, thin); for (const x of SIDES) k.box(0.07, 0.4, 0.05, '#a8703f', x * 0.275, 0.03, z * 0.215, thin); }
  for (const x of SIDES) for (const y of [0, 0.39]) k.box(0.05, 0.07, 0.4, '#a8703f', x * 0.285, y, 0, thin);
}
export function hurtThumb(k) { k.add(orb(0.17, 1, 1.15, 1), '#d9483b'); k.add(orb(0.045, 1.3, 0.8, 0.5), '#f0a294', -0.06, 0.07, 0.14, flat); }
export { potHat };
