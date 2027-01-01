// Things that deserve better than a few boxes: boats, cars, fish, flames, and what else he leaves lying around
import { CircleGeometry, CylinderGeometry, ExtrudeGeometry, BufferGeometry, Float32BufferAttribute, Shape, SphereGeometry, TorusGeometry } from './three.module.js';
import { eye, shell } from './creatures.js';
import { orb as smoothOrb, roughOrb as orb, roughTube as tube, sheet, spot, stroke, tube as smoothTube } from './sculpt.js';
import { skin } from './props.js';
import { crown } from './village.js';

const { sin, cos, PI, abs, max, sqrt } = Math;
const INK = '#2a1a1f', white = '#f7f5ee', gold = '#f2b632', red = '#d9483b', steel = '#8d99a6', dark = '#3c4152', wood = '#a8703f', darkWood = '#7a4b2a', glass = '#a8d8ea', neon = '#3ff0e0', scales = '#7fa8c4';
const SIDES = [-1, 1];
const flat = { line: 0 }, thin = { line: 0.55 };

// A shape with a bit of thickness and soft edges, standing on y, its middle at z
export const cutout = (shape, depth, soft) => new ExtrudeGeometry(shape, { depth: depth - soft * 2, bevelEnabled: true, bevelThickness: soft, bevelSize: soft, bevelOffset: -soft, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, soft - depth / 2);
export const outline = (list) => { const s = new Shape(); s.moveTo(...list[0]); for (const each of list.slice(1)) if (each.length === 2) s.lineTo(...each); else s.quadraticCurveTo(...each); return s; };

// ---------- Cars. They look at +x ----------

export function car(k, color, { x = 0, y = 0, z = 0, ry = 0, s = 0.68, bus = false } = {}) {
  const put = (shape, tone, a, b, c, options) => k.add(shape.translate(a * s, b * s, c * s).rotateY(ry), tone, x, y, z, options);
  const scaled = (list) => list.map((each) => each.map((v) => v * s));
  const wide = 0.52 * s, long = bus ? 0.8 : 0.5;
  if (bus) {
    put(cutout(outline(scaled([[-0.8, 0.1], [0.78, 0.1], [0.8, 0.1, 0.8, 0.14], [0.8, 0.62], [0.8, 0.7, 0.7, 0.7], [-0.7, 0.7], [-0.8, 0.7, -0.8, 0.6]])), wide, 0.03 * s), color, 0, 0, 0, { line: 0.8 });
    put(cutout(outline(scaled([[-0.72, 0.38], [0.81, 0.38], [0.81, 0.6], [-0.72, 0.6]])), wide + 0.02 * s, 0.01), glass, 0, 0, 0, { glow: 1, line: 0 });
  } else {
    put(cutout(outline(scaled([[-0.48, 0.1], [0.48, 0.1], [0.53, 0.1, 0.53, 0.16], [0.52, 0.24], [0.5, 0.3, 0.4, 0.31], [-0.44, 0.33], [-0.53, 0.32, -0.53, 0.24], [-0.53, 0.14], [-0.53, 0.1, -0.48, 0.1]])), wide, 0.04 * s), color, 0, 0, 0, { line: 0.8 });
    put(cutout(outline(scaled([[-0.36, 0.3], [0.24, 0.3], [0.1, 0.5], [-0.28, 0.5]])), wide * 0.84, 0.03 * s), glass, 0, 0, 0, { line: 0.6 });
    put(orb(0.24 * s, 1, 0.2, 0.9), color, -0.09, 0.515, 0, { line: 0.6 });
  }
  for (const a of SIDES) {
    for (const c of SIDES) { put(new CylinderGeometry(0.105 * s, 0.105 * s, 0.1 * s, 16).rotateX(PI / 2), INK, a * long * 0.62, 0.105, c * 0.225, thin); put(new CylinderGeometry(0.05 * s, 0.05 * s, 0.11 * s, 10).rotateX(PI / 2), white, a * long * 0.62, 0.105, c * 0.226, flat); }
    put(orb(0.045 * s, 0.6, 1, 1), '#fff3c4', long + 0.02, 0.22, a * 0.16, { glow: 1, line: 0.3 }); put(orb(0.035 * s, 0.6, 1, 1), red, -long - 0.02, 0.23, a * 0.17, flat);
  }
}

// ---------- Boats. They sail towards +x ----------

function hull(long, wide, high) {
  const position = [], index = [], ends = 14, across = 10;
  for (let j = 0; j <= ends; j++) {
    const t = j / ends, w = (wide / 2) * (t < 0.55 ? 0.72 + 0.28 * sin((t / 0.55) * PI / 2) : sqrt(Math.max(0, 1 - ((t - 0.55) / 0.45) ** 2))) + 0.004;
    const top = high * (1 + 0.45 * Math.max(0, t - 0.5) ** 2 * 4 * 0.6 + 0.12 * (1 - t) ** 3), x = (t - 0.5) * long, keel = high * 0.35 * Math.max(0, t - 0.6) ** 2 * 6;
    for (let i = 0; i <= across; i++) {
      const a = (i / across) * PI, rise = 1 - sin(a) ** 0.7;
      position.push(x - (t > 0.8 ? (1 - rise) * (t - 0.8) * long * 0.4 : 0), keel + (top - keel) * rise, cos(a) * w);
      if (i && j) { const here = j * (across + 1) + i, below = here - across - 1; index.push(below - 1, below, here, below - 1, here, here - 1); }
    }
  }
  for (let i = 1; i < across; i++) index.push(0, i + 1, i); // the flat end at the back
  const deck = []; for (let j = 0; j <= ends; j++) { const a = j * (across + 1) * 3, b = a + across * 3; deck.push(position[a] , position[a + 1] - high * 0.12, position[a + 2] * 0.98, position[b], position[b + 1] - high * 0.12, position[b + 2] * 0.98); }
  const planks = []; for (let j = 1; j <= ends; j++) { const n = j * 2; planks.push(n - 2, n + 1, n - 1, n - 2, n, n + 1); }
  return [[position, index], [deck, planks]].map(([points, order]) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(points, 3)); g.setIndex(order); g.computeVertexNormals(); return g; });
}
function boat(k, y, long, wide, high, color, floor, rail) {
  const [side, deck] = hull(long, wide, high);
  k.add(side, color, 0, y, 0); k.add(deck, floor, 0, y, 0, flat);
  const edge = []; for (let j = 0; j <= 6; j++) edge.push(j / 6);
  const points = side.attributes.position; // it has been moved to its place by now
  for (const end of [0, 10]) k.add(tube(edge.map((t) => { const n = Math.round(t * 14) * 11 + end; return [points.getX(n), points.getY(n), points.getZ(n)]; }), edge.map(() => high * 0.075), 8), rail, 0, 0, 0, { line: 0.6 });
}
// Wind blows into it from behind
function sail(k, color, x, y, w, h, belly = 0.22) {
  const s = new Shape(); s.moveTo(-w / 2, 0); s.quadraticCurveTo(0, belly * 2, w / 2, 0); s.quadraticCurveTo(0, belly * 2 - 0.09, -w / 2, 0);
  k.add(new ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 9 }).rotateX(-PI / 2).rotateY(-PI / 2), color, x, y, 0, { line: 0.8 });
  k.add(tube([[x, y + h, -w * 0.55], [x, y + h, 0], [x, y + h, w * 0.55]], [0.025, 0.035, 0.025], 8), darkWood, 0, 0, 0, thin);
}
const flag = (k, x, y, size, color) => k.add(tube([[x, y, 0], [x - size * 0.4, y + 0.03, 0.03], [x - size, y - 0.02, -0.02]], [size * 0.3, size * 0.28, size * 0.2], 8, 0.12), color, 0, 0, 0, thin);

export function ship(k) {
  k.step(() => { for (const x of [-0.55, 0.45]) { k.box(0.16, 0.3, 0.95, darkWood, x, 0, 0); for (const z of SIDES) k.box(0.12, 0.62, 0.1, darkWood, x, 0, z * 0.48); } });
  k.step(() => boat(k, 0.26, 2.15, 0.86, 0.6, wood, '#d9a866', darkWood));
  k.step(() => { k.box(0.52, 0.3, 0.6, '#b97f4c', -0.72, 0.8, 0); k.box(0.6, 0.06, 0.68, darkWood, -0.72, 1.1, 0, thin); for (const z of SIDES) k.box(0.14, 0.13, 0.02, '#ffe08a', -0.72, 0.9, z * 0.305, { glow: 1, line: 0.4 }); });
  k.step(() => k.add(tube([[0.95, 0.98, 0], [1.25, 1.12, 0], [1.5, 1.24, 0]], [0.05, 0.04, 0.03], 8), darkWood));
  k.cyl(0.045, 0.065, 2.1, darkWood, 0.1, 0.75, 0, { seg: 12 });
  k.step(() => sail(k, white, 0.12, 1.12, 1.15, 0.78)); k.step(() => sail(k, white, 0.12, 2.02, 0.85, 0.5, 0.17));
  k.step(() => { k.add(orb(0.06), gold, 0.1, 2.88, 0, thin); flag(k, 0.08, 2.76, 0.42, red); });
}
export function sailingBoat(k, color) {
  boat(k, -0.06, 1.35, 0.52, 0.36, wood, '#d9a866', darkWood);
  k.cyl(0.028, 0.036, 1.05, darkWood, 0.05, 0.2, 0, { seg: 10 }); sail(k, color, 0.07, 0.42, 0.78, 0.66, 0.15); flag(k, 0.04, 1.22, 0.24, red);
}
export function canalBoat(k, color) {
  boat(k, -0.05, 0.95, 0.36, 0.2, white, '#d9a866', color);
  k.add(cutout(outline([[-0.26, 0], [0.16, 0], [0.1, 0.17], [-0.24, 0.17]]), 0.25, 0.015), glass, -0.04, 0.12, 0, { glow: 1, line: 0.6 }); k.add(orb(0.22, 1, 0.12, 0.72), color, -0.11, 0.3, 0, { line: 0.6 });
}

// ---------- Fish and food ----------

// Nose up. length 1 before it is made smaller. lies: on its side, on a plate
const fishSkin = (a, b, out) => {
  const y = sin(b), deep = 0.205 * max(0, 1 - y * y) ** 0.62 * (1 + 0.32 * y) + 0.03 * max(0, -y) ** 3;
  return out.set(sin(a) * deep, 0.05 + y * 0.45, cos(a) * deep * 0.58);
};
function swimmer(k, x, y, z, s, { lies = false, color = scales } = {}) {
  const fin = '#5b87a6';
  const put = (shape, tone, options) => { shape.scale(s, s, s); if (lies) shape.rotateZ(PI / 2).rotateX(-PI / 2); k.add(shape, tone, x, y, z, options); };
  put(cutout(outline([[0.02, -0.34], [0.12, -0.42, 0.25, -0.62], [0.1, -0.6, 0, -0.51], [-0.1, -0.6, -0.25, -0.62], [-0.12, -0.42, -0.02, -0.34]]), 0.05, 0.015), fin, thin);
  put(cutout(outline([[0.13, 0.26], [0.32, 0.2, 0.31, -0.08], [0.2, -0.08, 0.1, -0.14]]), 0.045, 0.012), fin, thin);
  put(cutout(outline([[-0.13, 0.0], [-0.24, -0.04, -0.25, -0.17], [-0.15, -0.16, -0.09, -0.14]]), 0.04, 0.01), fin, thin);
  put(skin(fishSkin, 28, 22), color);
  put(sheet(fishSkin, 14, 16, (u, v) => [-PI / 2 + (u - 0.5) * 1.7, (v - 0.5) * 2.7, 0.004], true), '#e6eee9', flat); // his belly
  for (const side of SIDES) {
    const cheek = side > 0 ? 0 : PI;
    put(spot(fishSkin, cheek + side * 0.12, 0.72, 0.42, 0.13, 0.008), white, flat); put(spot(fishSkin, cheek + side * 0.12, 0.74, 0.25, 0.08, 0.013), INK, flat); put(spot(fishSkin, cheek + side * 0.02, 0.775, 0.08, 0.027, 0.017), '#ffffff', { line: 0, glow: 2 });
    put(stroke(fishSkin, [[cheek - 0.75, 0.36], [cheek, 0.24], [cheek + 0.75, 0.36]], 0.05, 0.008), fin, flat); // gills
    put(orb(0.075, 0.6, 1.1, 0.3).rotateZ(-0.5).rotateX(side * 0.35).translate(-0.02, 0.02, side * 0.125), fin, thin);
  }
}
export function fish(k) { swimmer(k, 0, -0.26, 0, 0.68); }
export function mealFish(k) { k.cyl(0.36, 0.26, 0.05, white, 0, 0, 0, { seg: 32 }); swimmer(k, -0.05, 0.09, 0.03, 0.68, { lies: true }); k.add(orb(0.06, 1, 0.5, 1), '#ffd84a', 0.17, 0.08, 0.2, thin); }
export function dryingRack(k) {
  k.step(() => { for (const x of SIDES) { for (const lean of SIDES) k.cyl(0.04, 0.05, 1.12, wood, x * 0.72, 0, lean * 0.18, { rx: -lean * 0.16, seg: 10 }); } });
  k.step(() => k.add(tube([[-0.88, 1.03, 0], [0, 1.0, 0], [0.88, 1.03, 0]], [0.045, 0.05, 0.045], 10), darkWood));
  for (const x of [-0.45, 0, 0.45]) k.step(() => { swimmer(k, x, 0.56, 0, 0.66, { rz: PI }); k.add(tube([[x - 0.03, 1.0, 0.05], [x, 0.9, 0.02], [x + 0.03, 1.0, -0.05]], [0.014, 0.016, 0.014], 6), '#e8d2a4', 0, 0, 0, flat); });
}

// ---------- Fire ----------

const tongue = (k, s, color, x, z, options) => k.add(tube([[0, 0.02, 0], [0, 0.2, 0], [0.05, 0.5, 0], [-0.04, 0.78, 0], [0.03, 1, 0]].map((each) => each.map((v) => v * s)), [0.13, 0.32, 0.22, 0.09, 0.008].map((v) => v * s), 14), color, x, 0, z, { glow: 2, ...options });
export function campfire(k) {
  for (const part of [0, 1]) k.step(() => { for (let i = part; i < 9; i += 2) { const a = (i / 9) * PI * 2; k.add(orb(0.13 + (i % 3) * 0.012, 1.1, 0.8, 0.95), i % 2 ? '#8b8580' : '#6d6863', sin(a) * 0.42, 0.08, cos(a) * 0.42, { ry: a }); } });
  for (const ry of [0, 1.05, 2.1]) k.step(() => { k.add(tube([[-0.34, 0.07, 0], [0, 0.17, 0], [0.34, 0.07, 0]], [0.055, 0.06, 0.055], 10), darkWood, 0, 0, 0, { ry }); });
  k.move((p) => { tongue(p, 0.72, '#ff8a2a', 0, 0); for (const a of [0.6, 2.8, 4.9]) tongue(p, 0.42, '#ff8a2a', sin(a) * 0.15, cos(a) * 0.15, { ry: a }); for (const a of [0, 2.1, 4.2]) tongue(p, 0.46, '#ffd84a', sin(a) * 0.2, cos(a) * 0.2, { line: 0, ry: a }); }, 0, 0.12, 0, (object, time) => {
    object.scale.set(1 + sin(time * 9) * 0.07, 1 + sin(time * 13) * 0.12, 1); object.rotation.y = time * 1.5;
  });
}

// ---------- Faces he carved ----------

export function totem(k) {
  const [bear, frog, eagle] = ['#c2553d', '#70ae4f', '#4f86ad'];
  const log = (y, h, color) => { k.add(tube([[0, y, 0], [0, y + 0.06, 0], [0, y + h - 0.06, 0], [0, y + h, 0]], [0.31, 0.345, 0.345, 0.3], 24), color); };
  k.step(() => { // A bear
    log(0, 0.62, bear); k.add(orb(0.15, 1.2, 0.85, 0.8), '#f0cfa0', 0, 0.22, 0.31, thin); k.add(orb(0.05, 1.3, 0.9, 0.7), INK, 0, 0.29, 0.42, flat);
    for (const x of SIDES) { k.add(orb(0.11, 1, 1, 0.6), bear, x * 0.31, 0.56, 0.05); eye(k, x * 0.14, 0.43, 0.32, 0.042, { a: x * 0.4, ball: white }); }
  });
  k.step(() => { // A frog
    log(0.62, 0.5, frog); for (const x of SIDES) { k.add(orb(0.115), frog, x * 0.17, 1.06, 0.24); eye(k, x * 0.17, 1.08, 0.32, 0.045, { a: x * 0.2, ball: white }); }
    k.add(tube([[-0.24, 0.86, 0.27], [0, 0.79, 0.36], [0.24, 0.86, 0.27]], [0.014, 0.024, 0.014], 6), INK, 0, 0, 0, flat);
  });
  k.step(() => { // And somebody with a beak
    log(1.12, 0.6, eagle); k.add(tube([[0, 1.42, 0.3], [0, 1.41, 0.46], [0, 1.3, 0.53]], [0.1, 0.075, 0.012], 14), gold); for (const x of SIDES) { eye(k, x * 0.15, 1.53, 0.315, 0.045, { a: x * 0.4, ball: white }); k.add(tube([[x * 0.08, 1.69, 0.35], [x * 0.2, 1.69, 0.31], [x * 0.3, 1.64, 0.2]], [0.03, 0.04, 0.02], 8), '#355f80', 0, 0, 0, thin); }
  });
  k.step(() => { for (const x of SIDES) for (const [i, color] of [red, white, eagle].entries()) k.add(tube([[x * 0.28, 1.34 - i * 0.02, -0.02], [x * 0.6, 1.44 - i * 0.13, -0.02], [x * (0.95 - i * 0.12), 1.4 - i * 0.17, -0.02]], [0.06, 0.085, 0.045], 12, 0.6), color, 0, 0, -i * 0.02, { line: 0.7 }); });
}
export function robot(k) {
  const yellow = '#ffd25e', cream = '#fff0c4';
  k.step(() => { k.cyl(0.72, 0.78, 0.14, dark, 0, 0, 0, { seg: 30 }); k.cyl(0.73, 0.73, 0.03, gold, 0, 0.14, 0, { seg: 30, line: 0 }); });
  k.step(() => { for (const x of SIDES) { k.add(tube([[x * 0.25, 1.1, 0], [x * 0.27, 0.7, 0], [x * 0.27, 0.35, 0]], [0.1, 0.1, 0.12], 16), steel); k.add(orb(0.22, 0.95, 0.65, 1.25), dark, x * 0.28, 0.27, 0.07); } });
  k.step(() => { shell(k, 0.98, 0.88, 0.66, 0.2, yellow, 1.04); });
  k.step(() => { k.add(new CylinderGeometry(0.2, 0.2, 0.06, 24), cream, 0, 1.5, 0.34, { rx: PI / 2, line: 0.6 }); k.add(heartShape(0.115, 0.05), red, 0, 1.5, 0.385, { glow: 1, line: 0.3 }); });
  k.step(() => { for (const x of SIDES) { k.add(orb(0.15), dark, x * 0.55, 1.74, 0); k.add(tube(x < 0 ? [[-0.58, 1.7, 0], [-0.72, 1.4, 0.03], [-0.7, 1.12, 0.12]] : [[0.58, 1.72, 0], [0.8, 1.86, 0.06], [0.84, 2.2, 0.1]], [0.09, 0.085, 0.085], 14), steel); k.add(orb(0.15), yellow, x < 0 ? -0.7 : 0.85, x < 0 ? 1.03 : 2.3, 0.12); } });
  k.step(() => { k.cyl(0.14, 0.14, 0.12, dark, 0, 1.92, 0, { seg: 18 }); shell(k, 0.82, 0.58, 0.6, 0.2, cream, 2.0); shell(k, 0.62, 0.36, 0.1, 0.05, dark, 2.11, { line: 0.4 }, 0.28); });
  k.step(() => { for (const x of SIDES) k.add(orb(0.075, 1, 1.25, 0.4), neon, x * 0.15, 2.32, 0.335, { glow: 2, line: 0 }); k.add(tube([[-0.08, 2.2, 0.335], [0, 2.17, 0.34], [0.08, 2.2, 0.335]], [0.012, 0.018, 0.012], 6), neon, 0, 0, 0, { glow: 2, line: 0 }); k.add(tube([[0, 2.55, 0], [0.02, 2.7, 0], [0, 2.82, 0]], [0.025, 0.02, 0.02], 8), dark); k.add(orb(0.085), red, 0, 2.88, 0, { glow: 2, line: 0.7 }); });
}

// ---------- Small things ----------

export function heartShape(r, depth) {
  const s = new Shape(); s.moveTo(0, -r); s.bezierCurveTo(-r * 0.5, -r * 0.55, -r * 1.15, -r * 0.1, -r * 1.05, r * 0.4); s.bezierCurveTo(-r * 0.95, r * 0.95, -r * 0.2, r * 1.0, 0, r * 0.45); s.bezierCurveTo(r * 0.2, r * 1.0, r * 0.95, r * 0.95, r * 1.05, r * 0.4); s.bezierCurveTo(r * 1.15, -r * 0.1, r * 0.5, -r * 0.55, 0, -r);
  return cutout(s, depth, Math.min(depth * 0.4, r * 0.2));
}
export function heart(k) { k.add(heartShape(0.18, 0.13), '#ff4f5e'); k.add(orb(0.03, 1, 1.5, 0.5), '#ffffff', -0.1, 0.07, 0.065, { rz: -0.5, line: 0, glow: 1 }); }
export function heartTree(k) { // somebody has been busy with the scissors
  k.step(() => { k.add(tube([[0, 0, 0], [0.02, 0.35, 0], [0, 0.85, 0]], [0.13, 0.08, 0.07], 12), darkWood); for (const a of [0.4, 2.4, 4.5]) k.add(tube([[0, 0.08, 0], [sin(a) * 0.16, 0.035, cos(a) * 0.16], [sin(a) * 0.27, 0, cos(a) * 0.27]], [0.06, 0.045, 0.02], 7), darkWood, 0, 0, 0, thin); });
  k.step(() => { k.add(heartShape(0.62, 0.5), '#4d8c47', 0, 1.3, 0); });
  k.step(() => { // leaves that stick out, and roses
    const inside = (x, y) => (x * x + y * y - 1) ** 3 - x * x * y ** 3 < 0;
    for (const side of SIDES) for (let i = 1; i < 90; i++) {
      const d = sqrt(i / 90) * 1.25, x = sin(i * 2.4) * d, y = cos(i * 2.4) * d; if (!inside(x, y)) continue;
      const X = x * 0.53, Y = 1.32 + y * 0.52 + 0.02, Z = side * 0.33;
      if (i % 6) k.add(orb(0.075, 1.2, 0.8, 0.45), i % 3 ? '#5f9c45' : '#7cb852', X, Y, Z, { rz: i, line: 0.35 });
      else { k.add(orb(0.058, 1, 1, 0.8), '#cf4a3a', X, Y, side * 0.35, { line: 0.5 }); k.add(orb(0.026), '#e98a74', X + 0.008, Y + 0.01, side * 0.392, flat); }
    }
  });
}
export function boot(k) {
  const leather = '#8a5a36';
  k.add(tube([[0, 0.02, -0.02], [0, -0.12, -0.02], [0, -0.27, -0.01], [0, -0.34, 0.08], [0, -0.35, 0.2], [0, -0.355, 0.27]], [0.125, 0.115, 0.115, 0.115, 0.115, 0.06], 16), leather); k.add(orb(0.13, 1, 0.3, 1), INK, 0, 0.045, -0.02, flat);
  k.add(orb(0.23, 0.62, 0.16, 1.12), '#4b3024', 0, -0.45, 0.08, thin); for (const y of [-0.16, -0.23]) k.add(tube([[-0.06, y, 0.09], [0, y - 0.01, 0.105], [0.06, y, 0.09]], [0.011, 0.012, 0.011], 6), '#f0e0c0', 0, 0, 0, flat);
  k.add(orb(0.05, 1, 1, 0.5), '#ffdcc2', 0.03, -0.33, 0.315, thin); // a hole, where a toe used to be
}
export function umbrella(k) {
  for (let i = 0; i < 8; i++) k.add(new SphereGeometry(0.8, 4, 6, (i / 8) * PI * 2, PI / 4, 0, 1.18).scale(1, 0.72, 1), i % 2 ? white : red, 0.1, 0.42, 0, thin);
  k.add(new CircleGeometry(0.735, 24).rotateX(PI / 2), '#8f2f26', 0.1, 0.66, 0, flat); k.add(orb(0.045, 1, 1.5, 1), dark, 0.1, 1.02, 0, thin);
  k.add(tube([[0.1, 0.7, 0.03], [0.24, 0.1, 0.08], [0.32, -0.45, 0.1], [0.36, -0.56, 0.12], [0.42, -0.5, 0.14]], [0.022, 0.022, 0.026, 0.03, 0.026], 8), darkWood, 0, 0, 0, thin);
}
// Three rings full of air, a duck, a towel and some shade
export function paddlingPool(k) {
  for (const [y, color] of [[0.07, '#4f8fc0'], [0.19, white], [0.31, red]]) k.add(new TorusGeometry(0.56, 0.075, 10, 30).rotateX(PI / 2), color, 0.1, y, 0.05, { line: 0.7 });
  k.add(new CylinderGeometry(0.52, 0.52, 0.02, 30), '#6cc7ea', 0.1, 0.27, 0.05, flat);
  for (const r of [0.2, 0.36]) k.add(new TorusGeometry(r, 0.007, 4, 28).rotateX(PI / 2), '#c9eaf5', 0.14, 0.282, 0.02, flat);
  k.add(tube([[-0.68, 0, -0.5], [-0.66, 0.8, -0.48], [-0.62, 1.62, -0.44]], [0.028, 0.026, 0.024], 8), '#e9e2d2', 0, 0, 0, thin); k.add(orb(0.13, 1.2, 0.5, 1.2), '#d8c08a', -0.68, 0.03, -0.5, thin);
  for (let i = 0; i < 8; i++) k.add(new SphereGeometry(0.74, 4, 6, (i / 8) * PI * 2, PI / 4, 0, 1.18).scale(1, 0.62, 1).rotateZ(-0.16), i % 2 ? white : red, -0.56, 1.2, -0.42, { line: 0.7 });
  k.add(new CircleGeometry(0.68, 24).rotateX(PI / 2).rotateZ(-0.16), '#8f2f26', -0.53, 1.38, -0.42, flat); k.add(orb(0.05), gold, -0.48, 1.68, -0.42, thin);
  k.add(cutout(outline([[-0.17, -0.34], [0.17, -0.34], [0.17, 0.34], [-0.17, 0.34]]), 0.03, 0.01).rotateX(-PI / 2), '#f2c45a', -0.66, 0.03, 0.42, { ry: 0.3, line: 0.5 }); for (const z of [-0.2, 0, 0.2]) k.box(0.33, 0.006, 0.06, white, -0.66 + z * sin(0.3), 0.045, 0.42 + z * cos(0.3), { ry: 0.3, line: 0 });
  k.move((p) => {
    p.add(orb(0.13, 0.85, 0.68, 1.15), gold, 0, 0.02, 0, { line: 0.6 }); p.add(tube([[0, 0.05, -0.1], [0, 0.1, -0.17], [0, 0.15, -0.19]], [0.05, 0.035, 0.008], 7), gold, 0, 0, 0, { line: 0.5 }); p.add(orb(0.085), gold, 0, 0.16, 0.08, { line: 0.6 });
    p.add(orb(0.04, 1.1, 0.45, 1), '#e8792b', 0, 0.145, 0.165, { line: 0.4 }); for (const x of SIDES) { p.add(orb(0.015), INK, x * 0.045, 0.185, 0.148, flat); p.add(orb(0.07, 0.4, 0.6, 1), '#e0a326', x * 0.105, 0.04, -0.01, { line: 0.4 }); }
  }, 0, 0.3, 0, (o, t) => { o.position.set(0.1 + sin(t * 0.5) * 0.3, 0.3 + sin(t * 2) * 0.012, 0.05 + cos(t * 0.5) * 0.3); o.rotation.set(0, t * 0.5 + PI / 2, sin(t * 2.3) * 0.07); });
}
export function drone(k) {
  k.add(orb(0.32, 1.1, 0.5, 0.9), '#eef1f4', 0, 0.12, 0); k.add(orb(0.3, 1.1, 0.3, 0.88), dark, 0, 0.02, 0, thin); k.add(orb(0.1, 1, 1, 0.6), INK, 0, 0.1, 0.27, thin); k.add(orb(0.055, 1, 1, 0.5), neon, 0, 0.1, 0.32, { glow: 2, line: 0 });
  for (const x of SIDES) { k.add(tube([[x * 0.2, 0.1, 0], [x * 0.5, 0.16, 0], [x * 0.75, 0.14, 0]], [0.06, 0.045, 0.05], 10), steel); k.cyl(0.06, 0.075, 0.18, dark, x * 0.75, 0.13, 0, { seg: 14 }); k.add(tube([[x * 0.2, 0, 0], [x * 0.27, -0.2, 0], [x * 0.24, -0.38, 0]], [0.025, 0.024, 0.024], 8), steel, 0, 0, 0, thin); }
}
export function droneBlade(k) { for (const x of SIDES) k.add(orb(0.22, 1, 0.07, 0.22), white, x * 0.22, 0.02, 0, { line: 0.4 }); k.add(orb(0.04), dark, 0, 0.03, 0, thin); }
export function biplane(k) {
  const yellow = '#ffd25e';
  k.add(tube([[0, 0.05, -0.62], [0, 0.03, -0.35], [0, 0, 0], [0, 0, 0.3], [0, 0, 0.4]], [0.03, 0.09, 0.15, 0.155, 0.1], 18), red); k.add(orb(0.09, 1, 0.8, 1), glass, 0, 0.16, 0.06, thin); k.add(orb(0.05), white, 0, 0, 0.46, thin);
  for (const y of [-0.09, 0.27]) k.add(orb(0.6, 1, 0.045, 0.26), yellow, 0, y, 0.13, { line: 0.8 }); for (const x of SIDES) { for (const z of [0.06, 0.2]) k.cyl(0.013, 0.013, 0.35, darkWood, x * 0.36, -0.09, z, { seg: 6, line: 0.4 }); k.add(new CylinderGeometry(0.07, 0.07, 0.045, 14).rotateZ(PI / 2), INK, x * 0.14, -0.24, 0.2, thin); k.add(tube([[x * 0.08, -0.1, 0.18], [x * 0.13, -0.24, 0.2]], [0.014, 0.014], 6), darkWood, 0, 0, 0, flat); }
  k.add(orb(0.24, 1, 0.07, 0.32), yellow, 0, 0.06, -0.54, thin); k.add(orb(0.13, 0.12, 1.05, 0.6), red, 0, 0.16, -0.56, thin); k.add(orb(0.3, 1, 0.09, 0.05), darkWood, 0, 0, 0.44, { rz: 0.5, line: 0.4 });
}
// One goose of the ring, at a place and looking a way. There are twenty-four of them, so it has to be a simple goose.
export function goose(k, x, z, a) {
  const put = (points, radii, round, color, line = 0.7) => k.add(tube(points, radii, round).rotateY(a), color, x, 0, z, { line });
  put([[0, 0.5, -0.38], [0, 0.42, -0.22], [0, 0.36, 0], [0, 0.42, 0.16], [0, 0.7, 0.2], [0, 0.95, 0.2], [0, 1.04, 0.22]], [0.02, 0.14, 0.23, 0.17, 0.07, 0.075, 0.09], 12, white);
  put([[0, 0.99, 0.26], [0, 0.97, 0.36], [0, 0.95, 0.41]], [0.05, 0.04, 0.015], 8, '#f08a3c', 0.5);
  for (const side of SIDES) { put([[side * 0.09, 0.2, 0], [side * 0.09, 0.03, 0.01], [side * 0.09, 0.02, 0.1]], [0.025, 0.025, 0.035], 6, '#f08a3c', 0.4); k.add(orb(0.017).translate(side * 0.075, 1.03, 0.27).rotateY(a), INK, x, 0, z, flat); }
}

// ---------- For the big moments of the first and the last ages (see moments.js) ----------

export function iceSnow(k) { for (const [x, z, r] of [[-0.5, -0.95, 0.42], [0.45, -1.0, 0.4], [-0.6, -0.2, 0.32], [0.62, 0.95, 0.26]]) k.add(orb(r, 1.2, 0.3, 1.1), white, x, 0.02, z, { line: 0.7 }); for (const [x, z, h] of [[-0.6, 1.35, 0.34], [-0.15, 1.42, 0.22], [0.45, 1.38, 0.4], [0.85, 0.6, 0.3], [0.86, -0.3, 0.24]]) k.cyl(0.075, 0.005, h, '#d8f1fb', x, -h, z, { seg: 7, line: 0.5 }); }
// He is in there. You can see his eyes. Three pieces, one for every bite.
const layer = (k, r, tall, y, turn, color) => { k.add(skin(crown(r, turn, tall), 30, 16).scale(1, 1, 1.12), color, 0, y, 0); for (let i = 0; i < 7; i++) { const a = i * 0.9 + turn; k.add(orb(0.1, 0.55, 1.2, 0.3), i % 2 ? '#5f9c45' : '#7cb852', sin(a) * r * 0.97, y + sin(i * 2.3) * r * tall * 0.45, cos(a) * r * 1.08, { ry: a, rx: -0.5, rz: sin(i * 5) * 0.5, line: 0.5 }); } };
export function bushLow(k) { layer(k, 0.98, 0.5, 0.4, 1, '#4c8c46'); }
export function bushMid(k) { layer(k, 1.02, 0.56, 0.95, 2.6, '#5f9c45'); }
export function bushTop(k) {
  layer(k, 0.95, 0.72, 1.5, 4.1, '#4c8c46');
  for (const x of SIDES) eye(k, x * 0.18, 1.5, 1.06, 0.1, { ball: white });
  k.add(tube([[0.1, 2.08, 0], [0.16, 2.32, 0], [0.13, 2.5, 0]], [0.03, 0.025, 0.02], 6), darkWood, 0, 0, 0, thin); k.add(orb(0.12, 1.2, 0.35, 0.7), '#8bc45e', 0.25, 2.5, 0, thin);
}
export function crow(k) {
  const coal = '#3b3947', wing = '#4c4a5b', on = { line: 0.7 };
  k.add(smoothTube([[0, 0.17, -0.2], [0, 0.18, -0.12], [0, 0.21, 0.03], [0, 0.32, 0.11], [0, 0.4, 0.14]], [0.05, 0.11, 0.145, 0.12, 0.1], 26, 1, { closed: true }), coal, 0, 0, 0, on); k.add(smoothOrb(0.125, 1, 0.98, 1), coal, 0, 0.43, 0.145, on);
  for (const x of [-1, 0, 1]) k.add(tube([[x * 0.03, 0.18, -0.14], [x * 0.05, 0.17, -0.3], [x * 0.075, 0.15, -0.44]], [0.04, 0.05, 0.022], 9, 0.4), x ? wing : coal, 0, x ? 0 : 0.015, 0, thin);
  for (const [x, z] of [[0, 0.13], [-0.03, 0.11], [0.03, 0.11]]) k.add(tube([[x, 0.53, z], [x * 1.5, 0.585, z - 0.03], [x * 2, 0.6, z - 0.09]], [0.026, 0.02, 0.004], 8), coal, 0, 0, 0, { line: 0.4 });
  k.add(smoothTube([[0, 0.425, 0.24], [0, 0.415, 0.33], [0, 0.365, 0.41]], [0.05, 0.036, 0.006], 14), gold, 0, 0, 0, thin);
  for (const x of SIDES) {
    eye(k, x * 0.07, 0.46, 0.235, 0.027, { a: x * 0.5, ball: white }); k.add(smoothOrb(0.15, 0.32, 0.62, 1.12).rotateX(-0.42), wing, x * 0.135, 0.235, -0.05, { ry: -x * 0.12, ...thin });
    k.add(tube([[x * 0.06, 0.12, 0.02], [x * 0.065, 0.06, 0.02], [x * 0.065, 0.015, 0.03]], [0.018, 0.013, 0.014], 6), gold, 0, 0, 0, { line: 0.35 }); for (const a of [-0.5, 0, 0.5]) k.add(tube([[x * 0.065, 0.015, 0.03], [x * 0.065 + sin(a) * 0.05, 0.014, 0.03 + cos(a) * 0.05], [x * 0.065 + sin(a) * 0.09, 0.01, 0.03 + cos(a) * 0.09]], [0.013, 0.011, 0.005], 5), gold, 0, 0, 0, { line: 0.3 });
  }
}
// He was supposed to be the scary one
export function braveScarecrow(k) {
  const straw = '#e8c65a';
  k.cyl(0.06, 0.07, 0.9, darkWood, 0, 0, 0); k.add(tube([[-0.98, 1.3, 0], [0, 1.34, 0], [0.98, 1.3, 0]], [0.05, 0.055, 0.05], 8), darkWood);
  k.add(tube([[0, 0.72, 0], [0, 0.95, 0], [0, 1.25, 0], [0, 1.45, 0]], [0.36, 0.33, 0.3, 0.17], 18), red); k.add(tube([[-0.8, 1.3, 0], [-0.4, 1.33, 0], [0, 1.34, 0], [0.4, 1.33, 0], [0.8, 1.3, 0]], [0.13, 0.15, 0.17, 0.15, 0.13], 12), red);
  for (const x of SIDES) for (const t of [-0.35, 0, 0.35]) k.add(tube([[x * 0.8, 1.3, 0], [x * 0.95, 1.28 + t * 0.2, t * 0.15], [x * 1.08, 1.24 + t * 0.4, t * 0.3]], [0.03, 0.03, 0.008], 5), straw, 0, 0, 0, thin);
  k.box(0.2, 0.2, 0.03, gold, 0.1, 0.9, 0.325, thin);
  k.add(orb(0.32, 1, 0.98, 0.95), '#e9cf9a', 0, 1.74, 0); for (const x of SIDES) eye(k, x * 0.12, 1.79, 0.27, 0.06, { ball: white }); k.add(orb(0.065, 1, 1.25, 0.5), INK, 0, 1.6, 0.285, flat);
  k.cyl(0.5, 0.54, 0.05, straw, 0, 1.97, 0, { seg: 18 }); k.cyl(0.05, 0.3, 0.42, straw, 0, 2.01, 0, { seg: 16 }); k.cyl(0.29, 0.315, 0.08, red, 0, 2.03, 0, { seg: 16, line: 0.4 });
}
export function huggingTree(k) {
  const bark = '#a8703f';
  k.add(tube([[0, 0.02, 0], [0, 0.25, 0], [0, 0.9, 0], [0, 1.6, 0], [0, 2.2, 0]], [0.6, 0.47, 0.42, 0.42, 0.46], 20), bark); for (const a of [0.7, 2.2, 3.9, 5.5]) k.add(tube([[0, 0.25, 0.25], [0, 0.12, 0.6], [0, 0.03, 0.9]], [0.16, 0.12, 0.04], 9).rotateY(a), bark);
  k.add(skin(crown(1.12, 1.4, 0.86), 36, 22), '#6fae4e', 0, 2.9, -0.12); for (const [x, y, z, r, turn] of [[-0.88, 2.5, 0.12, 0.56, 3], [0.9, 2.55, 0.1, 0.52, 5]]) k.add(skin(crown(r, turn, 0.85), 26, 15), '#5f9c45', x, y, z, thin);
  for (const x of SIDES) { eye(k, x * 0.17, 1.62, 0.41, 0.09, { ball: white }); k.add(orb(0.06, 1.2, 0.7, 0.4), '#c98a55', x * 0.28, 1.42, 0.35, { ry: x * 0.6, line: 0 }); }
  k.add(tube([[-0.15, 1.4, 0.41], [0, 1.3, 0.435], [0.15, 1.4, 0.41]], [0.015, 0.028, 0.015], 9), INK, 0, 0, 0, flat);
  for (const [x, y, a] of [[-0.12, 0.95, 0.1], [0.16, 0.7, -0.1], [0.02, 0.5, 0.05]]) k.add(tube([[x, y - 0.1, 0.43], [x + a * 0.3, y, 0.435], [x, y + 0.1, 0.425]], [0.008, 0.017, 0.008], 6), '#7a4b2a', 0, 0, 0, flat);
}
// Closed round somebody. moments.js opens it.
export function treeArm(k) {
  k.add(tube([[0, 0, 0], [0.42, -0.05, 0.25], [0.62, -0.2, 0.8], [0.4, -0.25, 1.3], [0.05, -0.25, 1.42]], [0.15, 0.13, 0.115, 0.1, 0.07], 10), '#a8703f');
  for (const [x, y, z, s] of [[0.08, -0.12, 1.42, 1], [0.0, -0.33, 1.42, 0.8]]) k.add(orb(0.13 * s, 1.2, 0.8, 0.5), '#6fae4e', x, y, z, thin);
}
export function telePod(k) {
  k.cyl(0.95, 1.05, 0.16, dark, 0, 0, 0, { seg: 26 }); k.cyl(0.6, 0.85, 1.15, white, 0, -1.15, 0, { seg: 24 }); k.cyl(0.78, 0.78, 0.03, neon, 0, 0.16, 0, { seg: 26, glow: 2, line: 0 });
  for (const x of SIDES) k.add(tube([[x * 0.92, 0.1, -0.2], [x * 1.02, 1.3, -0.25], [x * 0.85, 2.55, -0.15], [0, 2.95, -0.05]], [0.11, 0.09, 0.09, 0.1], 10), white);
  k.cyl(0.45, 0.7, 0.18, dark, 0, 2.72, 0, { seg: 24 }); k.cyl(0.6, 0.6, 0.03, neon, 0, 2.69, 0, { seg: 24, glow: 2, line: 0 }); k.add(orb(0.13), red, 0, 3.02, 0, { glow: 1, line: 0.6 });
}
export function teleFlash(k) { k.cyl(0.74, 0.74, 2.5, '#d9fffb', 0, 0, 0, { seg: 22, glow: 2, line: 0 }); }
export function gravitySwitch(k) {
  k.cyl(0.42, 0.52, 0.75, steel, 0, 0, 0, { seg: 20 }); k.cyl(0.24, 0.42, 1, dark, 0, -1, 0, { seg: 18 }); k.cyl(0.5, 0.5, 0.1, gold, 0, 0.75, 0, { seg: 22 });
  k.box(0.09, 0.3, 0.04, white, 0, 0.32, 0.5, flat); k.add(new CylinderGeometry(0.17, 0, 0.18, 3).rotateX(PI / 2).rotateZ(PI), white, 0, 0.26, 0.51, flat);
}
export function gravityButton(k) { k.add(orb(0.34, 1, 0.7, 1), red, 0, 0, 0); }
// For the album
export function frozenLunch(k) { k.add(new CylinderGeometry(1.2, 1.3, 1.5, 4).rotateY(PI / 4), '#a9e0f2', 0, 0.75, 0); k.add(new CylinderGeometry(1.0, 1.1, 0.02, 4).rotateY(PI / 4), white, 0, 1.51, 0, flat); for (const x of SIDES) { eye(k, x * 0.27, 0.95, 0.93, 0.13, { ball: white }); k.add(tube([[x * 0.3, 0.62, 0.92], [x * 0.5, 0.35, 1.05], [x * 0.36, 0.2, 1.25]], [0.09, 0.08, 0.02], 10), '#fff6e0', 0, 0, 0, thin); } k.add(tube([[0, 0.85, 0.92], [0, 0.5, 1.05], [0.05, 0.2, 1.12]], [0.12, 0.1, 0.07], 10), '#8a5231'); k.add(tube([[-0.5, 0.75, 0.94], [-0.4, 1.2, 0.86], [-0.2, 1.38, 0.82]], [0.02, 0.03, 0.02], 5), white, 0, 0, 0, flat); }
export function suspiciousBush(k) { bushLow(k); bushMid(k); bushTop(k); }
export function treeHug(k) { huggingTree(k); k.add(tube([[-0.35, 1.45, 0.1], [-0.6, 1.2, 0.5], [-0.2, 1.05, 0.75], [0, 1.05, 0.78]], [0.14, 0.12, 0.1, 0.07], 10), '#a8703f'); k.add(tube([[0.35, 1.3, 0.1], [0.6, 1.05, 0.5], [0.2, 0.9, 0.75], [0, 0.9, 0.78]], [0.14, 0.12, 0.1, 0.07], 10), '#a8703f'); }
export function gravityLever(k) { gravitySwitch(k); k.add(orb(0.34, 1, 0.7, 1), red, 0, 0.88, 0); }
