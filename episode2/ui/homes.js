// The first houses and what stood around them: hides, thatch, clay, dry stone and the first tiles.
import { CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, TorusGeometry, Vector2, Vector3 } from './three.module.js';
import { roughOrb as orb, roughTube as tube, sheet } from './sculpt.js';
import { parts } from './oldtown.js';

const { sin, cos, PI, abs, atan2, sign, floor } = Math;
const TAU = PI * 2, SIDES = [-1, 1];
const { pane, sidePane, door, opening, smoke, chimney, jar, bush } = parts;
const wood = '#a8703f', darkWood = '#7a4b2a', bark = '#8a5a36', hide = '#d9b48a', darkHide = '#b98a5c', bone = '#f3ead6', darkBone = '#d9cbb0', stone = '#b9b4ab', darkStone = '#8f8a86', pale = '#ddd6c6', sand = '#d9cdb0', darkSand = '#c2b594';
const straw = '#d9b85c', oldStraw = '#c9a65c', darkStraw = '#a98645', clay = '#c98f5a', redClay = '#b86f4b', plaster = '#f6ead0', tiles = '#c96f4a', slate = '#5f6f7c', leaf = '#6fae4e', darkLeaf = '#4c8c46';
const red = '#c4503c', gold = '#f2b632', dark = '#3c4152', white = '#f7f5ee', water = '#4fa8d0', ember = '#ff8a2a', lamp = '#ffe2a0', metal = '#7d868d';
const flat = { line: 0 }, thin = { line: 0.5 };

// ---------- Things every builder needs ----------

const shade = (hex, by) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * by))).toString(16).padStart(2, '0')).join('')}`;
const around = (count, radius, place, from = 0) => { for (let i = 0; i < count; i++) { const a = from + (i / count) * TAU; place(sin(a) * radius, cos(a) * radius, a, i); } };
// Something turned on a wheel. profile: [how wide, how high], from the bottom to the top
const turned = (k, color, profile, x = 0, y = 0, z = 0, { seg = 24, soft = true, from = 0, long = TAU, ...options } = {}) => {
  const points = profile.map(([r, h]) => new Vector2(Math.max(0.001, r), h));
  const smooth = soft ? new CatmullRomCurve3(points.map((p) => new Vector3(p.x, p.y, 0)), false, 'catmullrom', 0.4).getPoints(points.length * 3).map((p) => new Vector2(Math.max(0.001, p.x), p.y)) : points;
  k.add(new LatheGeometry(smooth, seg, from, long), color, x, y, z, options);
};
const pulled = (shape, long, bevel = 0) => new ExtrudeGeometry(shape, { depth: long - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, bevel - long / 2);
const polygon = (points) => { const s = new Shape(); points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const pole = (k, a, b, r = 0.035, color = darkWood, options = thin) => k.add(tube([a, a.map((v, i) => (v + b[i]) / 2), b], [r, r * 0.95, r * 0.85], 7), color, 0, 0, 0, options);
// Rows of tiles on a roof made by k.roof()
function courses(k, w, h, d, color, x, y, z, { rows = 5, ry = 0 } = {}) {
  const lean = atan2(h, d / 2);
  for (const side of SIDES) for (let i = 1; i <= rows; i++) {
    const t = (i - 0.3) / rows, out = side * (d / 2) * (1 - t);
    k.box(w + 0.01, 0.022, 0.035, color, x + sin(ry) * out, y + h * t - 0.008, z + cos(ry) * out, { rx: side * lean, ry, line: 0 });
  }
}
// A roof with tiles, a ridge, and boards along the edges of the gables
function tiledRoof(k, w, h, d, color, x, y, z, { ry = 0, rows = 5, trim = shade(color, 0.72) } = {}) {
  k.roof(w, h, d, color, x, y, z, { ry });
  courses(k, w, h, d, shade(color, 0.84), x, y, z, { rows, ry });
  const along = [cos(ry), -sin(ry)], across = [sin(ry), cos(ry)], half = w / 2;
  k.add(new CylinderGeometry(0.045, 0.045, w + 0.06, 8).rotateZ(PI / 2), trim, x, y + h, z, { ry, line: 0.6 });
  const long = Math.hypot(h, d / 2), lean = atan2(h, d / 2);
  for (const end of SIDES) for (const side of SIDES) {
    const px = along[0] * end * half + (across[0] * side * d) / 4, pz = along[1] * end * half + (across[1] * side * d) / 4;
    k.box(0.05, 0.06, long, trim, x + px, y + h / 2 - 0.03, z + pz, { rx: side * lean, ry, line: 0.4 });
  }
}
// Thatch: thick, soft at the edges, combed downwards, with a roll along the top
function thatchedRoof(k, w, h, d, color, x, y, z, { roll = darkStraw } = {}) {
  const s = new Shape(), t = 0.13, half = d / 2;
  s.moveTo(-half, -0.05); s.quadraticCurveTo(-half * 0.42, h * 0.72, 0, h); s.quadraticCurveTo(half * 0.42, h * 0.72, half, -0.05); s.lineTo(half - t, -0.09); s.quadraticCurveTo(half * 0.36, h * 0.5, 0, h - t * 1.6); s.quadraticCurveTo(-half * 0.36, h * 0.5, -half + t, -0.09); s.closePath();
  k.add(pulled(s, w, 0.05).rotateY(PI / 2), color, x, y, z);
  const at = (u) => [half * ((1 - u) ** 2 + 2 * (1 - u) * u * 0.42), (1 - u) ** 2 * -0.05 + 2 * (1 - u) * u * h * 0.72 + u * u * h];
  for (const side of SIDES) for (const u of [0.12, 0.36, 0.62]) { const [a, b] = at(u); k.add(tube([[-w / 2 + 0.02, b, side * a], [-w * 0.2, b - 0.012, side * a * 1.01], [w * 0.2, b + 0.012, side * a], [w / 2 - 0.02, b, side * a]], [0.018, 0.022, 0.022, 0.018], 5), shade(color, 0.86), x, y, z, flat); }
  k.add(tube([[-w / 2 - 0.03, h + 0.02, 0], [0, h - 0.015, 0], [w / 2 + 0.03, h + 0.02, 0]], [0.075, 0.08, 0.075], 10), roll, x, y, z, { line: 0.7 });
}
// The same, round. r: how wide at the bottom
function roundThatch(k, r, h, color, y, { layers = 3, top = true } = {}) {
  const profile = [[r - 0.12, -0.02], [r, -0.04]];
  for (let i = 0; i < layers; i++) { const a = r * (1 - i / layers), b = r * (1 - (i + 1) / layers), y0 = (i / layers) * h, y1 = ((i + 1) / layers) * h; profile.push([a + 0.01, y0 + 0.05], [a * 0.55 + b * 0.45 + 0.03, y0 * 0.5 + y1 * 0.5 + 0.02]); if (i < layers - 1) profile.push([b + 0.075, y1 - 0.02]); }
  profile.push([0.05, h]);
  turned(k, color, profile, 0, y, 0, { seg: 26, soft: false });
  for (let i = 1; i < layers * 2; i++) { const t = i / (layers * 2), edge = i % 2 === 0; k.add(new TorusGeometry(r * (1 - t) + (edge ? 0.05 : 0.035), edge ? 0.03 : 0.014, 5, 30), shade(color, edge ? 0.78 : 0.88), 0, y + h * t + (edge ? -0.005 : 0.005), 0, { rx: PI / 2, line: 0 }); }
  if (top) { k.add(tube([[0, h - 0.06, 0], [0, h + 0.08, 0], [0.01, h + 0.2, 0]], [0.1, 0.07, 0.11], 9), darkStraw, 0, y, 0, thin); k.add(new TorusGeometry(0.075, 0.022, 6, 12), bark, 0, y + h + 0.07, 0, { rx: PI / 2, line: 0.3 }); }
}
// A standing stone: a block that has been in the rain for a very long time
const slab = (w, h, d, seed = 0) => sheet((a, b, out) => {
  const soft = (v, p) => sign(v) * (abs(v) + 1e-6) ** p, up = soft(sin(b), 0.5), r = (abs(cos(b)) + 1e-6) ** 0.34, bump = 1 + 0.05 * sin(a * 2 + up * 2.5 + seed) + 0.04 * sin(a * 3 - up * 4 + seed * 2.3);
  return out.set(soft(sin(a), 0.55) * (w / 2) * r * bump * (1.05 - up * 0.1), h / 2 + (up * h) / 2, soft(cos(a), 0.55) * (d / 2) * r * bump);
}, 20, 12, (u, v) => [u * TAU, (v - 0.5) * PI * 0.99999, 0], true);
const tuft = (k, x, z, s = 1, y = 0) => { for (const [a, h] of [[-0.35, 0.13], [0.05, 0.18], [0.4, 0.12]]) k.add(tube([[x, y, z], [x + a * 0.1 * s, y + h * 0.6 * s, z + 0.01], [x + a * 0.28 * s, y + h * s, z + 0.02]], [0.018 * s, 0.014 * s, 0.003], 4), leaf, 0, 0, 0, { line: 0.3 }); };
const barrel = (k, x, z, y = 0, s = 1) => { turned(k, wood, [[0.1 * s, 0], [0.135 * s, 0.13 * s], [0.1 * s, 0.27 * s]], x, y, z, { seg: 12, line: 0.7 }); for (const h of [0.05, 0.2]) k.add(new TorusGeometry(0.118 * s, 0.013 * s, 5, 14), dark, x, y + h * s, z, { rx: PI / 2, line: 0 }); k.cyl(0.092 * s, 0.092 * s, 0.01, darkWood, x, y + 0.265 * s, z, { seg: 12, line: 0 }); };
const archShape = (w, h) => { const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, PI, false); return s; };
const ladder = (k, x, z, h, y = 0, lean = -0.24) => { for (const side of SIDES) k.cyl(0.022, 0.025, h, wood, x + side * 0.11, y, z, { seg: 6, rx: lean, line: 0.4 }); for (let i = 1; i < h / 0.17; i++) k.box(0.25, 0.026, 0.032, wood, x, y + i * 0.17 * cos(lean), z + i * 0.17 * sin(lean), { line: 0.3 }); };

export const builder = { shade, around, turned, pulled, polygon, pole, tiledRoof, slab, tuft, barrel, archShape, ladder };

// ---------- Stone age ----------

export function leanTo(k) { // leaves on sticks. It is a start.
  k.step(() => { for (const x of SIDES) { k.add(tube([[x * 0.66, 0, 0.42], [x * 0.63, 0.55, 0.4], [x * 0.62, 1.02, 0.4]], [0.06, 0.05, 0.042], 8), darkWood); k.add(tube([[x * 0.62, 0.86, 0.4], [x * 0.67, 0.98, 0.45], [x * 0.7, 1.12, 0.5]], [0.036, 0.032, 0.022], 6), darkWood, 0, 0, 0, thin); } });
  k.step(() => k.add(tube([[-0.86, 1.03, 0.42], [0, 1.0, 0.42], [0.86, 1.05, 0.42]], [0.045, 0.05, 0.04], 8), wood));
  k.step(() => { for (let i = 0; i < 5; i++) { const x = -0.62 + i * 0.31; pole(k, [x, 1.1, 0.5], [x + 0.03, 0.02, -0.68], 0.034, i % 2 ? wood : bark); } });
  for (let row = 0; row < 4; row++) k.step(() => { for (let i = 0; i < 6; i++) { const t = 0.08 + row * 0.25; k.add(orb(0.2, 0.82, 0.16, 1.18), (i * 3 + row) % 3 ? '#7fa04a' : (i + row) % 2 ? leaf : darkLeaf, -0.68 + i * 0.272 + (row % 2 ? 0.05 : -0.03), 0.17 + t * 1.02, -0.52 + t * 1.12, { rx: -0.76, ry: (i % 2 ? 0.16 : -0.14), line: 0.6 }); } });
  k.step(() => { k.add(orb(0.42, 1.2, 0.16, 0.62), darkHide, 0, 0.07, 0.18, { line: 0.7 }); k.add(tube([[-0.42, 0.14, 0.02], [-0.4, 0.15, 0.2], [-0.42, 0.14, 0.36]], [0.07, 0.085, 0.07], 9), hide, 0, 0, 0, { line: 0.6 }); });
}
export function ribs(k) { // whoever it was, it was enormous
  const put = (shape, color, x = 0, y = 0, z = 0, options) => k.add(shape, color, x - 0.3, y, z, options);
  k.step(() => { put(tube([[-1.05, 0.34, 0], [-0.75, 0.82, 0], [-0.2, 1.06, 0], [0.35, 1.0, 0], [0.75, 0.78, 0]], [0.03, 0.06, 0.075, 0.075, 0.06], 9), bone); for (let i = 0; i < 9; i++) { const t = i / 8, x = -0.86 + t * 1.55, y = 0.72 + sin(0.35 + t * 2.3) * 0.38; put(orb(0.062, 0.6, 1.5, 0.7), darkBone, x, y + 0.05, 0, { rz: 0.5 - t, line: 0.5 }); } });
  for (let i = 0; i < 5; i++) k.step(() => { const x = -0.6 + i * 0.29, wide = 0.44 + sin((i / 4) * PI) * 0.12, y = 0.92 + sin((i / 4) * PI) * 0.12; for (const side of SIDES) put(tube([[x, y, 0], [x - 0.03, y - 0.05, side * wide * 0.7], [x - 0.08, y * 0.52, side * wide], [x - 0.02, 0.0, side * wide * 0.66]], [0.045, 0.045, 0.038, 0.022], 7), bone, 0, 0, 0, { line: 0.8 }); });
  k.step(() => { put(orb(0.28, 1.1, 0.95, 0.9), bone, 1.0, 0.4, 0); put(tube([[1.1, 0.34, 0], [1.3, 0.2, 0], [1.42, 0.08, 0]], [0.19, 0.14, 0.09], 11), bone); for (const side of SIDES) { put(orb(0.07, 1, 1.15, 0.5), dark, 1.16, 0.46, side * 0.205, { ry: side * -0.25, line: 0 }); put(tube([[1.3, 0.2, side * 0.12], [1.55, 0.06, side * 0.24], [1.7, 0.18, side * 0.22], [1.74, 0.42, side * 0.12]], [0.055, 0.055, 0.042, 0.01], 9), white, 0, 0, 0, { line: 0.8 }); } });
  k.step(() => { tuft(k, -0.6, 0.6); tuft(k, 0.25, 0.64, 1.2); tuft(k, 0.2, -0.6); });
}
export function tent(k) { // hides on poles, with his whole story painted on them
  k.step(() => around(7, 0.86, (x, z, a) => pole(k, [x, 0, z], [-sin(a) * 0.2, 1.98, -cos(a) * 0.2], 0.035, a > 3 ? wood : darkWood), 0.45));
  k.step(() => turned(k, hide, [[0.94, 0.02], [0.8, 0.32], [0.62, 0.72], [0.4, 1.15], [0.2, 1.5], [0.13, 1.62]], 0, 0, 0, { seg: 22 }));
  k.step(() => { turned(k, red, [[0.785, 0.375], [0.76, 0.43]], 0, 0, 0, { seg: 22, soft: false, line: 0 }); turned(k, red, [[0.41, 1.15], [0.375, 1.22]], 0, 0, 0, { seg: 22, soft: false, line: 0 }); around(11, 0.7, (x, z, a) => { if (cos(a - 0.1) < 0.86) k.add(orb(0.05, 0.9, 1.5, 0.35), a % 1.2 < 0.6 ? red : darkWood, x, 0.6, z, { ry: a, line: 0 }); }); });
  k.step(() => { k.add(pulled(polygon([[-0.24, 0], [0.24, 0], [0.05, 0.86], [-0.05, 0.86]]), 0.04), '#4a3527', 0.02, 0.02, 0.77, { rx: -0.42, line: 0 }); for (const side of SIDES) k.add(tube([[side * 0.25, 0.0, 0.93], [side * 0.17, 0.38, 0.82], [side * 0.03, 0.86, 0.6]], [0.055, 0.04, 0.02], 7), darkHide, 0.02, 0, 0, { line: 0.6 }); });
  k.step(() => { for (const y of [0.98, 1.1, 1.22]) k.add(tube([[-0.05, y, 0.51 - (y - 0.98) * 0.62], [0.02, y + 0.005, 0.54 - (y - 0.98) * 0.62], [0.08, y, 0.51 - (y - 0.98) * 0.62]], [0.013, 0.013, 0.013], 5), darkWood, 0, 0, 0, flat); around(12, 0.99, (x, z, a, i) => { if (cos(a) < 0.93) k.add(orb(0.085 + (i % 3) * 0.014, 1.15, 0.75, 1), i % 2 ? stone : darkStone, x, 0.045, z, { ry: a, line: 0.6 }); }); });
}

// ---------- The first farms ----------

export function mudHut(k) {
  k.step(() => turned(k, clay, [[0.8, 0], [0.79, 0.3], [0.74, 0.62], [0.68, 0.95]]));
  k.step(() => { turned(k, plaster, [[0.752, 0.6], [0.738, 0.68]], 0, 0, 0, { soft: false, line: 0 }); around(14, 0.785, (x, z, a) => { if (cos(a) < 0.8) k.add(pulled(polygon([[-0.1, 0], [0.1, 0], [0, 0.17]]), 0.03), plaster, x, 0.36, z, { ry: a, line: 0 }); }); });
  k.step(() => { opening(k, 0, 0.775, 0.36, 0.6, '#4a3527'); k.add(tube([[-0.21, 0, 0.8], [-0.21, 0.42, 0.79], [0, 0.65, 0.77], [0.21, 0.42, 0.79], [0.21, 0, 0.8]], [0.04, 0.04, 0.04, 0.04, 0.04], 7), redClay, 0, 0, 0, thin); });
  k.step(() => roundThatch(k, 1.06, 0.95, straw, 0.84));
  k.step(() => { jar(k, -0.68, 0.78, 1.15); jar(k, -0.43, 0.9, 0.85); tuft(k, 0.72, 0.72); });
}
export function longhouse(k) {
  k.step(() => k.box(1.98, 0.07, 1.1, bark, 0, 0, 0)); k.step(() => k.box(1.78, 0.62, 0.82, clay, 0, 0.07, 0));
  k.step(() => { for (let i = 0; i < 8; i++) for (const z of SIDES) if (z < 0 || (i !== 3 && i !== 4)) k.add(tube([[0, 0, 0], [0.008, 0.35, 0], [0, 0.72, 0]], [0.052, 0.046, 0.05], 7), i % 2 ? darkWood : wood, -0.88 + i * 0.251, 0.04, z * 0.44, thin); for (const y of [0.24, 0.42]) k.box(0.62, 0.022, 0.02, darkWood, -0.55, y, 0.425, flat); for (const y of [0.24, 0.42]) k.box(0.62, 0.022, 0.02, darkWood, 0.55, y, 0.425, flat); });
  k.step(() => { k.box(0.34, 0.54, 0.04, '#4a3527', 0, 0.07, 0.42, flat); for (const x of SIDES) k.box(0.06, 0.6, 0.08, darkWood, x * 0.2, 0.05, 0.45, thin); });
  k.step(() => thatchedRoof(k, 2.12, 0.92, 1.42, oldStraw, 0, 0.72, 0)); k.step(() => { for (let i = 0; i < 5; i++) for (const side of SIDES) pole(k, [-0.88 + i * 0.44, 1.82, side * -0.09], [-0.88 + i * 0.44, 1.4, side * 0.3], 0.026, darkWood); });
  k.step(() => { for (let i = 0; i < 5; i++) k.add(new CylinderGeometry(0.05, 0.05, 0.36, 8).rotateZ(PI / 2), i % 2 ? wood : bark, 0.62 + (i > 2 ? 0.02 : 0), 0.05 + (i > 2 ? 0.09 : 0), 0.62 + (i % 3) * 0.1, thin); }); smoke(k, -0.55, 1.75, 0);
}
// 600 BC: a feast hall with turf on the roof and shields along the wall
export function feastHall(k) {
  k.step(() => {
    k.box(2, 0.1, 1.16, darkStone, 0, 0, 0); k.box(1.82, 0.6, 0.9, '#6e4a30', 0, 0.1, 0);
    for (let i = 0; i < 9; i++) for (const z of SIDES) if (z < 0 || i !== 4) k.add(tube([[0, 0, 0], [0.006, 0.3, 0], [0, 0.62, 0]], [0.06, 0.055, 0.058], 7), i % 2 ? darkWood : bark, -0.88 + i * 0.22, 0.08, z * 0.47, thin);
    for (const x of SIDES) k.add(pulled(polygon([[-0.44, 0], [0.44, 0], [0, 0.98]]), 0.06).rotateY(PI / 2), bark, x * 0.89, 0.68, 0, thin);
  });
  k.step(() => { thatchedRoof(k, 2.02, 1.16, 1.56, '#7f9a4a', 0, 0.68, 0, { roll: darkWood }); for (const [x, t, side] of [[-0.7, 0.3, 1], [-0.25, 0.62, 1], [0.3, 0.28, 1], [0.72, 0.55, 1], [-0.45, 0.4, -1], [0.5, 0.5, -1]]) { const z = side * 0.78 * ((1 - t) ** 2 + 2 * (1 - t) * t * 0.42), y = 0.7 + 2 * (1 - t) * t * 0.84 + t * t * 1.16; tuft(k, x, z, 0.8, y - 0.02); k.add(orb(0.032), x > 0 ? white : gold, x + 0.05, y + 0.09, z + 0.02, { line: 0.3 }); } });
  // The boards of the gables cross at the top and end in a curl
  k.step(() => { for (const x of SIDES) for (const side of SIDES) { pole(k, [x * 1.06, 0.6, side * 0.82], [x * 1.06, 1.86, side * -0.07], 0.05, darkWood); k.add(tube([[x * 1.06, 1.84, side * -0.06], [x * 1.06, 2.08, side * -0.2], [x * 1.06, 2.24, side * -0.4], [x * 1.06, 2.15, side * -0.53], [x * 1.06, 2.05, side * -0.44]], [0.048, 0.05, 0.045, 0.036, 0.022], 8), darkWood, 0, 0, 0, thin); } });
  k.step(() => {
    k.box(0.36, 0.52, 0.04, '#3f2c20', 0, 0.1, 0.46, flat); for (const x of SIDES) k.box(0.07, 0.6, 0.08, wood, x * 0.21, 0.08, 0.5, thin); k.box(0.56, 0.08, 0.12, wood, 0, 0.64, 0.5, thin);
    for (const [i, x] of [-0.8, -0.44, 0.44, 0.8].entries()) { k.add(new CylinderGeometry(0.17, 0.17, 0.045, 20).rotateX(PI / 2), [red, gold, '#4a6fa5', red][i], x, 0.36, 0.56, { line: 0.7 }); k.add(new TorusGeometry(0.16, 0.018, 6, 20), metal, x, 0.36, 0.58, flat); k.box(0.3, 0.03, 0.012, pale, x, 0.345, 0.583, flat); k.box(0.03, 0.3, 0.012, pale, x, 0.21, 0.583, flat); k.add(orb(0.05, 1, 1, 0.7), metal, x, 0.36, 0.59, { line: 0.4 }); }
  });
  smoke(k, 0, 1.9, 0);
}
export function granary(k) { // on round stones, so the mice stay outside
  k.step(() => { for (const x of SIDES) for (const z of SIDES) { k.cyl(0.065, 0.1, 0.42, stone, x * 0.5, 0, z * 0.4, { seg: 9 }); turned(k, darkStone, [[0.1, 0], [0.19, 0.03], [0.17, 0.09], [0.05, 0.13]], x * 0.5, 0.4, z * 0.4, { seg: 14, line: 0.7 }); } }); k.step(() => k.box(1.36, 0.09, 1.12, wood, 0, 0.52, 0));
  k.step(() => k.box(1.14, 0.66, 0.88, '#c79a63', 0, 0.61, 0)); k.step(() => { for (let i = 1; i < 4; i++) { k.box(1.15, 0.018, 0.02, bark, 0, 0.61 + i * 0.165, 0.44, flat); for (const x of SIDES) k.box(0.02, 0.018, 0.88, bark, x * 0.57, 0.61 + i * 0.165, 0, flat); } for (const x of SIDES) for (const z of SIDES) k.box(0.09, 0.68, 0.09, darkWood, x * 0.56, 0.6, z * 0.43, thin); });
  k.step(() => { k.box(0.3, 0.42, 0.04, darkWood, 0, 0.62, 0.45, thin); for (const y of [0.72, 0.92]) k.box(0.31, 0.03, 0.02, dark, 0, y, 0.475, flat); }); k.step(() => thatchedRoof(k, 1.5, 0.75, 1.36, straw, 0, 1.27, 0)); k.step(() => ladder(k, 0, 0.74, 0.62));
  k.step(() => { for (const [x, z, s] of [[-0.52, 0.72, 1], [-0.76, 0.6, 0.85]]) { k.add(tube([[x, 0, z], [x, 0.14 * s, z], [x, 0.25 * s, z], [x, 0.31 * s, z]], [0.1 * s, 0.13 * s, 0.08 * s, 0.09 * s], 10), '#dccba6', 0, 0, 0, thin); k.add(new TorusGeometry(0.075 * s, 0.014, 5, 12), bark, x, 0.255 * s, z, { rx: PI / 2, line: 0 }); } });
}
export function standingStones(k) { // nobody knows why. He doesn't either.
  for (let i = 0; i < 3; i++) { const a = ((i * 2 + 0.5) / 6) * TAU; for (const side of SIDES) k.step(() => k.add(slab(0.37, 1.16 + (side > 0 ? 0.03 : 0), 0.29, i * 2 + side), i % 2 ? stone : '#aca79f', sin(a) * 0.78 + cos(a) * side * 0.36, 0, cos(a) * 0.78 - sin(a) * side * 0.36, { ry: a })); k.step(() => k.add(slab(1.16, 0.25, 0.34, i * 3 + 1), '#a09b94', sin(a) * 0.78, 1.14, cos(a) * 0.78, { ry: a })); }
  k.step(() => { k.add(slab(0.3, 0.62, 0.24, 9), darkStone, 0.1, 0.1, -0.05, { rz: 1.42, ry: 0.5 }); k.add(orb(0.13, 1.3, 0.25, 0.9), '#7fae5a', sin(0.52) * 0.8, 1.38, cos(0.52) * 0.78, flat); for (const [x, z] of [[-0.7, 0.75], [0.95, 0.1], [0.05, 0.42], [-0.95, -0.4]]) tuft(k, x, z, 1.1); });
}

// ---------- Fire, clay and metal ----------

export function kiln(k) {
  k.step(() => turned(k, darkStone, [[0.82, 0], [0.84, 0.07], [0.74, 0.14]], 0, 0, -0.1, { seg: 22 })); k.step(() => turned(k, redClay, [[0.72, 0.1], [0.74, 0.35], [0.62, 0.72], [0.38, 1.02], [0.2, 1.14]], 0, 0, -0.1)); k.step(() => { for (const [r, y] of [[0.748, 0.42], [0.62, 0.74]]) k.add(new TorusGeometry(r, 0.02, 6, 26), clay, 0, y, -0.1, { rx: PI / 2, line: 0.3 }); turned(k, clay, [[0.2, 1.1], [0.23, 1.16], [0.2, 1.24], [0.15, 1.22]], 0, 0, -0.1, { seg: 16, line: 0.7 }); });
  k.step(() => { k.add(pulled(archShape(0.5, 0.5), 0.3), clay, 0, 0.02, 0.57); opening(k, 0, 0.725, 0.34, 0.38, '#3a2a24', 0.03); for (const [x, h] of [[-0.07, 0.15], [0.01, 0.22], [0.08, 0.13]]) k.add(tube([[x, 0.04, 0.765], [x + 0.015, 0.04 + h * 0.5, 0.765], [x, 0.04 + h, 0.765]], [0.03, 0.036, 0.004], 7), ember, 0, 0, 0, { glow: 2, line: 0 }); });
  k.step(() => { k.box(0.62, 0.05, 0.24, wood, 0.86, 0.3, 0.42, { ry: -0.7, line: 0.6 }); for (const s of SIDES) k.box(0.06, 0.3, 0.2, bark, 0.86 + s * 0.17, 0, 0.42 + s * 0.15, { ry: -0.7, line: 0.5 }); for (const s of SIDES) k.add(tube([[0, 0, 0], [0, 0.06, 0], [0, 0.15, 0], [0, 0.2, 0]], [0.05, 0.085, 0.06, 0.065], 10), s > 0 ? '#d98d5f' : clay, 0.86 + s * 0.14, 0.35, 0.42 + s * 0.12, thin); });
  k.step(() => { jar(k, -0.78, 0.48, 1.5); jar(k, -0.52, 0.72, 1.1); for (let i = 0; i < 3; i++) k.add(new CylinderGeometry(0.045, 0.045, 0.34, 7).rotateX(PI / 2), wood, 0.3 + (i % 2) * 0.1, 0.05 + (i > 1 ? 0.08 : 0), 0.88, thin); }); smoke(k, 0, 1.3, -0.1);
}
export function bloomery(k) {
  k.step(() => { k.add(orb(0.95, 1, 0.07, 0.86), '#9a7a55', 0, 0.03, 0, thin); }); k.step(() => turned(k, clay, [[0.42, 0.04], [0.4, 0.3], [0.29, 0.7], [0.2, 1.12]], -0.34, 0, 0.02, { seg: 20 })); k.step(() => { turned(k, redClay, [[0.2, 1.08], [0.235, 1.13], [0.21, 1.2], [0.14, 1.17]], -0.34, 0, 0.02, { seg: 16, line: 0.7 }); for (const y of [0.4, 0.72]) k.add(new TorusGeometry(y < 0.5 ? 0.375 : 0.288, 0.018, 5, 20), redClay, -0.34, y, 0.02, { rx: PI / 2, line: 0 }); });
  k.step(() => { opening(k, -0.34, 0.415, 0.24, 0.25, '#3a2a24', 0.05); k.add(orb(0.085, 1, 0.7, 0.5), ember, -0.34, 0.11, 0.43, { glow: 2, line: 0 }); k.add(tube([[-0.34, 0.07, 0.44], [-0.32, 0.05, 0.6], [-0.26, 0.04, 0.74]], [0.04, 0.036, 0.05], 7), '#ff6a1f', 0, 0, 0, { glow: 2, line: 0.3 }); });
  k.step(() => { k.add(orb(0.2, 1.25, 0.5, 0.75), '#8a5235', 0.12, 0.19, 0.3, { ry: 0.5, line: 0.7 }); k.add(tube([[0.0, 0.17, 0.24], [-0.06, 0.15, 0.2], [-0.12, 0.14, 0.17]], [0.045, 0.03, 0.022], 7), dark, 0, 0, 0, thin); k.box(0.3, 0.03, 0.05, wood, 0.32, 0.25, 0.4, { ry: 0.5, line: 0.4 }); }); k.step(() => { k.cyl(0.17, 0.2, 0.3, bark, 0.62, 0, 0.36, { seg: 11 }); k.add(pulled(polygon([[-0.24, 0.13], [-0.1, 0.05], [-0.07, 0], [0.09, 0], [0.12, 0.05], [0.16, 0.13]]), 0.14, 0.012), '#5a616b', 0.62, 0.3, 0.36, { ry: -0.35, line: 0.7 }); });
  k.step(() => { for (const [x, y, z, r] of [[0.42, 0.1, -0.32, 0.17], [0.66, 0.09, -0.24, 0.14], [0.56, 0.2, -0.36, 0.13], [0.3, 0.07, -0.14, 0.09]]) k.add(slab(r * 1.8, r * 1.3, r * 1.6, x * 9), '#4b464a', x, y - 0.1, z, { ry: x * 5, line: 0.6 }); });
  k.step(() => { for (const [x, z, h] of [[-0.84, -0.56, 1.35], [0.88, -0.56, 1.35], [-0.84, 0.18, 1.68], [0.88, 0.18, 1.68]]) pole(k, [x, 0, z], [x, h, z], 0.045); }); k.step(() => { k.box(2.1, 0.07, 1.14, oldStraw, 0, 1.6, -0.24, { rx: -0.398, line: 0.7 }); for (const v of [-0.42, -0.08, 0.26]) k.add(tube([[-1.04, 1.7 + v * 0.42, -0.24 + v], [1.04, 1.7 + v * 0.42, -0.24 + v]], [0.02, 0.02], 5), bark, 0, 0, 0, flat); }); smoke(k, -0.34, 1.35, 0.35);
}
export function market(k) { // everything is for sale. Nobody is buying.
  const cloth = (z) => 1.36 - 0.16 * (z + 0.62) - 0.2 * (z + 0.62) ** 2;
  k.step(() => { for (const x of SIDES) { pole(k, [x * 0.74, 0, -0.52], [x * 0.74, 1.33, -0.52], 0.045); pole(k, [x * 0.74, 0, 0.56], [x * 0.74, 0.92, 0.56], 0.045); } }); k.step(() => { k.box(1.44, 0.38, 0.5, wood, 0, 0, 0.18); for (let i = 1; i < 6; i++) k.box(0.02, 0.36, 0.02, bark, -0.72 + i * 0.24, 0.01, 0.43, flat); k.box(1.54, 0.05, 0.6, bark, 0, 0.38, 0.18, { line: 0.6 }); });
  for (const [i, fruit] of ['#d9803a', '#c4503c', '#7fae4a'].entries()) k.step(() => { const x = -0.48 + i * 0.48; k.box(0.4, 0.1, 0.38, '#c99a5f', x, 0.45, 0.2, { rx: 0.22, line: 0.6 }); for (let j = 0; j < 7; j++) k.add(orb(0.068, 1, i === 2 ? 1.15 : 0.95, 1), j % 3 ? fruit : shade(fruit, 0.88), x - 0.12 + (j % 3) * 0.12 + (j > 5 ? 0.12 : 0), 0.57 + (j > 5 ? 0.05 : 0) - floor(j / 3) * 0.028, 0.1 + floor(j / 3) * 0.12 - (j > 5 ? 0.08 : 0), { line: 0.4 }); });
  k.step(() => { for (let i = 0; i < 7; i++) { const x = -0.9 + (i + 0.5) * (1.8 / 7), color = i % 2 ? white : red; k.add(sheet((a, b, out) => out.set(a, cloth(b), b), 2, 9, (u, v) => [x + (u - 0.5) * 0.257, 0.74 - v * 1.38, 0.012], true), color, 0, 0, 0, { line: 0.7 }); k.add(sheet((a, b, out) => out.set(-a, cloth(b), b), 2, 9, (u, v) => [-x - (u - 0.5) * -0.257, 0.74 - v * 1.38, 0.0], true), shade(color, 0.8), 0, 0, 0, flat); const flap = new Shape(); flap.moveTo(-0.128, 0); flap.lineTo(-0.128, -0.07); flap.absarc(0, -0.07, 0.128, PI, TAU, false); flap.lineTo(0.128, 0); k.add(pulled(flap, 0.02), color, x, cloth(0.74) + 0.01, 0.745, { line: 0.5 }); } });
  k.step(() => { k.add(tube([[0, 0, 0], [0, 0.1, 0], [0, 0.2, 0]], [0.13, 0.17, 0.18], 12), '#c9a05f', 0.98, 0, 0.5, { line: 0.7 }); for (const [x, z] of [[-0.06, 0], [0.07, 0.03], [0, -0.07], [0.01, 0.09]]) k.add(orb(0.075, 0.8, 0.8, 1.2), '#cf9350', 0.98 + x, 0.22, 0.5 + z, { line: 0.4 }); jar(k, -0.96, 0.52, 1.3); });
}
export function obelisk(k) {
  k.step(() => { k.box(1.2, 0.14, 1.2, '#cdb58a', 0, 0, 0); k.box(0.96, 0.12, 0.96, '#dcc79d', 0, 0.14, 0); }); k.step(() => k.box(0.72, 0.34, 0.72, '#cdb58a', 0, 0.26, 0)); k.step(() => k.box(0.8, 0.06, 0.8, '#e8d6b0', 0, 0.6, 0, thin));
  const wide = (y) => 0.29 - (y - 0.66) * 0.044; for (const [a, b] of [[0.66, 1.3], [1.3, 1.95], [1.95, 2.6]]) k.step(() => k.add(new CylinderGeometry(wide(b) * Math.SQRT2, wide(a) * Math.SQRT2, b - a, 4).rotateY(PI / 4), '#e3d0a6', 0, (a + b) / 2, 0)); k.step(() => k.add(new CylinderGeometry(0.001, wide(2.6) * Math.SQRT2 + 0.012, 0.36, 4).rotateY(PI / 4), gold, 0, 2.78, 0));
  // A dog, a fish, a sun, a wave: it is a shopping list
  k.step(() => { const cut = '#a8854f', on = (shape, y, x = 0) => k.add(shape, cut, x, y, wide(y) + 0.006, { rx: -0.044, line: 0 }); on(orb(0.075, 1, 1, 0.2), 2.34); for (let i = 0; i < 6; i++) on(orb(0.016, 1, 1, 0.5), 2.34 + sin(i * 1.047) * 0.11, cos(i * 1.047) * 0.11); on(orb(0.085, 1.2, 0.55, 0.2), 2.02, -0.02); on(orb(0.04, 0.6, 1.2, 0.3), 2.02, 0.1); for (const x of [-0.08, 0, 0.08]) on(tube([[-0.04, 0, 0], [0, 0.035, 0], [0.04, 0, 0]], [0.013, 0.013, 0.013], 4), 1.76, x); on(orb(0.07, 1.4, 0.7, 0.2), 1.46); on(orb(0.045, 1, 1, 0.3), 1.52, 0.1); for (const x of [-0.06, 0.05]) on(orb(0.04, 0.4, 1.2, 0.3), 1.4, x); on(orb(0.06, 0.5, 1.5, 0.2), 1.08, -0.08); on(orb(0.06, 0.5, 1.5, 0.2), 1.08, 0.08); on(orb(0.045, 1, 1, 0.2), 0.88); });
}
export function roundhouse(k) {
  for (const [y, r] of [[0.1, 0.84], [0.29, 0.81]]) k.step(() => around(17, r, (x, z, a, i) => { if (cos(a) < 0.94) k.add(orb(0.135, 1.14, 0.82, 0.8), (i * 5 + y * 20) % 3 < 1 ? darkStone : (i % 2 ? stone : '#a5a099'), x, y, z, { ry: a, line: 0.5 }); }, y > 0.2 ? 0.18 : 0)); k.step(() => turned(k, clay, [[0.78, 0.02], [0.79, 0.4], [0.76, 0.62]], 0, 0, 0, { soft: false, line: 0.6 }));
  k.step(() => { k.box(0.38, 0.6, 0.18, '#4a3527', 0, 0, 0.72, flat); for (const x of SIDES) pole(k, [x * 0.26, 0, 0.94], [x * 0.24, 0.74, 0.9], 0.05); pole(k, [-0.34, 0.74, 0.9], [0.34, 0.74, 0.9], 0.045, wood); }); k.step(() => roundThatch(k, 1.1, 1.2, oldStraw, 0.58, { layers: 4 }));
  k.step(() => { k.add(orb(0.17, 0.95, 1, 0.3), red, -0.6, 0.36, 0.77, { ry: -0.65, line: 0.7 }); k.add(orb(0.055, 1, 1, 0.6), gold, -0.635, 0.36, 0.815, { line: 0.4 }); tuft(k, 0.72, 0.86); }); smoke(k, 0, 1.95, 0);
}

// ---------- Rome ----------

export function villa(k) {
  k.step(() => k.box(1.86, 0.1, 1.6, pale, 0, 0, 0)); k.step(() => k.box(1.6, 0.66, 0.56, plaster, 0, 0.1, -0.42)); k.step(() => { for (const x of SIDES) k.box(0.46, 0.58, 0.8, plaster, x * 0.57, 0.1, 0.2); }); k.step(() => { k.box(1.62, 0.12, 0.58, '#b5523c', 0, 0.1, -0.42, flat); for (const x of SIDES) { k.box(0.48, 0.12, 0.82, '#b5523c', x * 0.57, 0.1, 0.2, flat); opening(k, x * 0.57, 0.605, 0.18, 0.3, glassy, 0.28); sidePane(k, x * 0.8, 0.34, 0.2, 0.14, 0.2, '#b5523c'); } });
  k.step(() => { for (const x of [-0.27, -0.09, 0.09, 0.27]) { k.cyl(0.036, 0.042, 0.52, white, x, 0.13, 0.0, { seg: 9, line: 0.5 }); k.box(0.1, 0.03, 0.1, pale, x, 0.65, 0.0, flat); } k.box(0.7, 0.07, 0.2, white, 0, 0.68, -0.03, thin); opening(k, 0, -0.14, 0.24, 0.46, darkWood, 0.1); }); k.step(() => tiledRoof(k, 1.8, 0.36, 0.86, tiles, 0, 0.77, -0.42)); k.step(() => { for (const x of SIDES) tiledRoof(k, 0.98, 0.28, 0.66, tiles, x * 0.57, 0.69, 0.22, { ry: PI / 2, rows: 4 }); });
  k.step(() => { k.box(0.52, 0.06, 0.62, white, 0, 0.1, 0.44, thin); k.box(0.42, 0.03, 0.52, water, 0, 0.14, 0.44, flat); }); k.step(() => { for (const x of SIDES) { k.cyl(0.08, 0.06, 0.12, redClay, x * 0.42, 0.1, 0.72, { seg: 10, line: 0.5 }); k.add(tube([[x * 0.42, 0.2, 0.72], [x * 0.42, 0.42, 0.72], [x * 0.42, 0.68, 0.72]], [0.075, 0.085, 0.01], 9), darkLeaf, 0, 0, 0, thin); } });
}
const glassy = '#5c5048';
export function aqueduct(k) { // it brings water from the well next to it
  const wide = 2.46;
  const tier = (y, h, count, gap, d, color) => { const s = new Shape(), step = wide / count, r = (step - gap) / 2; s.moveTo(-wide / 2, 0); for (let i = 0; i < count; i++) { const x = -wide / 2 + step * (i + 0.5), top = h - 0.12 - r; s.lineTo(x - r, 0); s.lineTo(x - r, top); s.absarc(x, top, r, PI, 0, true); s.lineTo(x + r, 0); } s.lineTo(wide / 2, 0); s.lineTo(wide / 2, h); s.lineTo(-wide / 2, h); return k.add(pulled(s, d), color, 0, y, 0); };
  k.step(() => tier(0, 1.02, 2, 0.3, 0.46, sand)); k.step(() => k.box(wide + 0.06, 0.07, 0.54, pale, 0, 1.02, 0, thin)); k.step(() => tier(1.09, 0.72, 4, 0.2, 0.38, '#d0c3a4')); k.step(() => k.box(wide + 0.06, 0.06, 0.46, pale, 0, 1.81, 0, thin));
  k.step(() => { for (const z of SIDES) k.box(wide, 0.14, 0.08, sand, 0, 1.87, z * 0.16, { line: 0.7 }); k.box(wide, 0.05, 0.26, water, 0, 1.88, 0, flat); }); k.step(() => { for (const [x, y] of [[-1.05, 0.3], [-1.1, 0.62], [0.04, 0.24], [-0.05, 0.55], [0.03, 0.82], [1.08, 0.42], [1.14, 0.75], [-0.6, 1.4], [0.02, 1.5], [0.63, 1.3]]) k.box(0.13, 0.055, 0.012, darkSand, x, y, (y > 1 ? 0.19 : 0.23) + 0.004, flat); tuft(k, -0.9, 0.4); tuft(k, 1.0, 0.36, 1.2); });
}
export function colosseum(k) { // built for fifty thousand. Attendance: one.
  k.step(() => { k.cyl(0.52, 0.52, 0.05, '#dcbf90', 0, 0, 0, { seg: 26, line: 0 }); turned(k, '#cbbf9f', [[0.52, 0], [0.52, 0.16], [0.6, 0.16], [0.6, 0.29], [0.68, 0.29], [0.68, 0.42], [0.76, 0.42], [0.76, 0.55], [0.86, 0.55]].reverse(), 0, 0, 0, { seg: 32, soft: false, line: 0 }); for (const [r, y] of [[0.6, 0.165], [0.68, 0.295], [0.76, 0.425], [0.86, 0.5]]) k.add(new TorusGeometry(r, 0.014, 4, 36), '#a3967a', 0, y, 0, { rx: PI / 2, line: 0 }); });
  const ring = (y0, y1, r) => turned(k, sand, [[r, y0], [r - 0.015, y1], [r - 0.16, y1], [r - 0.16, y0]], 0, 0, 0, { seg: 40, soft: false }), rim = (y, r, options) => turned(k, pale, [[r - 0.02, y - 0.03], [r + 0.035, y - 0.02], [r + 0.035, y + 0.03], [r - 0.02, y + 0.035]], 0, 0, 0, { seg: 40, soft: false, line: 0.4, ...options }), holes = (y, r, from = 0, count = 20, all = 20) => { for (let i = 0; i < count; i++) { const a = from + ((i + 0.5) / all) * TAU; k.add(pulled(archShape(0.17, 0.3), 0.03), '#5c4c40', sin(a) * r, y, cos(a) * r, { ry: a, line: 0 }); } };
  k.step(() => ring(0, 0.46, 1.06)); k.step(() => { holes(0.05, 1.055); rim(0.46, 1.055); }); k.step(() => ring(0.48, 0.92, 1.05)); k.step(() => { holes(0.54, 1.042); rim(0.92, 1.04); });
  // The famous half that is still standing. He built it like that.
  const from = PI * 0.52, long = PI * 1.1; k.step(() => { turned(k, sand, [[1.035, 0.94], [1.02, 1.4], [0.89, 1.4], [0.89, 0.94]], 0, 0, 0, { seg: 26, soft: false, from, long }); for (const [i, h] of [0.32, 0.2, 0.1].entries()) for (const end of [0, 1]) { const a = end ? from + long + 0.03 + i * 0.13 : from - 0.03 - i * 0.13; k.box(0.17, i ? h : 0.46, 0.15, i % 2 ? darkSand : sand, sin(a) * 0.96, 0.94, cos(a) * 0.96, { ry: a, line: 0.7 }); } }); k.step(() => { holes(1.0, 1.024, from + 0.03, 10, 19); turned(k, pale, [[0.98, 1.38], [1.06, 1.39], [1.06, 1.45], [0.98, 1.45]], 0, 0, 0, { seg: 26, soft: false, from, long, line: 0.4 }); });
}

// ---------- The village ----------

export function barn(k) {
  const front = polygon([[-0.68, 0], [0.68, 0], [0.68, 0.68], [0.46, 1.1], [0, 1.36], [-0.46, 1.1], [-0.68, 0.68]]);
  k.step(() => k.box(1.86, 0.08, 1.46, darkStone, 0, 0, 0)); k.step(() => k.add(pulled(front, 1.5).rotateY(PI / 2), '#a9443a', 0, 0.08, 0)); k.step(() => { for (let i = 0; i < 9; i++) k.box(0.016, 0.64, 0.014, '#87332c', -0.68 + i * 0.17, 0.1, 0.684, flat); for (let i = 1; i < 8; i++) k.box(0.014, 0.62, 0.016, '#87332c', 0.755, 0.1, -0.68 + i * 0.17, flat); for (const x of SIDES) k.box(0.06, 0.66, 0.05, white, x * 0.74, 0.08, 0.675, thin); });
  k.step(() => { for (const s of SIDES) { const low = atan2(0.42, 0.22), high = atan2(0.26, 0.46); k.box(1.72, 0.06, 0.56, '#6a5548', 0, 0.9, s * 0.62, { rx: s * low, line: 0.8 }); k.box(1.72, 0.06, 0.58, '#77604f', 0, 1.29, s * 0.24, { rx: s * high, line: 0.8 }); for (const t of [-0.17, 0.02, 0.2]) { k.box(1.73, 0.012, 0.025, '#54443a', 0, 0.955 - t * sin(low), s * (0.65 + t * cos(low)), { rx: s * low, line: 0 }); k.box(1.73, 0.012, 0.025, '#5f4c40', 0, 1.35 - t * sin(high), s * (0.265 + t * cos(high)), { rx: s * high, line: 0 }); } } k.add(new CylinderGeometry(0.04, 0.04, 1.76, 8).rotateZ(PI / 2), '#54443a', 0, 1.46, 0, thin); });
  k.step(() => { for (const s of SIDES) { const x = s * 0.2; k.box(0.37, 0.52, 0.04, '#8f3830', x, 0.08, 0.69, { line: 0.5 }); for (const y of [0.1, 0.55]) k.box(0.35, 0.035, 0.03, white, x, y, 0.71, flat); for (const dx of [-0.165, 0.165]) k.box(0.035, 0.48, 0.03, white, x + dx, 0.1, 0.71, flat); for (const rz of SIDES) k.add(pulled(polygon([[-0.27, -0.015], [0.27, -0.015], [0.27, 0.015], [-0.27, 0.015]]), 0.02), white, x, 0.34, 0.72, { rz: rz * 0.92, line: 0 }); } });
  k.step(() => { for (const [x, z, ry] of [[-0.62, 0.98, 0.3], [-0.98, 0.8, 1.2]]) { k.add(new CylinderGeometry(0.2, 0.2, 0.3, 16).rotateZ(PI / 2), straw, x, 0.2, z, { ry, line: 0.7 }); for (const r of [0.13, 0.065]) for (const s of SIDES) k.add(new TorusGeometry(r, 0.012, 4, 14).rotateY(PI / 2).translate(s * 0.151, 0, 0), darkStraw, x, 0.2, z, { ry, line: 0 }); } }); k.step(() => { k.add(orb(0.04), gold, 0.3, 1.88, 0, thin); k.cyl(0.012, 0.012, 0.4, dark, 0.3, 1.48, 0, { seg: 5, line: 0.3 }); k.box(0.26, 0.025, 0.02, dark, 0.3, 1.72, 0, { line: 0.3 }); });
}
export function inn(k) { // the soup of the day is yesterday's
  k.step(() => k.box(1.72, 0.08, 1.4, darkStone, 0, 0, 0)); k.step(() => k.box(1.4, 0.6, 1, stone, 0, 0.08, -0.08)); k.step(() => { for (const [x, y] of [[-0.6, 0.2], [-0.56, 0.46], [0.6, 0.3], [0.56, 0.54], [-0.14, 0.58], [0.2, 0.6]]) k.box(0.13, 0.07, 0.015, '#a29d94', x, y, 0.422, flat); door(k, 0, 0.42, 0.28, 0.48, '#6b4226', 0.08); for (const x of SIDES) pane(k, x * 0.42, 0.28, 0.42, 0.22, 0.2, darkWood); });
  k.step(() => { k.box(1.6, 0.56, 1.2, plaster, 0, 0.7, -0.08); k.box(1.64, 0.08, 1.24, darkWood, 0, 0.66, -0.08, thin); }); k.step(() => { for (const x of [-0.76, -0.27, 0.27, 0.76]) k.box(0.075, 0.54, 0.03, darkWood, x, 0.72, 0.525, flat); k.box(1.6, 0.07, 0.03, darkWood, 0, 1.2, 0.525, flat); for (const s of SIDES) { for (const z of [-0.64, -0.08, 0.48]) k.box(0.03, 0.54, 0.075, darkWood, s * 0.805, 0.72, z, flat); k.add(pulled(polygon([[-0.3, -0.03], [0.3, -0.03], [0.3, 0.03], [-0.3, 0.03]]), 0.03), darkWood, s * 0.515, 0.96, 0.525, { rz: s * 0.85, line: 0 }); } pane(k, 0, 0.88, 0.52, 0.3, 0.24, darkWood); for (const s of SIDES) sidePane(k, s * 0.805, 0.88, 0.2, 0.2, 0.22, darkWood); });
  k.step(() => tiledRoof(k, 1.82, 0.74, 1.5, '#94583c', 0, 1.26, -0.08)); k.step(() => chimney(k, -0.45, 1.6, -0.3, 0.62, stone));
  k.step(() => { pole(k, [0.8, 1.12, 0.5], [0.86, 1.14, 0.95], 0.022, dark); for (const z of [0.72, 0.9]) k.box(0.01, 0.12, 0.012, dark, 0.84, 1.01, z, flat); k.add(new CylinderGeometry(0.17, 0.17, 0.05, 16).rotateZ(PI / 2), wood, 0.85, 0.86, 0.81, { line: 0.7 }); k.cyl(0.055, 0.05, 0.13, gold, 0.88, 0.79, 0.81, { seg: 9, line: 0.3 }); k.add(orb(0.062, 0.9, 0.55, 1), white, 0.885, 0.93, 0.81, flat); }); k.step(() => { barrel(k, 0.62, 0.6, 0.08, 1); barrel(k, 0.86, 0.45, 0.05, 0.85); k.box(0.5, 0.035, 0.14, wood, -0.5, 0.2, 0.64, thin); for (const s of SIDES) k.box(0.04, 0.13, 0.12, bark, -0.5 + s * 0.19, 0.08, 0.64, flat); });
}
export function cottage(k, r) {
  const roof = [straw, tiles, '#5f8f9e'][floor(r() * 3)], paint = shade(roof === straw ? '#5f8f9e' : straw, 0.9);
  k.step(() => { k.box(1.62, 0.08, 1.36, darkStone, 0, 0, 0); }); k.step(() => { k.box(1.36, 0.2, 1.02, stone, 0, 0.08, -0.06, { line: 0.7 }); k.box(1.32, 0.52, 0.98, plaster, 0, 0.28, -0.06); }); k.step(() => { for (const x of SIDES) for (const z of [-0.54, 0.42]) k.box(0.09, 0.54, 0.09, darkWood, x * 0.645, 0.27, z, thin); k.box(1.3, 0.06, 0.03, darkWood, 0, 0.73, 0.44, flat); });
  k.step(() => door(k, 0, 0.435, 0.27, 0.5, shade(paint, 0.8), 0.08)); k.step(() => { for (const x of SIDES) { pane(k, x * 0.41, 0.4, 0.435, 0.19, 0.22); for (const s of SIDES) k.box(0.075, 0.27, 0.025, paint, x * 0.41 + s * 0.175, 0.375, 0.445, { line: 0.4 }); k.box(0.3, 0.06, 0.08, bark, x * 0.41, 0.3, 0.49, { line: 0.4 }); for (const [i, dx] of [-0.1, -0.03, 0.04, 0.11].entries()) k.add(orb(0.034), ['#d9584a', gold, white][i % 3], x * 0.41 + dx, 0.385, 0.5, { line: 0.3 }); sidePane(k, x * 0.665, 0.4, -0.1, 0.18, 0.2); } });
  k.step(() => (roof === straw ? thatchedRoof(k, 1.62, 0.78, 1.42, roof, 0, 0.84, -0.06) : tiledRoof(k, 1.56, 0.72, 1.36, roof, 0, 0.8, -0.06))); k.step(() => chimney(k, 0.42, 1.2, -0.22, 0.55, stone));
  k.step(() => { bush(k, -0.68, 0.56, 0.11); bush(k, 0.7, 0.55, 0.12); for (const z of [0.58, 0.76]) k.add(orb(0.1, 1.2, 0.22, 0.8), pale, z * 0.1 - 0.05, 0.08, z, thin); });
}
export function windmill(k) {
  k.step(() => turned(k, stone, [[0.78, 0], [0.76, 0.18], [0.7, 0.34]], 0, 0, 0, { seg: 8, soft: false })); for (const [a, b, c, d] of [[0.68, 0.32, 0.59, 0.95], [0.59, 0.95, 0.5, 1.6], [0.5, 1.6, 0.44, 2.02]]) k.step(() => turned(k, plaster, [[a, b], [c, d]], 0, 0, 0, { seg: 8, soft: false, line: 0.8 }));
  k.step(() => { k.cyl(0.84, 0.84, 0.05, wood, 0, 0.72, 0, { seg: 16, line: 0.7 }); around(12, 0.8, (x, z) => k.box(0.03, 0.18, 0.03, darkWood, x, 0.77, z, flat)); k.add(new TorusGeometry(0.8, 0.018, 5, 24), darkWood, 0, 0.95, 0, { rx: PI / 2, line: 0.3 }); }); k.step(() => { k.add(pulled(archShape(0.32, 0.5), 0.05), darkWood, 0, 0, 0.72, { line: 0.6 }); for (const [y, z] of [[1.12, 0.53], [1.52, 0.475]]) pane(k, 0, y, z, 0.14, 0.2, white); });
  k.step(() => turned(k, '#8a4a3a', [[0.5, 2.0], [0.49, 2.1], [0.4, 2.32], [0.2, 2.48], [0, 2.52]], 0, 0, 0, { seg: 18 })); k.step(() => { k.add(orb(0.05), gold, 0, 2.56, 0, thin); k.add(new CylinderGeometry(0.055, 0.055, 0.36, 9).rotateX(PI / 2), darkWood, 0, 2.14, 0.52, thin); });
  k.move((p) => { p.add(orb(0.1), darkWood, 0, 0, 0.06); for (let i = 0; i < 4; i++) { const on = (shape, color, options) => p.add(shape.rotateZ((i * PI) / 2), color, 0, 0, 0, options); on(tube([[0, 0.05, 0], [0, 0.7, 0], [0, 1.32, 0]], [0.034, 0.028, 0.018], 6), darkWood, thin); on(new ExtrudeGeometry(polygon([[0.03, 0.32], [0.3, 0.3], [0.32, 1.28], [0.03, 1.28]]), { depth: 0.012, bevelEnabled: false }), white, { line: 0.6 }); for (let j = 0; j < 5; j++) on(new ExtrudeGeometry(polygon([[-0.05, 0.38 + j * 0.2], [0.32, 0.38 + j * 0.2], [0.32, 0.4 + j * 0.2], [-0.05, 0.4 + j * 0.2]]), { depth: 0.03, bevelEnabled: false }), wood, flat); } }, 0, 2.14, 0.72, (o, t) => { o.rotation.z = -t * 0.6; });
}
export function chapel(k) {
  k.step(() => k.box(1.6, 0.08, 1.86, stone, 0.02, 0, -0.06)); k.step(() => k.box(0.9, 0.74, 1.5, '#e9e2d0', 0.2, 0.08, -0.12)); k.step(() => { k.add(pulled(polygon([[-0.45, 0], [0.45, 0], [0, 0.66]]), 1.5), '#e9e2d0', 0.2, 0.82, -0.12, { line: 0.6 }); }); k.step(() => tiledRoof(k, 1.62, 0.7, 1.08, slate, 0.2, 0.81, -0.12, { ry: PI / 2 }));
  k.step(() => { for (const z of [-0.6, -0.12, 0.36]) { k.add(pulled(polygon([[0, 0], [0.16, 0], [0.1, 0.55], [0, 0.66]]), 0.1), stone, 0.65, 0.08, z + 0.0, { line: 0.6 }); } for (const z of [-0.36, 0.12]) { k.add(pulled(archShape(0.19, 0.46), 0.03).rotateY(PI / 2), white, 0.655, 0.24, z, thin); k.add(pulled(archShape(0.12, 0.38), 0.04).rotateY(PI / 2), '#8ec3dd', 0.66, 0.27, z, { glow: 1, line: 0 }); } });
  k.step(() => { k.add(pulled(archShape(0.4, 0.6), 0.06), stone, 0.24, 0.08, 0.635, thin); k.add(pulled(archShape(0.28, 0.5), 0.05), darkWood, 0.24, 0.08, 0.66, flat); k.cyl(0.19, 0.19, 0.04, stone, 0.24, 0.98, 0.625, { seg: 20, rx: PI / 2, line: 0.6 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; k.add(orb(0.055, 1, 1, 0.25), i % 2 ? '#d9705c' : '#5fa8c9', 0.24 + sin(a) * 0.095, 0.98 + cos(a) * 0.095, 0.668, { glow: 1, line: 0 }); } k.add(orb(0.045, 1, 1, 0.3), lamp, 0.24, 0.98, 0.67, { glow: 1, line: 0 }); });
  k.step(() => { k.box(0.6, 1.15, 0.6, '#e9e2d0', -0.46, 0.08, 0.36); k.box(0.65, 0.06, 0.65, stone, -0.46, 1.23, 0.36, thin); }); k.step(() => { for (const x of SIDES) for (const z of SIDES) k.box(0.13, 0.46, 0.13, '#e9e2d0', -0.46 + x * 0.225, 1.29, 0.36 + z * 0.225, thin); k.add(tube([[0, 0, 0], [0, 0.06, 0], [0, 0.17, 0], [0, 0.24, 0]], [0.14, 0.12, 0.08, 0.03], 12), gold, -0.46, 1.36, 0.36, thin); k.box(0.65, 0.06, 0.65, stone, -0.46, 1.75, 0.36, thin); });
  k.step(() => { k.add(new CylinderGeometry(0.012, 0.47, 1.2, 4).rotateY(PI / 4), slate, -0.46, 2.41, 0.36); k.cyl(0.012, 0.012, 0.26, dark, -0.46, 2.98, 0.36, { seg: 5, line: 0.3 }); k.add(orb(0.07, 1.3, 0.7, 0.3), gold, -0.46, 3.22, 0.36, { line: 0.4 }); k.add(tube([[-0.38, 3.24, 0.36], [-0.34, 3.32, 0.36], [-0.32, 3.34, 0.36]], [0.03, 0.028, 0.02], 5), gold, 0, 0, 0, { line: 0.3 }); }); k.step(() => { k.add(pulled(archShape(0.13, 0.34), 0.03), '#5c4c40', -0.46, 0.62, 0.665, flat); bush(k, -0.68, 0.78, 0.11); bush(k, 0.62, 0.78, 0.1); });
}
