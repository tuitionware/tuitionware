// Snow that really lies there. It gets deeper while it falls, everybody leaves a trail in it, and he can shovel it away.
// Roofs get their share too: see `thick` in kit.js. How deep it is isn't saved. It is only weather.
import * as THREE from './three.module.js';
import { ROAD } from './history.js';
import { night, ramp, season } from './kit.js';

const TAU = Math.PI * 2;
const DEEP = 0.27; // how high fresh snow lies on a normal winter day
const HIDDEN = -0.09; // where there is no snow, it waits under the grass
const FULL = { real: 900, demo: 26 }; // seconds until everything he shoveled is white again, if it isn't snowing much
const BITS = 44;

export function makeSnow({ world, scene, weak, demo }) {
  // A round net with small holes near the road, where he shovels
  const rings = [0.01, 0.35, 0.7, 1.2, 1.7, 2.2, 2.7, 3.2, 3.6];
  for (let r = 3.9; r < 5.75; r += weak ? 0.26 : 0.155) rings.push(r);
  for (let r = 6; r < 11.5; r += weak ? 0.7 : 0.42) rings.push(r);
  const round = weak ? 84 : 150, count = rings.length * round;
  const position = new Float32Array(count * 3), color = new Float32Array(count * 3), index = [];
  const rough = new Float32Array(count), gone = new Float32Array(count), pile = new Float32Array(count);
  const spots = new Float32Array(count * 2);
  rings.forEach((r, j) => {
    for (let i = 0; i < round; i++) {
      const at = j * round + i, a = (i / round) * TAU, x = Math.sin(a) * r, z = Math.cos(a) * r;
      spots[at * 2] = x; spots[at * 2 + 1] = z;
      rough[at] = 0.92 + 0.3 * Math.sin(x * 1.1 + z * 0.8 + Math.sin(z * 0.9)) * Math.cos(z * 1.2 - x * 0.4) + 0.1 * Math.sin(x * 2.9 - z * 2.3);
      if (j) { const next = j * round + ((i + 1) % round), inner = at - round, both = next - round; index.push(inner, at, next, inner, next, both); }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('color', new THREE.BufferAttribute(color, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const field = new THREE.Mesh(geometry, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }));
  field.frustumCulled = false;
  field.receiveShadow = true;
  field.renderOrder = 0.5; // after the city, before his shape behind it. It changes, so it is never kept (see resting.js).
  field.visible = false;
  world.land.add(field);

  const DAY = new THREE.Color('#ffffff'), MOONLIT = new THREE.Color('#e6eee0'); // the light at night is violet, so snow gets a little less of it
  let depth = -1; // 0 to 1. Below zero: nobody has looked outside yet.
  let freeze = 0; // the big freeze: how much of it, 0 to 1
  let high = 0; // how high untouched snow is right now
  let drawnAt = -9, dirty = true;

  // Everything within `wide` of a place
  function near(x, z, wide, change) {
    const far = Math.hypot(x, z);
    for (let j = 0; j < rings.length; j++) {
      if (Math.abs(rings[j] - far) > wide) continue;
      for (let i = 0; i < round; i++) {
        const at = j * round + i, away = Math.hypot(spots[at * 2] - x, spots[at * 2 + 1] - z);
        if (away < wide) change(at, 1 - away / wide);
      }
    }
    dirty = true;
  }
  const clear = (x, z, wide, much = 1) => near(x, z, wide, (at, close) => { const now = Math.min(1, close * 2.4) * much; gone[at] = Math.max(gone[at], now); if (now > 0.5) pile[at] *= 1 - now; });

  function shape() {
    const { size, water } = world;
    const warm = world.has('campfire'), driven = world.has('traffic'), rails = world.has('rails');
    for (let j = 0; j < rings.length; j++) {
      const inside = rings[j] < size - 0.04, r = inside ? rings[j] : size - 0.02;
      const shore = water && r > water.near - 0.05 && r < water.far + 0.05;
      const melted = warm ? THREE.MathUtils.smoothstep(r, 0.9, 2) : 1;
      for (let i = 0; i < round; i++) {
        const at = j * round + i, part = (i / round + 0.75) % 1; // the pieces are counted from another side
        const wet = shore && part >= water.from - 0.004 && part < water.to + 0.004;
        const y = wet || !inside || (driven && r > 8.45 && r < 9) || (rails && r > 7.9 && r < 8.3) ? 0 : high * rough[at] * (1 - gone[at]) * melted + pile[at] * 0.34 * Math.min(1, high * 9);
        const a = (i / round) * TAU;
        position[at * 3] = Math.sin(a) * r; position[at * 3 + 1] = !inside ? (rings[j - 1] < size - 0.04 ? 0.01 : HIDDEN) : y < 0.012 ? HIDDEN : y; position[at * 3 + 2] = Math.cos(a) * r;
      }
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
    // Every slope that looks away from the sun is a little blue, or it would all be one white sheet
    const { array } = geometry.attributes.normal;
    for (let i = 0; i < count * 3; i += 3) {
      const lit = Math.max(0, Math.min(1, 0.72 + (array[i + 2] * 0.55 - array[i] * 0.75) * 1.7 - (1 - array[i + 1]) * 1.2));
      color[i] = 0.54 + 0.31 * lit; color[i + 1] = 0.65 + 0.22 * lit; color[i + 2] = 0.77 + 0.13 * lit;
    }
    geometry.attributes.color.needsUpdate = true;
  }

  // ---------- What flies off the shovel ----------

  const bits = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.1, 1), new THREE.MeshToonMaterial({ color: '#eef3f9', gradientMap: ramp }), BITS);
  bits.frustumCulled = false;
  bits.renderOrder = 0.6;
  bits.visible = false;
  world.land.add(bits);
  const flying = Array.from({ length: BITS }, () => ({ from: -9 }));
  const holder = new THREE.Object3D();
  let turn = 0;
  function moveBits(now) {
    bits.visible = false;
    flying.forEach((bit, i) => {
      const age = (now - bit.from) / bit.long, alive = age >= 0 && age < 1;
      if (alive) {
        bits.visible = true;
        holder.position.set(bit.x + (bit.tx - bit.x) * age, bit.y * (1 - age) + Math.sin(age * Math.PI) * bit.up, bit.z + (bit.tz - bit.z) * age);
        holder.rotation.set(now * 4 + i, i, 0);
      }
      holder.scale.setScalar(alive ? bit.size : 0);
      holder.updateMatrix();
      bits.setMatrixAt(i, holder.matrix);
      if (age >= 1 && !bit.down) { bit.down = true; near(bit.tx, bit.tz, 0.42, (at, close) => { pile[at] = Math.min(1.25, pile[at] + close * 0.075 * bit.size); }); }
    });
    if (bits.visible) bits.instanceMatrix.needsUpdate = true;
  }

  const trails = new Map(); // somebody -> where the last footprint is
  return {
    get high() { return high; },
    // How much of the road is still white, 0 to 1
    get onRoad() {
      if (high < 0.09) return 0;
      let sum = 0, all = 0;
      rings.forEach((r, j) => { if (Math.abs(r - ROAD) < 0.3) for (let i = 0; i < round; i++) { sum += 1 - gone[j * round + i]; all++; } });
      return sum / all;
    },
    set freeze(value) { freeze = value; },
    clear,
    // A load of snow from one place to another. many: how many lumps
    toss(now, from, to, many, size = 1) {
      for (let i = 0; i < many; i++) {
        const loose = () => (Math.random() - 0.5) * 0.45;
        Object.assign(flying[turn++ % BITS], { from: now + Math.random() * 0.08, long: 0.5 + Math.random() * 0.2, x: from.x + loose() * 0.4, y: from.y, z: from.z + loose() * 0.4, tx: to.x + loose(), tz: to.z + loose(), up: 0.5 + Math.random() * 0.35, size: size * (0.7 + Math.random() * 0.7), down: false });
      }
    },
    // walkers: everybody with feet. keeps: how much snow stays in this age
    tick(now, delta, { winter, falling, keeps, quick, hidden, walkers }) {
      const goal = winter ? 1 : 0, full = demo ? FULL.demo : FULL.real;
      if (depth < 0) depth = winter ? 0.7 : 0;
      const fall = (0.35 + falling * 1.4) / full;
      if (quick) depth += (goal - depth) * Math.min(1, delta * 1.5);
      else depth = winter ? Math.min(1, depth + fall * delta) : Math.max(0, depth - delta / 14);
      const deep = Math.max(depth * (0.85 + falling * 0.3) * keeps, freeze * 1.75);
      const before = high;
      high += (deep * DEEP - high) * Math.min(1, delta * 1.6);
      if (high < 0.004) high = 0;
      season.thick.value = Math.min(0.2, high * 0.5);
      if (freeze > 0) season.snow.value = Math.max(season.snow.value, Math.min(1, freeze * 1.2));
      field.visible = high > 0 && !hidden && !quick;
      moveBits(now);
      field.material.color.copy(DAY).lerp(MOONLIT, night.value);
      if (!field.visible) { if (high === 0 && depth === 0) { gone.fill(0); pile.fill(0); } return; }

      for (const { x, z, wide } of walkers) {
        const key = wide, last = trails.get(key) ?? { x: 99, z: 99 };
        if (Math.hypot(x - last.x, z - last.z) < 0.16) continue;
        trails.set(key, { x, z });
        clear(x, z, wide, 0.72);
      }
      if (now - drawnAt < (dirty ? 0.12 : 1.2) && Math.abs(high - before) < 0.002) return;
      const passed = Math.min(5, now - drawnAt);
      drawnAt = now;
      dirty = false;
      for (let i = 0; i < count; i++) {
        if (gone[i] > 0) gone[i] = Math.max(0, gone[i] - (winter ? fall * passed : 0) - (freeze > 0 ? passed * 0.2 : 0));
        if (pile[i] > 0) pile[i] *= 1 - passed / (full * 2);
      }
      shape();
    },
  };
}
