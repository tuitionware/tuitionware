// The sun, the moon and the clouds. Solid, matt and with a thick dark line, like the beaver himself. Nothing up here shines or blurs.
import * as THREE from './three.module.js';
import { build, paint } from './kit.js';
import { orb, roughOrb, roughTube } from './sculpt.js';
import { cutout } from './things.js';

const { sin, cos, PI } = Math;
const solid = (fill) => build(fill, true, true).group; // painted the way he is painted

export const COOL = 9; // seconds
// A round sun with short thick rays that don't touch it
export function makeSun() {
  const rays = new THREE.Group();
  const group = solid((k) => k.add(orb(0.62), '#f8b93a', 0, 0, 0));
  rays.add(solid((k) => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2, near = 0.86, far = i % 2 ? 1.06 : 1.18, point = (r) => [sin(a) * r, cos(a) * r, 0];
      k.add(roughTube([point(near), point((near + far) / 2), point(far)], [0.075, 0.085, 0.07], 10), '#f29a2e', 0, 0, 0);
    }
  }));
  group.add(rays);
  const glasses = solid(sunGlasses);
  glasses.visible = false;
  group.add(glasses);
  let turned = 0, last = 0;
  // since: for how many seconds it has been wearing them, or nothing
  return { group, tick(now, since) {
    turned += Math.min(0.1, Math.max(0, now - last)) * (since < 2 ? 0.05 + (2 - since) * 4 : 0.05);
    last = now;
    rays.rotation.z = turned;
    glasses.visible = since < COOL;
    if (glasses.visible) glasses.position.y = Math.max(0, 1 - since * 3) * 1.2 + Math.max(0, since - COOL + 0.4) * 4; // down onto its nose, and off again
  } };
}

// The moon has the shape it really has tonight: a thin sickle, a half, or round. Cut out thick, like everything he makes.
const THIN = 0.2; // on a night without a moon, a thin one is still better than nothing
export function makeMoon() {
  const group = new THREE.Group();
  // Plain paint that doesn't get darker at night like everything on the ground
  const light = new THREE.MeshBasicMaterial({ color: '#f4e5b8' }), shade = new THREE.MeshBasicMaterial({ color: '#dccb96' }), round = new THREE.CircleGeometry(1, 22);
  let drawn = -1, shape = null;
  function cut(phase) {
    shape?.dispose();
    if (shape) group.remove(shape.group);
    // How wide the light part is in the middle: 0 nothing, 1 half, 2 all of it. The first half of the month it is on the right.
    const wide = Math.max(THIN * 2, 1 - cos(phase * PI * 2)), side = phase < 0.5 ? 1 : -1, r = 0.95, steps = 26;
    const edge = (i, across) => { const a = PI / 2 - (i / steps) * PI; return new THREE.Vector2(side * cos(a) * r * across, sin(a) * r); };
    const line = [];
    for (let i = 0; i <= steps; i++) line.push(edge(i, 1));
    for (let i = steps - 1; i > 0; i--) line.push(edge(i, 1 - wide));
    if (side < 0) line.reverse();
    shape = build((k) => {
      k.add(wide > 1.93 ? orb(r, 1, 1, 0.5) : cutout(new THREE.Shape(line), 0.34, Math.min(0.07, wide * 0.05)), '#f4e5b8', 0, 0, 0);
    }, true, true);
    shape.group.traverse((each) => { if (each.material === paint) each.material = light; });
    for (const [x, y, size] of [[0.4, 0.3, 0.13], [0.5, -0.22, 0.09], [-0.34, -0.2, 0.16], [-0.2, 0.42, 0.1], [0.08, -0.5, 0.08]]) {
      const inside = side * x - size * 1.3 > (1 - wide) * Math.sqrt(r * r - y * y);
      if (!inside) continue;
      const crater = new THREE.Mesh(round, shade);
      crater.position.set(x, y, wide > 1.93 ? 0.5 * Math.sqrt(1 - (x * x + y * y) / (r * r)) : 0.18);
      crater.scale.setScalar(size);
      shape.group.add(crater);
    }
    group.add(shape.group);
  }
  return {
    group,
    // phase: 0 new, 0.5 full
    show(phase) { const step = Math.round(phase * 60) / 60; if (step !== drawn) { drawn = step; cut(step); } },
    tick(now) { group.rotation.z = sin(now * 0.2) * 0.05 - 0.2; },
  };
}

// A few fat puffs on a flat bottom
const SHAPES = [
  [[0, 0.12, 0, 0.66], [-0.7, -0.06, 0.05, 0.46], [0.72, -0.04, 0.02, 0.5]],
  [[-0.24, 0.1, 0, 0.58], [0.5, 0, 0.04, 0.46], [-0.86, -0.12, 0, 0.34]],
  [[0.1, 0.1, 0, 0.52], [-0.56, -0.05, 0.04, 0.4], [0.72, -0.12, 0.02, 0.32]],
];
export const makeCloud = (shape, color) => solid((k) => { for (const [x, y, z, r] of SHAPES[shape % 3]) k.add(roughOrb(r, 1.1, 0.95, 1), color, x, y, z); });

// Poked once too often, it protects itself. In front of a sun with a radius of 0.62.
export function sunGlasses(k) {
  for (const x of [-1, 1]) k.add(cutout(new THREE.Shape([[-0.21, 0.1], [0.2, 0.1], [0.19, -0.05], [0.1, -0.16], [-0.06, -0.17], [-0.18, -0.06]].map(([a, b]) => new THREE.Vector2(a * x, b))), 0.07, 0.02), '#262833', x * 0.25, 0.1, 0.56, { line: 0.5 });
  k.add(new THREE.BoxGeometry(0.16, 0.05, 0.07), '#262833', 0, 0.17, 0.59, { line: 0.5 });
  for (const x of [-1, 1]) { k.add(new THREE.BoxGeometry(0.05, 0.05, 0.5), '#262833', x * 0.5, 0.17, 0.34, { line: 0.4 }); k.add(new THREE.BoxGeometry(0.1, 0.03, 0.01).rotateZ(0.6), '#f7f5ee', x * 0.25 - 0.06, 0.12, 0.605, { line: 0 }); }
  k.add(roughTube([[-0.16, -0.24, 0.53], [0, -0.3, 0.54], [0.16, -0.24, 0.53]], [0.02, 0.028, 0.02], 8), '#8a4a1c', 0, 0, 0, { line: 0 });
}
export function coolSun(k) {
  k.add(orb(0.62), '#f8b93a', 0, 0, 0);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, point = (r) => [sin(a) * r, cos(a) * r, 0], far = i % 2 ? 1.06 : 1.18; k.add(roughTube([point(0.86), point((0.86 + far) / 2), point(far)], [0.075, 0.085, 0.07], 10), '#f29a2e', 0, 0, 0); }
  sunGlasses(k);
}
// It flies to the lower right, so the tail points to the upper left.
export function fallingStar(k) {
  k.add(cutout(new THREE.Shape(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * PI * 2, r = i % 2 ? 0.15 : 0.34; return new THREE.Vector2(-sin(a) * r, cos(a) * r); })), 0.1, 0.03), '#ffd95a', 0, 0, 0, { glow: 2, line: 0.7 });
  for (const [dx, dy, long, thick] of [[-0.18, 0.2, 1.7, 0.075], [-0.34, 0.02, 1.1, 0.05], [0.02, 0.32, 1.2, 0.05]]) k.add(roughTube([[dx, dy, -0.04], [dx - long * 0.45, dy + long * 0.28, -0.04], [dx - long * 0.88, dy + long * 0.55, -0.04]], [thick, thick * 0.6, 0.006], 8), '#fff0b8', 0, 0, 0, { glow: 2, line: 0 });
}
