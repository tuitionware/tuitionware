// Now and then something goes wrong, and the user can help by hand.
// Nothing is ever lost: if nobody helps, he sorts it out himself after a while.
import * as THREE from './three.module.js';
import * as make from './buildings.js';
import { ERA_NAMES, HISTORY, ROAD } from './history.js';
import { build, seeded } from './kit.js';

const HOME = new THREE.Vector3(7.3, 8.3, 2.5); // where a helping thing floats until somebody takes it
const WORK = 2.4; // seconds it takes to help
const between = (from, to) => (era) => ERA_NAMES.indexOf(era) >= ERA_NAMES.indexOf(from) && ERA_NAMES.indexOf(era) <= ERA_NAMES.indexOf(to);
const any = (list) => list[Math.floor(Math.random() * list.length)];
const isHouse = (item) => item.name !== 'lighthouse' && item.name !== 'powerHouse' && /tent|hut|house|hall|inn$|cottage|villa|suburb|barn|market|granary|brickRow|library|cinema|arcade|motel|apartments/i.test(item.name);

// when: which eras. tool: what the user drags. target: where to drag it ('him' or a building).
// throwAway: the thing itself is the trouble, and has to be dragged off the island.
const TROUBLES = {
  spark: { when: () => false, tool: 'stormCloud', find: (world) => any(world.finished((item) => item.name === 'campfire')), effect: 'bolt' },
  hungry: { when: between('stone', 'village'), tool: 'cookie', target: 'him' },
  drought: { when: between('farm', 'discovery'), tool: 'rainCloud', find: (world) => any(world.finished((item) => item.name === 'field')), effect: 'drops', often: 3 },
  fire: { when: between('tribe', 'neon'), tool: 'rainCloud', find: (world) => any(world.finished(isHouse)), effect: 'drops' },
  snow: { when: between('farm', 'electric'), tool: 'sunBall', target: 'middle' },
  boulder: { when: between('farm', 'discovery'), throwAway: 'boulder' },
  meteor: { when: between('bronze', 'space'), throwAway: 'meteor' },
  lonely: { when: between('stone', 'space'), tool: 'glove', target: 'him' },
  smog: { when: between('steam', 'city'), tool: 'windCloud', target: 'middle', often: 2 },
  tired: { when: between('steam', 'space'), tool: 'coffee', target: 'him' },
  blackout: { when: between('electric', 'future'), atNight: true, tool: 'stormCloud', find: (world) => any(world.finished((item) => /powerHouse|coolingTowers|windTurbine/.test(item.name))), effect: 'bolt', often: 3 },
  signal: { when: between('electric', 'future'), tool: 'glove', find: (world) => any(world.finished((item) => /tvTower|dish/.test(item.name))) },
  ufo: { when: between('online', 'space'), throwAway: 'ufo' },
  // These break buildings. He repairs them when it is over: see repair.js
  tornado: { when: between('farm', 'space'), throwAway: 'tornado', often: 2, stays: 34, hits: [6, 14, 23], much: 0.55 },
  // Never by itself: only when somebody takes the window and shakes it. The longer, the worse.
  earthquake: { when: () => false, shaken: true, hits: [1, 2.6, 4.4], much: 0.35, lean: 0.13 },
  flood: { when: between('farm', 'space'), tool: 'sunBall', target: 'middle', hits: [13], much: 0.4, notInWinter: true, builds: 'dam' },
  hail: { when: between('farm', 'space'), throwAway: 'hailCloud', stays: 36, hits: [7, 16, 26], much: 0.4 },
};
const CALMS = 1.6; // seconds until the ground is still again
const TORNADO_GRIP = 2.4; // how high you grab it
const FLOOD = 0.5; // how high the water gets
const DAM_BLOWS = { real: 34, demo: 12 };

const UFO_HIGH = 7.6; // above what he says about it, or nobody could grab it
export function makeTroubles({ scene, world, people, say, gift, snow, repair, sound, demo }) {
  const land = world.land;
  const models = {};
  scene.add(models.beam = make.lightBeam());
  // Models are made the first time they are needed.
  function prop(name, parent = scene) {
    if (!models[name]) {
      const model = build((k) => make[name](k, seeded(9)), true);
      model.show(Infinity);
      ticking.push(model);
      // Drawn last, so his hidden shape never shows through a cloud
      model.group.traverse((each) => { each.renderOrder = 3; each.castShadow = name !== 'marker' && name !== 'beam' && each.castShadow; });
      parent.add(model.group);
      models[name] = model.group;
    }
    return models[name];
  }
  const ticking = [];
  const hideAll = () => { for (const group of Object.values(models)) group.visible = false; };

  // ---------- The water of a flood. It runs over the edge of the island ----------

  const WAVES = 72, SPREAD = [0, 2, 3.6, 5.2, 6.8, 8.2, 9.4, 10.5, 1, 1.004, 1.012, 1.016]; // the last four are the edge
  const FALLS = [0, 0, -0.35, -1.6];
  let water = null;
  function makeWater() {
    const place = new Float32Array(SPREAD.length * WAVES * 3), index = [];
    for (let j = 1; j < SPREAD.length; j++) for (let i = 0; i < WAVES; i++) { const at = j * WAVES + i, next = j * WAVES + ((i + 1) % WAVES); index.push(at - WAVES, at, next, at - WAVES, next, next - WAVES); }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(place, 3).setUsage(THREE.DynamicDrawUsage));
    geometry.setIndex(index);
    water = new THREE.Mesh(geometry, new THREE.MeshToonMaterial({ color: '#5aa9cf', transparent: true, opacity: 0.74, depthWrite: false, side: THREE.DoubleSide }));
    water.frustumCulled = false;
    water.renderOrder = 3;
    water.name = 'water';
    scene.add(water);
    models.water = water;
    const foam = new THREE.Mesh(new THREE.TorusGeometry(1, 0.007, 6, 90).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#eaf6fb' }));
    foam.renderOrder = 4;
    water.add(foam);
  }
  function showWater(time, high) {
    if (!water) makeWater();
    water.visible = high > 0.02;
    if (!water.visible) return;
    const { size } = world, { position } = water.geometry.attributes;
    SPREAD.forEach((far, j) => {
      const edge = j - (SPREAD.length - 4), r = edge >= 0 ? size * far : Math.min(far, size * 0.985);
      for (let i = 0; i < WAVES; i++) {
        const a = (i / WAVES) * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r;
        const wave = (Math.sin(x * 1.1 + time * 2.1) + Math.sin(z * 1.4 - time * 1.7) + Math.sin((x + z) * 0.7 + time * 1.2)) * 0.028;
        position.setXYZ(j * WAVES + i, x, high + wave + (edge > 0 ? FALLS[edge] * Math.min(1, high * 3) * (1 + Math.sin(i * 2.4 + time * 6) * 0.12) : 0), z);
      }
    });
    position.needsUpdate = true;
    water.geometry.computeVertexNormals();
    water.children[0].scale.set(size, size, size);
    water.children[0].position.y = high + 0.01;
  }

  // ---------- Ice that jumps when it lands ----------

  const STONES = 34;
  let ice = null;
  const holder = new THREE.Object3D();
  function showIce(time, at) {
    if (!ice) {
      ice = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 1), new THREE.MeshToonMaterial({ color: '#dfebf5' }), STONES);
      ice.frustumCulled = false;
      ice.renderOrder = 3;
      ice.castShadow = true;
      scene.add(ice);
      models.ice = ice;
    }
    ice.visible = true;
    for (let i = 0; i < STONES; i++) {
      const t = (time * 0.75 + i * 0.618) % 1, a = i * 2.399 + Math.floor(time * 0.75 + i * 0.618) * 1.7, out = Math.sqrt((i * 0.618) % 1) * 2.6;
      const falls = Math.min(1, t / 0.55), jumps = Math.max(0, (t - 0.55) / 0.45), far = out + jumps * 0.7;
      holder.position.set(at.x + Math.sin(a) * far, falls < 1 ? at.y - 0.7 - falls * falls * (at.y - 0.8) : 0.1 + Math.sin(jumps * Math.PI) * 0.55, at.z + Math.cos(a) * far);
      holder.scale.setScalar((0.6 + (i % 4) * 0.22) * (1 - jumps ** 3));
      holder.rotation.set(time * 5 + i, i, 0);
      holder.updateMatrix();
      ice.setMatrixAt(i, holder.matrix);
    }
    ice.instanceMatrix.needsUpdate = true;
  }

  let trouble = null; // what is wrong right now
  let next = Infinity; // when the next one may come
  let lastKind = null;
  let sparked = false;
  const goal = new THREE.Vector3();
  const spot = new THREE.Vector3();

  // Never at regular times: somewhere between ten minutes and an hour apart, and only while the window can be seen.
  const later = (time) => { next = time + (demo ? 14 + Math.random() * 14 : 600 + Math.random() ** 1.5 * 3000); };

  function start(kind, time) {
    const plan = TROUBLES[kind];
    if (!plan) return false; // while he is leaving nothing goes wrong
    const place = plan.find ? plan.find(world) : null;
    if (plan.find && !place) return false;
    trouble = {
      kind, plan, place, since: time, work: 0, state: 'waiting', held: false, flying: false,
      until: time + (demo ? 25 : 240),
      at: HOME.clone(), over: HOME.clone(), speed: new THREE.Vector3(),
      angle: Math.random() * Math.PI * 2, // where a boulder or a meteor turns up
      last: time, hits: plan.hits?.map((at) => at * (demo && !plan.shaken ? 0.7 : 1)) ?? [], built: 0, drained: 0, left: false,
    };
    if (plan.builds) { // where he will build, at the front, next to one of the gaps
      const radius = Math.min(7.3, world.size - 0.75), angle = Math.round((-land.rotation.y - 0.3) / (Math.PI / 6)) * (Math.PI / 6);
      trouble.job = { stand: true, radius, angle: angle - 0.12 };
      trouble.dam = { radius, angle: angle + 0.1 };
    }
    if (plan.throwAway === 'boulder') { trouble.angle = -land.rotation.y + (Math.random() - 0.5) * 1.8; onLand(ROAD, trouble.angle, 0, trouble.at); }
    if (plan.throwAway === 'meteor') trouble.at.set(-7, 9, -1);
    if (plan.throwAway === 'ufo') trouble.at.set(-9, 8, 0);
    if (kind === 'tornado') trouble.at.set(-11, 0, -3);
    if (kind === 'hail') trouble.at.set(-10, 7.2, -1);
    lastKind = kind;
    say(kind, 'ask');
    return true;
  }

  const onLand = (radius, angle, y, out) => land.localToWorld(out.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius));

  function findGoal() {
    const { plan, place } = trouble;
    if (plan.target === 'him') { people()[0].root.getWorldPosition(goal); goal.y = 2.1; return; }
    if (plan.target === 'middle') { goal.set(0, 3.4, 0); return; }
    place.model.group.getWorldPosition(goal);
    goal.y = Math.min(place.model.height, 6) + (trouble.kind === 'signal' ? 0.5 : trouble.kind === 'spark' ? 2.4 : 1.7);
  }

  // The dry field is green again, and the lights are back on
  function putRight() {
    const { place } = trouble;
    if (place && world.isStanding(place.item)) { place.model.group.visible = true; place.model.moving = true; }
    hideAll();
    snow.freeze = 0;
    land.position.set(0, 0, 0);
  }

  function finish(helped, time) {
    const { kind, place } = trouble;
    putRight();
    if (place && world.isStanding(place.item)) world.poof(place.item);
    if (kind === 'spark') sparked = true;
    if (helped) {
      for (const person of people()) person.cheer(time, kind === 'tired');
      gift();
    }
    say(kind, helped ? 'thanks' : 'alone');
    trouble = null;
    later(time);
  }

  function pickKind(era, dark, winter) {
    const fitting = Object.entries(TROUBLES).filter(([kind, plan]) => kind !== lastKind && plan.when(era) && !(plan.notInWinter && winter) && !(plan.hits && repair.active) && (!plan.atNight || dark > 0.6));
    const bag = fitting.flatMap(([kind, plan]) => Array(plan.often ?? 1).fill(kind));
    return any(bag);
  }

  // Shows what is wrong. strength goes from 1 to 0 while it is being fixed.
  function showTrouble(time, strength) {
    const { kind, place, at } = trouble;
    if (kind === 'spark') place.model.moving = false;
    if (kind === 'drought') {
      const dry = prop('dryField', land);
      dry.visible = true;
      dry.position.copy(place.model.group.position);
      dry.rotation.copy(place.model.group.rotation);
      place.model.group.visible = false;
    }
    if (kind === 'fire') {
      const fire = prop('blaze', land);
      fire.visible = true;
      fire.position.copy(place.model.group.position).setY(place.model.height * 0.55);
      fire.rotation.y = -land.rotation.y;
      fire.scale.set(1, 1 + Math.sin(time * 14) * 0.15, 1).multiplyScalar(0.25 + strength * 0.9);
    }
    if (kind === 'snow') {
      const grown = Math.min(1, (time - trouble.since) / 3) * strength;
      snow.freeze = grown;
      const flakes = prop('snowflakes', land);
      flakes.visible = strength > 0.6;
      flakes.position.y = 2 - ((time * 1.1) % 2);
      flakes.rotation.y = Math.sin(time * 0.3) * 0.2;
    }
    if (kind === 'smog') {
      for (let i = 0; i < 3; i++) {
        const cloud = smog(i);
        cloud.visible = true;
        const away = (1 - strength) * 14;
        cloud.position.set(-3.6 + i * 3.4 + Math.sin(time * 0.4 + i) * 0.5 - away, 3 + (i % 2) * 0.9, 1.6 - i * 1.3);
        cloud.scale.setScalar(Math.min(1, (time - trouble.since) / 2) * 1.7);
      }
    }
    if (kind === 'hail' && !trouble.held && trouble.state === 'waiting') showIce(time, at); else if (ice) ice.visible = false;
    if (kind === 'earthquake') {
      const shakes = Math.min(1, (time - trouble.since) * 1.5) * Math.max(0, 1 - (time - trouble.last) / CALMS);
      land.position.set(Math.sin(time * 47) * 0.05 * shakes, Math.abs(Math.sin(time * 31)) * 0.07 * shakes, Math.sin(time * 39 + 1) * 0.05 * shakes);
      const lines = prop('cracks', land);
      lines.visible = true;
      lines.scale.setScalar(Math.max(0.01, Math.min(1, (time - trouble.since) / 2.5)));
      if (shakes > 0.3 && time > (trouble.rumble ?? 0)) { trouble.rumble = time + 0.35 + Math.random() * 0.4; sound.play('stone', 0.35); }
    }
    if (kind === 'flood') {
      if (trouble.built >= 1) trouble.drained += (time - trouble.seen) / 3.5;
      const high = Math.min(1, (time - trouble.since) / 7) * strength * Math.max(0, 1 - trouble.drained);
      showWater(time, high * FLOOD);
      const wall = damModel(), { radius, angle } = trouble.dam;
      wall.group.visible = trouble.built > 0;
      wall.group.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
      wall.group.rotation.y = angle;
      wall.show(Math.ceil(trouble.built * wall.count));
      for (const person of people()) if (person.struck && person.hammering && trouble.built < 1) trouble.built += 1 / (demo ? DAM_BLOWS.demo : DAM_BLOWS.real);
      trouble.seen = time;
    }
    if (kind === 'ufo') {
      const ray = prop('beam');
      ray.visible = trouble.state === 'waiting' && !trouble.held;
      ray.position.copy(at);
      ray.scale.y = Math.max(0.1, at.y) / 3.1;
    }
  }
  let wall = null;
  function damModel() {
    if (!wall) { wall = build((k) => make.dam(k)); land.add(wall.group); models.dam = wall.group; }
    return wall;
  }
  // Something breaks, every few seconds
  function destroy(time) {
    const { plan, hits, since, at, held, state } = trouble;
    if (plan.shaken && time - trouble.last > 0.5) return; // it stopped in time
    if (!hits.length || time - since < hits[0] || held || state !== 'waiting') return;
    const spot = plan.throwAway ? land.worldToLocal(where.copy(at)) : null;
    if (spot && Math.hypot(spot.x, spot.z) > world.size) return;
    if (repair.hit(spot, plan.much, (plan.lean ?? 0) * (Math.random() < 0.5 ? -1 : 1))) sound.play('wood', 0.8);
    else if (spot && time - since < hits[0] + 3) return; // nothing there yet, look again in a moment
    hits.shift();
  }
  const where = new THREE.Vector3();
  const smogs = [];
  function smog(i) {
    if (!smogs[i]) {
      const { group } = build((k) => make.smogCloud(k));
      group.name = `smog${i}`;
      scene.add(group);
      smogs[i] = group;
      models[group.name] = group;
    }
    return smogs[i];
  }

  // The thing floating around, and what it does when it gets there
  function moveTool(time, delta) {
    const { plan } = trouble;
    const tool = prop(plan.tool);
    findGoal();
    const ring = prop('marker');
    ring.visible = trouble.state === 'waiting';
    ring.position.set(goal.x, 0, goal.z);
    const wide = plan.target === 'middle' ? 1.5 : plan.target === 'him' ? 0.75 : 1;
    ring.scale.setScalar(wide * (1 + Math.sin(time * 4) * 0.07));

    // Above the ring or right on top of it: both feel right, so both count.
    const reach = plan.target === 'middle' ? 3.6 : 1.5;
    const isNear = (point) => Math.hypot(point.x - goal.x, point.z - goal.z) < reach;
    const near = isNear(trouble.at) || (trouble.held && isNear(trouble.over));
    if (trouble.state === 'waiting') {
      if (trouble.held) trouble.at.y = THREE.MathUtils.lerp(trouble.at.y, goal.y, 0.3);
      else if (trouble.flying) trouble.at.lerp(goal, Math.min(1, delta * 3.5));
      else trouble.at.lerp(spot.copy(HOME).setY(HOME.y + Math.sin(time * 1.6) * 0.25), Math.min(1, delta * 4));
      if (near && (trouble.held || Math.abs(trouble.at.y - goal.y) < 0.8)) { trouble.state = 'working'; trouble.held = false; }
    } else {
      trouble.at.lerp(goal, Math.min(1, delta * 6));
      trouble.work += delta / WORK;
    }
    const work = trouble.work;
    tool.visible = true;
    tool.position.copy(trouble.at);
    tool.rotation.set(0, Math.sin(time * 1.2) * 0.12, 0);
    tool.scale.setScalar(Math.min(1, (time - trouble.since) * 2));
    if (work > 0) {
      if (plan.effect === 'drops') {
        const rain = prop('drops');
        rain.visible = true;
        rain.position.copy(tool.position);
        rain.position.y -= 1.9 + ((time * 5) % 0.42);
      }
      if (plan.effect === 'bolt') {
        const flash = prop('bolt');
        flash.visible = work > 0.25 && (time * 7) % 1 < 0.6;
        flash.position.set(goal.x, goal.y - 2.2, goal.z + 0.1);
        tool.position.x += Math.sin(time * 50) * 0.06;
      }
      if (plan.tool === 'glove') tool.position.y += trouble.kind === 'signal' ? Math.abs(Math.sin(time * 6)) * 0.9 : Math.sin(time * 9) * 0.16;
      if (plan.tool === 'cookie' || plan.tool === 'coffee') tool.scale.setScalar(Math.max(0.05, 1 - work)); // he eats it
      if (plan.tool === 'windCloud') { tool.position.x = goal.x + 5 - work; tool.scale.setScalar(1.3 + Math.sin(time * 20) * 0.05); }
      if (plan.tool === 'sunBall') tool.scale.setScalar(1 + Math.sin(work * Math.PI) * 0.5);
    }
    return 1 - Math.min(1, work);
  }

  function moveIntruder(time, delta) {
    const { plan, at, speed } = trouble;
    const thing = prop(plan.throwAway);
    if (trouble.state === 'waiting' && !trouble.held) {
      if (trouble.flying) { trouble.state = 'thrown'; speed.set(at.x < 0 ? -9 : 9, 7, 0); }
      else if (trouble.kind === 'meteor') {
        spot.set(-3.2 + Math.sin(time * 0.5) * 0.4, 6.4 - Math.min(2.4, (time - trouble.since) * (demo ? 0.1 : 0.012)), 1);
        at.lerp(spot, Math.min(1, delta * 1.5));
      } else if (trouble.kind === 'tornado') {
        // It wanders between the inner and the outer houses, in from the left
        const age = time - trouble.since, a = trouble.angle + age * 0.2, r = Math.min(world.size - 1.4, 4.9 + Math.sin(age * 0.55) * 1.5);
        at.lerp(spot.set(Math.sin(a) * r, 0, Math.cos(a) * r), Math.min(1, delta * 0.8));
      } else if (trouble.kind === 'hail') {
        const age = time - trouble.since, a = trouble.angle + Math.floor(age / 9) * 2.2;
        at.lerp(spot.set(Math.sin(a) * 4.2 + Math.sin(time * 0.9) * 0.3, 6.6 + Math.sin(time * 1.6) * 0.15, Math.cos(a) * 3.2), Math.min(1, delta * 1.1));
      } else if (trouble.kind === 'ufo') {
        const wanted = world.finished((item) => item.name === 'statue')[0];
        if (wanted) wanted.model.group.getWorldPosition(spot).setY(UFO_HIGH); else spot.set(0, UFO_HIGH, 0);
        spot.x += Math.sin(time * 1.3) * 0.4;
        at.lerp(spot, Math.min(1, delta * 1.4));
      }
    }
    // It gets bored
    if (trouble.state === 'waiting' && !trouble.held && plan.stays && time - trouble.since > plan.stays * (demo ? 0.7 : 1)) {
      Object.assign(trouble, { state: 'thrown', left: true });
      speed.set(at.x < 0 ? -6 : 6, trouble.kind === 'hail' ? 2 : 0, -1);
    }
    // Let go of it outside the island and it's gone.
    if (trouble.state === 'waiting' && trouble.held && Math.hypot(at.x, at.z) > 7.6) {
      trouble.state = 'thrown';
      trouble.held = false;
      speed.set(at.x, trouble.kind === 'tornado' ? 2.5 : 6, at.z * 0.3).normalize().multiplyScalar(13);
    }
    if (trouble.state === 'thrown') {
      at.addScaledVector(speed, delta);
      speed.y -= delta * (trouble.kind === 'boulder' ? 16 : 0);
      trouble.work += delta / 1.3;
    }
    thing.visible = true;
    thing.position.copy(at);
    thing.scale.setScalar(Math.min(1, (time - trouble.since) * 2));
    // The fire of a meteor always points back to where it came from
    if (trouble.kind === 'meteor') thing.rotation.set(0, 0, (trouble.state === 'thrown' ? Math.atan2(speed.x, -speed.y) : 0.62) + Math.sin(time * 9) * (trouble.held ? 0.12 : 0.03));
    else if (trouble.kind === 'tornado') {
      thing.rotation.set(0, 0, trouble.held ? Math.sin(time * 7) * 0.16 : trouble.state === 'thrown' ? -Math.sign(speed.x) * 0.3 : Math.sin(time * 0.9) * 0.05);
      thing.scale.multiplyScalar(0.94 * (trouble.state === 'thrown' ? Math.max(0.05, 1 - trouble.work * 0.7) : 1));
    } else if (trouble.kind === 'hail') { thing.rotation.set(0, 0, trouble.held ? Math.sin(time * 9) * 0.12 : 0); thing.scale.multiplyScalar(1.15); }
    else thing.rotation.set(0, trouble.kind === 'ufo' ? time * 2 : 0, trouble.state === 'thrown' ? trouble.work * -9 : trouble.held ? Math.sin(time * 9) * 0.12 : 0);
    return 1;
  }

  // ---------- Birds, just passing ----------

  const flock = [0, 1, 2].map((i) => {
    const { group } = build(make.bird);
    scene.add(group);
    group.visible = false;
    return { group, i };
  });
  let birdsAt = 20 + Math.random() * 60;
  function flyBirds(time) {
    const age = time - birdsAt;
    if (age > 12) { birdsAt = time + 60 + Math.random() * 240; }
    for (const { group, i } of flock) {
      group.visible = age > 0 && age < 12;
      group.position.set(-13 + age * 2.2 - (i % 2) * 0.9 - i * 0.5, 7.2 + Math.sin(age + i) * 0.2 - i * 0.4, 0.5 + i * 0.7);
      group.scale.set(1, 1 + Math.sin(time * 11 + i) * 0.9, 1);
    }
  }

  return {
    get active() { return trouble; },
    // Where he should stand and worry. null means: wherever he is.
    get plot() {
      if (!trouble) return undefined;
      if (trouble.job && !trouble.drained && (trouble.state === 'waiting')) return trouble.job;
      return trouble.place?.item.plot ?? null;
    },
    get dark() { return trouble?.kind === 'blackout' && trouble.work < 0.9; },
    get flash() { return trouble?.plan.effect === 'bolt' && models.bolt?.visible === true; },
    // The ball around the thing that can be grabbed
    grabBall(out) {
      if (!trouble || trouble.plan.shaken || trouble.state !== 'waiting') return false;
      out.center.copy(trouble.at);
      if (trouble.kind === 'boulder') out.center.y += 0.7;
      if (trouble.kind === 'tornado') out.center.y += TORNADO_GRIP;
      out.radius = trouble.kind === 'tornado' ? 1.9 : 1.35;
      return true;
    },
    grab() { trouble.held = true; trouble.flying = false; },
    // ground: the place on the island right under the mouse
    drag(point, ground) { if (trouble?.held) { trouble.at.x = point.x; trouble.at.z = point.z; trouble.over.copy(ground); } },
    get height() { return trouble ? trouble.at.y + (trouble.kind === 'tornado' ? TORNADO_GRIP : 0) : 0; },
    // How hard it blows, 0 to 1, for the sound
    get wind() { return trouble?.kind === 'tornado' ? 0.9 : trouble?.kind === 'hail' ? 0.4 : 0; },
    // A click without dragging: it goes there by itself.
    release(clicked) { if (trouble) { trouble.held = false; if (clicked) trouble.flying = true; } },
    soon() { if (!trouble) next = 0; },
    start(kind, time) { if (trouble) finish(false, time); return start(kind, time); },
    // The right tool from the big hand helps too. Returns true if this is what he needed.
    helpWith(tool, point) {
      if (!trouble || trouble.state !== 'waiting' || trouble.plan.tool !== tool) return false;
      findGoal();
      if (Math.hypot(point.x - goal.x, point.z - goal.z) > 4.5 && trouble.plan.target !== 'middle') return false;
      trouble.flying = true;
      return true;
    },
    // The window is being shaken
    shake(time) { if (trouble?.kind === 'earthquake') trouble.last = time; else if (!trouble) start('earthquake', time); },
    stop(time) { if (trouble) finish(false, time); },
    tick(time, delta, { hours, era, hidden, dark, winter, quiet, wait }) {
      flyBirds(time);
      if (next === Infinity) later(time);
      if (era === 'nothing') sparked = false; // a new world needs a new fire
      if (quiet || hidden || era === 'nothing') { if (trouble) { putRight(); trouble = null; later(time); } return; }
      if (!trouble) {
        const fire = HISTORY[0];
        if (!sparked && hours >= fire.end && hours < fire.end + 0.15) start('spark', time);
        else if (time > next && !wait && !start(pickKind(era, dark, winter), time)) next = time + 5;
        if (!trouble) return;
      }
      if (trouble.place && !world.isStanding(trouble.place.item)) { hideAll(); trouble = null; later(time); return; }
      destroy(time);
      for (const model of ticking) if (model.group.visible) model.tick(time);
      const strength = trouble.plan.shaken ? 1 : trouble.plan.throwAway ? moveIntruder(time, delta) : moveTool(time, delta);
      showTrouble(time, strength);
      if (trouble.work >= 1) finish(!trouble.left, time);
      else if (trouble.drained >= 1 || (trouble.kind === 'earthquake' && time - trouble.last > CALMS)) finish(false, time);
      else if (time > trouble.until && trouble.state === 'waiting' && !trouble.held) finish(false, time);
    },
  };
}
