// How the beaver is sculpted: a heavy head on a heavier body, all in one kind of fur, with two big teeth in the middle of it.
import * as THREE from './three.module.js';
import { facing, n, orb, p, sheet, spot, stroke, tube } from './sculpt.js';

const { sin, cos, PI, exp, max, min, abs, sign } = Math;
const INK = '#2a1a1f';
// Every coat has a dark side (paws, ears, brows) and a light one (muzzle, belly). kit.js draws little hairs on these colours.
export const COATS = {
  him: { fur: '#b0713f', dark: '#643d28', light: '#f2dab2', feet: '#e8913f' },
  her: { fur: '#dfae6c', dark: '#8a5638', light: '#fdf0d8', feet: '#e07a4a' },
};

// ---------- Surfaces ----------

// The head: a loaf, a little wider at the cheeks
const R = 0.45;
export function onHead(a, e, out = new THREE.Vector3()) {
  const up = sin(e), flat = max(0, cos(e)) ** 0.8 * R;
  const cheek = 1 - 0.035 * up + 0.09 * exp(-(((up + 0.35) / 0.42) ** 2));
  return out.set(sin(a) * flat * cheek, up * R * 0.9, cos(a) * flat * (0.5 + cheek * 0.5) * 0.96);
}
// The body: a pear. b runs from 0.17, underneath, to 0.68, inside the neck. Clothes are measured along it.
const PEAR = [[0.1, 0.02], [0.17, 0.49], [0.25, 0.575], [0.325, 0.602], [0.4, 0.61], [0.47, 0.6], [0.54, 0.575], [0.61, 0.53], [0.69, 0.47], [0.76, 0.39], [0.84, 0.26]];
const pear = new THREE.CatmullRomCurve3(PEAR.map(([y, w]) => new THREE.Vector3(w, y, 0)), false, 'centripetal');
const along = Array.from({ length: 101 }, (_, i) => pear.getPoint(i / 100));
export function onTrunk(a, b, out = new THREE.Vector3()) {
  const at = min(0.9999, max(0, (b - 0.17) / 0.51)) * 100, i = Math.floor(at), f = at - i;
  const w = along[i].x + (along[i + 1].x - along[i].x) * f, y = along[i].y + (along[i + 1].y - along[i].y) * f;
  return out.set(sin(a) * w, y, cos(a) * w * 0.93);
}

// ---------- Head ----------

export function skull(k, { fur }) {
  k.add(sheet(onHead, 48, 30, (u, v) => [u * PI * 2, (v - 0.5) * PI * 0.998, 0]), fur);
}
const mixer = new THREE.Color(), other = new THREE.Color();
const mixed = (a, b, amount) => `#${mixer.set(a).lerp(other.set(b), amount).getHexString()}`;

// The muzzle, the nose and the reason he never needs a saw
export function snout(k, { light }) {
  for (const x of [-1, 1]) k.add(orb(0.15, 1.1, 0.84, 0.72), light, x * 0.1, -0.14, 0.395, { line: 0.55 });
  k.add(orb(0.1, 1, 0.9, 0.8), light, 0, -0.12, 0.42, { line: 0 }); // no dent in the middle
  k.add(orb(0.078, 1.3, 0.86, 0.75), INK, 0, -0.045, 0.478, { line: 0.5 });
  k.add(orb(0.02, 1.7, 0.8, 0.5), '#ffffff', -0.028, -0.008, 0.53, { line: 0, glow: 2 });
}
export function teeth(k) {
  for (const x of [-1, 1]) {
    const shape = new THREE.BoxGeometry(0.078, 0.125, 0.045, 6, 6, 3), at = shape.attributes.position;
    for (let i = 0; i < at.count; i++) { // round at the corners
      const u = at.getX(i) / 0.039, v = at.getY(i) / 0.0625;
      if (v < 0) at.setY(i, at.getY(i) + 0.02 * u ** 4 * v * v);
      at.setZ(i, at.getZ(i) + 0.01 * (1 - u * u));
    }
    shape.computeVertexNormals();
    k.add(shape, '#fffaf0', x * 0.041, -0.272, 0.478, { line: 0.6 });
  }
}
export const MOUTHS = {
  // Open, behind the teeth
  smile: (k) => {
    k.add(orb(0.14, 1, 0.9, 0.55), '#7a2230', 0, -0.265, 0.385, { line: 0.6 });
    k.add(orb(0.085, 1, 0.5, 0.55), '#ff8d7a', 0, -0.345, 0.425, { line: 0 });
  },
  frown: (k) => { for (const x of [-1, 1]) k.add(tube([[x * 0.09, -0.268, 0.44], [x * 0.14, -0.27, 0.43], [x * 0.18, -0.305, 0.4]], [0.012, 0.014, 0.01], 8), INK, 0, 0, 0, { line: 0 }); },
};

// Two black buttons, far apart. Nothing else is needed.
const EYE = 0.6, HIGH = 0.1;
export function eyeballs(k) {
  for (const x of [-1, 1]) {
    k.add(spot(onHead, x * EYE, HIGH, 0.13, 0.17, 0.012, { rings: 6 }), INK, 0, 0, 0, { line: 0 });
    k.add(spot(onHead, x * EYE + 0.036, HIGH + 0.066, 0.045, 0.053, 0.02), '#ffffff', 0, 0, 0, { line: 0, glow: 2 });
  }
}
// When he has had enough, the upper half of his eyes disappears
export function lids(k, { fur }) {
  for (const x of [-1, 1]) k.add(sheet(onHead, 20, 6, (u, v) => { const t = u * 2 - 1; return [x * EYE + t * 0.155, HIGH + 0.025 + v * 0.175, 0.03 * (1 - v ** 6) * (1 - t ** 8)]; }), fur, 0, 0, 0, { line: 0 });
}
export function closedEyes(k) {
  for (const x of [-EYE, EYE]) k.add(stroke(onHead, [[x - 0.13, HIGH + 0.03], [x, HIGH - 0.05], [x + 0.13, HIGH + 0.03]], 0.055, 0.012, true), INK, 0, 0, 0, { line: 0 });
}
// One eyebrow, round its own middle, so that it can go up, down and crooked
export const BROW = (side) => { facing(onHead, side * 0.56, 0.45); return [p.x + n.x * 0.012, p.y + n.y * 0.012, p.z + n.z * 0.012]; };
export function brow(k, { dark }, side) {
  k.add(spot((a, b, out) => out.set(a, b, -(a * a) * 0.9 - a * side * 0.5), 0, 0, 0.075, 0.027, 0.006, { power: 3 }), dark, 0, 0, 0, { line: 0 });
}
export function ear(k, { fur, dark }) {
  k.add(orb(0.115, 1, 1.05, 0.62), fur, 0, 0.055, 0);
  k.add(orb(0.07, 1, 1.05, 0.5), dark, 0, 0.055, 0.05, { line: 0 });
}
// Three little leaves of fur that never lie down
export function tuft(k, { fur }) {
  for (const [lean, size] of [[-0.75, 0.8], [0.7, 0.85], [0.02, 1]]) k.add(new THREE.SphereGeometry(1, 16, 14).scale(0.052 * size, 0.12 * size, 0.045).translate(0, 0.09 * size, 0), fur, 0, 0.385, 0.02, { rz: -lean, line: 0.8 });
}

// ---------- Body ----------

export function torso(k, { fur, light }) {
  k.add(sheet(onTrunk, 48, 30, (u, v) => [u * PI * 2, 0.17 + 0.51 * v, 0]), fur);
  k.add(spot(onTrunk, 0, 0.35, 0.72, 0.145, 0.007, { power: 2.4, rings: 10 }), light, 0, 0, 0, { line: 0 });
}
// A flat paddle with a pattern of scales. It hangs from the back.
export function tail(k, { dark }) {
  const wide = (t) => 0.1 + 0.2 * sin(min(1, t * 1.12) * PI * 0.62) ** 1.3 * (t > 0.8 ? Math.sqrt(max(0, 1 - ((t - 0.8) / 0.2) ** 2)) * 0.999 + 0.001 : 1) - (t > 0.8 ? 0.1 * ((t - 0.8) / 0.2) ** 2 : 0);
  const paddle = (a, t, out = new THREE.Vector3()) => { const w = max(0.002, wide(t)); return out.set(sin(a) * w, cos(a) * (0.075 - 0.025 * t) * min(1, w * 9) + 0.1 * t * t, -t * 0.82); };
  const skin = mixed(dark, '#3a2620', 0.25);
  k.add(sheet(paddle, 36, 26, (u, v) => [u * PI * 2, v, 0], true), skin);
  for (const way of [-1, 1]) for (let i = -2; i < 6; i++) {
    const points = [];
    for (let j = 0; j <= 8; j++) { const t = 0.16 + i * 0.13 + j * 0.05, x = way * (j / 8 - 0.5) * 0.52; if (t > 0.14 && t < 0.97 && abs(x) < wide(t) * 0.82) { const a = Math.asin(x / wide(t)); paddle(a, t, p); points.push([p.x, p.y + 0.004, p.z]); } }
    if (points.length > 2) k.add(tube(points, [0.007, 0.01, 0.007], 6), mixed(dark, '#1d1210', 0.55), 0, 0, 0, { line: 0 });
  }
}
export const HAND = 0.44; // how far his hands are from his shoulders
export function arm(k, era, color, { fur, dark }, side) {
  const bare = BARE.includes(era), suit = SUIT.includes(era);
  k.add(tube([[0, 0.06, 0], [side * 0.02, -0.08, 0], [side * 0.03, -0.24, 0.015], [side * 0.02, -0.37, 0.03]], [0.1, 0.13, 0.115, 0.085], 18), fur);
  if (!bare) {
    k.add(tube([[0, 0.1, 0], [side * 0.012, -0.02, 0], [side * 0.03, suit ? -0.32 : -0.23, 0.018]], [0.09, 0.15, 0.14], 18), color);
    k.add(new THREE.TorusGeometry(0.125, 0.03, 10, 24).rotateX(PI / 2), suit ? '#ff8a5c' : era === 'kingdom' ? '#fffaf0' : color, side * 0.03, suit ? -0.32 : -0.24, 0.02, { line: 0.6 });
  }
  const paw = suit ? '#c9d4e6' : dark;
  k.add(orb(0.105, 1, 1, 0.92), paw, side * 0.015, -HAND, 0.035);
  for (const x of [-0.055, 0, 0.055]) k.add(orb(0.04, 0.9, 1.15, 1), paw, side * 0.015 + x, -HAND - 0.075 + abs(x) * 0.35, 0.065, { line: 0.6 });
  k.add(orb(0.042, 0.9, 1.25, 0.9), paw, -side * 0.085, -HAND + 0.03, 0.075, { line: 0.6 }); // a thumb
}
// Big webbed feet
export function leg(k, era, { fur, feet }) {
  const boots = SUIT.includes(era), color = boots ? '#ff8a5c' : feet;
  k.add(tube([[0, 0.06, 0], [0, -0.02, 0], [0, -0.1, 0]], [0.15, 0.145, 0.09], 16), boots ? '#eef1f6' : fur);
  k.add(orb(0.13, 0.95, 0.52, 1.1), color, 0, -0.125, 0.05);
  if (boots) { k.add(orb(0.15, 0.95, 0.6, 1.25), color, 0, -0.115, 0.1); return; }
  for (const [x, z] of [[-0.105, 0.2], [0, 0.245], [0.105, 0.2]]) {
    k.add(tube([[x * 0.35, -0.12, 0.06], [x * 0.8, -0.125, z * 0.75], [x, -0.145, z]], [0.06, 0.052, 0.045], 12, 0.85), color);
  }
  for (const x of [-0.055, 0.055]) k.add(orb(0.062, 1, 0.42, 1.7), mixed(feet, '#ffffff', 0.18), x, -0.15, 0.15, { line: 0 });
}

// ---------- Clothes. Only from the waist up: he has a tail to think of. ----------

const HEM = 0.275;
const low = (b) => max(b, HEM + 0.012);
const around = (k, color, b, high, off, options) => { b = low(b); k.add(sheet(onTrunk, 40, 3, (u, v) => [u * PI * 2, b + high * v, v === 0 || v === 1 ? 0.01 : off + 0.026]), color, 0, 0, 0, { line: 0, ...options }); };
const patch = (k, color, a, b, wide, high, off = 0.012, options = {}) => k.add(spot(onTrunk, a * 0.8, max(b, HEM + high), wide * 0.9, high, off + 0.026, { power: 5, rings: wide > 0.15 || high > 0.1 ? 9 : 3, ...options }), color, 0, 0, 0, { line: 0, glow: options.glow ?? 0 });
const button = (k, color, a, b, r = 0.02) => { facing(onTrunk, a * 0.8, low(b)); r *= 1.6; k.add(orb(r, 1, 1, 0.6), color, p.x + n.x * 0.04, p.y + n.y * 0.04, p.z + n.z * 0.04, { line: 0.35 }); };
const line = (k, color, points, thick, off = 0.014) => k.add(stroke(onTrunk, points.filter(([, b], i) => i < 2 || b > HEM).map(([a, b]) => [a * 0.8, low(b)]), thick, off + 0.028, true), color, 0, 0, 0, { line: 0 });
const collar = (k, color, thick = 0.045) => { onTrunk(PI / 2, 0.55, p); k.add(new THREE.TorusGeometry(p.x, thick * 1.25, 10, 40).rotateX(PI / 2).scale(1, 0.8, 0.93), color, 0, p.y, 0, { line: 0.6 }); };
const fluff = (k, color, count = 15, size = 0.095) => { for (let i = 0; i < count; i++) { onTrunk((i / count) * PI * 2, 0.54, p); k.add(orb(size), color, p.x, p.y, p.z, { line: 0.6 }); } };
const belt = (k, color, buckle = '#f2b632', b = 0.31) => { around(k, color, b, 0.05, 0.012); patch(k, buckle, 0, low(b) + 0.025, 0.11, 0.034, 0.02); patch(k, color, 0, low(b) + 0.025, 0.055, 0.016, 0.026); };

// What makes the clothes of an age. c: their main colour
const TRIMS = {
  stone: (k) => { fluff(k, '#f3e6cf'); for (const [a, y] of [[0.5, 0.42], [-0.5, 0.32], [2, 0.4], [3.4, 0.35], [4.4, 0.45]]) patch(k, '#6b4526', a, y, 0.1, 0.035, 0.008, { power: 2 }); },
  tribe: (k) => { for (let i = -4; i <= 4; i++) button(k, ['#d9483b', '#fffef6', '#4aa3b5'][abs(i) % 3], i * 0.22, 0.5 + i * i * 0.005, 0.026); around(k, '#5d3a20', 0.2, 0.05, 0.012); for (let i = 0; i < 14; i++) patch(k, '#e8c65a', (i / 14) * PI * 2, 0.29, 0.07, 0.03, 0.012, { turn: 0.8 }); },
  farm: (k) => { around(k, '#e6cf98', 0.31, 0.04, 0.02); k.add(tube([[0.12, 0.36, 0.58], [0.16, 0.26, 0.6], [0.15, 0.17, 0.57]], [0.022, 0.026, 0.02], 8), '#e6cf98', 0, 0, 0, { line: 0.5 }); patch(k, '#d9803f', -0.6, 0.25, 0.17, 0.045); line(k, '#fffef6', [[-0.12, 0.6], [0, 0.5], [0.12, 0.6]], 0.03); },
  bronze: (k) => { belt(k, '#c98a3a', '#ffd23f'); collar(k, '#4aa3b5', 0.05); around(k, '#4a6fa5', 0.2, 0.035, 0.01); },
  iron: (k, c) => { belt(k, '#4b3226', '#c9d1da'); line(k, '#e9dcc0', [[-0.9, 0.57], [-0.1, 0.45], [0.75, 0.35]], 0.05); collar(k, '#8d6a45', 0.05); },
  empire: (k) => { line(k, '#c43a4a', [[-0.95, 0.6], [-0.3, 0.44], [0.35, 0.28], [0.8, 0.2]], 0.13); line(k, '#f2b632', [[-0.75, 0.62], [-0.12, 0.46], [0.55, 0.3], [0.98, 0.22]], 0.022, 0.017); button(k, '#f2b632', -0.78, 0.55, 0.045); },
  village: (k) => { belt(k, '#6b4526'); line(k, '#fff3dc', [[-0.12, 0.61], [0, 0.46], [0.12, 0.61]], 0.03); for (const y of [0.5, 0.45]) line(k, '#6b4526', [[-0.09, y + 0.01], [0, y - 0.01], [0.09, y + 0.01]], 0.014, 0.018); },
  kingdom: (k) => { fluff(k, '#fffaf0'); patch(k, '#fffaf0', 0, 0.35, 0.16, 0.19, 0.01); for (const y of [0.48, 0.39, 0.3]) button(k, '#f2b632', 0, y, 0.026); around(k, '#f2b632', 0.19, 0.04, 0.014); },
  discovery: (k) => { collar(k, '#fffef6', 0.06); for (const x of [-0.24, 0.24]) for (const y of [0.5, 0.41, 0.32]) button(k, '#f2b632', x, y, 0.024); belt(k, '#fffef6', '#f2b632', 0.24); },
  steam: (k) => { patch(k, '#fff3dc', 0, 0.55, 0.2, 0.06, 0.012, { power: 2 }); for (const y of [0.46, 0.38, 0.3]) button(k, '#e8c65a', 0, y, 0.02); line(k, '#f2b632', [[0.08, 0.38], [0.35, 0.31], [0.6, 0.39]], 0.018); patch(k, '#454a5c', 0.62, 0.39, 0.13, 0.012); },
  electric: (k) => { patch(k, '#fffaf0', 0, 0.42, 0.42, 0.21, 0.006); for (const x of [-1, 1]) line(k, '#5b3a22', [[x * 0.55, 0.62], [x * 0.38, 0.42], [x * 0.34, 0.22]], 0.06); for (const x of [-1, 1]) patch(k, '#d9483b', x * 0.17, 0.565, 0.13, 0.035, 0.03, { power: 2, turn: x * 0.2 }); button(k, '#b5312a', 0, 0.565, 0.024); },
  atomic: (k) => { patch(k, '#fffef6', 0, 0.46, 0.2, 0.16, 0.008, { power: 2.5 }); for (const x of [-1, 1]) line(k, '#fff3dc', [[x * 0.3, 0.6], [x * 0.2, 0.44], [x * 0.08, 0.3]], 0.03); around(k, '#fff3dc', 0.19, 0.045, 0.014); patch(k, '#ffd23f', 0.62, 0.45, 0.08, 0.035, 0.014, { power: 2 }); },
  city: (k) => { for (const x of [-1, 1]) line(k, '#fff27a', [[x * 0.5, 0.62], [x * 0.42, 0.44], [x * 0.4, 0.2]], 0.075); around(k, '#fff27a', 0.28, 0.06, 0.012); around(k, '#f4f7fa', 0.297, 0.026, 0.017); line(k, '#7a4a20', [[0, 0.6], [0, 0.4], [0, 0.2]], 0.02); },
  neon: (k) => { around(k, '#ff8a3c', 0.42, 0.055, 0.012); around(k, '#3ff0e0', 0.365, 0.04, 0.012); line(k, '#ffffff', [[0, 0.62], [0, 0.4], [0, 0.19]], 0.024, 0.019); collar(k, '#3ff0e0', 0.04); },
  online: (k, c) => { collar(k, c, 0.075); patch(k, '#3c4056', 0, 0.28, 0.42, 0.065, 0.014, { power: 3 }); for (const x of [-0.13, 0.13]) line(k, '#fffef6', [[x, 0.55], [x * 1.1, 0.47], [x, 0.42]], 0.022, 0.02); patch(k, '#d9584a', 0, 0.42, 0.1, 0.03, 0.016, { power: 2 }); },
  green: (k) => { patch(k, '#e9f5d0', 0, 0.34, 0.45, 0.14, 0.01, { power: 4 }); for (const x of [-1, 1]) line(k, '#e9f5d0', [[x * 0.38, 0.46], [x * 0.42, 0.56], [x * 0.5, 0.63]], 0.035); patch(k, '#5da271', 0.04, 0.38, 0.1, 0.035, 0.016, { power: 2, turn: 0.7 }); patch(k, '#3f7d52', -0.08, 0.36, 0.08, 0.028, 0.017, { power: 2, turn: -0.7 }); },
  future: (k) => { collar(k, '#c9d4e6', 0.055); patch(k, '#4c6fd0', 0, 0.42, 0.3, 0.075, 0.014); patch(k, '#3ff0e0', -0.14, 0.43, 0.06, 0.03, 0.02, { power: 2, glow: 2 }); patch(k, '#ff6fb5', 0.1, 0.45, 0.05, 0.014, 0.02, { glow: 2 }); patch(k, '#ffd23f', 0.1, 0.405, 0.05, 0.014, 0.02, { glow: 2 }); around(k, '#ff8a5c', 0.22, 0.045, 0.013); k.box(0.5, 0.34, 0.2, '#c9d4e6', 0, 0.42, -0.58); for (const x of [-0.14, 0.14]) k.add(orb(0.06), '#ff8a5c', x, 0.4, -0.62); },
};
TRIMS.space = TRIMS.leaving = TRIMS.future;
const BARE = ['nothing', 'stone', 'tribe', 'empire', 'bronze']; // no sleeves yet
const SUIT = ['future', 'space', 'leaving'];

// Everything he wears on his body
export function shirt(k, era, color) {
  if (era === 'nothing') return; // that is the whole idea of the first age
  const hem = SUIT.includes(era) ? 0.2 : HEM;
  k.add(sheet(onTrunk, 48, 14, (u, v) => {
    const a = u * PI * 2, rag = era === 'stone' ? 0.022 * abs(sin(a * 5.5)) : 0;
    return [a, hem + rag + (0.67 - hem - rag) * max(0, v - 0.06) / 0.94, v === 0 ? 0 : 0.022 + 0.012 * max(0, 1 - v * 5)];
  }, true), color);
  TRIMS[era]?.(k, color);
}

// For the night. It covers what it can.
export function blanket(k) {
  const cover = (from, to, off, color, line) => k.add(sheet(onTrunk, 36, 16, (u, v) => [-1.9 + 3.8 * u, from + (to - from) * v, off * (v === 0 || v === 1 || u === 0 || u === 1 ? 0.4 : 1)], true), color, 0, 0, 0, { line });
  cover(0.19, 0.52, 0.075, '#a33b52', 1);
  cover(0.47, 0.545, 0.09, '#fff3dc', 0.8);
  for (const [a, b] of [[-0.9, 0.3], [-0.3, 0.38], [0.3, 0.3], [0.9, 0.38], [-1.4, 0.4], [1.4, 0.32]]) k.add(spot(onTrunk, a, b, 0.08, 0.026, 0.085), '#f2b632', 0, 0, 0, { line: 0 });
}

// ---------- Hats ----------

// A brim round the head. edge(a): [how wide, how high its edge is]. from, to: only a part of the circle, for a cap.
export function brim(k, color, y, edge, inner = 0.4, from = 0, to = PI * 2) {
  // In one piece: along the underside to the edge, round it, and back along the top
  const surface = (a, t, out = new THREE.Vector3()) => {
    const [wide, high] = edge(a), side = t * 2 - 1, far = 1 - side * side * abs(side);
    return out.set(sin(a) * (inner + (wide - inner) * far), y + high * far * far + sign(side) * 0.026 * Math.min(1, abs(side) * 5), cos(a) * (inner + (wide - inner) * far));
  };
  k.add(sheet(surface, 56, 16, (u, v) => [from + (to - from) * u, v, 0], true), color);
}
// The top of a hat, turned on a wheel. profile: [how wide, how high]
export function turned(k, color, profile, options) {
  const curve = new THREE.CatmullRomCurve3(profile.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'catmullrom', 0.35);
  k.add(new THREE.LatheGeometry(curve.getPoints(20).map(({ x, y }) => new THREE.Vector2(max(0.001, x), y)), 40), color, 0, 0, 0, options);
}
export function crown(k, color) {
  const top = (a) => 0.52 + 0.15 * abs(cos(a * 3)) ** 1.6;
  for (const inside of [false, true]) {
    const surface = (a, t, out = new THREE.Vector3()) => { const r = (inside ? 0.335 : 0.36) + t * 0.05; return out.set(sin(a) * r, 0.33 + (top(a) - 0.33) * t, cos(a) * r); };
    k.add(sheet(surface, 72, 3, (u, v) => [(inside ? 1 - u : u) * PI * 2, v, 0]), color, 0, 0, 0, { line: inside ? 0 : 1 });
  }
  k.add(new THREE.TorusGeometry(0.36, 0.03, 10, 40).rotateX(PI / 2), color, 0, 0.35, 0, { line: 0.6 });
  for (let i = 0; i < 6; i++) { const a = (i * PI) / 3; k.add(orb(0.035), '#fff3b0', sin(a) * 0.41, 0.69, cos(a) * 0.41, { line: 0.6 }); k.add(orb(0.032, 1, 1.2, 0.6), i % 2 ? '#4aa3ff' : '#e8405a', sin(a) * 0.385, 0.43, cos(a) * 0.385, { line: 0.5 }); }
}
// A soft band over the hair. high: how wide the band is
export function headband(k, color, high = 0.1, more = 0) {
  const surface = (a, t, out = new THREE.Vector3()) => { onHead(a, 0.56 + (t - 0.5) * high * 2.4, p2); return out.copy(p2).multiplyScalar(1.085 + more + 0.045 * Math.sqrt(max(0, 1 - (t * 2 - 1) ** 2))); };
  k.add(sheet(surface, 56, 8, (u, v) => [u * PI * 2, v, 0], true), color, 0, 0, 0, { line: more ? 0 : 0.8 });
}
const p2 = new THREE.Vector3();
// A cooking pot, upside down. For when things fall out of the sky.
export function potHat(k) {
  turned(k, '#8d99a6', [[0.455, 0.2], [0.485, 0.2], [0.485, 0.235], [0.455, 0.25], [0.445, 0.4], [0.43, 0.56], [0.39, 0.6], [0.2, 0.615], [0, 0.615]]);
  for (const x of [-1, 1]) k.add(new THREE.TorusGeometry(0.075, 0.022, 8, 18), '#4d5866', x * 0.485, 0.42, 0, { line: 0.7 });
  // Something has already hit it once
  k.add(orb(0.075, 1.25, 0.8, 0.3), '#6e7a87', 0.16, 0.45, 0.415, { line: 0 });
  k.add(tube([[-0.26, 0.5, 0.35], [-0.2, 0.42, 0.395], [-0.25, 0.35, 0.375]], [0.012, 0.014, 0.012], 10), '#c9d1da', 0, 0, 0, { line: 0 });
}
// 1955: all of it to the front, and up
export function quiff(k, { fur }) {
  k.add(tube([[-0.26, 0.26, 0.12], [-0.14, 0.44, 0.22], [0.08, 0.48, 0.28], [0.25, 0.38, 0.28], [0.22, 0.29, 0.34]], [0.06, 0.12, 0.14, 0.1, 0.02], 20, 0.9), fur);
}
