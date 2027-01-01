// What you can ask him to build instead of what he had in mind (see EXTRAS in history.js): a building and a garden for every age.
import { CylinderGeometry, SphereGeometry, TorusGeometry } from './three.module.js';
import { parts } from './oldtown.js';
import { roughOrb as orb, roughTube as tube } from './sculpt.js';

const { pane, sidePane, door, opening, smoke, chimney, jar, bush } = parts;
const { sin, cos, PI, max, sqrt } = Math;
const TAU = PI * 2, SIDES = [-1, 1];
const grass = '#86bd5c', leaf = '#6fae4e', darkLeaf = '#4c8c46', pine = '#3f7a48', soil = '#7a5a3c', sand = '#dccba0', gravel = '#cfc6b4', stone = '#b9b4ab', darkStone = '#8f8a86', pale = '#ddd6c6', white = '#f7f5ee', plaster = '#f6ead0', ochre = '#e9c9a0';
const wood = '#a8703f', darkWood = '#7a4b2a', thatch = '#c9a65c', brick = '#b85c42', tiles = '#c96f4a', slate = '#5f6f7c', dark = '#3c4152', metal = '#7d868d', water = '#4fa8d0', glass = '#a8d8ea', red = '#c4493c', yellow = '#e8b53e', blue = '#4a7fae', pink = '#d98a9a', lamp = '#ffe2a0';
const flat = { line: 0 }, thin = { line: 0.5 };

const lawn = (k, color = grass, r = 1.05) => k.cyl(r, r + 0.05, 0.07, color, 0, 0, 0, { seg: 28, line: 0.6 });
const yard = (k, w, d, color = grass) => k.box(w, 0.07, d, color, 0, 0, 0, { line: 0.7 });
const trunk = (k, x, z, h, r = 0.06) => k.add(tube([[0, 0, 0], [0.02, h * 0.5, 0.01], [0, h, 0]], [r * 1.3, r, r * 0.8], 8), darkWood, x, 0.05, z, thin);
// A tree with a round head made of three balls
const tree = (k, x, z, s = 1, color = leaf, fruit) => {
  trunk(k, x, z, 0.5 * s);
  k.add(orb(0.34 * s, 1.1, 0.95, 1.1), color, x, 0.78 * s, z); k.add(orb(0.23 * s), color, x + 0.22 * s, 0.66 * s, z + 0.12 * s, thin); k.add(orb(0.22 * s), color, x - 0.2 * s, 0.68 * s, z - 0.08 * s, thin);
  if (fruit) for (let i = 0; i < 7; i++) { const a = i * 2.4, y = 0.62 + (i % 3) * 0.13; k.add(orb(0.045 * s), fruit, x + sin(a) * 0.35 * s, y * s, z + cos(a) * 0.35 * s, flat); }
};
const cypress = (k, x, z, h = 1.1) => { trunk(k, x, z, 0.16, 0.04); k.add(tube([[0, 0, 0], [0, h * 0.3, 0], [0, h * 0.7, 0], [0, h, 0]], [0.1, 0.17, 0.12, 0.02], 12), pine, x, 0.16, z, { line: 0.7 }); };
export const palm = (k, x, z, h = 1.3, lean = 0.15) => {
  k.add(tube([[0, 0, 0], [lean * 0.4, h * 0.5, 0], [lean, h, 0]], [0.09, 0.065, 0.055], 9), wood, x, 0.05, z, { line: 0.6 });
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; k.add(tube([[0, 0, 0], [sin(a) * 0.28, 0.12, cos(a) * 0.28], [sin(a) * 0.55, -0.12, cos(a) * 0.55]], [0.05, 0.075, 0.015], 7, 0.35), i % 2 ? '#70ae4f' : '#4d8c47', x + lean, h + 0.05, z, thin); }
};
const flower = (k, x, z, color, h = 0.2) => { k.cyl(0.013, 0.013, h, darkLeaf, x, 0.06, z, { seg: 5, line: 0 }); k.add(orb(0.055, 1, 0.8, 1), color, x, 0.08 + h, z, { line: 0.35 }); };
const rock = (k, x, z, r = 0.16, color = stone) => k.add(orb(r, 1.2, 0.75, 1), color, x, 0.06 + r * 0.35, z, thin);
const bench = (k, x, z, ry = 0) => { k.box(0.5, 0.05, 0.17, wood, x, 0.2, z, { ry, line: 0.5 }); k.box(0.38, 0.15, 0.1, metal, x, 0.06, z, { ry, line: 0 }); };
const pond = (k, x, z, w, d, edge = stone) => { k.add(new CylinderGeometry(1, 1.04, 0.09, 30).scale(w, 1, d), edge, x, 0.08, z, thin); k.add(new CylinderGeometry(0.88, 0.88, 0.04, 30).scale(w, 1, d), water, x, 0.115, z, flat); };
// Somebody small sails, floats or swims round in a pond
const swim = (k, fill, y, r, speed = 0.4) => k.move(fill, r, y, 0, (o, t) => { o.position.set(sin(t * speed) * r, y + sin(t * 2.2) * 0.012, cos(t * speed) * r * 0.7); o.rotation.y = t * speed + PI / 2; });
const duck = (p) => { p.add(orb(0.1, 0.8, 0.7, 1.15), white, 0, 0, 0, thin); p.add(orb(0.06), white, 0, 0.1, 0.08, thin); p.cone(0.022, 0.06, '#e99a35', 0, 0.09, 0.13, { rx: PI / 2, line: 0 }); };

// ---------- Stone, tribe, farm ----------

export function caveHouse(k) { // it came with the island
  k.step(() => { k.add(orb(0.92, 1.05, 0.95, 0.9), darkStone, 0, 0.3, -0.15); }); k.step(() => { k.add(orb(0.55, 1, 0.9, 0.9), stone, -0.55, 0.2, 0.12, { line: 0.7 }); k.add(orb(0.48, 1, 1, 0.9), stone, 0.62, 0.18, 0.1, { line: 0.7 }); });
  k.step(() => { k.add(new SphereGeometry(0.4, 16, 12).scale(0.85, 1.15, 0.5), '#2c2a33', 0.02, 0.3, 0.6, flat); k.add(tube([[-0.42, 0, 0], [-0.38, 0.5, 0], [0, 0.82, 0.02], [0.4, 0.5, 0], [0.44, 0, 0]], [0.12, 0.11, 0.1, 0.11, 0.12], 8), darkStone, 0.02, 0.02, 0.68, thin); });
  k.step(() => { k.add(tube([[0, 0.72, 0], [0.02, 0.4, 0.06], [0, 0.12, 0.02]], [0.13, 0.16, 0.12], 9, 0.25), '#b98656', -0.22, 0.02, 0.74, thin); }); k.step(() => { for (const [x, y] of [[-0.62, 0.5], [-0.5, 0.42]]) k.add(orb(0.05, 1, 1.2, 0.4), '#a8432f', x, y, 0.62, flat); k.cyl(0.16, 0.2, 0.05, soil, 0.62, 0.02, 0.78, { seg: 12, line: 0.4 }); for (const r of [0.4, 1.9]) k.add(new CylinderGeometry(0.03, 0.03, 0.34, 6).rotateZ(PI / 2).rotateY(r), wood, 0.62, 0.1, 0.78, thin); });
}
export function berryPatch(k) {
  k.step(() => lawn(k)); for (const [x, z, s] of [[-0.45, 0.3, 0.32], [0.42, 0.36, 0.28], [0.05, -0.42, 0.38], [-0.6, -0.4, 0.22], [0.68, -0.3, 0.24]]) k.step(() => { k.add(orb(s, 1.1, 0.85, 1.05), darkLeaf, x, s * 0.7, z); for (let i = 0; i < 8; i++) { const a = i * 2.4, up = 0.25 + (i % 4) * 0.2; k.add(orb(0.04), i % 3 ? '#4c4f9a' : red, x + sin(a) * s * 1.08 * sqrt(1 - up * up * 0.6), s * (0.7 + up * 0.8), z + cos(a) * s * 1.05 * sqrt(1 - up * up * 0.6), flat); } });
  k.step(() => { k.add(new CylinderGeometry(0.15, 0.11, 0.14, 12), thatch, 0.02, 0.13, 0.62, thin); for (const [x, z] of [[-0.04, 0.6], [0.06, 0.66], [0.03, 0.57]]) k.add(orb(0.045), '#4c4f9a', x, 0.22, z, flat); });
}
export function barkHut(k) { // bent branches and birch bark
  k.step(() => lawn(k, '#a9925f', 0.95)); k.step(() => { for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; k.add(tube([[sin(a) * 0.76, 0, cos(a) * 0.76], [sin(a) * 0.66, 0.5, cos(a) * 0.66], [sin(a) * 0.12, 0.98, cos(a) * 0.12], [-sin(a) * 0.1, 1.2, -cos(a) * 0.1]], [0.03, 0.03, 0.025, 0.02], 6), darkWood, 0, 0.05, 0, thin); } });
  for (const [i, [y, r, top]] of [[0.05, 0.75, 0.7], [0.35, 0.71, 0.55], [0.65, 0.57, 0.3]].entries()) k.step(() => k.cyl(top, r, 0.32, i % 2 ? '#c4a77c' : '#d8c29a', 0, y, 0, { seg: 18, line: 0.8 }));
  k.step(() => { opening(k, 0, 0.72, 0.4, 0.58, '#2c2a33', 0.05); k.add(tube([[-0.24, 0, 0], [-0.22, 0.42, 0], [0, 0.66, -0.04], [0.22, 0.42, 0], [0.24, 0, 0]], [0.035, 0.035, 0.035, 0.035, 0.035], 7), wood, 0, 0.05, 0.75, thin); }); k.step(() => { jar(k, 0.6, 0.66, 0.9); k.box(0.34, 0.1, 0.12, wood, -0.6, 0.05, 0.68, { ry: 0.4, line: 0.5 }); }); smoke(k, 0, 1.2, 0);
}
export function flowerMeadow(k, random) {
  k.step(() => lawn(k, '#7fb656')); const colors = [yellow, white, '#7f86c9', red, pink];
  for (let part = 0; part < 4; part++) k.step(() => { for (let i = 0; i < 13; i++) { const a = (part * 13 + i) * 2.399, d = sqrt((part * 13 + i + 0.5) / 52) * 0.95; flower(k, sin(a) * d, cos(a) * d, colors[(i + part) % 5], 0.14 + random() * 0.16); } });
  for (const i of [0, 1]) k.move((p) => { for (const side of SIDES) p.box(0.12, 0.015, 0.14, i ? yellow : '#8fb7dc', side * 0.06, 0, 0, { rz: side * 0.6, line: 0.4 }); }, 0, 0.7, 0, (o, t) => { o.position.set(sin(t * 0.7 + i * 3) * 0.6, 0.62 + sin(t * 2.1 + i) * 0.14, cos(t * 0.6 + i * 2) * 0.6); o.scale.x = 0.4 + Math.abs(sin(t * 13)) * 0.6; });
}
export function pitHouse(k) { // half of it is underground, all of it is warm
  k.step(() => k.cyl(1, 1.1, 0.16, soil, 0, 0, 0, { seg: 22 })); k.step(() => { for (const x of SIDES) k.add(tube([[x * 0.35, 0, 0.66], [x * 0.05, 1.18, 0.5]], [0.05, 0.04], 7), darkWood, 0, 0.1, 0, thin); k.add(tube([[0, 1.18, 0.62], [0, 1.18, -0.8]], [0.045, 0.045], 7), darkWood, 0, 0.1, 0, thin); });
  k.step(() => k.roof(1.55, 1.08, 1.7, thatch, 0, 0.14, -0.08, { ry: PI / 2 })); k.step(() => { for (const y of [0.35, 0.62, 0.88]) for (const x of SIDES) k.box(0.03, 0.04, 1.56, '#a98545', x * (0.86 - y * 0.76), y + 0.15, -0.08, { line: 0.3 }); });
  k.step(() => { k.box(0.36, 0.52, 0.05, '#2c2a33', 0, 0.12, 0.71, flat); for (const x of SIDES) k.box(0.07, 0.56, 0.08, darkWood, x * 0.21, 0.12, 0.73, thin); k.box(0.52, 0.07, 0.1, darkWood, 0, 0.67, 0.73, thin); }); k.step(() => { jar(k, 0.62, 0.74); jar(k, 0.8, 0.55, 0.75); }); smoke(k, 0, 1.4, -0.5);
}
export function vegetablePatch(k) {
  k.step(() => yard(k, 1.95, 1.8, soil)); for (const [row, z] of [-0.62, -0.2, 0.22, 0.64].entries()) k.step(() => { k.box(1.7, 0.07, 0.24, '#8d6a48', 0, 0.06, z, thin); for (let i = 0; i < 6; i++) { const x = -0.7 + i * 0.28; if (row === 0) { k.add(orb(0.12, 1, 0.85, 1), '#8fbf5e', x, 0.19, z, thin); k.add(orb(0.07), '#a9d07a', x, 0.24, z, flat); } else if (row === 1) { k.add(orb(0.05, 1, 0.8, 1), '#dd7a2c', x, 0.14, z, flat); k.cone(0.06, 0.2, '#70ae4f', x, 0.15, z, { seg: 6, line: 0.4 }); } else if (row === 2) { k.cyl(0.018, 0.018, 0.5, wood, x, 0.1, z, { seg: 5, line: 0 }); k.add(orb(0.1, 1, 1.5, 1), '#4d8c47', x, 0.34, z, thin); k.add(orb(0.045), red, x + 0.07, 0.3, z + 0.07, flat); } else if (i % 2) { k.add(orb(0.15, 1.15, 0.8, 1.15), '#d9822f', x, 0.2, z, thin); k.cyl(0.02, 0.02, 0.06, '#4d8c47', x, 0.3, z, { seg: 5, line: 0 }); } else k.add(orb(0.09, 1.3, 0.5, 1.2), '#70ae4f', x, 0.15, z, thin); } });
  k.step(() => { k.add(new CylinderGeometry(0.1, 0.08, 0.17, 12), metal, 0.82, 0.16, 0.86, thin); k.add(tube([[0, 0, 0], [0.12, 0.08, 0]], [0.02, 0.03], 6), metal, 0.9, 0.16, 0.86, thin); });
}

// ---------- Bronze, iron, empire ----------

export function stiltHouse(k) { // the lake left, the house stayed
  k.step(() => { pond(k, 0, 0, 1.05, 0.98, sand); }); k.step(() => { for (const x of [-0.6, 0, 0.6]) for (const z of [-0.45, 0.4]) k.cyl(0.045, 0.05, 0.6, darkWood, x, 0.08, z, { seg: 7, line: 0.6 }); }); k.step(() => k.box(1.5, 0.07, 1.25, wood, 0, 0.62, 0));
  k.step(() => k.box(1.05, 0.55, 0.78, ochre, 0, 0.69, -0.12)); k.step(() => k.roof(1.4, 0.68, 1.2, thatch, 0, 1.2, -0.12)); k.step(() => { door(k, -0.2, 0.275, 0.26, 0.42, darkWood, 0.69); k.box(0.17, 0.17, 0.03, lamp, 0.27, 0.88, 0.28, { glow: 1, line: 0.4 }); });
  k.step(() => { for (const x of [0.42, 0.62]) k.cyl(0.02, 0.02, 0.78, wood, x, 0.05, 0.74, { seg: 6, rx: -0.2, line: 0.4 }); for (let i = 0; i < 4; i++) k.box(0.22, 0.025, 0.03, wood, 0.52, 0.18 + i * 0.15, 0.79 - i * 0.03, flat); }); swim(k, (p) => { p.add(orb(0.07, 0.6, 0.8, 1.5), '#c9824a', 0, 0, 0, thin); }, 0.12, 0.82, 0.3);
}
export function oliveTrees(k) {
  k.step(() => lawn(k, '#b5a96a')); for (const [x, z, s] of [[-0.45, 0.2, 1], [0.48, 0.38, 0.85], [0.15, -0.48, 1.1]]) k.step(() => { k.add(tube([[0, 0, 0], [0.07, 0.2, 0.02], [-0.04, 0.36, 0], [0.04, 0.52, 0]].map((p) => p.map((v) => v * s)), [0.11 * s, 0.08 * s, 0.075 * s, 0.05 * s], 8), '#8a7458', x, 0.05, z, thin); for (const [dx, y, dz, r] of [[0, 0.72, 0, 0.27], [0.22, 0.6, 0.08, 0.19], [-0.23, 0.63, -0.05, 0.2]]) k.add(orb(r * s, 1.15, 0.8, 1.1), '#8fa06a', x + dx * s, y * s, z + dz * s, thin); for (let i = 0; i < 5; i++) k.add(orb(0.03), '#4a5237', x + sin(i * 2.4) * 0.3 * s, (0.58 + (i % 2) * 0.12) * s, z + cos(i * 2.4) * 0.28 * s, flat); });
  k.step(() => { jar(k, -0.1, 0.72, 1.2); jar(k, 0.12, 0.8, 0.9); rock(k, -0.75, -0.35); });
}
export function logCabin(k) { // no nails
  k.step(() => k.box(1.65, 0.08, 1.4, stone, 0, 0, 0)); for (let row = 0; row < 3; row++) k.step(() => { for (const half of [0, 1]) { const y = 0.16 + row * 0.24 + half * 0.12; for (const side of SIDES) half ? k.add(new CylinderGeometry(0.066, 0.066, 1.22, 9).rotateX(PI / 2), wood, side * 0.62, y, -0.05, { line: 0.6 }) : k.add(new CylinderGeometry(0.066, 0.066, 1.46, 9).rotateZ(PI / 2), wood, 0, y, side * 0.5 - 0.05, { line: 0.6 }); } if (!row) k.box(1.2, 0.76, 0.96, darkWood, 0, 0.08, -0.05, flat); });
  k.step(() => k.roof(1.6, 0.52, 1.42, '#7d9a55', 0, 0.84, -0.05)); k.step(() => { door(k, -0.28, 0.52, 0.28, 0.5, darkWood, 0.08); pane(k, 0.28, 0.36, 0.52, 0.24, 0.2, darkWood); }); k.step(() => chimney(k, 0.5, 0.85, -0.25, 0.55, stone)); k.step(() => { for (let i = 0; i < 5; i++) k.add(new CylinderGeometry(0.055, 0.055, 0.3, 8).rotateX(PI / 2), wood, 0.5 + (i % 3) * 0.12 + (i > 2 ? 0.06 : 0), 0.13 + (i > 2 ? 0.1 : 0), 0.66, { line: 0.4 }); });
}
export function appleOrchard(k) {
  k.step(() => lawn(k)); for (const [x, z, s] of [[-0.48, 0.32, 0.95], [0.5, 0.25, 0.9], [-0.35, -0.5, 1.05], [0.42, -0.55, 1]]) k.step(() => tree(k, x, z, s, leaf, red));
  k.step(() => { k.box(0.32, 0.16, 0.24, wood, 0.05, 0.06, 0.72, thin); for (const [x, z] of [[-0.04, 0.68], [0.06, 0.76], [0.13, 0.67], [0.01, 0.75]]) k.add(orb(0.055), red, x, 0.24, z, { line: 0.3 }); });
}
export function forumShops(k) { // four shops, one shopkeeper
  k.step(() => { k.box(1.95, 0.08, 1.4, pale, 0, 0, 0); k.box(1.85, 0.07, 1.28, white, 0, 0.08, 0); }); k.step(() => k.box(1.7, 0.8, 0.7, ochre, 0, 0.15, -0.25)); k.step(() => { for (const x of [-0.63, -0.21, 0.21, 0.63]) { k.box(0.3, 0.56, 0.03, dark, x, 0.15, 0.11, flat); k.box(0.3, 0.2, 0.06, darkWood, x, 0.15, 0.13, thin); } });
  k.step(() => { for (let i = 0; i < 5; i++) { const x = -0.84 + i * 0.42; k.cyl(0.055, 0.065, 0.74, white, x, 0.15, 0.5, { seg: 12, line: 0.6 }); k.box(0.17, 0.05, 0.17, white, x, 0.88, 0.5, thin); } }); k.step(() => k.box(1.9, 0.1, 1.24, white, 0, 0.93, 0)); k.step(() => k.roof(2, 0.34, 1.34, tiles, 0, 1.03, 0)); k.step(() => { for (const [x, c] of [[-0.63, '#d9822f'], [-0.21, red], [0.21, '#70ae4f'], [0.63, yellow]]) for (const s of [-0.07, 0.01, 0.09]) k.add(orb(0.045), c, x + s, 0.38, 0.13, flat); });
}
export function atriumGarden(k) {
  k.step(() => yard(k, 1.95, 1.95, gravel)); k.step(() => { k.box(1.05, 0.1, 0.62, white, 0, 0.06, 0, thin); k.box(0.9, 0.03, 0.47, water, 0, 0.145, 0, flat); }); k.step(() => { for (const x of SIDES) for (const z of SIDES) k.box(0.5, 0.05, 0.42, '#70ae4f', x * 0.65, 0.06, z * 0.7, thin); }); k.step(() => { for (const x of SIDES) for (const z of SIDES) cypress(k, x * 0.78, z * 0.74, 1.05); });
  k.step(() => { for (const x of SIDES) for (const z of SIDES) for (let i = 0; i < 3; i++) flower(k, x * (0.48 + i * 0.09), z * (0.62 + (i % 2) * 0.14), i % 2 ? white : red, 0.1); }); k.step(() => { k.cyl(0.14, 0.17, 0.24, white, 0, 0.06, -0.62, { seg: 12, line: 0.6 }); k.add(orb(0.1, 1, 1.15, 0.95), white, 0, 0.5, -0.62, thin); k.cyl(0.05, 0.11, 0.14, white, 0, 0.3, -0.62, { line: 0.4 }); });
  k.move((p) => p.cone(0.05, 0.26, '#cfeaf5', 0, 0, 0, { line: 0.3 }), 0, 0.15, 0, (o, t) => { o.scale.y = 1 + sin(t * 6) * 0.2; });
}

// ---------- Village, kingdom, discovery ----------

export function dovecote(k) { // rooms for forty pigeons
  k.step(() => lawn(k)); k.step(() => k.cyl(0.5, 0.56, 0.5, stone, 0, 0.05, 0, { seg: 20 })); k.step(() => k.cyl(0.48, 0.5, 0.75, plaster, 0, 0.55, 0, { seg: 20 })); k.step(() => { for (const y of [0.72, 0.96]) { k.cyl(0.55, 0.55, 0.03, darkWood, 0, y - 0.04, 0, { seg: 20, line: 0.5 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + y; k.add(new CylinderGeometry(0.05, 0.05, 0.03, 10).rotateX(PI / 2).rotateY(a), dark, sin(a) * 0.49, y + 0.07, cos(a) * 0.49, flat); } } });
  k.step(() => k.cone(0.72, 0.58, tiles, 0, 1.3, 0, { seg: 20 })); k.step(() => { k.cyl(0.13, 0.13, 0.17, white, 0, 1.76, 0, { seg: 10, line: 0.6 }); k.cone(0.2, 0.2, tiles, 0, 1.92, 0, { seg: 12, line: 0.6 }); }); k.step(() => door(k, 0, 0.55, 0.25, 0.42, darkWood, 0.05));
  for (const i of [0, 1, 2]) k.move((p) => { p.add(orb(0.06, 0.8, 0.75, 1.3), i ? white : '#b9bfca', 0, 0, 0, thin); for (const s of SIDES) p.box(0.13, 0.012, 0.07, white, s * 0.08, 0.02, 0, { line: 0.3 }); }, 0, 1.6, 0, (o, t) => { const a = t * 0.9 + i * 2.1; o.position.set(sin(a) * 0.95, 1.45 + sin(t * 1.7 + i) * 0.2, cos(a) * 0.95); o.rotation.y = a + PI / 2; });
}
export function herbGarden(k) {
  k.step(() => yard(k, 1.9, 1.9, gravel)); for (const [i, [x, z]] of [[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]].entries()) k.step(() => { k.box(0.72, 0.16, 0.72, darkWood, x, 0.05, z, { line: 0.7 }); k.box(0.62, 0.03, 0.62, soil, x, 0.2, z, flat); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const px = x + (a - 1) * 0.2, pz = z + (b - 1) * 0.2; if (i === 0) { k.cone(0.07, 0.3, '#8f86bf', px, 0.22, pz, { seg: 7, line: 0.4 }); } else if (i === 1) k.add(orb(0.09, 1, 0.8, 1), '#7fae5a', px, 0.28, pz, { line: 0.4 }); else if (i === 2) k.add(orb(0.08, 1, 1.2, 1), '#a9b98a', px, 0.29, pz, { line: 0.4 }); else { k.cone(0.06, 0.2, '#70ae4f', px, 0.22, pz, { seg: 6, line: 0.3 }); k.add(orb(0.04), yellow, px, 0.44, pz, flat); } } });
  k.step(() => { k.cyl(0.05, 0.08, 0.42, stone, 0, 0.06, 0, { line: 0.5 }); k.cyl(0.17, 0.17, 0.04, stone, 0, 0.48, 0, { seg: 16, line: 0.5 }); k.box(0.02, 0.1, 0.13, dark, 0, 0.52, 0, flat); });
}
export function stoneBridge(k) { // there was no river, so he added one
  k.step(() => { yard(k, 2, 1.7); k.box(0.86, 0.035, 1.72, water, 0, 0.06, 0, flat); }); k.step(() => { for (const x of SIDES) k.box(0.1, 0.1, 1.7, sand, x * 0.46, 0.04, 0, thin); });
  k.step(() => { for (const z of [-0.26, 0.26]) k.add(new TorusGeometry(0.5, 0.09, 8, 20, PI).scale(1, 0.95, 1), darkStone, 0, 0.08, z, { line: 0.6 }); }); k.step(() => { for (let i = 0; i < 9; i++) { const a = PI - (i / 8) * PI, x = cos(a) * 0.9, y = sin(a) * 0.42; k.box(0.26, 0.13, 0.66, stone, x, 0.12 + y, 0, { rz: -x * 0.65, line: 0.5 }); } });
  k.step(() => { for (const z of SIDES) for (let i = 0; i < 9; i++) { const a = PI - (i / 8) * PI, x = cos(a) * 0.9, y = sin(a) * 0.42; k.box(0.24, 0.16, 0.08, pale, x, 0.25 + y, z * 0.31, { rz: -x * 0.65, line: 0.5 }); } }); k.step(() => { tree(k, -0.76, -0.58, 0.8, darkLeaf); bush(k, 0.8, 0.62, 0.15); bush(k, 0.72, -0.62, 0.12); }); k.move(duck, 0, 0.14, 0, (o, t) => { const s = sin(t * 0.35); o.position.set(0.1 * sin(t), 0.14, s * 0.7); o.rotation.y = cos(t * 0.35) > 0 ? 0 : PI; });
}
export function roseGarden(k) {
  k.step(() => { lawn(k); k.cyl(0.36, 0.36, 0.03, gravel, 0, 0.06, 0, { seg: 20, line: 0.4 }); }); for (const part of [0, 1, 2]) k.step(() => { for (let i = part; i < 9; i += 3) { const a = (i / 9) * TAU + 0.35, x = sin(a) * 0.74, z = cos(a) * 0.74; k.add(orb(0.19, 1.1, 0.95, 1.1), darkLeaf, x, 0.22, z, thin); for (let j = 0; j < 6; j++) k.add(orb(0.055), [red, pink, white][i % 3], x + sin(j * 2.4) * 0.16, 0.24 + (j % 3) * 0.075, z + cos(j * 2.4) * 0.16, { line: 0.25 }); } });
  k.step(() => { for (const x of SIDES) k.cyl(0.03, 0.03, 0.95, white, x * 0.3, 0.06, 0, { seg: 8, line: 0.5 }); k.add(new TorusGeometry(0.3, 0.035, 6, 16, PI), white, 0, 1, 0, thin); }); k.step(() => { for (let i = 0; i < 12; i++) { const a = (i / 11) * PI, x = cos(a) * 0.3, y = 1 + sin(a) * 0.32; k.add(orb(0.08), '#4d8c47', x, y, 0, { line: 0.4 }); if (i % 2) k.add(orb(0.05), pink, x, y + 0.03, 0.08, flat); } }); k.step(() => bench(k, 0, -0.32));
}
export function coffeeHouse(k) { // everybody argued here. He argues with himself.
  k.step(() => k.box(1.6, 0.08, 1.4, stone, 0, 0, 0)); k.step(() => k.box(1.3, 0.66, 1, '#4f6f63', 0, 0.08, -0.12)); k.step(() => { for (const x of [-0.42, 0.42]) { k.box(0.4, 0.36, 0.03, white, x, 0.24, 0.39, thin); k.box(0.34, 0.3, 0.035, glass, x, 0.27, 0.395, { glow: 1, line: 0 }); k.box(0.02, 0.3, 0.04, white, x, 0.27, 0.4, flat); } door(k, 0, 0.385, 0.25, 0.48, darkWood, 0.08); });
  k.step(() => { k.box(1.38, 0.06, 1.08, white, 0, 0.74, -0.12, thin); k.box(1.3, 0.5, 1, brick, 0, 0.8, -0.12); for (const x of [-0.42, 0, 0.42]) pane(k, x, 0.92, 0.385, 0.17, 0.26); }); k.step(() => { k.roof(1.45, 0.5, 1.2, slate, 0, 1.3, -0.12); }); k.step(() => chimney(k, 0.42, 1.45, -0.3, 0.42)); k.step(() => { k.box(0.03, 0.03, 0.28, dark, 0.62, 0.98, 0.5, flat); k.add(new CylinderGeometry(0.11, 0.07, 0.13, 14), white, 0.62, 0.86, 0.6, thin); k.add(new TorusGeometry(0.04, 0.014, 6, 12), white, 0.74, 0.86, 0.6, flat); });
  k.step(() => { for (const x of [-0.5, 0.42]) { k.cyl(0.13, 0.13, 0.03, wood, x, 0.3, 0.64, { seg: 12, line: 0.5 }); k.cyl(0.02, 0.02, 0.22, dark, x, 0.08, 0.64, { line: 0 }); } });
}
export function tulipField(k) {
  k.step(() => yard(k, 2, 1.8, '#7aa857')); for (const [row, color] of [red, yellow, '#d9822f', white, '#8a5a9e'].entries()) k.step(() => { const z = -0.7 + row * 0.35; k.box(1.84, 0.05, 0.22, soil, 0, 0.06, z, { line: 0.4 }); for (let i = 0; i < 11; i++) { const x = -0.83 + i * 0.166, h = 0.17 + ((i * 3 + row) % 4) * 0.012; k.cyl(0.012, 0.012, h, '#4d8c47', x, 0.1, z, { seg: 5, line: 0 }); k.cone(0.04, 0.12, '#70ae4f', x + 0.03, 0.1, z, { seg: 5, line: 0 }); k.add(orb(0.05, 0.9, 1.25, 0.9), color, x, 0.13 + h, z, { line: 0.3 }); } });
}

// ---------- Steam, electric, atomic ----------

export function schoolHouse(k) { // one pupil. Bottom of the class.
  k.step(() => yard(k, 1.9, 1.6, gravel)); k.step(() => k.box(1.45, 0.78, 0.92, brick, 0, 0.07, -0.15)); k.step(() => { for (const x of [-0.5, 0.5]) pane(k, x, 0.28, 0.325, 0.27, 0.36); for (const x of SIDES) for (const z of [-0.36, 0.06]) sidePane(k, x * 0.73, 0.28, z, 0.22, 0.36); }); k.step(() => k.roof(1.6, 0.5, 1.12, slate, 0, 0.85, -0.15));
  k.step(() => { k.box(0.42, 1.05, 0.3, brick, 0, 0.07, 0.38); door(k, 0, 0.54, 0.26, 0.5, '#3f6a56', 0.07); k.add(new CylinderGeometry(0.09, 0.09, 0.03, 16).rotateX(PI / 2), white, 0, 0.88, 0.545, thin); }); k.step(() => { for (const x of SIDES) for (const z of SIDES) k.box(0.05, 0.26, 0.05, white, x * 0.15, 1.12, 0.38 + z * 0.1, thin); k.cone(0.3, 0.32, slate, 0, 1.38, 0.38, { seg: 4, ry: PI / 4 }); });
  k.move((p) => { p.add(new CylinderGeometry(0.04, 0.09, 0.12, 12), yellow, 0, -0.08, 0, thin); }, 0, 1.36, 0.38, (o, t) => { o.rotation.z = sin(t * 5) * 0.35 * max(0, sin(t * 0.4)); });
}
export function bandstand(k) {
  k.step(() => lawn(k)); k.step(() => { k.cyl(0.74, 0.78, 0.2, stone, 0, 0.05, 0, { seg: 8 }); k.box(0.34, 0.1, 0.24, stone, 0, 0.05, 0.82, thin); }); k.step(() => { for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; k.cyl(0.028, 0.028, 0.78, white, sin(a) * 0.64, 0.25, cos(a) * 0.64, { seg: 7, line: 0.5 }); } });
  k.step(() => { for (let i = 0; i < 8; i++) if (i !== 0) { const a = (i / 8) * TAU; k.box(0.46, 0.03, 0.03, '#3f6a56', sin(a) * 0.6, 0.47, cos(a) * 0.6, { ry: a, line: 0.3 }); } k.cyl(0.74, 0.74, 0.06, white, 0, 1.02, 0, { seg: 8, line: 0.6 }); }); k.step(() => { k.add(new CylinderGeometry(0.1, 0.86, 0.42, 8), '#3f7a68', 0, 1.29, 0); k.add(orb(0.1), yellow, 0, 1.55, 0, thin); }); k.step(() => { for (const x of SIDES) { bush(k, x * 0.86, 0.42, 0.13); } });
  k.step(() => { k.cyl(0.018, 0.018, 0.32, dark, 0, 0.25, 0.1, { line: 0 }); k.box(0.2, 0.14, 0.02, white, 0, 0.55, 0.1, { rx: -0.3, line: 0.4 }); k.cyl(0.15, 0.15, 0.17, red, -0.26, 0.25, -0.1, { seg: 14, line: 0.6 }); k.cyl(0.155, 0.155, 0.025, white, -0.26, 0.42, -0.1, { seg: 14, line: 0 }); });
}
export function fireStation(k) { // it is always the campfire
  k.step(() => k.box(1.75, 0.07, 1.5, gravel, 0, 0, 0)); k.step(() => k.box(1.3, 0.72, 0.95, brick, 0.12, 0.07, -0.2)); k.step(() => { for (const x of [-0.18, 0.42]) { k.box(0.5, 0.52, 0.04, white, x, 0.07, 0.28, thin); k.box(0.42, 0.47, 0.05, red, x, 0.07, 0.285, flat); for (const y of [0.2, 0.34]) k.box(0.42, 0.015, 0.055, '#8e2f27', x, y, 0.29, flat); } });
  k.step(() => { k.box(1.36, 0.06, 1.01, white, 0.12, 0.79, -0.2, thin); k.box(1.3, 0.46, 0.95, brick, 0.12, 0.85, -0.2); for (const x of [-0.33, -0.03, 0.27, 0.57]) pane(k, x, 0.95, 0.28, 0.15, 0.23); }); k.step(() => k.box(1.4, 0.08, 1.05, pale, 0.12, 1.31, -0.2)); k.step(() => { k.box(0.4, 1.75, 0.42, brick, -0.62, 0.07, -0.4); for (const y of [1.4]) { opening(k, -0.62, -0.185, 0.2, 0.28, dark, y); } k.box(0.48, 0.07, 0.5, white, -0.62, 1.82, -0.4, thin); k.cone(0.34, 0.3, slate, -0.62, 1.89, -0.4, { seg: 4, ry: PI / 4 }); });
  k.step(() => { k.box(0.6, 0.17, 0.27, red, 0.38, 0.13, 0.62, { line: 0.6 }); k.box(0.2, 0.16, 0.25, red, 0.6, 0.3, 0.62, thin); k.box(0.21, 0.1, 0.2, glass, 0.605, 0.33, 0.62, flat); k.box(0.46, 0.03, 0.09, white, 0.27, 0.36, 0.62, { rz: 0.06, line: 0.4 }); for (const x of [0.18, 0.58]) for (const z of SIDES) k.add(new CylinderGeometry(0.07, 0.07, 0.05, 12).rotateX(PI / 2), dark, x, 0.13, 0.62 + z * 0.13, flat); });
}
export function lilyPond(k) {
  k.step(() => { lawn(k); pond(k, 0, 0.02, 0.86, 0.74); }); k.step(() => { for (const [x, z, r] of [[-0.35, 0.18, 0.13], [0.3, 0.3, 0.11], [0.38, -0.14, 0.14], [-0.2, -0.28, 0.12], [0.02, 0.05, 0.1]]) k.cyl(r, r, 0.02, '#70ae4f', x, 0.14, z, { seg: 14, line: 0.4 }); }); k.step(() => { for (const [x, z, c] of [[-0.35, 0.18, pink], [0.38, -0.14, white], [-0.2, -0.28, pink]]) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; k.add(orb(0.04, 0.7, 1.3, 0.7), c, x + sin(a) * 0.045, 0.19, z + cos(a) * 0.045, { line: 0.2 }); } });
  k.step(() => { k.add(new TorusGeometry(0.42, 0.045, 7, 18, PI).rotateY(0.5), '#5c8f7c', -0.05, 0.08, -0.5, { line: 0.6 }); for (const z of SIDES) k.add(new TorusGeometry(0.46, 0.02, 6, 18, PI).rotateY(0.5), white, -0.05 + z * 0.05, 0.26, -0.5 + z * 0.1, { line: 0.3 }); }); k.step(() => { for (const [x, z] of [[0.82, 0.36], [0.88, 0.2], [0.76, 0.5]]) { k.cyl(0.014, 0.014, 0.5, '#4d8c47', x, 0.06, z, { seg: 5, line: 0 }); k.cyl(0.03, 0.03, 0.13, darkWood, x, 0.5, z, { seg: 7, line: 0.3 }); } rock(k, -0.84, 0.35); });
  swim(k, (p) => { p.add(orb(0.05, 0.7, 0.4, 1.9), '#dd7a3c', 0, 0, 0, { line: 0.3 }); }, 0.125, 0.5, 0.5);
}
export function swimmingPool(k) { // deep end, shallow end, one swimmer
  k.step(() => yard(k, 2.05, 1.75, '#e6dcc4')); k.step(() => { k.box(1.3, 0.06, 0.95, white, -0.12, 0.06, 0.1, { line: 0.6 }); k.box(1.18, 0.03, 0.83, '#5bb8d8', -0.12, 0.1, 0.1, flat); }); k.step(() => { for (const z of [-0.1, 0.3]) for (let i = 0; i < 9; i++) k.add(orb(0.026), i % 2 ? white : red, -0.64 + i * 0.13, 0.14, z, flat); }); k.step(() => { for (const x of SIDES) k.cyl(0.025, 0.025, 0.85, white, 0.72 + x * 0.1, 0.06, 0.1, { seg: 7, line: 0.4 }); k.box(0.62, 0.035, 0.22, blue, 0.55, 0.76, 0.1, { line: 0.5 }); for (let i = 0; i < 4; i++) k.box(0.2, 0.025, 0.03, white, 0.84, 0.2 + i * 0.16, 0.1, flat); });
  k.step(() => { k.box(0.62, 0.42, 0.4, white, -0.62, 0.06, -0.62); k.box(0.74, 0.06, 0.5, '#3f8a94', -0.62, 0.48, -0.6); door(k, -0.74, -0.42, 0.16, 0.3, '#3f8a94', 0.06); }); k.step(() => { for (const x of [0.1, 0.42]) { k.box(0.17, 0.05, 0.42, yellow, x, 0.12, -0.6, { line: 0.5 }); k.box(0.17, 0.05, 0.2, yellow, x, 0.18, -0.84, { rx: 0.7, line: 0.5 }); } k.cyl(0.018, 0.018, 0.75, white, 0.26, 0.06, -0.72, { line: 0.3 }); k.cone(0.36, 0.17, red, 0.26, 0.72, -0.72, { seg: 10, line: 0.6 }); });
  k.move((p) => { p.add(new TorusGeometry(0.1, 0.045, 8, 18).rotateX(PI / 2), pink, 0, 0, 0, thin); }, -0.2, 0.15, 0.1, (o, t) => { o.position.x = -0.2 + sin(t * 0.3) * 0.35; o.position.z = 0.1 + cos(t * 0.23) * 0.08; o.rotation.y = t * 0.4; });
}
export function cactusGarden(k) {
  k.step(() => lawn(k, '#dcbf8c')); const cactus = (x, z, h) => { k.add(tube([[0, 0, 0], [0, h * 0.5, 0], [0, h, 0]], [0.1, 0.11, 0.08], 10), '#5f9560', x, 0.05, z, { line: 0.7 }); for (const s of SIDES) k.add(tube([[0, h * (0.42 + s * 0.08), 0], [s * 0.2, h * (0.44 + s * 0.08), 0], [s * 0.22, h * (0.72 + s * 0.08), 0]], [0.05, 0.06, 0.045], 8), '#5f9560', x, 0.05, z, thin); };
  k.step(() => cactus(-0.35, -0.3, 1.15)); k.step(() => cactus(0.48, -0.1, 0.8)); k.step(() => { for (const [x, z, r] of [[-0.5, 0.45, 0.17], [0.12, 0.5, 0.21], [0.62, 0.55, 0.13]]) { k.add(orb(r, 1, 0.9, 1), '#7fa860', x, 0.05 + r * 0.7, z, thin); k.add(orb(r * 0.28), '#d98a9a', x, 0.05 + r * 1.6, z, { line: 0.3 }); } }); k.step(() => { rock(k, 0.05, -0.62, 0.22, '#c08a62'); rock(k, 0.78, 0.2, 0.14, '#b07a55'); rock(k, -0.8, 0.05, 0.16, '#c08a62'); });
}

// ---------- City, neon, online ----------

export function footballPitch(k) { // he always wins, and he always loses
  k.step(() => { k.box(2.1, 0.07, 1.5, '#6fae52', 0, 0, 0, { line: 0.7 }); for (let i = 0; i < 4; i++) k.box(0.26, 0.008, 1.42, '#7dbb5e', -0.78 + i * 0.52, 0.068, 0, flat); }); k.step(() => { const y = 0.075; for (const z of SIDES) k.box(1.94, 0.01, 0.025, white, 0, y, z * 0.68, flat); for (const x of [-0.97, 0, 0.97]) k.box(0.025, 0.01, 1.38, white, x, y, 0, flat); k.add(new TorusGeometry(0.2, 0.013, 4, 28).rotateX(PI / 2), white, 0, y + 0.005, 0, flat); for (const x of SIDES) { k.box(0.02, 0.01, 0.6, white, x * 0.7, y, 0, flat); for (const z of SIDES) k.box(0.27, 0.01, 0.02, white, x * 0.83, y, z * 0.3, flat); } });
  k.step(() => { for (const x of SIDES) { for (const z of SIDES) k.cyl(0.02, 0.02, 0.3, white, x * 0.97, 0.07, z * 0.2, { seg: 6, line: 0.4 }); k.box(0.04, 0.04, 0.44, white, x * 0.97, 0.36, 0, thin); } }); k.step(() => { for (const x of SIDES) for (const z of SIDES) { k.cyl(0.022, 0.03, 1.05, metal, x * 0.95, 0.05, z * 0.76, { seg: 6, line: 0.4 }); k.box(0.24, 0.14, 0.04, '#fff2b8', x * 0.95, 1.08, z * 0.75, { rx: z * 0.4, glow: 1, line: 0.5 }); } });
  k.move((p) => { p.add(orb(0.055), white, 0, 0, 0, thin); p.add(orb(0.025), dark, 0, 0.02, 0.04, flat); }, 0, 0.13, 0, (o, t) => { o.position.set(sin(t * 0.8) * 0.8, 0.13 + Math.abs(sin(t * 3.2)) * 0.12, sin(t * 1.3) * 0.45); o.rotation.z = -t * 4; });
}
export function playground(k) {
  k.step(() => lawn(k)); k.step(() => k.cyl(0.92, 0.92, 0.03, '#d9b98a', 0, 0.06, 0, { seg: 26, line: 0.4 })); k.step(() => { for (const x of SIDES) for (const z of SIDES) k.cyl(0.028, 0.028, 0.62, red, -0.42 + x * 0.15, 0.06, -0.3 + z * 0.15, { seg: 7, line: 0.4 }); k.box(0.4, 0.04, 0.4, yellow, -0.42, 0.5, -0.3, thin); k.cone(0.34, 0.24, blue, -0.42, 0.72, -0.3, { seg: 4, ry: PI / 4 }); });
  k.step(() => { k.box(0.24, 0.03, 0.86, '#e0a23a', -0.42, 0.28, 0.2, { rx: 0.52, line: 0.5 }); for (const x of SIDES) k.box(0.025, 0.09, 0.86, '#e0a23a', -0.42 + x * 0.12, 0.28, 0.2, { rx: 0.52, line: 0.3 }); }); k.step(() => { for (const x of SIDES) for (const z of SIDES) k.cyl(0.022, 0.022, 0.86, blue, 0.42 + x * 0.34, 0.05, -0.28 + z * 0.14, { seg: 6, rx: -z * 0.17, line: 0.4 }); k.add(new CylinderGeometry(0.022, 0.022, 0.76, 6).rotateZ(PI / 2), blue, 0.42, 0.88, -0.28, thin); });
  for (const s of SIDES) k.move((p) => { for (const x of SIDES) p.box(0.012, 0.56, 0.012, dark, x * 0.08, -0.56, 0, flat); p.box(0.2, 0.03, 0.11, red, 0, -0.58, 0, thin); }, 0.42 + s * 0.17, 0.88, -0.28, (o, t) => { o.rotation.x = sin(t * 2 + s) * 0.45; }); k.move((p) => { p.box(0.95, 0.045, 0.13, '#70ae4f', 0, 0, 0, thin); for (const x of SIDES) p.box(0.02, 0.12, 0.12, dark, x * 0.36, 0.04, 0, flat); }, 0.36, 0.24, 0.42, (o, t) => { o.rotation.z = sin(t * 1.4) * 0.2; }); k.step(() => k.cone(0.09, 0.2, blue, 0.36, 0.06, 0.42, { seg: 8, line: 0.4 }));
}
export function recordShop(k) {
  k.step(() => k.box(1.55, 0.07, 1.4, '#8c8f98', 0, 0, 0)); k.step(() => k.box(1.3, 0.72, 1, '#5b5f86', 0, 0.07, -0.12)); k.step(() => { k.box(0.72, 0.42, 0.03, dark, 0.2, 0.2, 0.39, thin); k.box(0.66, 0.36, 0.035, glass, 0.2, 0.23, 0.395, { glow: 1, line: 0 }); for (const [x, c] of [[0, red], [0.2, yellow], [0.4, '#4f9a94']]) k.box(0.14, 0.14, 0.02, c, x, 0.25, 0.42, thin); door(k, -0.42, 0.385, 0.26, 0.5, '#d98a4a', 0.07); });
  k.step(() => { k.box(1.4, 0.05, 0.28, '#d98a4a', 0, 0.74, 0.5, { rx: 0.2, line: 0.6 }); }); k.step(() => { k.box(1.3, 0.55, 1, '#a9778a', 0, 0.79, -0.12); for (const x of [-0.42, 0, 0.42]) pane(k, x, 0.95, 0.385, 0.2, 0.22, dark); }); k.step(() => k.box(1.4, 0.08, 1.1, dark, 0, 1.34, -0.12));
  k.step(() => { for (const x of SIDES) k.box(0.04, 0.24, 0.04, metal, x * 0.2, 1.4, 0.1, flat); }); k.move((p) => { p.add(new CylinderGeometry(0.36, 0.36, 0.05, 28).rotateX(PI / 2), '#23222b', 0, 0, 0); for (const r of [0.29, 0.22]) p.add(new TorusGeometry(r, 0.008, 4, 28), '#5a5966', 0, 0, 0.028, flat); p.add(new CylinderGeometry(0.13, 0.13, 0.06, 20).rotateX(PI / 2), red, 0.0, 0, 0, flat); p.add(orb(0.03), white, 0.06, 0.03, 0.03, flat); }, 0, 1.84, 0.1, (o, t) => { o.rotation.z = -t * 1.2; });
}
export function palmGarden(k) {
  k.step(() => { lawn(k, '#e0c98f'); pond(k, 0.12, 0.25, 0.55, 0.42, sand); }); k.step(() => palm(k, -0.5, -0.1, 1.35, 0.2)); k.step(() => palm(k, 0.42, -0.42, 1.55, -0.18)); k.step(() => palm(k, -0.12, -0.6, 1.1, -0.12)); k.step(() => { for (const [x, z, c] of [[-0.72, 0.42, pink], [0.78, 0.1, '#e08a4a'], [0.72, 0.6, pink]]) { bush(k, x, z, 0.14); for (let i = 0; i < 4; i++) k.add(orb(0.04), c, x + sin(i * 1.6) * 0.12, 0.19, z + cos(i * 1.6) * 0.12, flat); } });
  k.step(() => { k.box(0.2, 0.04, 0.46, '#4f9a94', -0.42, 0.13, 0.62, { ry: 0.4, line: 0.5 }); k.box(0.2, 0.04, 0.2, '#4f9a94', -0.51, 0.2, 0.41, { ry: 0.4, rx: 0.6, line: 0.5 }); });
  k.move((p) => { p.cyl(0.012, 0.012, 0.3, pink, 0, 0, 0, { line: 0 }); p.add(orb(0.1, 0.8, 0.8, 1.2), pink, 0, 0.36, 0, thin); p.add(tube([[0, 0.4, 0.08], [0, 0.54, 0.15], [0, 0.62, 0.09], [0, 0.6, 0.18]], [0.03, 0.022, 0.03, 0.012], 7), pink, 0, 0, 0, { line: 0.4 }); }, 0.2, 0.12, 0.25, (o, t) => { o.rotation.y = sin(t * 0.3) * 1.2; o.rotation.x = max(0, sin(t * 0.7)) ** 6 * 0.4; });
}
export function containerCafe(k) { // two boxes that used to be on a ship
  k.step(() => yard(k, 1.9, 1.6, '#a9a7a0')); k.step(() => { k.box(1.5, 0.52, 0.62, '#3f7d8a', -0.08, 0.07, -0.25); for (let i = 0; i < 12; i++) k.box(0.03, 0.46, 0.02, '#35707c', -0.76 + i * 0.124, 0.1, -0.57, flat); }); k.step(() => { k.box(0.72, 0.36, 0.03, glass, -0.3, 0.15, 0.065, { glow: 1, line: 0.5 }); for (const x of [-0.55, -0.3, -0.05]) k.box(0.02, 0.36, 0.035, dark, x, 0.15, 0.07, flat); k.box(0.24, 0.42, 0.04, dark, 0.32, 0.07, 0.07, thin); k.box(0.18, 0.34, 0.045, glass, 0.32, 0.12, 0.075, { glow: 1, line: 0 }); });
  k.step(() => { k.box(0.62, 0.52, 1.3, '#d08a3c', 0.42, 0.6, 0.02); k.box(0.5, 0.38, 0.03, glass, 0.42, 0.67, 0.675, { glow: 1, line: 0.6 }); }); k.step(() => { for (let i = 0; i < 6; i++) k.box(0.02, 0.2, 0.02, dark, -0.78 + i * 0.16, 0.59, 0.03, flat); k.box(0.86, 0.02, 0.02, dark, -0.38, 0.79, 0.03, flat); for (const x of [-0.55, -0.2]) { k.cyl(0.11, 0.11, 0.025, white, x, 0.76, -0.25, { seg: 12, line: 0.4 }); k.cyl(0.015, 0.015, 0.17, dark, x, 0.59, -0.25, { line: 0 }); } });
  k.step(() => { k.cyl(0.015, 0.015, 0.62, white, -0.5, 0.07, 0.5, { line: 0.3 }); k.cone(0.34, 0.16, '#d08a3c', -0.5, 0.62, 0.5, { seg: 10, line: 0.6 }); k.cyl(0.14, 0.14, 0.025, white, -0.5, 0.3, 0.5, { seg: 14, line: 0.4 }); for (const x of SIDES) k.cyl(0.07, 0.07, 0.17, darkWood, -0.5 + x * 0.25, 0.07, 0.52, { seg: 10, line: 0.4 }); }); k.step(() => { for (const x of [0.0, 0.72]) { k.box(0.17, 0.15, 0.17, white, x + 0.1, 0.07, 0.62, thin); k.add(orb(0.12), '#70ae4f', x + 0.1, 0.3, 0.62, thin); } });
}
export function dogPark(k) { // the dog designed it
  k.step(() => yard(k, 2, 1.8)); k.step(() => { for (const [x, z, w, d] of [[0, -0.86, 1.94, 0.03], [-0.96, 0, 0.03, 1.74], [0.96, 0, 0.03, 1.74]]) for (const y of [0.16, 0.3]) k.box(w, 0.035, d, white, x, y, z, { line: 0.3 }); for (const [x, z] of [[-0.96, -0.86], [0, -0.86], [0.96, -0.86], [-0.96, 0], [0.96, 0], [-0.96, 0.86], [0.96, 0.86]]) k.box(0.06, 0.34, 0.06, white, x, 0.05, z, thin); });
  k.step(() => { for (const x of SIDES) k.cyl(0.025, 0.025, 0.42, red, 0.45 + x * 0.24, 0.06, -0.4, { seg: 7, line: 0.4 }); k.add(new CylinderGeometry(0.022, 0.022, 0.5, 8).rotateZ(PI / 2), yellow, 0.45, 0.28, -0.4, thin); }); k.step(() => { k.box(0.4, 0.035, 0.5, blue, -0.45, 0.17, -0.12, { rx: 0.5, line: 0.5 }); k.box(0.4, 0.035, 0.5, yellow, -0.45, 0.17, -0.55, { rx: -0.5, line: 0.5 }); }); k.step(() => { k.add(new CylinderGeometry(0.2, 0.2, 0.62, 16, 1, true).rotateX(PI / 2), '#4f9a94', 0.5, 0.2, 0.3, { line: 0.5 }); k.add(new CylinderGeometry(0.17, 0.17, 0.02, 16).rotateX(PI / 2), dark, 0.5, 0.2, 0.6, flat); });
  k.step(() => { k.add(tube([[-0.13, 0, 0], [0.13, 0, 0]], [0.03, 0.03], 7), white, -0.35, 0.12, 0.55, { line: 0.4 }); for (const x of SIDES) for (const z of SIDES) k.add(orb(0.045), white, -0.35 + x * 0.14, 0.12, 0.55 + z * 0.03, { line: 0.3 }); }); k.step(() => { k.cyl(0.05, 0.06, 0.26, red, -0.75, 0.06, 0.55, { seg: 10, line: 0.6 }); k.add(orb(0.055), red, -0.75, 0.34, 0.55, thin); k.add(new CylinderGeometry(0.025, 0.025, 0.17, 8).rotateZ(PI / 2), red, -0.75, 0.24, 0.55, flat); });
}

// ---------- Green, future ----------

export function clayHouse(k) { // no corners. Nothing to bump into.
  k.step(() => lawn(k)); k.step(() => k.add(orb(0.72, 1.05, 0.85, 0.95), '#d9a877', -0.14, 0.32, -0.12)); k.step(() => k.add(orb(0.46, 1, 1, 1), '#cf9a68', 0.52, 0.25, 0.08)); k.step(() => { k.add(new SphereGeometry(0.74, 24, 8, 0, TAU, 0, 0.85).scale(1.06, 0.87, 0.97), '#7dab58', -0.14, 0.33, -0.12, { line: 0.6 }); for (let i = 0; i < 7; i++) flower(k, -0.14 + sin(i * 2.4) * 0.32, -0.12 + cos(i * 2.4) * 0.28, i % 2 ? yellow : white, 0.84 - (i % 2) * 0.02); });
  k.step(() => { k.add(new CylinderGeometry(0.22, 0.22, 0.1, 22).rotateX(PI / 2), darkWood, -0.28, 0.32, 0.55, thin); k.add(new CylinderGeometry(0.18, 0.18, 0.11, 22).rotateX(PI / 2), wood, -0.28, 0.32, 0.553, flat); k.add(orb(0.02), yellow, -0.18, 0.32, 0.62, flat); }); k.step(() => { for (const [x, y, z, r, ry] of [[0.16, 0.42, 0.51, 0.11, 0.45], [0.56, 0.36, 0.53, 0.12, 0.1]]) { k.add(new CylinderGeometry(r + 0.03, r + 0.03, 0.05, 16).rotateX(PI / 2).rotateY(ry), plaster, x, y, z, thin); k.add(new CylinderGeometry(r, r, 0.06, 16).rotateX(PI / 2).rotateY(ry), glass, x, y, z + 0.005, { glow: 1, line: 0 }); } }); k.step(() => { k.cyl(0.07, 0.09, 0.36, '#cf9a68', 0.56, 0.6, -0.08, { seg: 12, line: 0.6 }); bush(k, 0.85, 0.52, 0.13); rock(k, -0.82, 0.5, 0.12); }); smoke(k, 0.56, 1.05, -0.08);
}
export function wildPond(k) {
  k.step(() => { lawn(k, '#79ad55'); k.add(new CylinderGeometry(0.72, 0.76, 0.05, 28).scale(1.12, 1, 0.82), '#5e8f55', 0.05, 0.075, 0.1, flat); k.add(new CylinderGeometry(0.64, 0.64, 0.03, 28).scale(1.12, 1, 0.82), water, 0.05, 0.1, 0.1, flat); }); k.step(() => { for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.2, x = 0.05 + sin(a) * 0.8, z = 0.1 + cos(a) * 0.62; k.cyl(0.013, 0.015, 0.5 + (i % 3) * 0.1, '#4d8c47', x, 0.06, z, { seg: 5, line: 0 }); if (i % 2) k.cyl(0.032, 0.032, 0.14, darkWood, x, 0.52 + (i % 3) * 0.1, z, { seg: 7, line: 0.3 }); } });
  k.step(() => { trunk(k, -0.62, 0.52, 0.55, 0.07); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; k.add(tube([[0, 0, 0], [sin(a) * 0.24, 0.02, cos(a) * 0.24], [sin(a) * 0.32, -0.42, cos(a) * 0.32]], [0.09, 0.1, 0.03], 7), i % 2 ? '#86b45c' : leaf, -0.62, 0.68, 0.52, thin); } }); k.step(() => { k.add(tube([[-0.3, 0, 0.1], [0, 0.04, 0], [0.35, 0.02, -0.08]], [0.08, 0.075, 0.06], 8), wood, 0.42, 0.13, 0.36, thin); rock(k, 0.84, -0.22, 0.17); rock(k, 0.7, -0.42, 0.11); });
  k.step(() => { k.add(orb(0.065, 1.1, 0.75, 1.1), '#5f9a4a', 0.5, 0.24, 0.35, thin); for (const s of SIDES) k.add(orb(0.024), white, 0.5 + s * 0.035, 0.29, 0.39, { line: 0.3 }); }); swim(k, duck, 0.16, 0.36, 0.35);
}
export function cubeHomes(k) { // stacked so everybody has a garden. Everybody is him.
  k.step(() => yard(k, 1.9, 1.7, pale)); const cube = (x, y, z, garden) => { k.box(0.62, 0.5, 0.62, white, x, y, z, { line: 0.8 }); k.box(0.42, 0.32, 0.03, glass, x, y + 0.09, z + 0.315, { glow: 1, line: 0.4 }); if (garden) { k.box(0.56, 0.05, 0.56, '#70ae4f', x, y + 0.5, z, { line: 0.4 }); k.add(orb(0.13), '#4d8c47', x - 0.12, y + 0.62, z + 0.08, thin); k.add(orb(0.09), '#86b45c', x + 0.13, y + 0.6, z - 0.08, thin); } };
  for (const [x, y, z, garden] of [[-0.55, 0.07, 0.1, false], [0.12, 0.07, -0.28, false], [0.6, 0.07, 0.22, true], [-0.32, 0.57, -0.2, false], [0.34, 0.57, -0.1, true], [-0.6, 0.57, 0.28, true], [-0.1, 1.07, -0.25, true]]) k.step(() => cube(x, y, z, garden)); k.step(() => { door(k, 0.02, 0.05, 0.2, 0.34, '#d08a3c', 0.07); tree(k, 0.12, 0.62, 0.55); });
}
export function mossGarden(k) { // he rakes it, the dog walks through it
  k.step(() => { k.box(2, 0.08, 1.75, '#e4dcc8', 0, 0, 0, { line: 0.7 }); for (const [x, z, w, d] of [[0, -0.88, 2.06, 0.08], [0, 0.88, 2.06, 0.08], [-1, 0, 0.08, 1.7], [1, 0, 0.08, 1.7]]) k.box(w, 0.13, d, darkWood, x, 0, z, thin); }); k.step(() => { for (const r of [0.36, 0.47, 0.58]) k.add(new TorusGeometry(r, 0.012, 4, 36).rotateX(PI / 2), '#cbbfa5', -0.36, 0.085, 0.12, flat); for (let i = 0; i < 5; i++) k.box(0.72, 0.012, 0.018, '#cbbfa5', 0.55, 0.08, 0.02 + i * 0.13, flat); });
  k.step(() => { k.add(new SphereGeometry(0.3, 20, 10, 0, TAU, 0, PI / 2).scale(1, 0.5, 0.85), '#6f9a4e', -0.36, 0.08, 0.12, thin); k.add(orb(0.17, 0.9, 1.6, 0.8), darkStone, -0.4, 0.32, 0.08, { line: 0.7 }); k.add(orb(0.11, 1.1, 0.9, 1), stone, -0.18, 0.24, 0.2, thin); }); k.step(() => { k.add(new SphereGeometry(0.3, 20, 10, 0, TAU, 0, PI / 2).scale(1.1, 0.35, 0.9), '#6f9a4e', 0.5, 0.08, -0.5, thin); k.add(tube([[0, 0, 0], [0.12, 0.25, 0], [-0.03, 0.45, 0.04], [0.1, 0.66, 0]], [0.06, 0.05, 0.045, 0.03], 8), darkWood, 0.5, 0.12, -0.5, thin); for (const [x, y, z, r] of [[0.62, 0.84, -0.5, 0.24], [0.4, 0.68, -0.44, 0.18], [0.78, 0.68, -0.56, 0.16]]) k.add(orb(r, 1.3, 0.55, 1.1), '#a8553c', x, y, z, thin); });
  k.step(() => { k.box(0.24, 0.05, 0.24, stone, -0.72, 0.08, -0.56, thin); k.cyl(0.05, 0.06, 0.24, stone, -0.72, 0.13, -0.56, { line: 0.4 }); k.box(0.17, 0.13, 0.17, lamp, -0.72, 0.37, -0.56, { glow: 1, line: 0.5 }); k.cone(0.22, 0.14, darkStone, -0.72, 0.5, -0.56, { seg: 4, ry: PI / 4, line: 0.6 }); });
}

// The button to plan the next building
export function blueprint(k) {
  k.box(1.5, 0.06, 1.1, '#3f6fa3', 0, 0, 0, { rx: 1.1 }); for (const y of SIDES) k.add(new CylinderGeometry(0.1, 0.1, 1.55, 12).rotateZ(PI / 2), '#5b8abb', 0, y * 0.5, -y * 0.25, thin);
  for (const [x, y, w, h] of [[0, -0.22, 0.8, 0.04], [-0.38, -0.05, 0.04, 0.34], [0.38, -0.05, 0.04, 0.34], [0, 0.1, 0.8, 0.04]]) k.box(w, h, 0.03, white, x, y - h / 2, 0.12 - y * 0.5, { rx: -0.46, line: 0 }); for (const s of SIDES) k.box(0.52, 0.04, 0.03, white, s * 0.2, 0.22, 0.02, { rz: -s * 0.55, rx: -0.46, line: 0 });
}
