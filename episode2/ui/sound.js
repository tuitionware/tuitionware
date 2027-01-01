// Real recordings, all public domain (CC0). Where each one came from is in sounds/SOURCES.md
// The app only plays sound. It never listens: the microphone is refused in main.js.

// How many variations sit one after the other in the file, so ten hammer blows don't sound like one copied ten times
const SHOTS = { wood: 5, stone: 5, metal: 4, bark: 3, meow: 2, thunder: 1, firework: 1, rooster: 1, bell: 1, fart: 2, ouch: 3, squeak: 3, snore: 3, ufo: 1, baa: 1 };
const LOOPS = ['fire', 'rain', 'wind', 'birds', 'crickets', 'waves', 'traffic'];
const LOUDNESS = 0.6;
const STAY = 20; // seconds it goes on after the mouse has left

export const WHEN = { near: 0, always: 1, never: 2 };

export function makeSound(mode) {
  let context = null, out = null; // made when there is something to hear for the first time
  function start() {
    context = new AudioContext({ latencyHint: 'playback' });
    out = context.createGain();
    out.gain.value = 0;
    out.connect(context.destination);
  }

  // Every recording is read when it is needed for the first time. Until then this returns nothing.
  const recordings = {};
  function recordingOf(name) {
    if (recordings[name] === undefined) {
      recordings[name] = null;
      fetch(`sounds/${name}.wav`).then((file) => file.arrayBuffer()).then((data) => context.decodeAudioData(data))
        .then((recording) => { recordings[name] = recording; });
    }
    return recordings[name];
  }
  const loops = Object.fromEntries(LOOPS.map((name) => [name, { level: 0, source: null, volume: null }]));
  let until = 0; // it can be heard until this moment
  let open = 0;

  function tickLoop(name, wanted, delta) {
    const loop = loops[name];
    loop.level += (wanted - loop.level) * Math.min(1, delta * 1.2);
    if (!loop.source && loop.level > 0.02 && recordingOf(name)) {
      loop.volume = context.createGain();
      loop.volume.connect(out);
      loop.source = Object.assign(context.createBufferSource(), { buffer: recordings[name], loop: true });
      loop.source.connect(loop.volume);
      loop.source.start(0, Math.random() * recordings[name].duration);
    } else if (loop.source && loop.level < 0.01) {
      loop.source.stop();
      loop.source.disconnect();
      loop.volume.disconnect();
      loop.source = null;
    }
    if (loop.source) loop.volume.gain.setTargetAtTime(loop.level, context.currentTime, 0.05);
  }

  return {
    get mode() { return mode; },
    set mode(value) { mode = value; if (mode === WHEN.never) until = 0; },
    // The mouse is on the island, or something happened that is worth hearing.
    wake(now, seconds = STAY) { if (mode !== WHEN.never) until = Math.max(until, now + seconds); },
    play(name, volume = 1, wait = 0) {
      if (!context || open < 0.05) return;
      const recording = recordingOf(name);
      if (!recording) { // the first time it comes a moment later, unless that takes too long
        const asked = performance.now();
        const again = setInterval(() => {
          if (recordings[name]) { clearInterval(again); if (performance.now() - asked < 500) this.play(name, volume, wait); } else if (performance.now() - asked > 3000) clearInterval(again);
        }, 20);
        return;
      }
      const long = recording.duration / SHOTS[name];
      const loud = context.createGain();
      loud.gain.value = volume;
      loud.connect(out);
      const source = Object.assign(context.createBufferSource(), { buffer: recording });
      source.playbackRate.value = 0.96 + Math.random() * 0.08;
      source.connect(loud);
      source.onended = () => loud.disconnect();
      source.start(context.currentTime + wait, Math.floor(Math.random() * SHOTS[name]) * long, long);
    },
    // around: how loud each loop should be right now, 0 to 1
    tick(now, delta, around) {
      const on = mode === WHEN.always || (mode === WHEN.near && now < until);
      open += ((on ? 1 : 0) - open) * Math.min(1, delta * (on ? 3 : 0.9));
      if (!on && open < 0.01) {
        // Switched off completely, so the computer can rest and fall asleep like it always does
        if (context?.state === 'running') context.suspend();
        return;
      }
      if (!context) start();
      if (on && context.state === 'suspended' && !document.hidden) context.resume();
      out.gain.setTargetAtTime(open * LOUDNESS, context.currentTime, 0.05);
      for (const name of LOOPS) tickLoop(name, around[name] ?? 0, delta);
    },
    rest() { context?.suspend(); },
  };
}
