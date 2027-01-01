// Everything above the island: sun, moon, stars, weather and fireworks.
import * as THREE from './three.module.js';
import { moonOn } from './calendar.js';
import { fallingStar, makeCloud, makeMoon, makeSun } from './heaven.js';
import { build, seeded } from './kit.js';

const spot = new THREE.Object3D();
const many = (geometry, material, count) => {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4; // like the snow in climate.js
  return mesh;
};
const put = (mesh, i, x, y, z, sx, sy = sx, sz = sx, turn = 0) => {
  spot.position.set(x, y, z);
  spot.rotation.set(0, 0, turn);
  spot.scale.set(sx, sy, sz);
  spot.updateMatrix();
  mesh.setMatrixAt(i, spot.matrix);
};
const see = (material) => Object.assign(material, { transparent: true, depthWrite: false });

export const WEATHER = ['clear', 'rain', 'storm', 'fog'];
const RAINS = 3.5; // seconds
// Everything up there is as soft as the buildings
const pudding = (since) => (since < 1.5 ? Math.sin(since * 16) * Math.exp(-since * 3.2) * 0.22 : 0);
const WET = { clear: 0, rain: 1, storm: 1, fog: 0 };

export function makeSky(scene) {
  const heaven = new THREE.Group(); // shrinks and grows with the view
  scene.add(heaven);

  const sunball = makeSun(), moon = makeMoon();
  heaven.add(sunball.group, moon.group);

  const stars = many(new THREE.OctahedronGeometry(0.1), new THREE.MeshBasicMaterial({ color: '#fff3b8' }), 34);
  heaven.add(stars);
  const random = seeded(12);
  const places = Array.from({ length: 34 }, () => [random() * 22 - 11, 6.5 + random() * 5.5]);

  const rainbow = new THREE.Group();
  ['#f2675c', '#f7a64a', '#f9dc5c', '#6fc46f', '#5aa9e6', '#9b7fd8'].forEach((color, i) => {
    rainbow.add(new THREE.Mesh(new THREE.RingGeometry(9.7 - i * 0.26, 9.96 - i * 0.26, 60, 1, 0, Math.PI), see(new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }))));
  });
  rainbow.position.set(0, -1.2, -5);
  heaven.add(rainbow);

  // A star falls when the moon is shaken, and now and then by itself
  const fallen = build(fallingStar, true, true).group;
  fallen.visible = false;
  heaven.add(fallen);
  let falls = -9, fallsFrom = -6, nextFall = 90 + Math.random() * 200;
  const poked = { sun: -99, moon: -99 };

  const reach = new THREE.Sphere();

  const time = { value: 0 };
  // Three big ones when it rains, light or dark, and small white ones that sail past on a good day
  const RAIN = '#aab7c4', STORM = '#78849a', SNOW = '#dfe6ec', FAIR = '#f7f8f6';
  const clouds = [[-5.4, 9.0, -2, 1.3], [0.5, 9.7, -3, 1.6], [5.7, 8.9, -1.5, 1.25]].map(([x, y, z, size], i) => {
    const looks = Object.fromEntries([['rain', RAIN], ['storm', STORM], ['snow', SNOW]].map(([name, color]) => [name, makeCloud(i, color)]));
    for (const group of Object.values(looks)) { group.position.set(x, y, z); heaven.add(group); }
    return { looks, x, size };
  });
  const fair = [[0, 8.7, -5, 0.62], [0.36, 9.9, -6, 0.8], [0.7, 7.9, -5.5, 0.5]].map(([from, y, z, size], i) => {
    const group = makeCloud(i + 1, FAIR);
    group.position.set(0, y, z);
    heaven.add(group);
    return { group, from, size, poked: -99 };
  });
  let rainy = 'rain', low = 0;
  const DROPS = 130;
  const drops = many(new THREE.BoxGeometry(0.035, 0.5, 0.035), see(new THREE.MeshBasicMaterial({ color: '#a8d8ff', opacity: 0.8 })), DROPS);
  scene.add(drops);
  const SQUEEZED = 26; // drops out of one small cloud
  const squeezed = many(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: '#4f9fd0' }), SQUEEZED);
  heaven.add(squeezed);
  const mist = many(new THREE.SphereGeometry(1, 16, 10), see(new THREE.ShaderMaterial({
    uniforms: { thick: { value: 0 } },
    vertexShader: 'varying float soft; void main() { vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.); soft = normalize((modelViewMatrix * instanceMatrix * vec4(normal, 0.)).xyz).z; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float thick; varying float soft; void main() { gl_FragColor = vec4(.93, .95, .98, thick * smoothstep(0., 1., soft) * smoothstep(0., 1., soft)); }',
  })), 12);
  scene.add(mist);

  const SPARKS = 28, BURSTS = 4;
  const sparks = many(new THREE.OctahedronGeometry(0.13), new THREE.MeshBasicMaterial(), SPARKS * BURSTS);
  const colors = ['#ff6fb5', '#ffd23f', '#3ff0e0', '#ff7a4a', '#b18cff'].map((color) => new THREE.Color(color));
  for (let i = 0; i < SPARKS * BURSTS; i++) sparks.setColorAt(i, colors[0]);
  heaven.add(sparks);
  const bursts = Array.from({ length: BURSTS }, (_, i) => ({ from: -9, x: 0, y: 0, wait: i * 0.7 }));
  let partyUntil = 0, bangs = 0;

  let kind = 'clear', changes = 0, wet = 0, foggy = 0, bow = 0, bowUntil = 0, flashUntil = 0, nextFlash = 0;

  return {
    get weather() { return kind; },
    get rainbow() { return rainbow.visible; },
    get sunset() { return low > 0.4 && sunball.group.visible; },
    get wet() { return wet; },
    // What is under the mouse up there: sun, moon, or the number of a small cloud
    at(ray) {
      let best = null;
      // A little generous: they are small, and round enough
      for (const [what, group, wide] of [['sun', sunball.group, 1.05], ['moon', moon.group, 1], ...fair.map(({ group }, i) => [i, group, 0.95])]) {
        if (!group.visible || group.scale.x < 0.2) continue;
        group.getWorldPosition(reach.center);
        reach.radius = wide * group.scale.x * heaven.scale.x;
        const distance = ray.ray.intersectsSphere(reach) ? ray.ray.origin.distanceTo(reach.center) : Infinity;
        if (distance < (best?.distance ?? Infinity)) best = { what, distance };
      }
      return best?.what ?? null;
    },
    get starFalls() { return fallen.visible; },
    poke(what) {
      if (what in poked) poked[what] = time.value; else fair[what].poked = time.value;
      if (what === 'moon') { falls = time.value + 0.5; fallsFrom = -9 + Math.random() * 6; }
    },
    get gloom() { return Math.max(wet, foggy * 0.5); },
    get flash() { return flashUntil > time.value; },
    // For the demo: the next kind of weather, right now
    set(wanted) { if (WET[kind] && !WET[wanted]) bowUntil = time.value + 25; kind = wanted; changes = time.value + 400; },
    // How many fireworks went off since the last time somebody asked
    takeBangs() { const count = bangs; bangs = 0; return count; },
    party(seconds) { partyUntil = Math.max(partyUntil, time.value + seconds); },
    tick(now, delta, { hour, dark, season, date, view, middle, size, calm, bigMoon, hidden }) {
      time.value = now;
      heaven.scale.setScalar(view / 12);
      heaven.position.y = middle - 1.2;
      const ease = 1 - Math.exp(-delta * 0.9);

      if (now > changes) {
        const wasWet = WET[kind];
        kind = kind !== 'clear' || changes === 0 || Math.random() < 0.35 ? 'clear' : ['rain', 'rain', 'fog', 'storm'][Math.floor(Math.random() * 4)];
        changes = now + (kind === 'clear' ? 420 + Math.random() * 700 : 150 + Math.random() * 240);
        if (wasWet && !WET[kind]) bowUntil = now + 100;
      }
      const quiet = calm || hidden;
      wet += ((quiet ? 0 : WET[kind]) - wet) * ease;
      foggy += ((quiet || kind !== 'fog' ? 0 : 1) - foggy) * ease;
      const snowing = season === 'winter';

      // The sun and the moon cross the sky at the pace of the real ones.
      const across = (from) => ((hour - from + 24) % 24) / 12; // 0 rises, 1 sets
      // Up from behind one side of the island, high over the city, and down behind the other side. So the sky tells the time.
      const place = ({ group, tick }, part, size, since) => {
        const grown = size * Math.min(1, part / 0.03, (1 - part) / 0.03);
        group.visible = grown > 0.03;
        if (!group.visible) return;
        group.position.set(-9.6 * Math.cos(part * Math.PI), 0.6 + Math.sin(part * Math.PI) * 8.7 - Math.max(0, size - 1), -8);
        const soft = pudding(since);
        group.scale.set(grown * (1 + soft), grown * (1 - soft), grown);
        tick(now, since);
      };
      const clear = 1 - Math.max(wet, foggy);
      place(sunball, across(6), clear, now - poked.sun);
      low = across(6) < 1 ? THREE.MathUtils.smoothstep(across(6), 0.85, 1) : 0;
      place(moon, across(18), clear * (bigMoon ? 1.7 : 1), now - poked.moon);
      moon.show(bigMoon ? 0.5 : moonOn(date));
      stars.visible = dark > 0.1 && clear > 0.1;
      if (stars.visible) {
        for (let i = 0; i < 34; i++) put(stars, i, places[i][0], places[i][1], -6, dark * clear * (0.5 + (i % 3) * 0.25 + Math.sin(now * 2 + i * 2) * 0.25));
        stars.instanceMatrix.needsUpdate = true;
      }

      if (dark > 0.6 && clear > 0.7 && !quiet && now > nextFall) { falls = now; fallsFrom = -9 + Math.random() * 6; nextFall = now + 240 + Math.random() * 400; }
      const flown = (now - falls) / 1.5;
      fallen.visible = flown > 0 && flown < 1 && !hidden;
      if (fallen.visible) { fallen.position.set(fallsFrom + flown * 9.5, 11.6 - flown * 5.6, -4); fallen.scale.setScalar(Math.max(0.01, Math.min(1, flown * 6, (1 - flown) * 5)) * 1.05); }

      bow += ((now < bowUntil && dark < 0.3 && !quiet && !snowing ? 0.75 : 0) - bow) * ease * 0.6;
      rainbow.visible = bow > 0.01;
      rainbow.scale.setScalar((size / view) * 1.02); // its feet stay behind the island
      for (const band of rainbow.children) band.material.opacity = bow;

      if (WET[kind]) rainy = snowing ? 'snow' : kind;
      for (const [i, { looks, x, size }] of clouds.entries()) {
        for (const [name, group] of Object.entries(looks)) {
          group.visible = wet > 0.03 && name === rainy;
          group.scale.setScalar(size * wet);
          group.position.x = x + Math.sin(now * 0.15 + i * 2) * 0.8;
        }
      }
      squeezed.count = 0;
      for (const { group, from, size, poked: when } of fair) {
        const part = (from + now / 420) % 1; // seven minutes from one side to the other
        const grown = size * clear * Math.min(1, part / 0.08, (1 - part) / 0.08);
        group.visible = !hidden && grown > 0.03;
        const since = now - when, soft = pudding(since) + (since < RAINS ? 0.12 * Math.sin(Math.min(1, since / RAINS) * Math.PI) : 0), full = Math.max(0.01, grown);
        group.scale.set(full * (1 + soft), full * (1 - soft), full);
        group.position.x = -8.6 + part * 17.2;
        // Squeezed like a sponge
        if (since < RAINS + 1 && group.visible) {
          for (let i = squeezed.count, n = 0; n < SQUEEZED && i < SQUEEZED; n++, i++) {
            const t = (since * 1.1 + n * 0.618) % 1, started = since - t / 1.1;
            put(squeezed, i, group.position.x + (((n * 0.7549) % 1) - 0.5) * size * 2.3, group.position.y - 0.4 - t * (snowing ? 2.5 : 4.5), group.position.z + 0.3, started > 0 && started < RAINS ? 1 - t * 0.4 : 0, started > 0 && started < RAINS ? (snowing ? 1 : 1.9) * (1 - t * 0.4) : 0);
            squeezed.count = i + 1;
          }
        }
      }
      squeezed.instanceMatrix.needsUpdate = squeezed.count > 0;
      drops.count = snowing ? 0 : Math.round(DROPS * wet);
      for (let i = 0; i < drops.count; i++) {
        const a = i * 2.399, out = Math.sqrt((i * 0.618) % 1) * view * 0.8;
        put(drops, i, Math.sin(a) * out, 9 - ((now * 11 + i * 1.7) % 9), Math.cos(a) * out, 1);
      }
      drops.instanceMatrix.needsUpdate = true;
      mist.visible = foggy > 0.02;
      if (mist.visible) {
        mist.material.uniforms.thick.value = foggy * 0.6;
        for (let i = 0; i < 12; i++) { const a = i * 0.524 + now * 0.02; const out = view * (0.3 + (i % 3) * 0.2); put(mist, i, Math.sin(a) * out, 0.9 + (i % 2) * 0.6, Math.cos(a) * out, view * 0.3, view * 0.13, view * 0.25); }
        mist.instanceMatrix.needsUpdate = true;
      }
      if (kind === 'storm' && !snowing && wet > 0.6 && now > nextFlash) { flashUntil = now + 0.16; nextFlash = now + 5 + Math.random() * 14; }

      const party = now < partyUntil && !hidden;
      sparks.visible = false;
      for (const [b, burst] of bursts.entries()) {
        let age = now - burst.from;
        if (age > 1.7 + burst.wait && party) { Object.assign(burst, { from: now, x: Math.random() * 16 - 8, y: 8 + Math.random() * 2.6, wait: Math.random() * 0.9 }); age = 0; bangs++; const color = colors[Math.floor(Math.random() * colors.length)]; for (let i = 0; i < SPARKS; i++) sparks.setColorAt(b * SPARKS + i, color); sparks.instanceColor.needsUpdate = true; }
        const alive = age < 1.7;
        if (alive) sparks.visible = true;
        if (!alive && burst.gone) continue;
        burst.gone = !alive;
        for (let i = 0; i < SPARKS; i++) {
          const a = i * 2.399, up = 1 - (2 * (i + 0.5)) / SPARKS, flat = Math.sqrt(1 - up * up), far = 2.3 * (1 - Math.exp(-age * 2.6));
          put(sparks, b * SPARKS + i, burst.x + Math.cos(a) * flat * far, burst.y + up * far - age * age * 0.5, -3 + Math.sin(a) * flat * far, alive ? 1.3 * (1 - age / 1.7) : 0);
        }
      }
      sparks.instanceMatrix.needsUpdate = sparks.visible;
    },
  };
}
