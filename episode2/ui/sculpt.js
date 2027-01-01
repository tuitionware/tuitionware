// The sculpting tools: nets over a surface, paint on it, soft sausages and eggs. person.js and beaver.js are made with these.
import * as THREE from './three.module.js';

const { sin, cos, PI, max, abs, sign } = Math;

// On a computer without a graphics card everything gets about half as many sides. It is drawn smaller there, so nobody can count them.
export const corners = { few: false };
const fewer = (count, least) => (corners.few && count > least ? max(least, Math.round(count * 0.55)) : count);

// A surface is a function: two numbers in, a point out. On a head they are the angle to the side and the angle up.
// facing() leaves its answer in these: the place and the direction
export const p = new THREE.Vector3(), n = new THREE.Vector3();
const q = new THREE.Vector3(), s = new THREE.Vector3();
// The direction the surface faces
export function facing(surface, a, b) {
  surface(a, b, p);
  surface(a + 0.01, b, q).sub(p);
  surface(a, b + 0.01, s).sub(p);
  return n.crossVectors(q, s).normalize();
}
// A net of points over a surface. at(u, v) gives [a, b, how far above it]
export function sheet(surface, across, up, at, smooth = false) {
  across = fewer(across, 10);
  up = fewer(up, 3);
  const position = [], normal = [], index = [];
  for (let j = 0; j <= up; j++) for (let i = 0; i <= across; i++) {
    const [a, b, off] = at(i / across, j / up);
    facing(surface, a, b);
    position.push(p.x + n.x * off, p.y + n.y * off, p.z + n.z * off);
    normal.push(n.x, n.y, n.z);
    if (i && j) { const here = j * (across + 1) + i, below = here - across - 1; index.push(below - 1, below, here, below - 1, here, here - 1); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setIndex(index);
  if (smooth) geometry.computeVertexNormals();
  return geometry;
}
// Something round painted onto a surface. power: 2 is an ellipse, more is nearly a rectangle.
export function spot(surface, a, b, wide, high, off, { power = 2, turn = 0, rings = 3 } = {}) {
  return sheet(surface, 26, rings, (u, v) => {
    const t = u * PI * 2, r = 1 - v;
    const x = sign(cos(t)) * abs(cos(t)) ** (2 / power) * r * wide, y = sign(sin(t)) * abs(sin(t)) ** (2 / power) * r * high;
    return [a + x * cos(turn) - y * sin(turn), b + x * sin(turn) + y * cos(turn), off];
  });
}
// A brush stroke along points [a, b], thick in the middle
export function stroke(surface, points, thick, off, even = false) {
  const path = new THREE.CatmullRomCurve3(points.map(([a, b]) => new THREE.Vector3(a, b, 0)));
  return sheet(surface, 14, 2, (u, v) => {
    const at = path.getPoint(u), along = path.getTangent(u);
    const w = (v - 0.5) * thick * (even ? 1 : 0.35 + 0.65 * sin(u * PI));
    return [at.x - along.y * w, at.y + along.x * w, off];
  });
}
// A soft sausage through points in space. radii: how thick at each of them. closed: with round ends
export function tube(points, radii, round = 12, flat = 1, { closed = false, steps = max(...radii) < 0.035 ? 12 : 18 } = {}) {
  round = fewer(round, 6);
  steps = fewer(steps, 5);
  const path = new THREE.CatmullRomCurve3(points.map((each) => new THREE.Vector3(...each)));
  const position = [], index = [];
  const { normals, binormals } = path.computeFrenetFrames(steps);
  for (let j = 0; j <= steps; j++) {
    const t = j / steps, at = path.getPoint(t), k = t * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(k));
    const f = k - i, smooth = f * f * (3 - 2 * f), r = max(0.002, radii[i] + (radii[i + 1] - radii[i]) * smooth);
    for (let m = 0; m <= round; m++) {
      const b = (m / round) * PI * 2, x = cos(b) * r, y = sin(b) * r * flat;
      position.push(at.x + normals[j].x * x + binormals[j].x * y, at.y + normals[j].y * x + binormals[j].y * y, at.z + normals[j].z * x + binormals[j].z * y);
      if (j && m) { const here = j * (round + 1) + m, below = here - round - 1; index.push(below - 1, below, here, below - 1, here, here - 1); }
    }
  }
  if (closed) for (const end of [0, steps]) {
    const r = radii[end ? radii.length - 1 : 0], way = path.getTangent(end / steps).multiplyScalar(end ? r : -r), at = path.getPoint(end / steps);
    let before = end * (round + 1);
    for (const [out, up] of [[0.72, 0.16], [0, 0.24]]) {
      const here = position.length / 3;
      for (let m = 0; m <= round; m++) {
        const from = (end * (round + 1) + m) * 3;
        position.push(at.x + (position[from] - at.x) * out + way.x * up, at.y + (position[from + 1] - at.y) * out + way.y * up, at.z + (position[from + 2] - at.z) * out + way.z * up);
        if (m) { const [a, b, c, d] = [before + m - 1, before + m, here + m, here + m - 1]; if (end) index.push(a, b, c, a, c, d); else index.push(a, c, b, a, d, c); }
      }
      before = here;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
export const orb = (r, x = 1, y = 1, z = 1, few = false) => {
  // A toe doesn't need as many sides as a head
  const wide = r * max(x, y, z), sides = few || corners.few ? (wide < 0.05 ? 7 : wide < 0.1 ? 9 : wide < 0.2 ? 12 : wide < 0.45 ? 16 : 22) : wide < 0.05 ? 12 : wide < 0.1 ? 16 : wide < 0.17 ? 22 : 26;
  const geometry = new THREE.SphereGeometry(r, sides, Math.round(sides * 0.7));
  const at = geometry.attributes.position, up = geometry.attributes.normal;
  for (let i = 0; i < at.count; i++) { n.fromBufferAttribute(up, i).divide(s.set(x, y, z)).normalize(); up.setXYZ(i, n.x, n.y, n.z); at.setXYZ(i, at.getX(i) * x, at.getY(i) * y, at.getZ(i) * z); }
  return geometry;
};

// The same two for things nobody looks at from close by, with far fewer corners
export const roughOrb = (r, x, y, z) => orb(r, x, y, z, true);
export function roughTube(points, radii, round = 12, flat = 1) {
  const r = max(...radii), bends = points.length > 3 || r > 0.2;
  return tube(points, radii, r < 0.03 ? 5 : r < 0.08 ? 7 : r < 0.2 ? Math.min(round, 11) : Math.min(round, 20), flat, { closed: max(radii[0], radii.at(-1)) > 0.02, steps: r < 0.02 ? 4 : bends ? (r > 0.2 ? 12 : 9) : 6 });
}
