// What seasons do to the land, the colour of the light, and how the land itself changes from era to era.
import * as THREE from './three.module.js';
import { ENDING, ERA_NAMES, eraStart, LAUNCH } from './history.js';
import { season } from './kit.js';

// ---------- Seasons ----------

const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const QUICK_YEAR = 24; // seconds. Only a replay has its own seasons. Otherwise it is the season outside: see calendar.js

const GRASS = { // what a season does to the colour of the ground, and how strongly
  spring: ['#96bb66', 0.35], summer: ['#74a056', 0.3], autumn: ['#b0a255', 0.3], winter: ['#f2f7fb', 0.22],
};
const LEAVES = { spring: ['#f7a8c8', 0.75], summer: ['#5b8f48', 0.2], autumn: ['#c9702f', 0.9], winter: ['#e6eef2', 0.45] };

// ---------- Eras ----------

const GREEN = '#8bb465';
// Nature is green in every age. Only what he builds has the colours of its time.
// light: the colour of the air, and how strong. line: the line in the middle of the street.
// snow: how much of it stays. Later on he heats the streets.
const LOOKS = {
  nothing: { light: ['#fff3da', 0] },
  stone: { light: ['#a9cdf5', 0.45] },
  tribe: { light: ['#ffd9a0', 0.35] },
  farm: { light: ['#fff0c0', 0.2] },
  bronze: { light: ['#ffd488', 0.45] },
  iron: { light: ['#cfe0e8', 0.35] },
  empire: { light: ['#ffe2b0', 0.35] },
  village: { light: ['#fff3da', 0.1] },
  kingdom: { light: ['#ffe0b8', 0.25] },
  discovery: { light: ['#c8f0f0', 0.35] },
  steam: { light: ['#ffc890', 0.4] },
  electric: { light: ['#ffd070', 0.45] },
  atomic: { light: ['#ffd3dc', 0.4] },
  city: { light: ['#ffd9a0', 0.3] },
  neon: { light: ['#f3b8ff', 0.35], line: '#ff6fb5', snow: 0.6 },
  online: { light: ['#e8f6ff', 0.3], snow: 0.6 },
  green: { light: ['#f2ffd8', 0.3], line: '#ffffff', snow: 0.6 },
  future: { light: ['#eef4fa', 0.3], line: '#ffffff', snow: 0.35 },
  space: { light: ['#ffd2b8', 0.3], line: '#3ff0e0', snow: 0.25 },
};
LOOKS.leaving = LOOKS.space;

// Values that slide from one stage to the next during the last part of an era: [era it is reached in, value]
const slide = ([[, start], ...stages]) => {
  const steps = stages.map(([era, next]) => {
    const to = eraStart(era), before = eraStart(ERA_NAMES[ERA_NAMES.indexOf(era) - 1]);
    return { from: before + (to - before) * 0.6, to, next };
  });
  return (hours) => steps.reduce((value, { from, to, next }) => value + (next - value) * THREE.MathUtils.smoothstep(hours, from, to), start);
};
// The island starts small and grows. Small is just big enough for the first seven plots.
export const SMALLEST = 5.5;
const sizeAt = slide([['stone', SMALLEST], ['farm', 7.65], ['iron', 8.75], ['kingdom', 10.3], ['atomic', 11.4]]);
// The hill the castle stands on. Steam engines dig it away again.
const hillAt = slide([['stone', 0], ['kingdom', 1], ['steam', 1], ['electric', 0]]);

export function landAt(hours) {
  const leaving = Math.max(0, hours - LAUNCH);
  const gone = THREE.MathUtils.smoothstep(leaving, ENDING.sink, ENDING.sunk);
  return { size: sizeAt(hours) * (1 - gone) + SMALLEST * gone, hill: hillAt(hours) };
}

// ---------- Falling things: petals, leaves and snow ----------

const FALLING = { spring: ['#ffc2dc', 34], summer: ['#fff6b0', 0], autumn: ['#e58a34', 40], winter: ['#ffffff', 80] };
const MOST = 180;

export function makeClimate(scene) {
  const flakes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.085, 0), new THREE.MeshBasicMaterial(), MOST);
  flakes.frustumCulled = false;
  flakes.renderOrder = 4; // after the shape of him behind things, or it shows through every flake (see shadowOf in kit.js)
  scene.add(flakes);
  const spot = new THREE.Object3D();
  const goal = new THREE.Color();
  const ground = new THREE.Color(GREEN), line = new THREE.Color('#ffe9a8');
  const air = new THREE.Color('#ffffff');
  let thickness = 0;
  let first = true;
  let name = 'spring', keeps = 1;

  return {
    ground, line, air,
    get season() { return name; },
    get keeps() { return keeps; }, // how much snow stays on the ground
    tick(now, delta, { era, size, quick, outside, blizzard }) {
      // The first era is the Ice Age: it is always winter.
      name = era === 'stone' ? 'winter' : quick ? SEASONS[Math.floor((now / QUICK_YEAR) * 4) % 4] : outside;
      const look = LOOKS[era];
      keeps = look.snow ?? 1;
      const ease = first ? 1 : 1 - Math.exp(-delta * (quick ? 2.5 : 0.8)); // everything fades, nothing jumps
      first = false;

      ground.lerp(goal.set(GREEN).lerp(new THREE.Color(GRASS[name][0]), GRASS[name][1] * (name === 'winter' ? look.snow ?? 1 : 1)), ease);
      season.ground.value.copy(ground);
      season.leaf.value.lerp(goal.set(LEAVES[name][0]), ease);
      season.turned.value += (LEAVES[name][1] - season.turned.value) * ease;
      season.snow.value += ((name === 'winter' ? look.snow ?? 1 : 0) - season.snow.value) * ease;
      line.lerp(goal.set(look.line ?? '#ffe9a8'), ease);
      air.lerp(goal.set('#ffffff').lerp(new THREE.Color(look.light[0]), look.light[1] * 0.6 * (name === 'winter' ? 0.25 : 0.65)), ease); // snow should look white

      const [color, count] = FALLING[name];
      thickness += (count * (name === 'winter' ? 0.5 + blizzard * 1.7 : 1) - thickness) * ease;
      if (count) flakes.material.color.lerp(goal.set(color), Math.min(1, ease * 3));
      flakes.count = Math.round(thickness * Math.min(1, (size / 11.4) ** 1.2));
      const speed = name === 'winter' ? 0.9 : 0.6; // the same all the time, or they would jump
      for (let i = 0; i < flakes.count; i++) {
        const a = i * 2.399, out = Math.sqrt((i * 0.618) % 1) * size * 0.95;
        const height = 7.5 - ((now * speed * (0.8 + (i % 5) * 0.1) + i * 1.37) % 7.5);
        const sway = Math.sin(now * 1.1 + i) * 0.45;
        spot.position.set(Math.sin(a) * out + sway, height, Math.cos(a) * out + sway * 0.5);
        spot.rotation.set(now + i, now * 1.3 + i, 0);
        const wide = name === 'winter' ? 1 : 1.5;
        spot.scale.set(wide, name === 'winter' ? 1 : 0.35, wide);
        spot.updateMatrix();
        flakes.setMatrixAt(i, spot.matrix);
      }
      flakes.instanceMatrix.needsUpdate = true;
    },
  };
}
