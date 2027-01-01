// What falls out of a building when the big hand pokes it. Small, so the shapes are simple. toys.js throws them.
import { BoxGeometry, CylinderGeometry, TorusGeometry } from './three.module.js';
import { orb, roughOrb, tube } from './sculpt.js';
import { cutout, heartShape, outline } from './things.js';
import { turned } from './props.js';

const { sin, cos, PI } = Math;
const SIDES = [-1, 1];
const INK = '#2a1a1f', white = '#f7f5ee', gold = '#f2b632', red = '#d9483b', wood = '#a8703f', steel = '#9aa5b1', green = '#5f9e46', blue = '#4f8fb8';
const flat = { line: 0 }, thin = { line: 0.5 }, edge = { line: 0.8 };
// Its middle is where you say, not its bottom
const box = (k, w, h, d, color, x, y, z, more) => k.add(new BoxGeometry(w, h, d), color, x, y, z, more);
const slab = (points, deep, soft = 0.02) => cutout(outline(points), deep, soft);

export const TREATS = {
  leaf: (k) => { k.add(slab([[0, -0.2], [0.16, -0.04, 0.13, 0.1], [0, 0.26], [-0.13, 0.1, -0.16, -0.04]], 0.04, 0.012), '#6fae4e', 0, 0, 0, edge); box(k, 0.016, 0.4, 0.05, green, 0, -0.03, 0, flat); },
  petal: (k) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; k.add(orb(0.085, 1, 1, 0.45), '#e88aa0', sin(a) * 0.11, cos(a) * 0.11, 0, thin); } k.add(orb(0.065), gold, 0, 0, 0.03, thin); },
  heart: (k) => k.add(heartShape(0.2, 0.12), red, 0, 0, 0, edge),
  apple: (k) => { k.add(orb(0.18, 1, 0.92, 1), red, 0, 0, 0, edge); k.add(tube([[0, 0.13, 0], [0.01, 0.2, 0], [0.04, 0.26, 0]], [0.02, 0.016, 0.018], 6), '#7a4b2a', 0, 0, 0, flat); k.add(orb(0.07, 1.3, 0.35, 0.7), green, 0.1, 0.22, 0, { rz: 0.4, line: 0.4 }); },
  berry: (k) => { for (const [x, y] of [[-0.1, 0], [0.1, 0.01], [0, 0.14]]) { k.add(orb(0.115), '#5b4a9a', x, y, 0, edge); k.add(orb(0.02), white, x - 0.035, y + 0.045, 0.1, flat); } k.add(orb(0.07, 1.5, 0.35, 0.8), green, 0.02, 0.26, 0, thin); },
  olive: (k) => { k.add(orb(0.13, 1, 1.3, 1), '#7d8c45', 0, 0, 0, edge); k.add(orb(0.045), red, 0, 0.155, 0, thin); },
  drop: (k) => { k.add(turned([[0.001, -0.17], [0.11, -0.13], [0.16, -0.02], [0.12, 0.1], [0.05, 0.23], [0.001, 0.32]], 14), '#5aa9d8', 0, 0, 0, edge); k.add(orb(0.028), white, -0.06, 0.03, 0.125, flat); },
  fish: (k) => { k.add(tube([[-0.2, 0, 0], [-0.05, 0.01, 0], [0.1, 0.01, 0], [0.24, 0, 0]], [0.03, 0.1, 0.115, 0.03], 12, 1.25), blue, 0, 0, 0, edge); k.add(slab([[-0.16, 0], [-0.33, 0.13], [-0.28, 0], [-0.33, -0.13]], 0.03), '#3f7599', 0, 0, 0, thin); for (const z of SIDES) k.add(orb(0.022), INK, 0.16, 0.035, z * 0.075, flat); },
  loaf: (k) => { k.add(orb(0.2, 1.35, 0.72, 0.8), '#d39a52', 0, 0, 0, edge); for (const x of [-0.13, 0, 0.13]) k.add(orb(0.06, 0.35, 0.3, 1.3), '#f1d8a0', x, 0.125, 0, { rz: 0, ry: 0.5, line: 0 }); },
  toast: (k) => { k.add(slab([[-0.17, -0.18], [0.17, -0.18], [0.17, 0.06], [0.22, 0.17, 0.1, 0.2], [-0.1, 0.2], [-0.22, 0.17, -0.17, 0.06]], 0.09), '#b9793a', 0, 0, 0, edge); k.add(slab([[-0.13, -0.14], [0.13, -0.14], [0.13, 0.14], [-0.13, 0.14]], 0.1, 0.012), '#efcf94', 0, 0, 0, flat); },
  donut: (k) => { k.add(new TorusGeometry(0.14, 0.078, 10, 22), '#d39a52', 0, 0, 0, edge); k.add(new TorusGeometry(0.14, 0.074, 10, 22).scale(1, 1, 0.8), '#e88aa0', 0, 0, 0.028, flat); for (let i = 0; i < 7; i++) box(k, 0.014, 0.045, 0.014, [gold, blue, white][i % 3], sin(i * 0.9) * 0.145, cos(i * 0.9) * 0.145, 0.09, { rz: i * 2, line: 0 }); },
  chocolate: (k) => { box(k, 0.34, 0.26, 0.07, '#6b4226', 0, 0, 0, edge); for (const x of [-0.11, 0, 0.11]) for (const y of [-0.06, 0.06]) box(k, 0.085, 0.09, 0.03, '#85563a', x, y, 0.04, flat); box(k, 0.36, 0.1, 0.085, red, 0, -0.12, 0, thin); },
  cup: (k) => { k.add(turned([[0.001, -0.14], [0.09, -0.14], [0.14, -0.02], [0.155, 0.13], [0.13, 0.13], [0.125, 0.09], [0.001, 0.09]], 18), white, 0, 0, 0, edge); k.add(new CylinderGeometry(0.128, 0.128, 0.012, 18), '#6b4226', 0, 0.095, 0, flat); k.add(new TorusGeometry(0.065, 0.02, 7, 14), white, 0.18, 0.01, 0, thin); },
  page: (k) => { k.add(slab([[-0.15, -0.2], [0.15, -0.2], [0.15, 0.13], [0.08, 0.2], [-0.15, 0.2]], 0.025, 0.006), white, 0, 0, 0, edge); for (const z of SIDES) for (const y of [-0.1, -0.02, 0.06]) box(k, 0.2, 0.018, 0.006, steel, 0, y, z * 0.017, flat); },
  coin: (k) => { k.add(new CylinderGeometry(0.17, 0.17, 0.055, 22).rotateX(PI / 2), gold, 0, 0, 0, edge); k.add(new TorusGeometry(0.125, 0.012, 6, 22), '#c98a1e', 0, 0, 0.028, flat); for (const z of SIDES) k.add(orb(0.055, 1, 1, 0.25), '#c98a1e', 0, 0, z * 0.028, flat); },
  note: (k) => { for (const x of SIDES) { k.add(orb(0.085, 1.2, 0.85, 0.7), INK, x * 0.13 - 0.05, -0.15 + x * 0.02, 0, { rz: 0.3, line: 0.3 }); box(k, 0.03, 0.36, 0.03, INK, x * 0.13 + 0.03, 0.04 + x * 0.02, 0, flat); } box(k, 0.29, 0.075, 0.035, INK, 0.03, 0.22, 0, { rz: 0.15, line: 0.3 }); },
  spark: (k) => k.add(slab(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * PI * 2, r = i % 2 ? 0.09 : 0.23; return [sin(a) * r, cos(a) * r]; }), 0.05), '#ffd23f', 0, 0, 0, { glow: 2, line: 0.8 }),
  feather: (k) => { k.add(slab([[0, -0.16], [0.1, -0.04, 0.09, 0.12], [0.01, 0.28], [-0.09, 0.12, -0.1, -0.04]], 0.025, 0.008), white, 0, 0, 0, edge); box(k, 0.014, 0.48, 0.034, steel, 0, 0, 0, flat); },
  bubble: (k) => { k.add(orb(0.18), '#9fd3df', 0, 0, 0, thin); k.add(orb(0.045, 1.4, 0.8, 0.5), white, -0.07, 0.08, 0.13, { rz: 0.7, line: 0 }); },
  ball: (k) => { k.add(orb(0.18), white, 0, 0, 0, edge); for (let i = 0; i < 9; i++) { const b = Math.asin(1 - (2 * (i + 0.5)) / 9), a = i * 2.4; k.add(orb(0.055, 1, 1, 0.3).rotateX(-b).rotateY(a), INK, sin(a) * cos(b) * 0.168, sin(b) * 0.168, cos(a) * cos(b) * 0.168, flat); } },
  pin: (k) => { k.add(turned([[0.001, -0.24], [0.06, -0.24], [0.11, -0.08], [0.085, 0.07], [0.045, 0.14], [0.07, 0.23], [0.001, 0.29]], 14), white, 0, 0, 0, edge); k.add(new TorusGeometry(0.052, 0.016, 6, 16).rotateX(PI / 2), red, 0, 0.13, 0, flat); },
  parcel: (k) => { box(k, 0.32, 0.26, 0.26, '#c49563', 0, 0, 0, edge); box(k, 0.07, 0.265, 0.265, '#e6cfa0', 0, 0, 0, flat); },
  gear: (k) => { k.add(new CylinderGeometry(0.14, 0.14, 0.07, 18).rotateX(PI / 2), steel, 0, 0, 0, edge); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; box(k, 0.07, 0.07, 0.065, steel, sin(a) * 0.16, cos(a) * 0.16, 0, { rz: -a, line: 0.4 }); } k.add(new CylinderGeometry(0.05, 0.05, 0.078, 12).rotateX(PI / 2), '#4c5561', 0, 0, 0, flat); },
  bone: (k) => { k.add(tube([[-0.17, 0, 0], [0, 0, 0], [0.17, 0, 0]], [0.05, 0.045, 0.05], 10), white, 0, 0, 0, edge); for (const x of SIDES) for (const y of SIDES) k.add(orb(0.068), white, x * 0.19, y * 0.05, 0, edge); },
  wool: (k) => { for (let i = 0; i < 7; i++) k.add(roughOrb(0.095), white, sin(i * 2.4) * 0.1 * (i ? 1 : 0), cos(i * 2.4) * 0.09 * (i ? 1 : 0), ((i % 3) - 1) * 0.05, { line: 0.6 }); },
  stone: (k) => k.add(roughOrb(0.15, 1.15, 0.85, 1), '#a9a396', 0, 0, 0, edge),
  straw: (k) => { for (let i = 0; i < 5; i++) k.add(tube([[-0.2, 0, 0], [0, 0.02, 0], [0.2, 0, 0]], [0.018, 0.022, 0.018], 6), '#dcb95a', 0, (i - 2) * 0.03, (i % 2) * 0.03, { rz: (i - 2) * 0.16, line: 0.4 }); box(k, 0.05, 0.16, 0.08, wood, 0, 0, 0.01, thin); },
  star: (k) => k.add(slab(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * PI * 2, r = i % 2 ? 0.1 : 0.22; return [sin(a) * r, cos(a) * r]; }), 0.09, 0.03), gold, 0, 0, 0, edge),
  mouse: (k) => { k.add(tube([[0, 0, -0.16], [0, 0.02, -0.02], [0, 0, 0.15]], [0.07, 0.11, 0.02], 12), steel, 0, 0, 0, edge); for (const x of SIDES) { k.add(orb(0.06, 1, 1, 0.4), '#e5a9a9', x * 0.075, 0.1, 0.04, thin); k.add(orb(0.016), INK, x * 0.045, 0.045, 0.115, flat); } k.add(tube([[0, 0, -0.15], [0.05, 0.03, -0.26], [0, 0.02, -0.36]], [0.018, 0.015, 0.008], 6), '#e5a9a9', 0, 0, 0, flat); },
  record: (k) => { k.add(new CylinderGeometry(0.2, 0.2, 0.02, 26).rotateX(PI / 2), INK, 0, 0, 0, { line: 0.4 }); for (const z of SIDES) k.add(new CylinderGeometry(0.075, 0.075, 0.006, 18).rotateX(PI / 2), red, 0, 0, z * 0.012, flat); },
  log: (k) => { k.add(new CylinderGeometry(0.1, 0.1, 0.4, 14).rotateZ(PI / 2), '#7a4b2a', 0, 0, 0, edge); for (const x of SIDES) { k.add(new CylinderGeometry(0.085, 0.085, 0.01, 14).rotateZ(PI / 2), '#e6c48f', x * 0.2, 0, 0, flat); k.add(new TorusGeometry(0.045, 0.008, 5, 14).rotateY(PI / 2), wood, x * 0.205, 0, 0, flat); } },
  snow: (k) => { k.add(roughOrb(0.17), '#fbfdff', 0, 0, 0, edge); k.add(roughOrb(0.07), '#fbfdff', 0.12, 0.1, 0.05, thin); },
  sock: (k) => { k.add(tube([[0, 0.2, 0], [0, 0.02, 0], [0.02, -0.1, 0], [0.14, -0.14, 0], [0.22, -0.14, 0]], [0.085, 0.08, 0.09, 0.08, 0.06], 12), white, 0, 0, 0, edge); for (const y of [0.06, 0.13]) k.add(new TorusGeometry(0.08, 0.018, 6, 16).rotateX(PI / 2), red, 0, y, 0, flat); k.add(orb(0.055), red, 0.225, -0.14, 0, flat); },
};
