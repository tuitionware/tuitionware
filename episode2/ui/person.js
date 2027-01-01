// The faces of the people who come to visit: like wooden toys. Dots for eyes and thick eyebrows.
import * as THREE from './three.module.js';
import { orb, sheet, spot, stroke } from './sculpt.js';

const { sin, cos, PI, exp } = Math;
const INK = '#2a1a1f';

// A place on the head is two angles: a to the side, e up.
const R = 0.45;
export function onHead(a, e, out = new THREE.Vector3()) {
  const y = sin(e) * R * 0.92, flat = cos(e) * R;
  const cheek = 1 + 0.075 * exp(-(((y + 0.13) / 0.15) ** 2)); // full cheeks
  return out.set(sin(a) * flat * cheek, y, cos(a) * flat * (0.5 + cheek / 2) * 0.97);
}

export function face(k, { skin, cheeks, hair }) {
  k.add(sheet(onHead, 40, 26, (u, v) => [u * PI * 2, (v - 0.5) * PI * 0.998, 0]), skin);
  for (const x of [-1, 1]) {
    k.add(orb(0.09, 0.6, 1, 0.85), skin, x * 0.46, -0.06, -0.01);
    k.add(spot(onHead, x * 0.74, -0.31, 0.15, 0.095, 0.004), cheeks, 0, 0, 0, { line: 0 });
    k.add(stroke(onHead, [[x * 0.3, 0.2], [x * 0.44, 0.245], [x * 0.57, 0.2]].sort((a, b) => a[0] - b[0]), 0.085, 0.006, true), hair, 0, 0, 0, { line: 0 });
  }
}
export function eyes(k) {
  for (const side of [-1, 1]) {
    const x = side * 0.44;
    k.add(spot(onHead, x, -0.1, 0.088, 0.135, 0.008), INK, 0, 0, 0, { line: 0 });
    k.add(spot(onHead, x + 0.028, -0.045, 0.032, 0.042, 0.012), '#ffffff', 0, 0, 0, { line: 0, glow: 2 });
  }
}
export function mouth(k) {
  k.add(stroke(onHead, [[-0.09, -0.26], [0, -0.305], [0.09, -0.26]], 0.042, 0.008, true), INK, 0, 0, 0, { line: 0 });
}
