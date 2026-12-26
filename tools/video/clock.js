// Runs inside the app's page. Time only moves when the video asks for the next frame.
{
  let now = 0;
  let nextId = 1;
  const timers = new Map();
  const add = (run, ms, every) => {
    timers.set(nextId, { run, at: now + (ms || 0), every });
    return nextId++;
  };
  const realTimeout = window.setTimeout.bind(window);
  const breathe = () => new Promise((done) => realTimeout(done, 0));
  window.setTimeout = (run, ms) => add(run, ms, 0);
  window.setInterval = (run, ms) => add(run, ms, ms);
  window.clearTimeout = (id) => timers.delete(id);
  window.clearInterval = window.clearTimeout;
  performance.now = () => now;

  // The same "random" choices every time
  let seed = 104;
  Math.random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  Object.defineProperty(window, 'screenX', { get: () => 5000 }); // the judge sits on the right
  window.resizeTo = () => {};
  let counting = 0;
  const count = async (allowed) => {
    counting += 1;
    try {
      return await parent.tool.count(allowed);
    } finally {
      counting -= 1;
    }
  };
  window.court = { collectEvidence: count, saveImage: async () => 'cancelled' };
  window.heardAll = [];
  window.heard = (name) => window.heardAll.push({ name, at: now });

  const started = new WeakMap();
  window.goTo = async (time) => {
    for (;;) {
      const due = [...timers].filter(([, timer]) => timer.at <= time).sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;
      const [id, timer] = due;
      now = Math.max(now, timer.at);
      if (timer.every) timer.at += timer.every;
      else timers.delete(id);
      timer.run();
      await window.settle();
    }
    now = time;
    for (const motion of document.getAnimations()) {
      if (!started.has(motion)) {
        started.set(motion, now);
        motion.pause();
      }
      motion.currentTime = now - started.get(motion);
    }
  };
  // Lets promises finish, including a real count of the pretend files
  window.settle = async () => {
    do {
      for (let i = 0; i < 4; i++) await breathe();
    } while (counting);
    await breathe();
  };
}
