// What a storm breaks, he puts back together. Buildings lose their last parts, and every blow of the hammer brings a bit back.
// It is only a scratch on the picture: nothing in the history changes, nothing is saved, and after a restart all is well.
import * as make from './buildings.js';
import { build, seeded } from './kit.js';

const GARDEN = /field|garden|patch|meadow|pond|orchard|trees|grove|pool|park|pitch|playground|campfire|launchPad/i;
const NEAR = 1.7; // how close he has to stand

export function makeRepair({ world, people, say, sound, lines, demo }) {
  const blows = demo ? 9 : 32; // of the hammer, for one building
  const heaps = []; // rubble, kept and used again
  const broken = new Map(); // history item -> { from: how much was lost, heap }
  let told = null; // the building he has already complained about
  let fixed = 0, time = 0;

  function heap() {
    let free = heaps.find((each) => !each.item);
    if (!free) { free = { group: build((k) => make.rubble(k, seeded(3))).group, item: null }; world.land.add(free.group); heaps.push(free); }
    return free;
  }
  function putAway(item) {
    const { heap: used } = broken.get(item);
    used.item = null;
    used.group.visible = false;
    broken.delete(item);
  }

  return {
    get active() { return broken.size > 0; },
    get count() { return broken.size; },
    // Where he has to go
    get site() { return broken.keys().next().value?.plot; },
    isBroken: (item) => broken.has(item),
    // Something hits the building closest to a place on the island, or any building. Returns it, or null.
    hit(spot, much, lean = 0) {
      const able = world.finished((item) => item.plot.radius > 2 && !item.plot.rocket && !GARDEN.test(item.name) && !broken.has(item)).filter(({ model }) => model.count > 3);
      if (!able.length || broken.size > 3) return null;
      const away = ({ model: { group: { position } } }) => Math.hypot(position.x - spot.x, position.z - spot.z);
      const { item, model } = spot ? able.sort((a, b) => away(a) - away(b))[0] : able[Math.floor(Math.random() * able.length)];
      if (spot && away({ model }) > 3.2) return null;
      const used = heap();
      used.item = item;
      const { radius, angle, face } = item.plot, out = radius + (face > 0 ? 0.95 : -0.95);
      used.group.position.set(Math.sin(angle + 0.12) * out, world.rise(item.plot), Math.cos(angle + 0.12) * out);
      used.group.rotation.y = angle;
      used.group.visible = true;
      broken.set(item, { from: much, heap: used });
      world.harm(item, much, lean);
      world.poof(item);
      return item;
    },
    // One blow, from his hammer or from your finger
    mend(item, times = 1) {
      const about = broken.get(item);
      if (!about) return;
      const left = world.mend(item, (about.from / blows) * times);
      about.heap.group.scale.setScalar(Math.max(0.25, left / about.from));
      if (left > 0) return;
      putAway(item);
      world.poof(item);
      fixed++;
      if (!broken.size) {
        const [him] = people();
        him.cheer(time);
        say(him, lines.done[fixed > 1 ? 0 : 1 + Math.floor(Math.random() * (lines.done.length - 1))], 6);
        fixed = 0;
      }
    },
    mendAll() { for (const item of [...broken.keys()]) { world.mend(item, 1); putAway(item); } fixed = 0; told = null; },
    // busy: the storm isn't over yet
    tick(now, { quiet, busy }) {
      time = now;
      for (const item of [...broken.keys()]) if (!world.isStanding(item)) putAway(item); // he has built something else there
      if (!broken.size) { told = null; return; }
      if (quiet) { this.mendAll(); return; }
      if (busy) return;
      const item = broken.keys().next().value, { model } = world.modelOf(item);
      for (const person of people()) {
        const { x, z } = person.root.position, { position } = model.group;
        if (person.hammering && person.struck && Math.hypot(x - position.x, z - position.z) < NEAR + 0.4) this.mend(item);
      }
      if (told !== item && broken.has(item) && people()[0].hammering) {
        const first = told === null;
        told = item;
        if (first) say(people()[0], lines.start[Math.floor(Math.random() * lines.start.length)], 6);
      }
    },
  };
}
