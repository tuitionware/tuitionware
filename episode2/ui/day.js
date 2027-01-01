// His day: he gets hungry, tired and moody like everybody else. He eats, sleeps, sulks, has hobbies and takes Sundays off.
// The history of the island doesn't wait for him, so nothing is ever lost while he fishes.
// All of this lives in memory only. Every time the app starts, it's simply another day.
import * as THREE from './three.module.js';
import * as make from './buildings.js';
import { ERA_NAMES, ROAD } from './history.js';
import { build, seeded } from './kit.js';
import { shovelBeat, SHOVEL_THROW } from './builder.js';

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const index = (era) => ERA_NAMES.indexOf(era);
const clamp = (value, from = -1, to = 1) => Math.min(to, Math.max(from, value));

// held: in his hands. set: stands in front of him. dry: not in the rain.
const HOBBIES = {
  fish: { pose: 'fish', held: 'fishingRod', seconds: 60 },
  skyFish: { pose: 'fish', held: 'fishingRod', seconds: 60 },
  paint: { pose: 'paint', set: 'easel', toCamera: true, grows: true, dry: true, seconds: 60 },
  guitar: { pose: 'guitar', held: 'guitar', seconds: 45 },
  drum: { pose: 'drum', set: 'drum', near: 0.62, seconds: 40 },
  read: { pose: 'read', held: 'book', seconds: 60 },
  phone: { pose: 'read', held: 'phone', seconds: 60 },
  chess: { pose: 'chess', set: 'chess', dog: true, seconds: 60 },
  kite: { pose: 'kite', held: 'kite', dry: true, seconds: 50 },
  yoga: { pose: 'yoga', set: 'mat', near: 0, seconds: 40 },
  stars: { pose: 'stars', set: 'spyglass', near: 0.75, night: true, dry: true, seconds: 50 },
  grill: { pose: 'grill', set: 'grill', near: 0.8, dry: true, seconds: 50 },
  record: { pose: 'dance', set: 'gramophone', near: 1.1, toCamera: true, seconds: 40 },
  stones: { pose: 'stones', set: 'stoneStack', near: 0.7, grows: true, seconds: 45 },
  goggles: { pose: 'goggles', worn: 'goggles', seconds: 45 },
};
const LIKES = {
  stone: ['stones', 'drum', 'skyFish'], tribe: ['drum', 'skyFish', 'stones'], farm: ['skyFish', 'guitar', 'drum'], bronze: ['paint', 'skyFish', 'chess'], iron: ['guitar', 'fish', 'chess'],
  empire: ['read', 'fish', 'yoga', 'paint'], village: ['guitar', 'fish', 'chess'], kingdom: ['chess', 'guitar', 'fish'], discovery: ['stars', 'paint', 'fish', 'read'], steam: ['read', 'kite', 'chess', 'stars'],
  electric: ['record', 'read', 'fish', 'kite'], atomic: ['grill', 'record', 'kite'], city: ['record', 'grill', 'guitar'], neon: ['record', 'guitar', 'chess'], online: ['phone', 'yoga', 'read'],
  green: ['yoga', 'fish', 'kite', 'paint'], future: ['goggles', 'yoga', 'chess'], space: ['stars', 'goggles', 'guitar'],
};
const BEDS = [['stone', 'bedStraw', 0.3], ['iron', 'bedWood', 0.58], ['steam', 'bedBrass', 0.58], ['city', 'bedWater', 0.5], ['online', 'bedFuton', 0.26], ['future', 'bedFloat', 0.48]];
// What he clears the road with: [from which age, model, how he uses it, how fast he goes]
const SHOVELS = [['stone', 'woodShovel', 'shovel', 0.42], ['iron', 'snowShovel', 'shovel', 0.46], ['atomic', 'snowBlower', 'blow', 0.8]];
const ENOUGH = 0.55; // of the road is white again
const FIRST_SUNDAY = 'empire'; // nobody had one before that
const HOUSE = /tent|hut$|house$|longhouse|villa|cottage|inn$|brickRow|suburb|apartments|Tower|spire|pod|leanTo|cabin$|homes$/i;
const FOOD_FROM_FIELD = /^(field|greenhouse|verticalFarm)$/;

// What the big hand does to his mood
const FELT = {
  him: { rain: -0.35, sun: 0.35, lightning: -0.5, wind: -0.1, seed: 0.2, food: 0.6, ball: -0.3, magnet: -0.2 },
  dog: { lightning: -0.4, food: 0.3, ball: 0.4, seed: 0.2, sun: 0.2 },
  building: { magnet: -0.3, lightning: -0.4 },
  fire: { rain: -0.4 },
  ground: { sun: 0.1, seed: 0.1, food: 0.1 },
};

export function makeDay({ world, people, life, snow, sound, lines, say, see, demo }) {
  const land = world.land;
  const pace = demo ? { hungry: 75, mood: 25, crop: 60, wetCrop: 12, work: 13, first: 4, nap: 22, up: 9 } : { hungry: 1700, mood: 400, crop: 3000, wetCrop: 480, work: 420, first: 22, nap: 1500, up: 420 }; // seconds
  let crop = 0.35 + Math.random() * 0.5; // 1 is ripe
  let sky = { wet: 0 };
  const minds = new Map();
  const mindOf = (person) => {
    if (!minds.has(person)) minds.set(person, { hunger: 0.3 + Math.random() * 0.35, mood: 0.2, plan: null, next: pace.first * (1 + Math.random()), last: null, props: {}, wanted: null, fed: false });
    return minds.get(person);
  };

  function model(mind, name, parent) {
    const made = (mind.props[name] ??= build((k) => make[name](k, seeded(4)), true));
    if (made.group.parent !== parent) parent.add(made.group);
    return made;
  }
  const clear = (mind) => { for (const { group } of Object.values(mind.props)) group.removeFromParent(); };

  function endPlan(person, mind, now, rest) {
    clear(mind);
    mind.plan = null;
    person.daily = null;
    mind.next = now + rest;
  }

  const fields = () => world.finished((item) => FOOD_FROM_FIELD.test(item.name));

  // ---------- Where ----------

  const inFront = (camera, angle) => Math.cos(angle - camera);
  function home(camera) {
    const houses = world.finished((item) => HOUSE.test(item.name) && item.plot.radius > 2 && item.plot.radius < 4);
    houses.sort((a, b) => inFront(camera, b.item.plot.angle) - inFront(camera, a.item.plot.angle));
    // Not right at the front, where the next row of houses would hide him
    return houses[0] ? { radius: ROAD, angle: houses[0].item.plot.angle } : { radius: 1.55, angle: 0.45 };
  }
  function placeFor(name, side) {
    const way = side ? 1 : -1; // he is on the left, she is on the right
    if (name === 'skyFish') return world.size < 8 ? { radius: world.size - 0.5, angle: way * 0.785, face: way * 0.785 } : null;
    if (name === 'fish') {
      if (['moat', 'voyage', 'canal'].some((water) => world.has(water))) return { radius: 8.6, angle: way * 0.785, face: way * 0.785 };
      const water = world.finished((item) => /^(well|fountain)$/.test(item.name))[0];
      return water ? { radius: ROAD, angle: water.item.plot.angle + side * 1.6, face: water.item.plot.angle + Math.PI } : null;
    }
    // At the front, where nothing hides him
    return world.size > 8.2 ? { radius: 7.35, angle: way * 0.524 } : { radius: ROAD, angle: way * 0.785 };
  }

  // ---------- What next ----------

  function choose(person, mind, now, { era, hour, sunday, camera }) {
    const side = person === people()[0] ? 0 : 0.3;
    const way = side ? -1 : 1;
    const night = hour < 6.5;
    const atFire = { radius: 1.5, angle: side ? 0.449 : -0.449, face: camera + way * 0.5 };
    if (mind.wanted) { const name = mind.wanted; mind.wanted = null; return hobby(name); }
    if (mind.hunger > 0.62) {
      const growing = fields();
      if (!growing.length || mind.fed) { mind.fed = false; return { kind: 'meal', what: 'meal', ...atFire, held: lines.foods[era][0], seconds: 16, line: night ? pick(lines.snack) : lines.foods[era][1], full: true, late: night }; }
      if (crop < 0.97) return { kind: 'meal', what: 'meal', ...atFire, held: 'mealBean', seconds: 12, line: pick(lines.bean) };
      const { plot } = growing[0].item;
      return { kind: 'harvest', what: 'harvest', radius: plot.radius > 8 ? 8.75 : ROAD, angle: plot.angle + side, face: plot.angle + (plot.radius > ROAD ? 0 : Math.PI), seconds: 10, line: pick(lines.harvest) };
    }
    if (night && !mind.rested) {
      const place = home(camera);
      const [, bed, high] = BEDS.findLast(([from]) => index(era) >= index(from));
      return { kind: 'sleep', what: 'sleep', radius: place.radius, angle: place.angle + (place.radius > 2 ? side * 1.9 : side * 8), face: camera + way * 1.45, set: bed, near: 0, high, seconds: pace.nap, line: pick(lines.sleep) };
    }
    if (mind.mood < -0.5) return { kind: 'sulk', what: 'sulk', radius: ROAD, angle: way * -0.785, face: camera + way * 0.6, seconds: 25, line: pick(lines.sulk) };
    if (snow.onRoad > ENOUGH && (!night || mind.rested) && (demo || Math.random() < 0.8)) return digging(person, era, way);
    const can = (LIKES[era] ?? []).filter((name) => name !== mind.last && !(HOBBIES[name].dry && sky.wet > 0.3) && !(HOBBIES[name].night && hour > 6 && hour < 18.5) && placeFor(name, side));
    if (night) can.push(...can.filter((name) => HOBBIES[name].night)); // the best time for it
    return can.length ? hobby(pick(can)) : null;

    function hobby(name) {
      const place = placeFor(name, side);
      if (!place) return null;
      const { pose, seconds, ...rest } = HOBBIES[name];
      const line = sunday && !mind.toldSunday ? pick(lines.sunday) : pick(lines.hobbies[name].start);
      mind.toldSunday = sunday;
      mind.last = name;
      return { kind: 'hobby', name, what: pose, face: camera + way * 1.1, ...place, ...rest, seconds, line, end: pick(lines.hobbies[name].end) };
    }
  }

  function digging(person, era, way) {
    const [, held, what, pace] = SHOVELS.findLast(([from]) => index(era) >= index(from));
    const { angle } = person.at;
    return { kind: 'shovel', what, held, pace, sweep: way, radius: ROAD, angle, face: angle + way * (Math.PI / 2), swept: 0, line: pick(what === 'blow' ? lines.blower : lines.shovel), end: pick(lines.shoveled) };
  }
  // The snow goes from in front of him to the outer side of the road.
  function dig(person, plan, group, now) {
    const { x, z } = person.root.position, face = person.root.rotation.y, ahead = { x: x + Math.sin(face) * 0.95, z: z + Math.cos(face) * 0.95 };
    const out = Math.atan2(ahead.x, ahead.z), aside = (far) => ({ x: Math.sin(out) * far, z: Math.cos(out) * far });
    if (plan.what === 'blow') {
      snow.clear(ahead.x, ahead.z, 0.75);
      group.rotation.set(Math.sin(now * 40) * 0.008, 0, 0);
      if (now > (plan.threw ?? 0) + 0.09) { plan.threw = now; snow.toss(now, { ...ahead, y: 1.05 }, aside(ROAD + 1.15), 2, 0.8); }
      return;
    }
    const beat = shovelBeat(now), before = plan.beat ?? beat, up = Math.max(0, Math.min(1, (beat - 0.42) / 0.2)) * (1 - Math.max(0, Math.min(1, (beat - 0.74) / 0.2)));
    plan.beat = beat;
    group.rotation.set(0.05 - up * 0.62, up * -plan.sweep * 0.55, 0);
    group.position.set(0, 0, beat < 0.42 ? beat * 0.5 : 0.21 * (1 - Math.min(1, (beat - 0.42) / 0.4)));
    if (beat < 0.45) snow.clear(ahead.x, ahead.z, 0.72);
    if (before < SHOVEL_THROW && beat >= SHOVEL_THROW) { snow.toss(now, { ...ahead, y: 0.9 }, aside(ROAD + 0.95), 5); sound.play('stone', 0.07); }
  }

  function begin(person, mind, plan, now, camera) {
    plan.from = now;
    if (plan.set) {
      const { group, show } = model(mind, plan.set, land);
      const near = plan.near === 0 ? 0 : (plan.near ?? 0.95) + 0.22; // there is a belly in between
      group.position.set(Math.sin(plan.angle) * plan.radius + Math.sin(plan.face) * near, 0, Math.cos(plan.angle) * plan.radius + Math.cos(plan.face) * near);
      group.rotation.y = plan.toCamera ? camera + 0.15 : plan.face;
      show(plan.grows ? 1 : Infinity);
    }
    if (plan.what === 'sleep') model(mind, 'blanket', person.body);
    if (plan.kind === 'hobby') see('hobbies', plan.name);
    else if (plan.full) { see('foods', plan.era); if (plan.late) see('life', 'snack'); }
    else see('life', plan.kind === 'meal' ? 'bean' : plan.kind);
    say(person, plan.line, plan.kind === 'sleep' ? 5 : 6);
  }

  function carryOn(person, mind, now) {
    const { plan } = mind;
    const age = now - plan.from, doing = person.doing === plan.what;
    if (plan.held) {
      const { group, show } = model(mind, plan.held, person.hold);
      group.visible = doing;
      show(Infinity);
      mind.props[plan.held].tick(now);
      if (plan.sweep) { if (doing) dig(person, plan, group, now); }
      else if (plan.kind === 'meal') { group.position.set(0, 1.16, 0.6); group.scale.setScalar(plan.held === 'mealBean' ? 1 : Math.max(0.12, 1 - age / plan.seconds) * 1.15); }
      else if (plan.what === 'read') { group.position.set(0, 1.02, 0.56); group.rotation.x = -0.35; }
      else if (plan.name === 'kite') { group.rotation.z = Math.sin(now * 0.9) * 0.16; group.rotation.x = Math.sin(now * 1.4) * 0.05; }
      else if (plan.what === 'guitar') group.rotation.z = Math.sin(now * 3) * 0.04;
      if (plan.what === 'fish') {
        const bites = age > plan.seconds - 6;
        group.rotation.x = bites ? -0.18 + Math.sin(now * 16) * 0.05 : Math.sin(now * 1.1) * 0.03;
        const caught = model(mind, /boot/i.test(plan.end) ? 'boot' : 'fish', group);
        caught.group.position.set(0.24, 0.9, 1.57);
        caught.group.rotation.y = now * 3;
        caught.group.visible = doing && age > plan.seconds - 4;
      }
    }
    if (plan.worn) model(mind, plan.worn, person.head).group.visible = doing;
    if (plan.grows) { const { show, count } = mind.props[plan.set]; show(age > plan.seconds - 1.5 && plan.name === 'stones' ? 2 : 1 + Math.floor((age / (plan.seconds - 6)) * count)); }
    if (plan.name === 'grill') { const { group } = model(mind, 'soot', land); const up = (now * 0.4) % 1; group.position.copy(mind.props.grill.group.position).setY(0.95 + up * 1.4); group.scale.setScalar(0.25 + Math.sin(up * Math.PI) * 0.5); }
    if (mind.props.blanket && plan.what === 'sleep') { const { group } = mind.props.blanket; group.visible = doing; const breath = 1 + Math.sin(now * 1.4) * 0.03; group.scale.set(breath, 1, breath); }
  }

  function finish(person, mind, now, { sunday, hour }) {
    const { plan } = mind;
    let rest = sunday ? 25 : pace.work * (0.8 + Math.random() * 0.7);
    if (demo && sunday) rest = 5;
    if (plan.kind === 'meal') { mind.hunger = plan.full ? 0 : 0.35; mind.mood = clamp(mind.mood + (plan.full ? 0.4 : -0.25)); }
    if (plan.kind === 'harvest') { crop = 0; mind.fed = true; rest = 0; }
    if (plan.kind === 'hobby') { mind.mood = clamp(mind.mood + 0.35); say(person, plan.end, 6); if (plan.dog) life.pet(now); }
    if (plan.kind === 'shovel') { mind.mood = clamp(mind.mood + 0.1); say(person, plan.end, 6); }
    if (plan.kind === 'sulk') { mind.mood = 0.1; say(person, pick(life.dog.visible ? lines.sulkOver : lines.sulkAlone), 6); if (life.dog.visible) life.pet(now); }
    if (plan.kind === 'sleep') {
      const morning = hour >= 6.5;
      mind.rested = !morning;
      mind.mood = clamp(mind.mood + 0.3);
      rest = morning ? rest : pace.up * 0.2;
      person.act('stretch', now, 3);
      if (morning) say(person, pick(lines.wake), 6);
    }
    endPlan(person, mind, now, rest);
  }

  // ---------- The field ----------

  const young = new Map(); // field -> what is shown on it until it is ripe
  function growField(delta) {
    const growing = fields().filter(({ item }) => item.name === 'field');
    if (fields().length) crop = Math.min(1, crop + delta / (sky.wet > 0.3 ? pace.wetCrop : pace.crop));
    for (const [item, parts] of young) if (!growing.some((each) => each.item === item)) { young.delete(item); parts.ground.removeFromParent(); parts.plants.removeFromParent(); }
    for (const { item, model: field } of growing) {
      if (young.get(item)?.ground.parent !== field.group) { // new, or built again somewhere else
        const parts = { ground: build((k) => make.fieldGround(k)).group, plants: build((k) => make.fieldCrop(k)).group };
        parts.plants.position.y = 0.08;
        field.group.add(parts.ground, parts.plants);
        young.set(item, parts);
      }
      const { ground, plants } = young.get(item);
      const ripe = crop >= 0.97;
      field.group.children[0].visible = ripe;
      ground.visible = plants.visible = !ripe;
      plants.scale.y = 0.08 + crop * 0.9;
    }
  }

  return {
    // For the demo: the next hobby, and then a meal, and then bed
    ask(what) { const [person] = people(); const mind = mindOf(person); if (mind.plan) endPlan(person, mind, 0, 0); mind.next = 0; mind.mood = Math.max(mind.mood, 0); if (what === 'dig') mind.hunger = 0; else if (what === 'meal') mind.hunger = 1; else if (what === 'sulk') { mind.mood = -1; mind.hunger = 0; } else mind.wanted = what; },
    // Something more important than fishing
    drop(now) { for (const [person, mind] of minds) if (mind.plan) endPlan(person, mind, now, 8); },
    likes: (era) => LIKES[era] ?? [],
    // Something the user did
    felt(tool, { kind, name }) {
      if (FOOD_FROM_FIELD.test(name)) { if (tool === 'rain') crop = 1; if (tool === 'sun') crop = Math.min(1, crop + 0.4); }
      const change = FELT[kind]?.[tool] ?? 0;
      for (const person of people()) {
        const mind = mindOf(person);
        mind.mood = clamp(mind.mood + change);
        if (kind === 'him' && tool === 'food') mind.hunger = 0;
      }
    },
    helped(kind) { for (const person of people()) { const mind = mindOf(person); mind.mood = clamp(mind.mood + 0.5); if (kind === 'hungry') mind.hunger = 0; } if (kind === 'drought') crop = 1; },
    // What he says when you click him in the middle of something, or null
    talk(person, time) {
      const { plan } = mindOf(person);
      if (!plan?.from) return null;
      if (plan.kind === 'sleep') return lines.woken.map((line) => line.replace('{time}', time));
      if (plan.kind === 'hobby') return lines.hobbies[plan.name].start;
      if (plan.kind === 'shovel') return plan.what === 'blow' ? lines.blower : lines.shovel;
      return null;
    },
    // One small line about how he is
    status(person, era, sunday) {
      const { plan, hunger, mood } = mindOf(person);
      const words = [];
      if (plan?.from) words.push(plan.kind === 'hobby' ? lines.hobbies[plan.name].now : lines.now[plan.kind]);
      else if (sunday && index(era) >= index(FIRST_SUNDAY)) words.push(lines.off);
      if (hunger > 0.62 && plan?.kind !== 'meal') words.push(lines.hungry);
      if (mood > 0.35) words.push(lines.good); else if (mood < -0.3) words.push(lines.bad);
      if (fields().length) words.push(crop >= 0.97 ? lines.ripe : lines.growing.replace('{n}', Math.floor(crop * 100)));
      return words.join(' · ');
    },
    // busy: something more important is going on
    tick(now, delta, { era, hour, sunday, wet, winter, camera, busy, quiet }) {
      sky = { wet: winter ? 0 : wet };
      const off = sunday && index(era) >= index(FIRST_SUNDAY);
      growField(delta);
      for (const [person, mind] of minds) if (mind.plan && !people().includes(person)) endPlan(person, mind, now, 5);
      for (const person of people()) {
        const mind = mindOf(person);
        if (quiet || !lines.foods[era]) { if (mind.plan) endPlan(person, mind, now, pace.first); mind.next = Math.max(mind.next, now + 3); person.mood = 0; if (mind.props.thought) mind.props.thought.group.visible = false; continue; }
        const mealTime = (hour > 7.5 && hour < 9) || (hour > 12 && hour < 13.5) || (hour > 18.5 && hour < 20);
        mind.hunger = Math.min(1, mind.hunger + (delta / pace.hungry) * (mealTime ? 2 : 1) * (mind.plan?.kind === 'sleep' ? 0.4 : 1));
        const usual = 0.15 + (off ? 0.3 : 0) - (mind.hunger > 0.8 ? 0.6 : 0) - sky.wet * 0.25;
        mind.mood += (usual - mind.mood) * Math.min(1, delta / pace.mood);
        person.mood = mind.mood;
        if (hour >= 6.5) mind.rested = false;
        if (mind.rested && now > mind.next + pace.up) mind.rested = false; // back to bed

        if (mind.plan && mind.plan.era !== era) endPlan(person, mind, now, 3);
        if (!mind.plan && now > mind.next && !busy) {
          mind.plan = choose(person, mind, now, { era, hour, sunday: off, camera });
          if (!mind.plan) mind.next = now + 10;
          else { Object.assign(mind.plan, { era, sent: now, from: 0 }); person.daily = mind.plan; }
        }
        const { plan } = mind;
        if (plan && !plan.from) {
          if (person.doing === plan.what) begin(person, mind, plan, now, camera);
          else if (now - plan.sent > 120) endPlan(person, mind, now, 5);
        }
        if (plan?.from) {
          if (busy) plan.from += delta; // it waits
          carryOn(person, mind, now);
          const enough = plan.kind === 'sleep' && hour >= 6.5 && now - plan.from > 4;
          if (!busy && (enough || (plan.sweep ? plan.swept > Math.PI * 2 || snow.high < 0.05 : now - plan.from > plan.seconds)) && person.doing === plan.what) finish(person, mind, now, { sunday: off, hour });
        }
        // Hungry, and nothing to eat yet: he thinks about it.
        const dreams = mind.hunger > 0.62 && !plan?.from && !busy;
        if (!dreams && mind.props.thought) mind.props.thought.group.visible = false;
        if (dreams) {
          const cloud = model(mind, 'thought', person.root).group;
          const food = lines.foods[era][0];
          for (const each of [...cloud.children]) if (each.userData.food && each.userData.food !== food) cloud.remove(each);
          const dish = model(mind, food + '', cloud).group;
          dish.userData.food = food;
          dish.position.set(0, 0.02, 0.5);
          dish.rotation.x = 0.4;
          dish.scale.setScalar(0.85);
          dish.visible = true;
          cloud.visible = dreams;
          cloud.position.set(0.45, 3.0 + Math.sin(now * 1.7) * 0.05, 0);
          cloud.rotation.y = camera - person.root.rotation.y;
        }
      }
    },
  };
}
