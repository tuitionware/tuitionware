// Bad weather and what he does about it: shovels, a storm that walks, a cloud full of ice, and a dam. He is a beaver, after all.
import { CylinderGeometry, TorusGeometry } from './three.module.js';
import { coolSheep } from './creatures.js';
import { orb, roughOrb, roughTube as tube } from './sculpt.js';
import { ringOf, rock, skin, turned } from './props.js';
import { cutout, outline } from './things.js';

const { sin, cos, PI } = Math;
const TAU = PI * 2, INK = '#2a1a1f', white = '#f7f5ee', red = '#d9483b', dark = '#3c4152', wood = '#a8703f', darkWood = '#7a4b2a', steel = '#8d99a6', bark = '#8a5a36', cut = '#e4c795';
const flat = { line: 0 }, thin = { line: 0.55 };

// ---------- Snow. He holds these: the ground is at 0.2, and +z is in front of him ----------

const shaft = (k, color) => k.add(tube([[0, 1.0, 0.3], [0, 0.66, 0.78], [0, 0.33, 1.24]], [0.036, 0.034, 0.036], 8), color, 0, 0, 0, thin);
// The first one is a flat piece of wood on a stick
export function woodShovel(k) {
  shaft(k, darkWood);
  k.add(cutout(outline([[-0.3, 0], [0.3, 0], [0.33, 0.34], [0.24, 0.46, 0, 0.47], [-0.24, 0.46, -0.33, 0.34]]), 0.06, 0.02).rotateX(-1.18), wood, 0, 0.21, 1.64, { line: 0.8 });
  for (const y of [0, 0.07]) k.add(new TorusGeometry(0.055, 0.018, 5, 12), '#d8c08a', 0, 0.36 + y, 1.2 - y * 1.4, { rx: 0.6, line: 0.3 });
}
export function snowShovel(k) {
  shaft(k, wood);
  k.add(tube([[-0.13, 1.03, 0.26], [0, 1.05, 0.24], [0.13, 1.03, 0.26]], [0.034, 0.036, 0.034], 8), dark, 0, 0, 0, thin);
  // A curved blade, like a slice of a pipe
  k.add(new CylinderGeometry(0.44, 0.44, 0.78, 14, 1, true, -0.55, 1.1).rotateZ(PI / 2).rotateX(2.15), '#5f86b3', 0, 0.62, 1.32, { line: 0.8 });
  k.add(new CylinderGeometry(0.425, 0.425, 0.76, 14, 1, true, -0.55, 1.1).scale(-1, 1, 1).rotateZ(PI / 2).rotateX(2.15), '#5f86b3', 0, 0.62, 1.32, flat);
}
// He pushes this one, and it does the throwing. The pipe points to the right.
export function snowBlower(k) {
  for (const x of [-1, 1]) {
    k.add(tube([[x * 0.2, 0.98, 0.34], [x * 0.22, 0.86, 0.6], [x * 0.2, 0.56, 0.98]], [0.026, 0.026, 0.026], 7), dark, 0, 0, 0, thin);
    k.add(new CylinderGeometry(0.17, 0.17, 0.1, 18).rotateZ(PI / 2), INK, x * 0.29, 0.37, 1.02, thin);
    k.add(new CylinderGeometry(0.08, 0.08, 0.12, 12).rotateZ(PI / 2), steel, x * 0.29, 0.37, 1.02, flat);
  }
  k.add(cutout(outline([[-0.28, 0], [0.26, 0], [0.26, 0.2], [0.2, 0.34, 0.02, 0.36], [-0.2, 0.34], [-0.28, 0.3, -0.28, 0.2]]), 0.42, 0.04).rotateY(-PI / 2), red, 0, 0.36, 1.06, { line: 0.8 });
  k.add(new CylinderGeometry(0.09, 0.09, 0.12, 14), dark, 0, 0.7, 0.96, thin);
  k.add(cutout(outline([[-0.42, 0], [0.42, 0], [0.42, 0.34], [0.36, 0.42], [-0.36, 0.42], [-0.42, 0.34]]), 0.3, 0.03), red, 0, 0.21, 1.46, { line: 0.8 });
  k.add(cutout(outline([[-0.36, 0], [0.36, 0], [0.36, 0.32], [-0.36, 0.32]]), 0.03, 0.005), INK, 0, 0.24, 1.61, flat);
  k.add(tube([[0.05, 0.58, 1.4], [0.07, 0.84, 1.4], [0.16, 1.0, 1.4], [0.34, 1.05, 1.4]], [0.085, 0.08, 0.08, 0.1], 11), '#c43f33', 0, 0, 0, { line: 0.8 });
  k.move((p) => { for (let i = 0; i < 7; i++) p.add(roughOrb(0.075, 1.3, 0.8, 0.8), i % 2 ? '#c9d2da' : steel, -0.3 + i * 0.1, sin(i * 1.7) * 0.08, cos(i * 1.7) * 0.08, { line: 0.3 }); }, 0, 0.4, 1.6, (o, t) => { o.rotation.x = t * 14; });
}

// ---------- A storm that walks. 6.3 high ----------

const FUNNEL = [[0.2, 0.16], [0.75, 0.3], [1.35, 0.42], [2.0, 0.58], [2.7, 0.8], [3.45, 1.08], [4.25, 1.42], [5.1, 1.82]];
export function tornado(k) {
  const colors = ['#a59a8c', '#a9a196', '#b0aaa1', '#b5b1aa', '#b9b7b2', '#bcbcb9', '#bfc1c0', '#c3c6c6'];
  // Every ring is one thick turn of the wind. They all sway a little later than the one below.
  FUNNEL.forEach(([y, r], i) => {
    const next = FUNNEL[i + 1]?.[1] ?? 2.15, high = (FUNNEL[i + 1]?.[0] ?? 5.75) - y;
    k.move((p) => {
      p.add(turned([[r * 0.5, 0], [r * 0.93, 0.02], [r * 1.05, high * 0.3], [(r + next) * 0.53, high * 0.75], [next * 0.98, high * 1.02], [next * 0.6, high * 1.1]], 26), colors[i], 0, 0, 0, { line: 0.8 });
      // Streaks that climb while they go round
      for (let j = 0; j < 3 + (i >> 1); j++) {
        const a = (j / (3 + (i >> 1))) * TAU + i, long = 0.9 + (j % 2) * 0.5, points = [];
        for (let s = 0; s <= 6; s++) { const t = s / 6, up = high * (0.2 + t * 0.62), wide = r + (next - r) * (0.2 + t * 0.62) + r * 0.035 + 0.03; points.push([sin(a + t * long) * wide, up, cos(a + t * long) * wide]); }
        p.add(tube(points, [0.008, 0.035 + r * 0.02, 0.008], 6), j % 2 ? '#e3e2dc' : '#8c857c', 0, 0, 0, flat);
      }
    }, 0, y, 0, (o, t) => { const late = t * 2.1 - i * 0.55, wide = 0.05 + i * 0.045; o.position.set(sin(late) * wide, y, cos(late * 0.8) * wide); o.rotation.y = -t * (7.5 - i * 0.55); });
  });
  // The cloud it hangs from
  k.move((p) => { ringOf(9, (x, z, a, i) => p.add(roughOrb(0.95 + (i % 3) * 0.16, 1, 0.62, 1), i % 2 ? '#aeb3b6' : '#a2a8ad', x * 1.55, (i % 2) * 0.12, z * 1.55, { line: 0.9 })); p.add(roughOrb(1.7, 1, 0.5, 1), '#a8adb1', 0, 0.3, 0, { line: 0.9 }); }, 0, 5.95, 0, (o, t) => { o.rotation.y = -t * 0.9; o.position.x = sin(t * 2.1 - 4.4) * 0.4; });
  // Dust where it touches the ground
  k.move((p) => { ringOf(8, (x, z, a, i) => p.add(roughOrb(0.24 + (i % 3) * 0.07, 1.2, 0.8, 1.2), i % 2 ? '#cdbb9d' : '#bda98a', x * 0.6, 0.12, z * 0.6, { line: 0.6 })); }, 0, 0, 0, (o, t) => { o.rotation.y = -t * 5; const s = 1 + sin(t * 9) * 0.08; o.scale.set(s, 1, s); });
  // What it has picked up so far
  const loot = [
    [1.15, 1.5, 3.1, 0, (p) => p.box(0.85, 0.07, 0.18, wood, 0, 0, 0, { line: 0.7 })],
    [1.5, 2.5, 2.6, 2.2, (p) => p.box(0.65, 0.07, 0.16, darkWood, 0, 0, 0, { line: 0.7 })],
    [1.95, 3.4, 2.1, 4.1, (p) => { p.box(0.42, 0.62, 0.06, red, 0, -0.3, 0, { line: 0.8 }); p.ball(0.035, '#f2b632', 0.13, 0, 0.05, { line: 0.4 }); }],
    [1.35, 0.9, 3.4, 3.6, (p) => p.add(roughOrb(0.17, 1.2, 0.8, 1), '#6fae4e', 0, 0, 0, { line: 0.6 })],
    [2.1, 2.0, 1.35, 5.2, (p) => coolSheep(p)], // it doesn't mind
  ];
  for (const [far, y, speed, from, fill] of loot) k.move(fill, 0, y, 0, (o, t) => { const a = -t * speed + from; o.position.set(sin(a) * far, y + sin(t * 1.7 + from) * 0.35, cos(a) * far); if (fill === loot[4][4]) o.rotation.set(0.15, a - PI / 2, sin(t * 1.3) * 0.2); else o.rotation.set(t * 3 + from, a, t * 2.2); });
  k.add(roughOrb(0.3, 1, 0.2, 1), '#bda98a', 0, 0.03, 0, flat);
}

// ---------- Ice from above ----------

export function hailCloud(k) {
  const grey = '#8593a6';
  for (const [x, y, z, r] of [[-0.95, -0.05, 0, 0.58], [-0.35, 0.28, -0.1, 0.72], [0.4, 0.34, -0.08, 0.76], [1.0, -0.02, 0, 0.56], [0, -0.08, 0.3, 0.72], [-0.55, -0.16, 0.34, 0.5], [0.58, -0.16, 0.34, 0.52]]) k.add(orb(r, 1.08, 0.88, 1), grey, x, y, z);
  // It looks at you as if this was your idea
  for (const x of [-1, 1]) {
    k.add(orb(0.115, 0.9, 1, 0.5), white, x * 0.27, 0.06, 0.98, flat);
    k.add(orb(0.062, 0.9, 1, 0.5), INK, x * 0.25, 0.03, 1.04, flat);
    k.add(tube([[x * 0.13, 0.13, 1.06], [x * 0.27, 0.2, 1.05], [x * 0.43, 0.27, 0.96]], [0.03, 0.045, 0.02], 7), '#4d596b', 0, 0, 0, flat);
  }
  k.add(tube([[-0.14, -0.26, 1.02], [0, -0.2, 1.05], [0.14, -0.26, 1.02]], [0.022, 0.026, 0.022], 7), INK, 0, 0, 0, flat);
  ringOf(7, (x, z, a, i) => k.add(roughOrb(0.13 + (i % 3) * 0.03, 1, 0.95, 1), '#e3eef6', x * 0.8, -0.62 - (i % 2) * 0.1, z * 0.42, { line: 0.6 }));
}

// ---------- What is left afterwards ----------

// Lines in the ground, 5 long, from the middle outwards
export function cracks(k) {
  const jag = [0, 0.16, -0.12, 0.2, -0.1, 0.14, -0.05, 0];
  ringOf(5, (_x, _z, a, i) => {
    const long = 3.6 + (i % 3) * 0.9, left = [], right = [];
    jag.forEach((side, j) => { const t = j / 7, wide = 0.11 * (1 - t) + 0.012; left.push([side - wide, 1.7 + t * long]); right.unshift([side + wide, 1.7 + t * long]); });
    k.add(cutout(outline([...left, ...right]), 0.022, 0.004).rotateX(PI / 2).rotateY(a + 0.5 + i * 0.13), '#4a3527', 0, 0.034, 0, flat);
  });
}

export function rubble(k) {
  for (const [x, z, r, color] of [[-0.55, 0.1, 0.2, '#a8a197'], [0.1, 0.24, 0.25, '#968f86'], [0.62, 0.02, 0.17, '#a8a197'], [-0.18, -0.16, 0.18, '#8d867d'], [0.38, 0.4, 0.1, '#b0a99f']]) k.add(skin(rock(r, { lumps: 0.13, tall: 0.75, turn: r * 31 }), 14, 9), color, x, r * 0.5, z, thin);
  k.box(0.95, 0.07, 0.17, wood, -0.12, 0.28, 0.05, { rz: 0.32, ry: 0.5, line: 0.7 });
  k.box(0.8, 0.07, 0.15, darkWood, 0.3, 0.2, 0.18, { rz: -0.24, ry: -0.7, line: 0.7 });
  k.box(0.6, 0.06, 0.14, cut, -0.5, 0.1, 0.36, { ry: 0.3, line: 0.7 });
}

// Sticks, mud and professional pride. Built from one side to the other.
export function dam(k) {
  const log = (x, y, z, long, r, ry, rz = 0) => k.step(() => {
    k.add(new CylinderGeometry(r * 0.92, r, long, 12).rotateZ(PI / 2), bark, x, y, z, { rz, ry });
    for (const s of [-1, 1]) k.add(new CylinderGeometry(r * 0.72, r * 0.72, 0.02, 12).rotateZ(PI / 2).translate(s * (long / 2 + 0.008), 0, 0).rotateZ(rz).rotateY(ry), cut, x, y, z, flat);
  });
  for (const [x, w] of [[-0.75, 0.62], [0.05, 0.7], [0.8, 0.58]]) k.add(roughOrb(w, 1.05, 0.38, 0.6), '#7b5f4d', x, 0.06, 0, thin);
  log(-0.55, 0.2, 0.22, 1.3, 0.13, 0.1); log(0.6, 0.2, 0.24, 1.25, 0.14, -0.12); log(0.02, 0.36, 0.1, 1.5, 0.13, 0.04, 0.05);
  log(-0.75, 0.42, -0.02, 0.95, 0.11, -0.2, -0.1); log(0.78, 0.44, 0, 0.95, 0.11, 0.22, 0.1); log(0, 0.58, 0, 1.35, 0.12, -0.08, -0.04); log(0.1, 0.76, -0.02, 0.85, 0.1, 0.16, 0.06);
  k.step(() => { for (const [x, y, z, lean] of [[-0.95, 0.35, 0.2, 0.5], [-0.3, 0.62, 0.16, -0.35], [0.4, 0.66, 0.14, 0.4], [1.0, 0.36, 0.2, -0.45]]) k.add(tube([[0, -0.3, 0], [0.03, 0.05, 0.02], [0, 0.42, 0]], [0.035, 0.03, 0.016], 6), darkWood, x, y, z, { rz: lean, rx: 0.2, line: 0.5 }); });
  k.step(() => { k.add(tube([[0.1, 0.8, 0], [0.12, 1.1, 0], [0.1, 1.42, 0]], [0.025, 0.022, 0.018], 7), darkWood, 0, 0, 0, thin); k.add(cutout(outline([[0, 0], [0.42, 0.12], [0, 0.27]]), 0.03, 0.006), red, 0.11, 1.13, 0, thin); }); // finished means there is a flag on it
}
