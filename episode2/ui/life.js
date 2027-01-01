// The company he keeps: one dog, whatever animal belongs to the era, and small things for the season and for holidays.
import * as THREE from './three.module.js';
import * as make from './buildings.js';
import { ERA_NAMES, ROAD } from './history.js';
import { build, seeded } from './kit.js';

const index = (era) => (era === 'leaving' ? ERA_NAMES.length : ERA_NAMES.indexOf(era));
const between = (from, to) => (era) => index(era) >= index(from) && index(era) <= index(to);
const turnTo = (from, to, amount) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * amount;
const onRing = (object, radius, angle, way = 1) => {
  object.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
  object.rotation.y = angle + (way > 0 ? Math.PI / 2 : -Math.PI / 2);
};

// pace: how far round the island it gets in a second. It turns back when it meets somebody.
const ANIMALS = [
  { name: 'mammoth', when: between('stone', 'stone'), ring: 4.75, pace: 0.05 },
  { name: 'deer', when: between('tribe', 'tribe'), ring: 4.8, pace: 0.11 },
  { name: 'chicken', when: between('farm', 'steam'), pecks: 3 },
  { name: 'horse', when: between('iron', 'steam'), ring: ROAD, pace: 0.085 },
  { name: 'whale', when: between('discovery', 'electric'), dives: 9.55 },
  { name: 'pigeon', when: between('atomic', 'neon'), pecks: 4 },
  { name: 'vacuumCat', when: between('online', 'space'), ring: 1.95, pace: 0.22 },
];
const PLACES = { season: 0.262, holiday: -0.262 }; // the two gaps at the front
const SEASON_THINGS = { winter: 'snowman', spring: 'flowerBed', summer: 'paddlingPool', autumn: 'leafPile' };
const HOLIDAY_THINGS = { christmas: 'christmasTree', newYear: null, lunarNewYear: 'lanterns', valentine: 'heartTree', fullMoon: 'riceCakes', halloween: 'pumpkins' };

export function makeLife(world, people) {
  const land = world.land;
  const seen = {}; // models, made the first time they are needed
  function model(name, copy = 0) {
    const key = name + copy;
    if (!seen[key]) {
      seen[key] = build((k) => make[name](k, seeded(3 + copy)), true, true); // plain, so snow never hides them
      seen[key].show(Infinity);
      seen[key].group.userData.name = name;
      land.add(seen[key].group);
    }
    return seen[key];
  }

  // ---------- The dog ----------

  const dog = new THREE.Group();
  dog.userData.name = 'dog';
  const pose = Object.fromEntries(['dogBody', 'dogSitting', 'dogSleeping', 'dogHelmet'].map((name) => {
    const { group } = build((k) => make[name](k), true, true);
    dog.add(group);
    return [name, group];
  }));
  const legs = make.DOG_LEGS.map(([x, z, back]) => {
    const { group } = build((k) => make.dogLeg(k, back), true, true);
    group.position.set(x, 0.27, z);
    pose.dogBody.add(group);
    return group;
  });
  const tail = build((k) => make.dogTail(k), true, true).group;
  dog.add(tail);
  dog.scale.setScalar(1.15);
  land.add(dog);
  const hearts = Array.from({ length: 4 }, () => { const { group } = build((k) => make.heart(k), true); group.visible = false; land.add(group); return group; });
  const steps = []; // where he has walked. The dog takes the same way, so it never runs through a house either.
  let petted = -9;
  let lead = null; // somewhere on a ring, when it has plans of its own
  let moving = 0;

  function walkDog(now, delta, { era, hidden, excited }) {
    const him = people()[0];
    dog.visible = !hidden && index(era) >= index('tribe');
    const here = him.root.position;
    const lastStep = steps.at(-1);
    if (!lastStep || lastStep.distanceTo(here) > 5) { steps.length = 0; steps.push(here.clone()); dog.position.copy(here); } else if (lastStep.distanceTo(here) > 0.15) steps.push(here.clone());
    if (steps.length > 60) steps.shift();
    const far = dog.position.distanceTo(here);
    const goal = steps[0];
    let walks = false;
    if (lead) { onRing(dog, lead.radius, lead.angle, lead.way); steps.length = 0; walks = true; }
    else if (far > (him.lying ? 2.2 : 1.65) && goal) {
      const way = goal.clone().sub(dog.position).setY(0);
      const step = Math.min(way.length(), delta * (far > 2.5 ? 3 : 1.6));
      if (way.length() > 0.02) { dog.rotation.y = turnTo(dog.rotation.y, Math.atan2(way.x, way.z), Math.min(1, delta * 9)); dog.position.add(way.setLength(step)); walks = true; }
      if (dog.position.distanceTo(goal) < 0.12) steps.shift();
    } else {
      // Never closer than that, or it would sit inside him
      while (steps.length > 1 && steps[0].distanceTo(here) < 1.4) steps.shift();
      // It sits down next to him, along the road, on the side where it can be seen.
      const radius = Math.hypot(here.x, here.z), angle = Math.atan2(here.x, here.z);
      const beside = [1, -1].map((side) => { const a = angle + side * ((him.lying ? 1.8 : 1.35) / Math.max(radius, 1)); return new THREE.Vector3(Math.sin(a) * radius, 0, Math.cos(a) * radius); });
      const front = (spot) => spot.z * Math.cos(land.rotation.y) - spot.x * Math.sin(land.rotation.y);
      const seat = front(beside[0]) > front(beside[1]) ? beside[0] : beside[1];
      const way = seat.sub(dog.position).setY(0);
      if (way.length() > 0.12) { dog.rotation.y = turnTo(dog.rotation.y, Math.atan2(way.x, way.z), Math.min(1, delta * 9)); dog.position.add(way.setLength(Math.min(way.length(), delta * 1.2))); walks = true; } else dog.rotation.y = turnTo(dog.rotation.y, 0.4 - land.rotation.y, Math.min(1, delta * 3));
    }
    moving = walks ? now : moving;
    const happy = now - petted < 2.5;
    const standing = now - moving < 1.5 || happy || excited;
    pose.dogBody.visible = standing;
    // Trotting: the legs that are across from each other move together
    legs.forEach((leg, i) => { leg.rotation.x = walks ? Math.sin(now * 13 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.65 : happy ? (i < 2 ? -0.5 : 0.35) : 0; });
    tail.position.set(0, standing ? 0.42 : 0.14, standing ? -0.31 : -0.4);
    pose.dogSleeping.visible = !standing && him.napping;
    pose.dogSitting.visible = !standing && !him.napping;
    pose.dogHelmet.visible = index(era) >= index('future') && !pose.dogSleeping.visible;
    tail.visible = !pose.dogSleeping.visible;
    tail.rotation.z = Math.sin(now * (happy || walks ? 22 : 8)) * 0.5;
    dog.position.y = walks || happy || excited ? Math.abs(Math.sin(now * (happy ? 9 : 12))) * (happy ? 0.35 : 0.1) : 0;
    hearts.forEach((heart, i) => {
      const age = (now - petted) / 1.8 - i * 0.18;
      heart.visible = age > 0 && age < 1 && dog.visible;
      heart.position.set(dog.position.x + Math.sin(i * 2.2 + age * 3) * 0.35, 0.9 + age * 1.5, dog.position.z);
      heart.rotation.y = -land.rotation.y;
      heart.scale.setScalar(Math.sin(Math.min(1, age * 1.2) * Math.PI) * 1.1 + 0.01);
    });
  }

  // ---------- Animals ----------

  const walkers = ANIMALS.map((animal) => ({ ...animal, angle: 2.6, way: 1, turned: -9 }));
  function moveAnimals(now, delta, { era, hidden }) {
    for (const animal of walkers) {
      const here = !hidden && animal.when(era) && !(animal.dives && !world.has('voyage'));
      const copies = animal.pecks ?? 1;
      for (let i = 0; i < copies; i++) {
        if (!here && !seen[animal.name + i]) continue;
        const { group, tick } = model(animal.name, i);
        group.visible = here;
        if (!here) continue;
        tick(now);
        if (animal.pecks) {
          // Two steps, a peck, two steps
          const angle = i * 2.1 + Math.floor(now * 0.5 + i * 0.3) * 0.35 * (i % 2 ? 1 : -1);
          const radius = 1.95 + ((i * 7 + Math.floor(now * 0.25)) % 3) * 0.12;
          const goal = [Math.sin(angle) * radius, Math.cos(angle) * radius];
          const dx = goal[0] - group.position.x, dz = goal[1] - group.position.z;
          const walks = Math.hypot(dx, dz) > 0.05;
          group.position.x += dx * Math.min(1, delta * 2.5);
          group.position.z += dz * Math.min(1, delta * 2.5);
          if (walks) group.rotation.y = turnTo(group.rotation.y, Math.atan2(dx, dz), Math.min(1, delta * 8));
          group.position.y = walks ? Math.abs(Math.sin(now * 14 + i)) * 0.06 : 0;
          group.rotation.x = walks ? 0 : Math.max(0, Math.sin(now * 7 + i)) * 0.5;
        } else if (animal.dives) {
          // It comes up, blows, and goes down somewhere else.
          const life = (now % 26) / 9;
          const round = Math.floor(now / 26);
          group.visible = life < 1;
          onRing(group, animal.dives, ((round * 2.4) % 2.4) - 1.2 + (round % 5) * 0.35 + life * 0.25);
          group.position.y = Math.sin(Math.min(1, life) * Math.PI) * 0.62 - 0.62;
          group.rotation.z = (0.5 - life) * 0.5;
        } else {
          const near = people().some((person) => person.root.position.distanceTo(group.position) < (animal.ring < 3 ? 0.9 : 1.6));
          if (near && now - animal.turned > 6) { animal.way *= -1; animal.turned = now; }
          animal.angle += animal.way * animal.pace * delta;
          onRing(group, animal.ring, animal.angle, animal.way);
          group.position.y = animal.name === 'vacuumCat' ? 0 : Math.abs(Math.sin(now * 5)) * 0.04;
        }
      }
    }
  }

  // ---------- Things for the season and for the holidays ----------

  let shown = {};
  function setOut(now, { era, hidden, season, holiday, size }) {
    const wanted = { season: SEASON_THINGS[season], holiday: HOLIDAY_THINGS[holiday] };
    for (const [place, angle] of Object.entries(PLACES)) {
      const name = era === 'nothing' || hidden ? null : wanted[place];
      if (shown[place] && shown[place] !== name) model(shown[place]).group.visible = false;
      shown[place] = name;
      if (!name) continue;
      const { group, tick } = model(name);
      const small = size < 7.4;
      const radius = small ? 4.85 : 6.05;
      group.visible = true;
      group.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
      group.rotation.y = angle;
      group.scale.setScalar(small ? 0.7 : 1);
      tick(now);
    }
  }

  // He takes an umbrella when it rains. Before he invented it, a big leaf had to do.
  const umbrellas = new Map();
  function rain(era, wet) {
    for (const person of people()) {
      if (!umbrellas.has(person)) umbrellas.set(person, ['bigLeaf', 'umbrella'].map((name) => { const { group } = build((k) => make[name](k), true); group.position.set(0.35, 1.7, 0.15); group.scale.setScalar(1.2); person.root.add(group); return group; }));
      const [leaf, umbrella] = umbrellas.get(person);
      const old = index(era) < index('iron');
      leaf.visible = wet > 0.4 && old;
      umbrella.visible = wet > 0.4 && !old && index(era) < index('future'); // later he has a helmet
    }
  }

  return {
    // Places he looks after, besides his buildings
    get chores() { return shown.season || shown.holiday ? Object.entries(PLACES).filter(([place]) => shown[place]).map(([, angle]) => ({ radius: 6, angle, face: 1 })) : []; },
    dog,
    set lead(value) { lead = value; },
    pet(now) { petted = now; },
    get clickable() { return [dog, ...Object.values(seen).map(({ group }) => group)].filter((group) => group.visible); },
    tick(now, delta, state) {
      walkDog(now, delta, state);
      moveAnimals(now, delta, state);
      setOut(now, state);
      rain(state.era, state.season === 'winter' ? 0 : state.wet);
    },
  };
}
