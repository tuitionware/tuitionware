// The first half minute of a world: he falls out of the sky, lands, and says what he is going to do.
// And one line when the app is opened again.
const FALL = 1.15, WAIT = 0.9; // seconds
const HIGH = 17;
const SAID = [2.6, 9, 17, 25]; // when he says what, in seconds after he appears
const LONG = 5.8; // and for how long: he looks at you all that time
const GAP = 7.5; // never two lines right after each other, also when he had to wait

export function makeOpening({ world, people, lines, sound, say, free, point, land }) {
  let from = null; // when it started
  let next = 0; // not a word before this
  let told = 0, landed = false, first = true, list = [];
  const pick = (from) => from[Math.floor(Math.random() * from.length)];

  function stop() {
    if (from === null) return;
    from = null;
    point(false);
    for (const person of people()) person.root.scale.setScalar(person.size);
  }

  return {
    get active() { return from !== null; },
    // again: he has done all of this before
    start(now, again) { stop(); from = now; told = 0; next = 0; landed = false; first = !again; list = again ? lines.again : lines.first; },
    stop,
    // The first thing he puts down
    begins(now) { if (first && free()) say(lines.begins, 6); stop(); },
    welcome(now, name) {
      const line = pick(name ? lines.welcome : lines.welcome.filter((each) => !each.includes('{name}')));
      people()[0].greet(now);
      say(line.replace('{name}', name), 7);
    },
    // Has to be called after everybody was moved: it lifts him up again.
    tick(now) {
      if (from === null) return;
      const age = now - from, fall = Math.min(1, Math.max(0, (age - WAIT) / FALL));
      for (const person of people()) {
        if (fall < 1) {
          if (person.doing !== 'flail') person.act('flail', now, WAIT + FALL);
          person.root.position.y += HIGH * (1 - fall * fall);
          continue;
        }
        // He is soft
        const since = age - WAIT - FALL, flat = Math.exp(-since * 5) * Math.cos(since * 17) * 0.42;
        person.root.scale.set(person.size * (1 + flat * 0.6), person.size * (1 - flat), person.size * (1 + flat * 0.6));
      }
      if (fall === 1 && !landed) {
        landed = true;
        const { radius, angle } = people()[0].at;
        world.poof({ plot: { radius, angle } });
        land({ x: Math.sin(angle) * radius, z: Math.cos(angle) * radius });
        sound.play('wood', 0.7);
        for (const person of people()) person.act('awkward', now, 1.4);
      }
      if (told < list.length && age > SAID[told] && now > next && free()) {
        people()[0].greet(now);
        say(list[told], LONG);
        next = now + GAP;
        point(told === 3);
        told++;
      }
      // All said. From here he only waits for his first stone.
      if (told === list.length && now > next - GAP + LONG + 1) point(false);
    },
  };
}
