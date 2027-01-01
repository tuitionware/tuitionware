// How he feels about the big hand: one number, from -100 (he wears a pot on his head) to 100 (he built you a statue).
// Good things and bad things move it. Nothing is ever lost, and one cookie is always the beginning of a better time.
import * as make from './buildings.js';
import { build } from './kit.js';

const FRIEND = 20, BEST = 60; // and the same below zero
const LOOSE = 6; // so he doesn't change his mind twice a minute
// What he thinks of a tool, depending on where you drop it
const POINTS = {
  him: { food: 5, sun: 3, seed: 2, rain: -1, ball: -3, wind: -4, magnet: -4, lightning: -12 },
  dog: { food: 3, ball: 3, sun: 1, lightning: -6 },
  field: { rain: 2, sun: 1, lightning: -4 },
  building: { magnet: -2, lightning: -4 },
  fire: { rain: -3 },
};
const HELPED = 8, POKED = -3;
// Friendship takes days, not one afternoon with forty cookies: the most that counts in ten minutes
const MOST = 15, LEAST = -30, WHILE = 600;
const PRESENTS = ['woodenHand', 'bittenCookie', 'medal'];
const WHERE = 0.785; // a gap between two plots, at the front

const levelOf = (heart) => Math.sign(heart) * (Math.abs(heart) >= BEST ? 2 : Math.abs(heart) >= FRIEND ? 1 : 0);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function makeFriend({ saved, save, demo, world, people, lines, say, see, leave, sound }) {
  let heart = Number.isInteger(saved) ? saved : 0;
  let level = levelOf(heart);
  let given = 0, taken = 0, since = 0; // in these ten minutes
  let time = 0;
  let news = null; // he has something to say about it, as soon as nobody is talking
  let next = 420 + Math.random() * 400; // the next present, or the next complaint
  let left = -99, here = false, warned = -99, present = 0;

  const models = {};
  function model(name) {
    if (!models[name]) {
      const { group } = build((k) => make[name](k), true);
      group.userData.name = name;
      group.visible = false;
      group.rotation.y = 0.35;
      world.land.add(group);
      models[name] = group;
    }
    return models[name];
  }

  function change(points) {
    if (!points) return;
    if (points > 0 && heart < 0) points *= 2; // he wants to forgive you
    if (demo) points *= 3;
    else {
      if (time - since > WHILE) { since = time; given = taken = 0; }
      if (points > 0) { points = Math.min(points, MOST - given); given += points; } else { points = Math.max(points, LEAST - taken); taken += points; }
    }
    const before = heart;
    heart = Math.max(-100, Math.min(100, heart + points));
    if (heart === before) return;
    save(heart);
    const wanted = levelOf(heart);
    // On the way back to the middle he takes a little longer
    if (Math.abs(wanted) > Math.abs(level) || Math.sign(wanted) * Math.sign(level) < 0 || levelOf(Math.abs(heart) + LOOSE) < Math.abs(level)) {
      if (wanted !== level) news = wanted > level ? 'up' : 'down';
      level = wanted;
    }
  }

  return {
    get level() { return level; },
    get heart() { return heart; },
    get status() { return lines.status[level + 2]; },
    // Now and then he talks about you
    get talk() { return level ? lines.talk[level + 2] : null; },
    // What he says about a tool when he is your friend, or when he is not
    twist(key) { return level ? lines.twist[key]?.[level > 0 ? 1 : 0] : null; },
    get clickable() { return Object.values(models).filter((group) => group.visible); },
    felt(tool, { kind }) { change(POINTS[kind]?.[tool] ?? 0); },
    helped() { change(HELPED); },
    poked() { change(POKED); },
    set(value) { heart = value; level = levelOf(value); news = null; }, // for the demo
    ask() { next = 0; }, // for the demo
    // You take a tool out of the menu, and he sees it.
    took(tool, quiet) {
      if (quiet || level >= 0 || time - warned < 40) return;
      warned = time;
      if (tool === 'food') { say(pick(lines.cookie), 4); return; }
      people()[0].act('panic', time, 2.6);
      say(pick(lines.warned), 4);
    },
    // The mouse comes to the island. near: it is there now
    look(near) {
      if (here && !near) left = time;
      here = near;
    },
    // small: the island hasn't grown yet. wait: somebody is talking, or something is going on
    tick(now, { hidden, small, wait, quiet }) {
      time = now;
      const shown = !hidden && !quiet;
      for (const person of people()) person.pot = shown && level < 0;
      for (const [name, wanted] of [['handStatue', 2], ['noHands', -2]]) {
        if (shown && level === wanted) {
          const group = model(name);
          if (!group.visible) see(name);
          group.visible = true;
          group.position.set(Math.sin(WHERE), 0, Math.cos(WHERE)).multiplyScalar(small ? 4.85 : 6.05);
          group.scale.setScalar(small ? 0.75 : 1.2);
        } else if (models[name]) models[name].visible = false;
      }
      if (shown && level < 0) see('pot');
      if (!shown || wait) return;
      const him = people()[0];
      if (him.napping) return;
      if (news) {
        say(lines[news][level + 2], 7);
        if (news === 'up') him.cheer(now); else him.act(level < 0 ? 'panic' : 'awkward', now, 3);
        news = null;
        next = Math.max(next, now + 240);
      } else if (here && left > 0 && now - left > 90) {
        // You are back
        left = -99;
        if (level > 0) him.greet(now);
        if (level && Math.random() < 0.6) say(pick(lines.hello[level > 0 ? 1 : 0]), 4);
      } else if (now > next) {
        next = now + (level === 2 ? 1500 : 2400) + Math.random() * 1200;
        if (level > 0) {
          const name = PRESENTS[present++ % PRESENTS.length];
          // In front of him, where you can see it
          const { x, z } = him.root.position, front = -world.land.rotation.y + [0.55, -0.55, 0][present % 3]; // three places, so they don't stand in each other
          leave(name, x + Math.sin(front) * 1.15, z + Math.cos(front) * 1.15);
          him.cheer(now);
          sound.play('squeak', 0.2);
          see('present');
          say(lines.presents[name], 8);
        } else if (level < 0) { him.act('huff', now, 5); say(pick(lines.grumble), 6); }
      }
    },
  };
}
