// What he eats, and a few things to eat it next to.
import { TorusGeometry } from './three.module.js';
import { roughOrb as orb, roughTube as tube, sheet } from './sculpt.js';
import { builder } from './homes.js';

const { sin, cos, PI, abs, max, sqrt } = Math;
const TAU = PI * 2, SIDES = [-1, 1];
const { turned, pole } = builder;
const china = '#f1ead8', bone = '#f5eedd', roast = '#b97038', darkWood = '#7a4b2a', wood = '#a8703f', dark = '#3c4152', gold = '#f2b632', leaf = '#70ae4f', darkLeaf = '#4d8c47', carrot = '#e58a3a';
const flat = { line: 0 }, thin = { line: 0.5 };
const plate = (k, color = china) => turned(k, color, [[0.14, -0.05], [0.2, -0.045], [0.34, 0.01], [0.33, 0.025], [0.2, -0.02], [0.001, -0.02]], 0, 0, 0, { seg: 26, soft: false });
const bowl = (k, color, soup) => { turned(k, color, [[0.13, -0.24], [0.15, -0.2], [0.26, -0.08], [0.32, 0.08], [0.29, 0.08], [0.27, 0.03], [0.001, 0.03]], 0, 0, 0, { seg: 26, soft: false }); k.cyl(0.28, 0.28, 0.02, soup, 0, 0.045, 0, { seg: 26, line: 0 }); };

export function mealMeat(k) { // the kind you only ever see in cartoons
  k.add(tube([[-0.46, 0.02, 0], [0.46, 0.02, 0]], [0.045, 0.045], 9), bone); for (const s of SIDES) for (const y of [-0.05, 0.05]) k.add(orb(0.068, 1, 1, 0.9), bone, s * 0.46, 0.02 + y, 0, { line: 0.8 });
  k.add(tube([[-0.29, 0.02, 0], [-0.2, 0.02, 0], [0, 0.03, 0], [0.2, 0.02, 0], [0.29, 0.02, 0]], [0.1, 0.2, 0.235, 0.2, 0.1], 18, 0.92, { closed: true }), '#a3563a'); for (const s of SIDES) k.add(new TorusGeometry(0.098, 0.026, 7, 18), '#d99a78', s * 0.285, 0.02, 0, { ry: PI / 2, line: 0.4 }); k.add(tube([[-0.13, 0.16, 0.13], [0, 0.185, 0.14], [0.11, 0.17, 0.13]], [0.012, 0.022, 0.01], 6), '#d58d6c', 0, 0, 0, flat);
}
export function mealRoast(k) {
  plate(k); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; k.add(orb(0.085, 1.2, 0.35, 0.8), i % 2 ? leaf : darkLeaf, sin(a) * 0.24, 0.0, cos(a) * 0.22, { ry: a, line: 0.4 }); }
  k.add(orb(0.215, 1.12, 0.82, 0.95), roast, 0, 0.13, 0); for (const s of SIDES) { k.add(tube([[s * 0.12, 0.13, 0.12], [s * 0.21, 0.18, 0.16], [s * 0.27, 0.25, 0.15]], [0.075, 0.08, 0.038], 11, 1, { closed: true }), '#c27a3f', 0, 0, 0, { line: 0.8 }); k.add(tube([[s * 0.265, 0.24, 0.15], [s * 0.3, 0.3, 0.145]], [0.024, 0.024], 7), bone, 0, 0, 0, thin); k.add(orb(0.034), bone, s * 0.305, 0.315, 0.145, thin); k.add(tube([[s * 0.2, 0.16, -0.06], [s * 0.255, 0.1, 0.0], [s * 0.21, 0.08, 0.07]], [0.05, 0.05, 0.025], 9), '#c27a3f', 0, 0, 0, { line: 0.6 }); } k.add(orb(0.05, 1.6, 0.4, 0.7), '#dc9b5c', -0.05, 0.295, 0.03, flat);
}
export function mealStew(k) { bowl(k, '#4d5866', '#8f5430'); for (const [x, z, c, r] of [[-0.11, 0.1, carrot, 0], [0.12, 0.08, carrot, 1], [0.0, -0.13, '#e9d08a', 0.5], [-0.15, -0.06, '#e9d08a', 1], [0.02, 0.03, '#7a4030', 0.3], [0.16, -0.08, '#7a4030', 1]]) k.add(orb(0.052, 1.1, 0.75, 1), c, x, 0.065, z, { ry: r, line: 0.4 }); for (const [x, z] of [[0.06, 0.16], [-0.04, -0.04], [0.09, -0.02]]) k.add(orb(0.02, 1.4, 0.4, 0.8), leaf, x, 0.07, z, flat); pole(k, [0.14, 0.05, 0.02], [0.34, 0.33, -0.06], 0.024, wood); }
export function mealSoup(k) { bowl(k, '#9c6a40', '#d9ae58'); k.add(sheet((a, b, out) => out.set(-a, 0.03 + sin(b * 3) * 0.01, b), 10, 6, (u, v) => [(u - 0.5) * 0.17, (v - 0.5) * 0.3, 0.05], true), '#c98a4b', 0.13, 0.09, 0, { rz: 0.75, line: 0.7 }); for (const [x, z] of [[-0.1, 0.07], [-0.04, -0.12], [-0.17, -0.04], [0.02, 0.15]]) k.add(orb(0.02, 1.3, 0.5, 0.9), leaf, x, 0.06, z, flat); k.add(tube([[-0.16, 0.06, 0.06], [-0.08, 0.06, 0.1], [0, 0.06, 0.05]], [0.008, 0.016, 0.006], 5), '#f4e3b0', 0, 0, 0, flat); }

export function mealBean(k) { plate(k); k.add(tube([[-0.05, 0.02, 0], [0, 0.028, 0.022], [0.05, 0.02, 0]], [0.034, 0.04, 0.034], 9, 1, { closed: true }), leaf, 0, 0, 0, { line: 0.6 }); k.add(orb(0.012, 1.6, 0.6, 0.6), '#a9d283', -0.015, 0.062, 0.018, flat); }
export function mealPill(k) { // half red, half white
  plate(k); for (const s of SIDES) k.add(tube([[0, 0.03, 0], [s * 0.05, 0.03, 0], [s * 0.1, 0.03, 0]], [0.05, 0.05, 0.044], 12, 1, { closed: true }), s > 0 ? '#f7f5ee' : '#d9483b', 0, 0, 0, { ry: 0.5, line: 0.8 });
  k.add(tube([[-0.09, 0.076, 0.012], [-0.03, 0.079, 0.012]], [0.007, 0.007], 5), '#f0a79c', 0, 0, 0, { ry: 0.5, line: 0 });
}
export function mealOrange(k) {
  turned(k, '#ec9238', [[0.001, -0.225], [0.05, -0.232], [0.15, -0.2], [0.225, -0.11], [0.25, 0], [0.225, 0.115], [0.14, 0.2], [0.05, 0.226], [0.001, 0.21]], 0, 0, 0, { seg: 26 });
  k.add(orb(0.028, 1, 0.7, 1), '#6b8f3a', 0, 0.222, 0, thin); k.add(tube([[0, 0.22, 0], [0.01, 0.27, 0]], [0.012, 0.01], 6), darkWood, 0, 0, 0, thin);
  k.add(sheet((a, b, out) => out.set(-a, 0.26 + sin(a * 12) * 0.03 - abs(b) * 0.25, b), 12, 4, (u, v) => [u * 0.2, (v - 0.5) * 0.13 * sin(u * PI), 0.01], true), leaf, 0, 0, 0, { ry: 3.5, line: 0.7 });
  for (const [a, h] of [[0.2, 0.05], [0.7, -0.03], [0.45, 0.12], [1.1, 0.08], [0.0, -0.08]]) k.add(orb(0.009), '#cf7722', sin(a) * 0.238, h, cos(a) * 0.238, flat);
}
export function mealBurger(k) {
  turned(k, roast, [[0.001, -0.2], [0.2, -0.2], [0.26, -0.17], [0.265, -0.12], [0.25, -0.1], [0.001, -0.1]], 0, 0, 0, { seg: 26 });
  k.add(sheet((a, r, out) => out.set(-sin(a) * r, -0.075 + sin(a * 9) * 0.022 * (r / 0.3), cos(a) * r), 45, 3, (u, v) => [u * TAU, 0.001 + v * 0.31, 0.01], true), leaf, 0, 0, 0, { line: 0.6 });
  turned(k, '#6b3f2a', [[0.001, -0.06], [0.24, -0.06], [0.272, -0.035], [0.272, 0.0], [0.24, 0.025], [0.001, 0.025]], 0, 0, 0, { seg: 26 });
  k.add(sheet((a, b, out) => { const over = max(0, max(abs(a), abs(b)) - 0.2) + max(0, Math.hypot(a, b) - 0.265); return out.set(-a, 0.04 - over * 1.1, b); }, 12, 12, (u, v) => [(u - 0.5) * 0.46, (v - 0.5) * 0.46, 0.008], true), gold, 0, 0, 0, { ry: 0.6, line: 0.6 });
  turned(k, '#c78946', [[0.001, 0.06], [0.25, 0.055], [0.278, 0.085], [0.27, 0.14], [0.21, 0.215], [0.11, 0.255], [0.001, 0.265]], 0, 0, 0, { seg: 26 });
  for (let i = 0; i < 12; i++) { const a = i * 2.4, d = 0.03 + sqrt(i / 12) * 0.18; k.add(orb(0.014, 0.8, 0.6, 1.4), '#f3e2b8', sin(a) * d, 0.27 - d * d * 1.05, cos(a) * d, { ry: a, line: 0 }); }
}
export function mealTray(k) { // 1955: dinner with walls
  const tin = '#aeb6bd', walls = '#c6ccd1'; k.box(0.7, 0.035, 0.48, tin, 0, -0.05, 0);
  for (const z of SIDES) k.box(0.7, 0.045, 0.025, walls, 0, -0.02, z * 0.228, { line: 0.6 }); for (const x of [-0.338, 0.0, 0.338]) k.box(0.025, 0.045, 0.45, walls, x, -0.02, 0, { line: 0.6 }); k.box(0.33, 0.045, 0.025, walls, 0.17, -0.02, 0.01, { line: 0.6 });
  for (const [z, turn] of [[-0.09, 0.1], [0.07, -0.06]]) { k.add(orb(0.1, 1.15, 0.38, 0.72), '#8a4f33', -0.17, 0.012, z, { ry: turn, line: 0.6 }); k.add(orb(0.06, 1.2, 0.3, 0.7), '#a96a45', -0.18, 0.038, z - 0.01, { ry: turn, line: 0 }); }
  k.add(orb(0.1, 1.2, 0.62, 0.85), '#f0e4bf', 0.17, 0.005, -0.1, { line: 0.6 }); k.add(orb(0.035, 1.1, 0.4, 1), '#f2c84a', 0.17, 0.066, -0.095, { line: 0.4 });
  for (let i = 0; i < 14; i++) { const a = i * 2.4, d = sqrt(i / 14) * 0.085; k.add(orb(0.026), i % 4 ? leaf : carrot, 0.17 + sin(a) * d * 1.35, 0.008 + (0.085 - d) * 0.25, 0.12 + cos(a) * d * 0.8, { line: 0.3 }); }
}
export function mealPizza(k) {
  turned(k, '#cf9550', [[0.001, -0.02], [0.33, -0.02], [0.37, 0.005], [0.372, 0.04], [0.345, 0.068], [0.31, 0.055], [0.295, 0.035], [0.001, 0.035]], 0, 0, 0, { seg: 30 });
  k.add(sheet((a, r, out) => out.set(-sin(a) * r, 0.045, cos(a) * r), 30, 2, (u, v) => [u * TAU, 0.001 + v * 0.31, 0], true), '#b8452f', 0, 0, 0, flat); k.add(sheet((a, r, out) => { const far = r * (0.94 + 0.05 * sin(a * 7) + 0.03 * sin(a * 11)); return out.set(-sin(a) * far, 0.05, cos(a) * far); }, 44, 2, (u, v) => [u * TAU, 0.001 + v * 0.3, 0.003], true), '#f0c661', 0, 0, 0, flat);
  for (const [x, z] of [[0, 0.03], [0.17, 0.09], [0.06, 0.2], [-0.13, 0.15], [-0.2, -0.02], [-0.08, -0.18], [0.1, -0.13], [0.21, -0.07]]) { k.cyl(0.05, 0.05, 0.014, '#b03a2c', x, 0.052, z, { seg: 14, line: 0.4 }); k.add(orb(0.012, 1, 0.3, 1), '#d0705c', x + 0.015, 0.068, z + 0.012, flat); }
  for (const [x, z, t] of [[0.08, 0.09, 0], [-0.07, 0.07, 1], [-0.1, -0.08, 2], [0.12, 0.0, 3], [0.0, -0.09, 4]]) k.add(orb(0.026, 1.4, 0.25, 0.8), darkLeaf, x, 0.058, z, { ry: t, line: 0 });
}
export function mealRamen(k) {
  turned(k, '#c9463a', [[0.001, -0.22], [0.185, -0.22], [0.19, -0.205], [0.25, 0.13], [0.27, 0.19], [0.262, 0.205], [0.24, 0.19], [0.235, 0.15], [0.001, 0.15]], 0, 0, 0, { seg: 26, soft: false }); turned(k, china, [[0.2215, -0.05], [0.2235, -0.05], [0.2445, 0.07], [0.2425, 0.07]], 0, 0, 0, { seg: 26, soft: false, line: 0 });
  k.cyl(0.232, 0.232, 0.01, '#d9a24a', 0, 0.152, 0, { seg: 24, line: 0 }); for (let i = 0; i < 8; i++) { const a = i * 0.8; k.add(tube([0, 1, 2, 3].map((n) => [sin(a + n * 0.7) * (0.19 - n * 0.03), 0.17 + (n % 2) * 0.014, cos(a + n * 0.7) * (0.19 - n * 0.03)]), [0.013, 0.013, 0.013], 5), '#f3d98a', 0, 0, 0, { line: 0.3 }); }
  k.add(orb(0.062, 1.2, 0.5, 0.95), '#f7f5ee', -0.09, 0.188, 0.07, { line: 0.5 }); k.add(orb(0.032, 1, 0.5, 1), gold, -0.09, 0.212, 0.075, flat); for (const [x, z] of [[0.05, 0.13], [0.11, 0.05], [-0.02, -0.1]]) k.add(orb(0.016), leaf, x, 0.195, z, flat);
  for (const x of [0.0, 0.045]) pole(k, [0.05 + x, 0.14, -0.02], [0.24 + x, 0.55, -0.05], 0.013, wood);
}
export function mealSalad(k) {
  bowl(k, china, darkLeaf);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, d = i < 7 ? 0.2 : 0.1; k.add(sheet((x, y, out) => out.set(-x, 0.05 + sin(y * 9 + i) * 0.02 - x * x * 1.2 + y * 0.35, y), 8, 7, (u, v) => { const wide = 0.085 * sin(v * PI) ** 0.6 * (1 + 0.14 * sin(v * 24)); return [(u - 0.5) * 2 * wide, (v - 0.5) * 0.22, 0.007]; }, true), [leaf, darkLeaf, '#9cc56a'][i % 3], sin(a) * d * 0.75, i < 7 ? 0.05 : 0.1, cos(a) * d * 0.75, { ry: a, line: 0.5 }); }
  for (const [x, z, y] of [[0.1, 0.12, 0.13], [-0.13, 0.05, 0.14], [0.03, -0.12, 0.15]]) k.add(orb(0.048), '#cf4a3a', x, y, z, { line: 0.6 });
  for (const [x, z, t] of [[-0.02, 0.15, 0.4], [0.15, -0.03, 1.6], [-0.09, -0.09, 2.8]]) { k.cyl(0.055, 0.055, 0.014, '#5d9a48', x, 0.13, z, { rz: 0.4, ry: t, seg: 16, line: 0.4 }); k.cyl(0.045, 0.045, 0.018, '#cfe3a4', x, 0.13, z, { rz: 0.4, ry: t, seg: 16, line: 0 }); }
}

export function bigLeaf(k) { // an umbrella that grew by itself
  k.add(tube([[0.34, -0.5, 0.1], [0.33, 0.0, 0.1], [0.26, 0.45, 0.04], [0.12, 0.78, 0]], [0.03, 0.028, 0.026, 0.022], 7), '#5f8f3c', 0, 0, 0, { line: 0.6 }); const top = (a, r) => 0.84 - r * r * 0.42 + 0.02 * cos(a * 7) * r;
  k.add(sheet((a, r, out) => { const wide = r * (1 + 0.16 * cos(a) ** 5); return out.set(-sin(a) * wide * 0.86, top(a, r), cos(a) * wide); }, 34, 6, (u, v) => [u * TAU, 0.001 + v * 0.66, 0.01], true), leaf, 0.1, 0, 0); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; k.add(tube([0.03, 0.3, 0.55].map((r) => { const wide = r * (1 + 0.16 * cos(a) ** 5); return [0.1 + sin(a) * wide * 0.86, top(a, r) + 0.004, cos(a) * wide]; }), [0.016, 0.012, 0.005], 5), darkLeaf, 0, 0, 0, flat); }
  for (let part = 0; part < 9; part++) { // the edge
    const rim = Array.from({ length: 5 }, (_, i) => { const a = ((part * 4 + i) / 36) * TAU, wide = 0.66 * (1 + 0.16 * cos(a) ** 5); return [0.1 - sin(a) * wide * 0.86, top(a, 0.66) + 0.004, cos(a) * wide]; });
    k.add(tube(rim, rim.map(() => 0.013), 5), dark, 0, 0, 0, flat);
  }
}
export function grill(k) {
  for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.4; pole(k, [sin(a) * 0.34, 0, cos(a) * 0.34], [sin(a) * 0.17, 0.52, cos(a) * 0.17], 0.026, dark); } turned(k, '#b5473a', [[0.02, 0.42], [0.22, 0.46], [0.38, 0.6], [0.42, 0.76], [0.38, 0.76], [0.33, 0.68], [0.001, 0.68]], 0, 0, 0, { seg: 26, soft: false }); for (const [x, z] of [[-0.18, 0.05], [0.1, 0.16], [0.14, -0.12], [-0.05, -0.18]]) k.add(orb(0.08, 1, 0.5, 1), '#ff8a2a', x, 0.7, z, { glow: 2, line: 0 }); for (let i = 0; i < 7; i++) { const x = -0.33 + i * 0.11, w = Math.sqrt(0.152 - x * x); k.box(0.016, 0.016, w * 2, dark, x, 0.765, 0, flat); } k.add(new TorusGeometry(0.4, 0.018, 6, 28), dark, 0, 0.77, 0, { rx: PI / 2, line: 0.4 });
  for (const [x, z] of [[-0.14, 0.14], [0.15, 0.1]]) turned(k, '#6f422c', [[0.09, 0.785], [0.108, 0.805], [0.1, 0.835], [0.001, 0.845]], x, 0, z, { seg: 16, line: 0.6 }); for (const z of [-0.17, -0.09]) k.add(tube([[-0.16, 0.81, z], [0, 0.805, z + 0.012], [0.16, 0.81, z]], [0.034, 0.036, 0.034], 9, 1, { closed: true }), '#b0583c', 0, 0, 0, thin); for (const s of SIDES) k.add(tube([[s * 0.42, 0.62, -0.09], [s * 0.5, 0.63, 0], [s * 0.42, 0.62, 0.09]], [0.018, 0.018, 0.018], 6), darkWood, 0, 0, 0, thin);
}
export function guitar(k) { // three chords. He knows two.
  const at = 0.22, on = (shape, color, x, y, z, options) => k.add(shape.translate(x, y, z).rotateZ(at), color, -0.08, 0.84, 0.36, options), edge = (a) => 0.235 - 0.045 * cos(a * 2) - 0.035 * sin(a) - 0.018 * cos(a * 4); const body = (grow, deep) => sheet((a, r, out) => { const w = edge(a) * grow, flatten = (Math.abs(cos(r)) + 1e-6) ** 0.35; return out.set(sin(a) * w * flatten * 1.12, cos(a) * w * flatten * 0.92, sin(r) * deep); }, 30, 9, (u, v) => [u * TAU, (0.5 - v) * PI * 0.99999, 0], true);
  on(body(1, 0.085), '#c07f45', 0, 0, 0); on(orb(0.072, 1, 1, 0.12), dark, 0.05, 0, 0.083, flat); on(new TorusGeometry(0.08, 0.009, 5, 20), darkWood, 0.05, 0, 0.086, flat); k.box(0.035, 0.15, 0.03, darkWood, -0.08 - 0.13 * cos(at), 0.84 - 0.075 - 0.13 * sin(at), 0.445, { rz: at, line: 0.3 });
  k.box(0.72, 0.075, 0.06, darkWood, -0.08 + 0.52 * cos(at), 0.84 - 0.037 + 0.52 * sin(at), 0.41, { rz: at, line: 0.8 }); k.box(0.17, 0.12, 0.05, '#6b4226', -0.08 + 0.95 * cos(at), 0.84 - 0.06 + 0.95 * sin(at), 0.4, { rz: at, line: 0.8 }); for (const y of [-0.02, 0, 0.02]) on(tube([[-0.13, y, 0], [0.86, y, 0]], [0.004, 0.004], 3), '#f1ead8', 0, 0, 0.093, flat); for (const y of [-0.075, 0.075]) for (const x of [0.9, 0.98]) on(orb(0.02), gold, x, y, 0.045, { line: 0.3 });
}
// He has been to every one of these countries. By boat. In his head.
export function giantGlobe(k) {
  k.step(() => { k.box(1.6, 0.12, 1.4, darkWood, 0, 0, 0); k.box(1.3, 0.46, 1.1, wood, 0, 0.12, 0); k.box(1.4, 0.07, 1.2, darkWood, 0, 0.58, 0, thin); }); k.step(() => { k.box(0.3, 0.38, 0.05, darkWood, 0, 0.12, 0.555, thin); for (const s of SIDES) k.box(0.2, 0.2, 0.04, '#8ec3dd', s * 0.4, 0.26, 0.555, { glow: 1, line: 0.6 }); }); k.step(() => turned(k, gold, [[0.4, 0.65], [0.3, 0.7], [0.12, 0.8], [0.1, 1.1], [0.16, 1.2]], 0, 0, 0, { seg: 20 }));
  k.step(() => { k.add(new TorusGeometry(1.0, 0.055, 8, 36, PI * 1.16), gold, 0, 2.18, 0, { rz: PI * 1.29 }); for (const s of SIDES) k.add(orb(0.085), gold, s * 0.4, 2.18 + s * 0.92, 0, { line: 0.6 }); });
  const land = [[0.3, 0.5, 0.62, 0.4, leaf], [0.75, -0.25, 0.36, 0.52, darkLeaf], [2.35, 0.45, 0.8, 0.36, leaf], [2.0, -0.15, 0.42, 0.42, '#d3b06f'], [3.35, -0.5, 0.34, 0.24, '#d3b06f'], [4.5, 0.4, 0.52, 0.44, leaf], [5.0, -0.4, 0.32, 0.46, darkLeaf], [1.4, 0.05, 0.12, 0.1, leaf], [3.9, 0.0, 0.13, 0.09, leaf], [5.8, 0.05, 0.14, 0.1, leaf]];
  k.move((p) => {
    p.add(orb(0.88), '#4f9cc4', 0, 0, 0); const patch = (lon, lat, w, h, color, wave = 1) => p.add(sheet((a, r, out) => { const edge2 = 1 + wave * (0.13 * sin(a * 3 + lon * 5) + 0.09 * sin(a * 5 + lat * 9)), x = lon + (cos(a) * r * w * edge2) / Math.max(0.35, cos(lat)), y = lat + sin(a) * r * h * edge2, R = 0.9 - r * r * 0.012; return out.set(sin(x) * cos(y) * R, sin(y) * R, cos(x) * cos(y) * R); }, 26, 4, (u, v) => [u * TAU, 0.001 + (1 - v) * 0.999, 0.004], true), color, 0, 0, 0, { line: 0.25 }); for (const l of land) patch(...l);
    for (const s of SIDES) p.add(sheet((a, r, out) => { const R = 0.905, e = r * (1 + 0.1 * sin(a * 5)); return out.set(sin(a) * sin(e) * R, s * cos(e) * R, s * cos(a) * sin(e) * R); }, 24, 4, (u, v) => [u * TAU, 0.001 + (1 - v) * 0.36, 0.004], true), '#f3f1ea', 0, 0, 0, { line: 0.25 });
  }, 0, 2.18, 0, (o, t) => { o.rotation.set(0, t * 0.35, -0.41, 'ZYX'); });
}
