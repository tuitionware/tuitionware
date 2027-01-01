// The modern city, from the first concrete flats to the hangar: glass, concrete and green roofs. These buildings could really stand somewhere.
// The panes on the glass are drawn by the graphics card (see GLASS in kit.js), so the shapes in here are simple ones.
import { CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry } from './three.module.js';
import { roughOrb as orb, roughTube as tube } from './sculpt.js';

const { sin, cos, PI, abs, max, sign } = Math;
const TAU = PI * 2, SIDES = [-1, 1];
const white = '#eceeed', concrete = '#c3c5c2', paving = '#a9aca8', metal = '#7d868d', dark = '#3d444c', timber = '#a07a55', lamp = '#fff0c4', signal = '#d9483b';
const blueGlass = '#7ea6ba', deepGlass = '#54788c', greenGlass = '#83aca6', greyGlass = '#8f9fac'; // all of these are GLASS in kit.js
const green = '#6fae4e', deepGreen = '#4c8c46', grass = '#8fca62', water = '#4fa8d0';
const plain = { line: 0 }, thin = { line: 0.5 };

const plan = (points) => { const shape = new Shape(); points.forEach(([x, z], i) => (i ? shape.lineTo(x, z) : shape.moveTo(x, z))); return shape; };
// An ellipse, or with more power something between an ellipse and a rectangle
const oval = (a, b, power = 2, count = 28) => plan(Array.from({ length: count }, (_, i) => { const t = (i / count) * TAU, c = cos(t), s = sin(t); return [sign(c) * abs(c) ** (2 / power) * a, sign(s) * abs(s) ** (2 / power) * b]; }));
// Pulls a plan up from y. size and turn: for towers that get thinner or twist
const rise = (k, shape, y, h, color, { size = 1, turn = 0, x = 0, z = 0, ...options } = {}) => k.add(new ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }).rotateX(-PI / 2).scale(size, 1, size).rotateY(turn), color, x, y, z, options);
const plaza = (k, a = 0.98, b = a) => rise(k, oval(a, b, 5), 0, 0.09, paving, thin);
const bush = (k, x, y, z, r = 0.14) => k.add(orb(r, 1.1, 0.85, 1.1), (x * 7 + z * 13) % 1 > 0 ? green : deepGreen, x, y, z, thin);
const smallTree = (k, x, z, size = 1, y = 0.05) => { k.cyl(0.025 * size, 0.035 * size, 0.3 * size, '#6b5138', x, y, z, { seg: 7, line: 0.4 }); k.add(orb(0.19 * size, 1, 1.1, 1), green, x, y + 0.42 * size, z, thin); k.add(orb(0.13 * size), deepGreen, x + 0.09 * size, y + 0.55 * size, z + 0.03, plain); };
const entrance = (k, z, w = 0.4) => { k.box(w, 0.3, 0.04, lamp, 0, 0.09, z, { glow: 1, line: 0.4 }); k.box(w + 0.16, 0.035, 0.24, white, 0, 0.42, z + 0.08, thin); };
const mast = (k, y, h) => { k.cyl(0.012, 0.045, h, metal, 0, y, 0, { seg: 8, line: 0.5 }); k.add(orb(0.045), signal, 0, y + h, 0, { glow: 2, line: 0.3 }); };

// ---------- Online ----------

export function glassStore(k) { // a cube of glass under a very thin roof
  k.step(() => plaza(k)); k.step(() => {
    k.box(1.45, 0.95, 1.2, blueGlass, 0, 0.09, 0); for (const y of [0.09, 0.98]) k.box(1.48, 0.06, 1.23, metal, 0, y, 0, plain);
    for (const side of SIDES) { for (const x of [-0.725, -0.36, 0.36, 0.725]) k.box(0.03, 0.95, 0.03, metal, x, 0.09, side * 0.6, plain); for (const z of [-0.2, 0.2]) k.box(0.03, 0.95, 0.03, metal, side * 0.725, 0.09, z, plain); }
    for (const side of SIDES) { k.box(0.3, 0.3, 0.02, lamp, side * 0.54, 0.2, 0.605, { glow: 1, line: 0.3 }); k.box(0.3, 0.05, 0.05, timber, side * 0.54, 0.2, 0.62, thin); for (const [i, color] of [signal, white, deepGlass].entries()) k.box(0.06, 0.09 + (i % 2) * 0.05, 0.03, color, side * 0.54 - 0.09 + i * 0.09, 0.25, 0.63, { line: 0.3 }); }
  });
  k.step(() => { k.box(1.85, 0.08, 1.6, white, 0, 1.06, 0); k.box(1.7, 0.03, 1.45, timber, 0, 1.035, 0, plain); k.box(0.8, 0.05, 0.5, blueGlass, 0, 1.14, -0.1, thin); for (const x of SIDES) k.add(orb(0.13, 1.5, 0.6, 1), green, x * 0.66, 1.15, -0.35, thin); }); k.step(() => { for (const x of SIDES) for (const z of SIDES) k.cyl(0.03, 0.03, 0.97, metal, x * 0.85, 0.09, z * 0.72, { seg: 8, line: 0.4 }); });
  k.step(() => { entrance(k, 0.62, 0.34); k.add(orb(0.13, 1, 1, 0.25), white, 0, 0.78, 0.62, { glow: 1, line: 0.3 }); }); k.step(() => { for (const [x, z] of [[-0.82, 0.82], [0.82, 0.82]]) smallTree(k, x, z, 0.9); });
}
export function batteryPark(k) { // rows of white boxes full of yesterday's sun
  k.step(() => k.box(2, 0.06, 1.9, paving, 0, 0, 0)); for (const z of [-0.62, 0, 0.62]) k.step(() => { for (const x of [-0.5, 0.5]) { k.box(0.85, 0.44, 0.36, white, x, 0.06, z); for (let i = 0; i < 5; i++) k.box(0.11, 0.24, 0.02, concrete, x - 0.3 + i * 0.15, 0.16, z + 0.185, plain); k.box(0.7, 0.02, 0.02, '#69c98a', x, 0.44, z + 0.185, { glow: 2, line: 0 }); } });
  k.step(() => { k.cyl(0.03, 0.04, 1.2, metal, 0, 0.06, -0.9, { seg: 8 }); for (const y of [0.85, 1.1]) k.box(0.6, 0.03, 0.03, metal, 0, y, -0.9, thin); });
}
export function glassCampus(k) {
  k.step(() => rise(k, oval(1.15, 1.05, 3), 0, 0.06, grass, thin)); k.step(() => rise(k, oval(0.8, 0.36, 3), 0.06, 0.62, blueGlass, { x: -0.15, z: -0.45 })); k.step(() => rise(k, oval(0.88, 0.44, 3), 0.68, 0.07, white, { x: -0.15, z: -0.45, line: 0.6 }));
  const ribs = (wide, deep, x, z, y, h, floors) => { // window frames, floors and a door
    for (let i = 0; i < 26; i++) { const t = (i / 26) * TAU, c = cos(t), s = sin(t); k.box(0.018, h, 0.018, white, x + sign(c) * abs(c) ** (2 / 3) * wide * 1.004, y, z + sign(s) * abs(s) ** (2 / 3) * deep * 1.004, plain); }
    for (let i = 1; i < floors; i++) rise(k, oval(wide + 0.025, deep + 0.025, 3), y + (h * i) / floors - 0.015, 0.03, white, { x, z, line: 0.3 });
  };
  k.step(() => ribs(0.8, 0.36, -0.15, -0.45, 0.06, 0.62, 2));
  k.step(() => rise(k, oval(0.36, 0.62, 3), 0.06, 0.92, greenGlass, { x: 0.58, z: 0.2 }));
  k.step(() => { ribs(0.36, 0.62, 0.58, 0.2, 0.06, 0.92, 3); k.box(0.26, 0.24, 0.05, lamp, 0.58, 0.06, 0.82, { glow: 1, line: 0.4 }); k.box(0.38, 0.03, 0.2, white, 0.58, 0.31, 0.87, thin); }); k.step(() => rise(k, oval(0.44, 0.7, 3), 0.98, 0.07, white, { x: 0.58, z: 0.2, line: 0.6 })); k.step(() => { for (const [x, z, s] of [[-0.6, 0.35, 1], [-0.2, 0.55, 0.8], [-0.85, 0, 0.8]]) smallTree(k, x, z, s); });
}

// ---------- Green ----------

export function gardenTower(k, r) { // every balcony has a tree
  k.step(() => plaza(k)); k.step(() => { k.box(0.94, 0.42, 0.94, deepGlass, 0, 0.09, 0); entrance(k, 0.48); });
  for (let i = 0; i < 10; i++) k.step(() => {
    const y = 0.51 + i * 0.36; k.box(0.9, 0.34, 0.9, i % 2 ? greyGlass : deepGlass, 0, y, 0);
    const [w, d, x, z] = [[1.28, 1.0, 0.05, 0.04], [1.0, 1.3, -0.04, 0.05], [1.3, 1.02, -0.06, 0.03]][i % 3]; k.box(w, 0.06, d, white, x, y - 0.03, z, { line: 0.6 });
    for (let n = 0; n < 3; n++) { const side = (i + n * 2) % 4, along = (r() - 0.5) * 0.7, out = 0.53; bush(k, side % 2 ? (side > 1 ? out : -out) : along, y + 0.12, side % 2 ? along : side ? out : -out + 1.06, 0.1 + r() * 0.05); }
  });
  k.step(() => { k.box(1.0, 0.06, 1.0, white, 0, 4.11, 0, { line: 0.6 }); for (const [x, z] of [[-0.25, 0.2], [0.25, 0.1], [0, -0.25]]) smallTree(k, x, z, 0.8, 4.17); });
}
export function ecoHomes(k) {
  k.step(() => rise(k, oval(1.15, 1, 4), 0, 0.05, grass, thin));
  [[-0.72, 0], [0, 0.12], [0.72, 0]].forEach(([x, z], i) => k.step(() => { k.box(0.6, 0.62, 0.8, [white, timber, white][i], x, 0.05, z); k.add(new ExtrudeGeometry(plan([[-0.46, 0], [0.46, 0], [0.46, 0.42], [-0.46, 0.08]]), { depth: 0.66, bevelEnabled: false }).translate(0, 0, -0.33).rotateY(PI / 2), i === 1 ? '#3f5d7a' : grass, x, 0.67, z); k.box(0.3, 0.34, 0.03, lamp, x - 0.08, 0.22, z + 0.405, { glow: 1, line: 0.4 }); k.box(0.13, 0.36, 0.03, dark, x + 0.18, 0.05, z + 0.405, plain); }));
  k.step(() => { for (const x of [-0.36, 0.36, 1.05]) smallTree(k, x, 0.72, 0.75); });
}
export function waterWorks(k) {
  k.step(() => k.box(2, 0.07, 1.9, paving, 0, 0, 0)); for (const [x, z, s] of [[-0.48, -0.42, 0.44], [0.5, -0.4, 0.44], [-0.45, 0.5, 0.4]]) k.step(() => { k.cyl(s, s, 0.3, concrete, x, 0.07, z, { seg: 26 }); k.cyl(s - 0.06, s - 0.06, 0.02, water, x, 0.365, z, { seg: 24, line: 0 }); k.box(s * 1.9, 0.03, 0.06, metal, x, 0.39, z, thin); k.cyl(0.05, 0.05, 0.1, dark, x, 0.37, z, { seg: 10, line: 0.4 }); });
  k.step(() => { k.box(0.72, 0.52, 0.6, white, 0.5, 0.07, 0.52); k.box(0.8, 0.05, 0.68, '#3f5d7a', 0.5, 0.59, 0.52, thin); k.box(0.42, 0.2, 0.03, lamp, 0.5, 0.25, 0.83, { glow: 1, line: 0.3 }); }); k.step(() => k.add(tube([[-0.05, 0.16, -0.42], [0, 0.2, 0], [0.12, 0.16, 0.42]], [0.05, 0.05, 0.05], 8), '#4f86a8', 0, 0, 0, thin));
}

// ---------- Future ----------

export function helixTower(k) { // every floor is turned a little further than the one below
  const shape = plan(Array.from({ length: 30 }, (_, i) => { const t = (i / 30) * TAU, out = 0.8 + 0.12 * cos(t * 3); return [cos(t) * out, sin(t) * out]; }));
  k.step(() => plaza(k, 1.08)); k.step(() => rise(k, shape, 0.09, 0.42, deepGlass, { size: 1.02 }));
  for (let i = 0; i < 26; i += 2) k.step(() => { for (const n of [i, i + 1]) { const size = 1 - n * 0.0175, turn = n * 0.075, y = 0.51 + n * 0.29; rise(k, shape, y, 0.235, n % 9 === 8 ? greenGlass : blueGlass, { size, turn, line: 1.2 }); rise(k, shape, y + 0.235, 0.055, white, { size: size + 0.035, turn, line: 0 }); } });
  k.step(() => { rise(k, oval(0.3, 0.3), 8.05, 0.3, white); mast(k, 8.35, 1.3); });
}
export function twinTowers(k) {
  k.step(() => plaza(k, 1.08, 0.9)); for (const [x, floors, color] of [[-0.52, 5, blueGlass], [0.52, 6, greyGlass]]) for (let i = 0; i < floors; i++) k.step(() => { rise(k, oval(0.4, 0.5, 3), 0.09 + i * 0.85, 0.79, color, { x }); rise(k, oval(0.43, 0.53, 3), 0.88 + i * 0.85, 0.06, white, { x, line: 0 }); });
  k.step(() => { k.box(0.5, 0.3, 0.3, deepGlass, 0, 2.7, 0); k.box(0.52, 0.05, 0.36, white, 0, 2.66, 0, thin); k.box(0.52, 0.05, 0.36, white, 0, 3, 0, thin); }); k.step(() => { for (const x of [-0.65, -0.4]) smallTree(k, x, 0, 0.75, 4.36); k.cyl(0.2, 0.2, 0.05, concrete, 0.52, 5.2, 0, { seg: 18, line: 0.5 }); }); k.step(() => { for (const x of SIDES) k.box(0.22, 0.26, 0.04, lamp, x * 0.52, 0.09, 0.5, { glow: 1, line: 0.3 }); });
}
export function orbTower(k) { // the best view of the island is from the island
  k.step(() => plaza(k, 1)); k.step(() => k.add(tube([[0, 0.05, 0], [0, 0.5, 0], [0, 2, 0], [0, 4, 0], [0, 5.2, 0]], [0.55, 0.36, 0.21, 0.16, 0.12], 20), white)); k.step(() => { for (const a of [0.5, 2.6, 4.7]) k.add(tube([[0, 0.05, 0.82], [0, 0.8, 0.4], [0, 1.8, 0.2]], [0.1, 0.09, 0.05], 9).rotateY(a), concrete); });
  k.step(() => k.cyl(0.95, 0.42, 0.3, white, 0, 3.75, 0, { seg: 30 })); k.step(() => k.cyl(0.9, 0.93, 0.26, deepGlass, 0, 4.05, 0, { seg: 30 })); k.step(() => k.cyl(0.6, 1, 0.13, white, 0, 4.31, 0, { seg: 30 })); k.step(() => { k.cyl(0.42, 0.45, 0.2, blueGlass, 0, 4.44, 0, { seg: 24 }); k.cyl(0.36, 0.48, 0.07, white, 0, 4.64, 0, { seg: 24, line: 0.6 }); mast(k, 4.9, 1.7); });
  k.move((p) => { p.box(0.14, 0.2, 0.12, deepGlass, 0, 0, 0, thin); p.box(0.16, 0.03, 0.14, signal, 0, 0.2, 0, plain); }, 0, 1, 0.24, (o, t) => { const up = 0.5 - 0.5 * cos(t * 0.3); o.position.set(0, 1 + up * 2.5, 0.33 - up * 0.14); });
}
export function skyTerraces(k) {
  k.step(() => rise(k, oval(1.12, 1.02, 5), 0, 0.09, paving, thin));
  for (let i = 0; i < 7; i++) k.step(() => { const w = 1.9 - i * 0.23, x = -0.11 * i, y = 0.09 + i * 0.44; k.box(w, 0.38, 1.25 - i * 0.05, i % 2 ? greyGlass : greenGlass, x, y, 0); k.box(w + 0.1, 0.06, 1.35 - i * 0.05, white, x, y + 0.38, 0, { line: 0.6 }); for (const z of [-0.4, 0, 0.4]) bush(k, x + w / 2 - 0.08, y + 0.5, z * (1 - i * 0.05), 0.12); });
  k.step(() => smallTree(k, -0.8, 0.1, 1, 3.2));
}
export function pyramidLab(k) { // glass on a frame, with the lab underneath
  const cone = (r, h) => new CylinderGeometry(0, r, h, 4).rotateY(PI / 4).translate(0, h / 2, 0);
  k.step(() => k.box(2, 0.1, 2, paving, 0, 0, 0)); k.step(() => k.add(cone(1.3, 1.75), blueGlass, 0, 0.1, 0)); k.step(() => { for (const x of SIDES) for (const z of SIDES) k.add(tube([[x * 0.93, 0.1, z * 0.93], [x * 0.465, 0.98, z * 0.465], [0, 1.88, 0]], [0.035, 0.035, 0.035], 6), white, 0, 0, 0, thin); }); k.step(() => { for (const s of [0.66, 0.33]) for (let i = 0; i < 4; i++) k.box(1.86 * s, 0.035, 0.035, white, 0, 0.1 + 1.75 * (1 - s), 0.93 * s, { ry: 0, line: 0 }); });
  k.step(() => { k.box(0.44, 0.36, 0.4, white, 0, 0.1, 0.92); k.box(0.26, 0.26, 0.03, lamp, 0, 0.1, 1.13, { glow: 1, line: 0.3 }); });
}
export function archTower(k) {
  k.step(() => plaza(k, 1.05, 0.8)); for (let i = 0; i < 3; i++) k.step(() => { for (const x of SIDES) { k.box(0.46, 0.94, 0.95, greyGlass, x * 0.68, 0.09 + i, 0); k.box(0.5, 0.06, 0.99, white, x * 0.68, 1.03 + i, 0, plain); } }); k.step(() => k.box(1.86, 0.62, 0.99, white, 0, 3.09, 0)); k.step(() => { for (const z of SIDES) k.box(1.7, 0.36, 0.02, deepGlass, 0, 3.22, z * 0.5, plain); });
  k.step(() => { for (const x of [-0.55, 0, 0.5]) smallTree(k, x, 0, 0.85, 3.71); for (const x of SIDES) k.box(0.22, 0.28, 0.03, lamp, x * 0.68, 0.09, 0.485, { glow: 1, line: 0.3 }); });
}
export function skyPort(k) { // where the drones come down
  k.step(() => plaza(k, 0.95)); k.step(() => { k.cyl(0.3, 0.42, 2.3, white, 0, 0.09, 0, { seg: 20 }); k.box(0.2, 1.9, 0.04, deepGlass, 0, 0.35, 0.35, { rx: -0.05, line: 0 }); }); k.step(() => k.cyl(1, 0.35, 0.35, concrete, 0, 2.3, 0, { seg: 8 })); k.step(() => { k.cyl(1.05, 1.05, 0.08, dark, 0, 2.65, 0, { seg: 8 }); k.cyl(0.62, 0.62, 0.012, white, 0, 2.73, 0, { seg: 26, line: 0 }); k.cyl(0.55, 0.55, 0.014, dark, 0, 2.732, 0, { seg: 26, line: 0 }); for (const x of SIDES) k.box(0.09, 0.012, 0.5, white, x * 0.17, 2.746, 0, plain); k.box(0.3, 0.012, 0.09, white, 0, 2.746, 0, plain); });
  k.step(() => { for (let i = 0; i < 8; i++) k.add(orb(0.035), lamp, sin((i / 8) * TAU) * 0.92, 2.75, cos((i / 8) * TAU) * 0.92, { glow: 2, line: 0 }); });
  k.move((p) => { p.add(orb(0.26, 1, 0.55, 1.5), white, 0, 0.16, 0, { line: 0.7 }); p.add(orb(0.2, 0.9, 0.55, 1), dark, 0, 0.22, 0.17, plain); for (const x of SIDES) for (const z of SIDES) { p.box(0.3, 0.025, 0.05, metal, x * 0.3, 0.2, z * 0.26, plain); p.cyl(0.17, 0.17, 0.015, concrete, x * 0.44, 0.25, z * 0.26, { seg: 14, line: 0.3 }); } }, 0, 2.8, 0, (o, t) => { const up = max(0, sin(t * 0.35)) ** 0.7; o.position.set(sin(t * 0.7) * 0.25 * up, 2.76 + up * 1.7, 0); o.rotation.y = t * 0.2; });
}
export function eventSphere(k) {
  k.step(() => { rise(k, oval(1.1, 1.05), 0, 0.09, paving, thin); k.cyl(0.85, 0.95, 0.3, white, 0, 0.09, 0, { seg: 30 }); }); k.step(() => k.add(new SphereGeometry(1, 30, 22), deepGlass, 0, 1.12, 0)); k.step(() => { for (const y of [0.25, 0.75, 1.2, 1.62]) { const out = Math.sqrt(max(0, 1 - (y - 1.12) ** 2)); k.add(new TorusGeometry(out + 0.006, 0.014, 5, 40).rotateX(PI / 2), '#cfe6ee', 0, y, 0, { glow: 1, line: 0 }); } }); k.step(() => { for (let i = 0; i < 5; i++) k.add(new TorusGeometry(1.006, 0.012, 5, 40).rotateY((i / 5) * PI), '#cfe6ee', 0, 1.12, 0, plain); });
  k.step(() => { k.box(0.7, 0.3, 0.3, white, 0, 0.09, 0.95); k.box(0.5, 0.2, 0.03, lamp, 0, 0.12, 1.11, { glow: 1, line: 0.3 }); });
}
export function sailTower(k) {
  const sail = (grow) => { const s = new Shape(); s.moveTo(-0.55 - grow, 0); s.lineTo(0.7 + grow, 0); s.bezierCurveTo(0.95 + grow, 1.9, 0.5 + grow, 3.9, -0.45, 5.1 + grow * 2); s.lineTo(-0.55 - grow, 5.1 + grow * 2); return s; };
  k.step(() => plaza(k, 1.08, 0.85)); k.step(() => k.add(new ExtrudeGeometry(sail(0), { depth: 0.72, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -0.36), blueGlass, 0, 0.09, 0)); k.step(() => { for (const z of SIDES) k.add(new ExtrudeGeometry(sail(0.05), { depth: 0.05, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, z * 0.385 - 0.025), white, 0, 0.09, 0, { line: 0.7 }); });
  for (let i = 0; i < 4; i++) k.step(() => { for (const z of SIDES) k.box([1.24, 1.26, 1.14, 0.86][i], 0.62, 0.02, i % 2 ? greyGlass : blueGlass, [0.13, 0.14, 0.07, -0.08][i], 0.35 + i * 1.02, z * 0.415, plain); });
  k.step(() => { k.add(tube([[-0.62, 0.09, 0], [-0.64, 2.6, 0], [-0.62, 5.2, 0], [-0.62, 6.3, 0]], [0.09, 0.08, 0.06, 0.015], 9), white); k.cyl(0.36, 0.2, 0.09, concrete, 0.52, 3.55, 0, { seg: 20 }); });
}
export function stackTower(k, r) { // nobody could agree on where the next floor goes
  k.step(() => plaza(k, 1)); k.step(() => { k.cyl(0.5, 0.5, 0.4, deepGlass, 0, 0.09, 0, { seg: 4 }); entrance(k, 0.4, 0.3); });
  for (let i = 0; i < 9; i++) k.step(() => { const w = 0.95 + r() * 0.35, d = 0.9 + r() * 0.3, x = (r() - 0.5) * 0.34, z = (r() - 0.5) * 0.3, y = 0.49 + i * 0.56; k.box(w + 0.07, 0.07, d + 0.07, white, x, y, z, { line: 0.6 }); k.box(w, 0.44, d, [greyGlass, blueGlass, greenGlass][i % 3], x, y + 0.07, z); k.box(w + 0.07, 0.05, d + 0.07, white, x, y + 0.51, z, { line: 0.6 }); }); k.step(() => { for (const x of [-0.2, 0.2]) smallTree(k, x, 0, 0.7, 5.53); });
}
export function airCleaner(k) { // fans that take the smoke of the last two hundred years out of the air
  k.step(() => k.box(2.1, 0.08, 1.2, paving, 0, 0, 0)); k.step(() => k.box(2, 1.75, 0.5, concrete, 0, 0.08, -0.1)); k.step(() => k.box(2.08, 0.08, 0.6, white, 0, 1.83, -0.1)); for (const y of [0.5, 1.35]) k.step(() => { for (const x of [-0.64, 0, 0.64]) { k.add(new CylinderGeometry(0.29, 0.29, 0.04, 24).rotateX(PI / 2), dark, x, y, 0.16, plain); k.add(new TorusGeometry(0.3, 0.03, 6, 26), white, x, y, 0.18, { line: 0.4 }); } });
  for (const y of [0.5, 1.35]) for (const x of [-0.64, 0, 0.64]) k.move((p) => { for (let i = 0; i < 3; i++) p.box(0.52, 0.075, 0.015, metal, 0, -0.037, 0, { rz: (i / 3) * PI, line: 0 }); p.add(orb(0.05), white, 0, 0, 0.01, plain); }, x, y, 0.2, (o, t) => { o.rotation.z = t * 2.2 + x * 3 + y; });
  k.step(() => { for (const x of SIDES) k.add(tube([[x * 0.8, 1.5, -0.4], [x * 0.8, 1.2, -0.62], [x * 0.8, 0.1, -0.62]], [0.09, 0.09, 0.09], 9), metal, 0, 0, 0, thin); });
}
export function tubeStation(k) {

  k.step(() => k.box(2.1, 0.12, 1.5, paving, 0, 0, 0)); k.step(() => k.add(new ExtrudeGeometry(plan(Array.from({ length: 19 }, (_, i) => [cos((i / 18) * PI) * 0.68, sin((i / 18) * PI) * 0.82])), { depth: 1.9, bevelEnabled: false }).translate(0, 0, -0.95).rotateY(PI / 2), blueGlass, 0, 0.12, 0)); k.step(() => { for (let i = 0; i < 6; i++) k.add(tube(Array.from({ length: 7 }, (_, n) => [-0.95 + i * 0.38, 0.12 + sin((n / 6) * PI) * 0.84, cos((n / 6) * PI) * 0.7]), Array(7).fill(0.03), 6), white, 0, 0, 0, thin); });
  k.step(() => { k.box(0.03, 0.42, 0.6, lamp, 0.96, 0.12, 0, { glow: 1, line: 0.3 }); k.cyl(0.02, 0.02, 0.7, metal, 0.85, 0.12, 0.65, { seg: 7, line: 0.3 }); k.box(0.3, 0.17, 0.04, '#3f6f9a', 0.85, 0.75, 0.65, thin); });
}

// ---------- City and neon ----------

export function concreteFlats(k) { // a hundred front doors, all of them his
  k.step(() => plaza(k)); for (let i = 0; i < 8; i++) k.step(() => { const y = 0.09 + i * 0.4; k.box(1.5, 0.4, 0.72, i % 2 ? '#b5b0a6' : concrete, 0, y, -0.05); for (let n = 0; n < 4; n++) { k.box(0.2, 0.2, 0.02, lamp, -0.54 + n * 0.36, y + 0.12, 0.315, { glow: 1, line: 0.3 }); k.box(0.3, 0.13, 0.13, i % 3 === n % 3 ? '#a8705a' : white, -0.54 + n * 0.36, y, 0.38, plain); } });
  k.step(() => { k.box(1.58, 0.07, 0.8, dark, 0, 3.29, -0.05, thin); k.box(0.4, 0.26, 0.36, concrete, 0.35, 3.36, -0.05); mast(k, 3.36, 0.5); });
}
export function cityLibrary(k) {
  k.step(() => plaza(k, 1.05)); k.step(() => { for (let i = 0; i < 5; i++) k.box(1.7 - i * 0.08, 0.05, 0.12, concrete, 0, 0.09 + i * 0.05, 0.86 - i * 0.1, plain); });
  for (const [y, w, d, z] of [[0.09, 1.2, 0.95, -0.1], [0.75, 1.5, 1.2, -0.05], [1.41, 1.8, 1.45, 0]]) k.step(() => { k.box(w - 0.12, 0.5, d - 0.12, deepGlass, 0, y, z); k.box(w, 0.16, d, concrete, 0, y + 0.5, z); for (let i = 0; i < 7; i++) k.box(0.04, 0.5, 0.07, white, (i / 6 - 0.5) * (w - 0.14), y, z + d / 2 - 0.07, plain); }); k.step(() => { entrance(k, 0.4, 0.34); k.box(0.7, 0.2, 0.6, white, 0, 2.07, 0); });
}
export function metroStop(k) {
  k.step(() => k.box(1.6, 0.06, 1.4, paving, 0, 0, 0)); k.step(() => { k.box(0.72, 0.02, 1.05, dark, 0, 0.055, 0, plain); for (let i = 0; i < 5; i++) k.box(0.7, 0.02, 0.1, concrete, 0, 0.07, 0.42 - i * 0.17, plain); }); k.step(() => { for (const x of SIDES) k.box(0.05, 0.42, 1.1, blueGlass, x * 0.4, 0.06, 0); k.box(0.85, 0.42, 0.05, blueGlass, 0, 0.06, -0.55); });
  k.step(() => { for (const x of SIDES) for (const z of [-0.5, 0.45]) k.cyl(0.025, 0.025, 1, metal, x * 0.4, 0.06, z, { seg: 7, line: 0.4 }); k.box(1.05, 0.07, 1.35, white, 0, 1.06, 0, { rx: 0.06 }); }); k.step(() => { k.cyl(0.025, 0.03, 1.3, metal, 0.66, 0.06, 0.5, { seg: 7, line: 0.4 }); k.box(0.34, 0.34, 0.06, '#3f6f9a', 0.66, 1.3, 0.5, thin); k.box(0.2, 0.06, 0.07, white, 0.66, 1.44, 0.5, plain); });
}
export function mirrorTower(k) { // steps, corners and mirrors, like everything that year
  k.step(() => plaza(k)); [[1.35, 3], [1.1, 3], [0.8, 2]].forEach(([w, floors], part) => { for (let i = 0; i < floors; i++) k.step(() => { const y = 0.09 + ([0, 3, 6][part] + i) * 0.66; k.box(w, 0.6, w, part === 1 ? deepGlass : '#8f9fac', 0, y, 0); k.box(w + 0.03, 0.06, w + 0.03, dark, 0, y + 0.6, 0, plain); for (const x of SIDES) for (const z of SIDES) k.box(0.16, 0.6, 0.16, blueGlass, x * w * 0.5, y, z * w * 0.5, thin); }); });
  k.step(() => { k.box(0.5, 0.3, 0.5, dark, 0, 5.37, 0); mast(k, 5.67, 1.2); entrance(k, 0.69); });
}
export function shoppingMall(k) {
  const vault = plan(Array.from({ length: 15 }, (_, i) => [cos((i / 14) * PI) * 0.36, sin((i / 14) * PI) * 0.36]));
  k.step(() => plaza(k, 1.1, 0.95)); k.step(() => { for (const x of SIDES) { k.box(0.72, 0.85, 1.35, x < 0 ? '#c2a78c' : concrete, x * 0.62, 0.09, -0.05); k.box(0.78, 0.07, 1.41, white, x * 0.62, 0.94, -0.05, thin); } }); k.step(() => { k.box(0.6, 1, 1.3, greyGlass, 0, 0.09, -0.02); k.add(new ExtrudeGeometry(vault, { depth: 1.4, bevelEnabled: false }).translate(0, 0, -0.7), blueGlass, 0, 1.09, -0.02); }); k.step(() => { entrance(k, 0.65, 0.4); for (const [x, color] of [[-0.62, '#b05a4a'], [0.62, '#4f7f96']]) { k.box(0.5, 0.36, 0.03, lamp, x, 0.12, 0.63, { glow: 1, line: 0.3 }); k.box(0.56, 0.16, 0.05, color, x, 0.62, 0.64, thin); } });
}
export function shoppingStreet(k) {
  k.step(() => plaza(k)); [['#a86f58', 1.5, -0.6], ['#c9bda6', 1.95, 0], ['#7f8f8c', 1.65, 0.6]].forEach(([color, h, x], i) => { k.step(() => { k.box(0.58, h, 0.85, color, x, 0.09, -0.1); k.box(0.62, 0.07, 0.9, white, x, h + 0.09, -0.1, thin); for (let y = 0.75; y < h - 0.2; y += 0.42) for (const s of SIDES) k.box(0.15, 0.24, 0.02, lamp, x + s * 0.13, y, 0.33, { glow: 1, line: 0.3 }); }); k.step(() => { k.box(0.46, 0.34, 0.03, lamp, x, 0.12, 0.33, { glow: 1, line: 0.3 }); k.box(0.52, 0.04, 0.26, ['#5f7f6a', '#a8473c', '#4f6f96'][i], x, 0.55, 0.45, { rx: 0.3, line: 0.4 }); }); });
}

// ---------- Space ----------

export function habitat(k) { // three rooms and a very good door
  k.step(() => k.cyl(1.08, 1.12, 0.07, paving, 0, 0, 0, { seg: 28 })); [[-0.42, -0.25, 0.56], [0.52, -0.1, 0.42]].forEach(([x, z, s]) => k.step(() => { k.cyl(s + 0.05, s + 0.08, 0.16, metal, x, 0.07, z, { seg: 26 }); k.add(orb(s, 1, 0.95, 1), white, x, 0.26, z); for (const a of [-0.5, 0.5]) k.add(orb(s * 0.2, 1, 1, 0.5), deepGlass, x + sin(a) * s * 0.93, 0.44, z + cos(a) * s * 0.9, { line: 0.4 }); })); k.step(() => k.add(tube([[-0.1, 0.3, -0.15], [0.1, 0.3, -0.12], [0.25, 0.3, -0.1]], [0.17, 0.17, 0.17], 12), concrete));
  k.step(() => { k.box(0.34, 0.42, 0.46, concrete, -0.35, 0.07, 0.4); k.box(0.22, 0.32, 0.03, dark, -0.35, 0.08, 0.64, plain); k.add(orb(0.03), '#69c98a', -0.35, 0.45, 0.65, { glow: 2, line: 0 }); }); k.step(() => { k.box(0.6, 0.03, 0.36, '#3f5d7a', 0.55, 0.34, 0.6, { rx: 0.45, line: 0.5 }); k.cyl(0.025, 0.025, 0.28, metal, 0.55, 0.07, 0.6, { seg: 7, line: 0.3 }); });
}
export function missionControl(k) { // one chair, forty screens
  k.step(() => plaza(k, 1.02)); k.step(() => k.box(1.6, 0.5, 1.2, white, 0, 0.09, -0.05)); k.step(() => { k.box(1.35, 0.42, 1.05, deepGlass, 0, 0.59, -0.05); k.box(1.5, 0.07, 1.2, white, 0, 1.01, -0.05, thin); }); k.step(() => { k.cyl(0.13, 0.17, 1.1, concrete, -0.45, 1.08, -0.2, { seg: 14 }); k.cyl(0.36, 0.24, 0.26, blueGlass, -0.45, 2.18, -0.2, { seg: 8 }); k.cyl(0.4, 0.4, 0.05, white, -0.45, 2.44, -0.2, { seg: 8, line: 0.5 }); mast(k, 1.08, 0.7); }); k.step(() => entrance(k, 0.56, 0.36));
  k.move((p) => { p.cyl(0.36, 0.08, 0.14, white, 0, 0.12, 0, { rx: 0.9, seg: 22, line: 0.7 }); p.cyl(0.015, 0.015, 0.3, metal, 0, 0.16, 0.05, { rx: 0.9, seg: 6, line: 0 }); }, 0.42, 1.12, 0, (o, t) => { o.rotation.y = sin(t * 0.25) * 1.2; });
}
export function moonLab(k) {
  k.step(() => k.box(2, 0.06, 1.7, paving, 0, 0, 0)); for (const z of [-0.45, 0.35]) k.step(() => { k.add(new CylinderGeometry(0.31, 0.31, 1.6, 22).rotateZ(PI / 2), white, 0, 0.48, z); for (const x of [-0.8, -0.27, 0.27, 0.8]) k.add(new CylinderGeometry(0.33, 0.33, 0.05, 22).rotateZ(PI / 2), metal, x, 0.48, z, plain); for (const x of [-0.55, 0.55]) k.box(0.12, 0.2, 0.5, metal, x, 0.06, z, thin); });
  k.step(() => { k.box(0.3, 0.3, 0.6, concrete, 0, 0.34, -0.05); for (const x of [-0.53, 0, 0.53]) k.add(orb(0.1, 1, 1, 0.4), lamp, x, 0.52, 0.64, { glow: 1, line: 0.4 }); }); k.step(() => { k.cyl(0.02, 0.02, 0.9, metal, 0.7, 0.75, -0.45, { seg: 7, line: 0.3 }); for (const s of SIDES) k.box(0.52, 0.02, 0.26, '#3f5d7a', 0.7 + s * 0.3, 1.6, -0.45, { rx: 0.5, line: 0.5 }); });
}
export function rocketHangar(k) {
  const half = (s, n = 17) => plan(Array.from({ length: n }, (_, i) => [cos((i / (n - 1)) * PI) * 0.92 * s, sin((i / (n - 1)) * PI) * 1.05 * s])); const hall = (s, d) => new ExtrudeGeometry(half(s), { depth: d, bevelEnabled: false });
  k.step(() => k.box(2.1, 0.06, 2, paving, 0, 0, 0)); k.step(() => k.add(hall(1, 1.35), concrete, 0, 0.06, -0.85)); k.step(() => { for (const z of [-0.85, -0.42, 0.02, 0.46]) k.add(hall(1.035, 0.06), white, 0, 0.06, z, { line: 0.5 }); }); k.step(() => k.add(hall(0.84, 0.02), dark, 0, 0.06, 0.515, plain)); k.step(() => { k.add(new CylinderGeometry(0.17, 0.2, 0.9, 18).rotateX(PI / 2), white, 0, 0.36, 0.45); k.add(new CylinderGeometry(0.01, 0.17, 0.36, 18).rotateX(PI / 2), signal, 0, 0.36, 1.08, { line: 0.6 }); for (const x of SIDES) k.box(0.06, 0.14, 0.7, metal, x * 0.13, 0.06, 0.45, plain); });
}
