// Small disasters of daily life. One happens every few minutes when nothing else is going on.
import * as THREE from './three.module.js';
import * as make from './buildings.js';
import { ROAD } from './history.js';
import { build, seeded } from './kit.js';
import { makeAntics, POSES } from './antics.js';
import { makeMoments } from './moments.js';

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const ease = (t) => THREE.MathUtils.smoothstep(t, 0, 1);

export function makeGags({ world, people, life, sound, lines, moments, say, see, seen }) {
  const land = world.land;
  const props = {}; // made the first time they are needed
  // copy: a second one of the same shape. Shapes are only made once, unless every copy looks different (discoLight).
  function prop(name, copy = 0) {
    const key = name + (copy || '');
    if (!props[key]) {
      const twin = copy && make[name].length < 3 ? props[name] : null;
      props[key] = twin ? twin.clone() : build((k) => make[name](k, seeded(copy + 2), copy), true, true).group;
      props[key].visible = false;
      land.add(props[key]);
    }
    return props[key];
  }
  props.beam = make.lightBeam();
  land.add(props.beam);
  // The same for the mammoth in the ice
  props.iceBlock = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.05, 2.9).translate(0, 1.02, 0), new THREE.MeshBasicMaterial({ color: '#9fdcf5', transparent: true, opacity: 0.62, depthWrite: false }));
  props.iceBlock.visible = false;
  land.add(props.iceBlock);
  const him = () => people()[0];
  const onRoad = () => Math.abs(him().at.radius - ROAD) < 0.35;

  const penOfSheep = () => world.finished((item) => item.name === 'sheepPen')[0];

  const GAGS = {
    // He hits his thumb. Everybody who ever built anything knows this one.
    ouch: {
      ready: () => him().struck, seconds: 3.6, mark: '@#$%!',
      start(now) { him().act('ouch', now, 3.4); sound.play('ouch', 0.5); },
      at: [[3, () => say(pick(lines.ouch), 5)]],
    },
    // The dog has the hammer.
    thief: {
      ready: () => life.dog.visible && him().hammering && onRoad(), seconds: 9,
      start(now) {
        this.way = Math.random() < 0.5 ? 1 : -1;
        him().act('chase', now, 8.6, this.way);
        life.dog.add(prop('stolenHammer'));
        prop('stolenHammer').position.set(0, 0.52, 0.5);
        prop('stolenHammer').visible = true;
        sound.play('bark', 0.5);
        say(pick(lines.thief), 4);
      },
      tick(now, age) { life.lead = { angle: him().at.angle + this.way * (0.3 + 0.28 * Math.sin(Math.min(1, age / 8) * Math.PI)), radius: ROAD, way: this.way }; },
      at: [[4.5, () => sound.play('bark', 0.4)], [8.4, (now) => { life.pet(now); say(pick(lines.thiefOver), 6); }]],
      end() { life.lead = null; prop('stolenHammer').visible = false; },
    },
    // Science calls it gas. He calls it the dog.
    fart: {
      ready: () => life.dog.visible && him().hammering, seconds: 7,
      start(now) { him().act('awkward', now, 6.6); sound.play('fart', 0.5); prop('puff').visible = true; },
      tick(now, age) {
        const cloud = prop('puff'), { root } = him();
        cloud.visible = age < 3.4;
        cloud.position.set(root.position.x - Math.sin(root.rotation.y) * (0.5 + age * 0.1), 0.5 + age * 0.75, root.position.z - Math.cos(root.rotation.y) * (0.5 + age * 0.1));
        cloud.scale.setScalar(Math.max(0.01, Math.sin(Math.min(1, age / 3.4) * Math.PI) * 2));
      },
      at: [[3.1, () => say(pick(lines.fart), 5)]],
      end() { prop('puff').visible = false; },
    },
    // They only want to borrow a sheep.
    abduction: {
      ready: () => Boolean(penOfSheep()), seconds: 17,
      start() { this.pen = penOfSheep().model.group.position.clone(); sound.play('ufo', 0.35); },
      tick(now, age) {
        const ship = prop('ufo'), light = prop('beam'), sheep = prop('coolSheep');
        const high = 4.3, { pen } = this;
        // Down, away, down again, away
        const near = age < 6.5 ? ease(age / 1.8) * (1 - ease((age - 5) / 1.4)) : ease((age - 9.5) / 1.6) * (1 - ease((age - 15) / 1.6));
        ship.visible = near > 0.01;
        ship.position.set(pen.x + (1 - near) * (age < 6.5 ? 5 : -5), high + (1 - near) * 7, pen.z);
        ship.scale.setScalar(Math.max(0.01, near) * 1.1);
        ship.rotation.y = now * 2;
        light.visible = (age > 2 && age < 5) || (age > 11.2 && age < 14.6);
        light.position.set(pen.x, high, pen.z);
        light.scale.set(1, (high - 0.1) / 3.1, 1);
        const up = age < 6 ? ease((age - 2.2) / 2.5) : 1 - ease((age - 11.4) / 2.6);
        sheep.visible = age > 2 && up < 0.98;
        sheep.position.set(pen.x, 0.1 + up * (high - 0.7), pen.z);
        sheep.rotation.set(up > 0.02 && up < 0.98 ? Math.sin(now * 5) * 0.35 : 0, now * (up > 0.02 ? 2.5 : 0), 0);
        // It comes back with sunglasses.
        const shades = prop('shades');
        shades.visible = sheep.visible && age > 8;
        shades.position.copy(sheep.position);
        shades.rotation.copy(sheep.rotation);
      },
      at: [[2.6, () => sound.play('baa', 0.5)], [6.6, () => say(lines.abduction, 4)], [9.8, () => sound.play('ufo', 0.3)], [14.2, () => { sound.play('baa', 0.5); say(lines.abductionOver, 7); }]],
      end() { for (const name of ['ufo', 'beam', 'coolSheep', 'shades']) prop(name).visible = false; },
    },
  };
  Object.assign(GAGS, makeAntics({ world, people, life, sound, lines, say, prop }));
  const names = Object.keys(GAGS);
  // The big ones. They have an age of their own and never come up by accident.
  const MOMENTS = makeMoments({ world, people, life, sound, lines: moments, say, prop });
  const momentOf = Object.fromEntries(Object.entries(MOMENTS).map(([name, { era }]) => [era, name]));
  let lastBig = -9999;
  let arrived = true;

  let gag = null, since = 0, told = 0;
  let next = 60 + Math.random() * 60;
  let turnOf = Math.floor(Math.random() * names.length);
  let wanted = null; // the demo asks for one

  function stop() {
    if (!gag) return;
    gag.end?.();
    for (const key of gag.props ?? []) if (props[key]) props[key].visible = false;
    if (gag.come !== undefined) for (const { root, size } of people()) { root.rotation.x = root.rotation.z = 0; root.scale.setScalar(size); }
    if (POSES.includes(him().doing)) him().act('look', 0, 0); // nobody keeps a paw up for a parade that is over
    gag = null;
  }
  // How far he still has to run to where everybody can see him
  function still() { const { angle } = him().at, goal = gag.come - land.rotation.y; return Math.atan2(Math.sin(goal - angle), Math.cos(goal - angle)); }

  // ---------- Poking and spinning ----------

  let pokes = 0, pokedAt = -9, spin = 0;

  return {
    get mark() { return gag?.mark ?? ''; },
    get active() { return gag ? names.find((name) => GAGS[name] === gag) ?? momentOf[gag.era] : wanted; },
    askBig(era) { if (momentOf[era]) { stop(); wanted = momentOf[era]; } },
    ask(name) { wanted = name ?? names[turnOf++ % names.length]; },
    // The big hand goes first
    cancel(now) { stop(); next = Math.max(next, now + 40); },
    // Returns true when he has had enough of being clicked.
    poke(now) {
      sound.play('squeak', 0.35);
      pokes = now - pokedAt < 1.8 ? pokes + 1 : 0;
      pokedAt = now;
      if (pokes < 2) return false;
      const line = Math.min(pokes - 2, lines.pokes.length - 1);
      say(lines.pokes[line], 4);
      if (line === lines.pokes.length - 1 && !gag) { see('gags', 'huff'); him().act('huff', now, 7); }
      return true;
    },
    // The wheel turns the island. Too much of that isn't good for anybody.
    spun(amount, now) {
      spin += Math.abs(amount);
      if (spin < 5 || gag) return;
      spin = -4;
      see('gags', 'dizzy');
      for (const person of people()) person.act('dizzy', now, 6);
      say(pick(lines.dizzy), 6);
    },
    tick(now, delta, { era, quiet, cold }) {
      spin += (spin > 0 ? -1 : 1) * Math.min(Math.abs(spin), delta * 0.9);
      if (quiet) { stop(); next = Math.max(next, now + 20); return; }
      if (!gag) {
        if (now < next && !wanted) return;
        const big = momentOf[era];
        const itsTime = big && !wanted && (seen(big) ? now - lastBig > 1800 && Math.random() < 0.3 : true) && (MOMENTS[big].ready?.() ?? true);
        const name = wanted ?? (itsTime ? big : names[turnOf % names.length]);
        if (MOMENTS[name]) lastBig = now;
        const chosen = MOMENTS[name] ?? GAGS[name];
        if ((chosen.warm && cold) || (chosen.ready && !chosen.ready())) {
          if (!wanted && now > next + 25) { turnOf++; next = now; } // this one isn't possible now. Try another.
          return;
        }
        if (!wanted && !itsTime) turnOf++;
        wanted = null;
        gag = chosen;
        since = now;
        told = 0;
        next = now + 150 + Math.random() * 240;
        arrived = gag.come === undefined;
        if (arrived) { see('gags', name); gag.start(now); } else him().act('chase', now, 6, Math.sign(still()) || 1);
      }
      if (!arrived) {
        const left = still();
        if (Math.abs(left) > 0.06 && now - since < 9) {
          if (him().doing !== 'chase') him().act('chase', now, 6, Math.sign(left)); // something kept him. He goes on.
          return;
        }
        arrived = true;
        since = now;
        him().act('awkward', now, gag.seconds);
        for (const name of gag.props) { const [, model, copy] = name.match(/^(.*?)(\d*)$/); prop(model, Number(copy)).visible = true; }
        if (gag.era) see('moments', momentOf[gag.era]); else see('gags', names.find((name) => GAGS[name] === gag));
        gag.start?.(now);
      }
      const age = now - since;
      if (gag.come !== undefined && !him().acting) him().act('awkward', now, 2); // he stays until it is over
      gag.tick?.(now, age);
      while (gag.at[told] && age > gag.at[told][0]) gag.at[told++][1](now);
      if (age > gag.seconds) stop();
    },
    // After everybody was moved: a hat has to stay on a head
    after(now) { if (gag?.after && arrived) gag.after(now, now - since); },
  };
}
