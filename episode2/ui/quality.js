// How much work the graphics card gets. Everybody starts with the best drawing. If it turns out to be too much,
// he is drawn a little less often and a little less sharp, until the computer can keep up. Nothing else changes.
const LEVELS = [
  { fps: 24, sharp: 2, shadow: 2048, every: 4 }, // shadows are redrawn every fourth time, about five times a second
  { fps: 24, sharp: 1.25, shadow: 1024, every: 6 },
  { fps: 15, sharp: 1, shadow: 1024, every: 8 },
  { fps: 10, sharp: 0.8, shadow: 512, every: 20 },
];
const WINDOW = 4; // seconds that are looked at together
const TRY_AGAIN = 300; // seconds until it tries the better drawing again. Every time it waits twice as long.

// Some computers have no graphics card that can do this, so the processor has to draw everything. Then it starts with the least.
export function hasNoGraphicsCard() {
  const probe = new OffscreenCanvas(1, 1).getContext('webgl2');
  const names = probe?.getExtension('WEBGL_debug_renderer_info');
  const name = names ? probe.getParameter(names.UNMASKED_RENDERER_WEBGL) : '';
  probe?.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|Basic Render|llvmpipe|Software/i.test(name);
}

export function makeQuality(renderer, sun, weak) {
  let level = weak ? LEVELS.length - 1 : 0;
  let frames = 0, fresh = true;
  let drawn = 0, spent = 0, slow = 0, good = 0, patience = weak ? Infinity : TRY_AGAIN;

  function use(wanted) {
    level = wanted;
    drawn = spent = slow = good = 0;
    const { sharp, shadow } = LEVELS[level];
    renderer.setPixelRatio(Math.min(devicePixelRatio, sharp));
    if (sun.shadow.mapSize.x === shadow) return;
    sun.shadow.mapSize.set(shadow, shadow);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    fresh = true;
  }
  use(level);

  return {
    get level() { return level; },
    get frame() { return 1000 / LEVELS[level].fps; }, // milliseconds between two drawings
    // Another monitor can have bigger or smaller pixels.
    fit() {
      const ratio = Math.min(devicePixelRatio, LEVELS[level].sharp);
      if (ratio !== renderer.getPixelRatio()) renderer.setPixelRatio(ratio);
    },
    // Is it time to draw the shadows again?
    get shadowsToo() {
      const now = fresh || frames++ % LEVELS[level].every === 0;
      fresh = false;
      return now;
    },
    // seconds: how long it took since the last drawing
    measure(seconds) {
      if (seconds > 1) { drawn = spent = 0; return; } // the window was covered, or the computer was asleep
      drawn++;
      spent += seconds;
      if (spent < WINDOW) return;
      const late = (spent / drawn) * 1000 > this.frame * 1.6;
      slow = late ? slow + 1 : 0;
      good = late ? 0 : good + spent;
      drawn = spent = 0;
      if (slow > 1 && level < LEVELS.length - 1) use(level + 1);
      else if (good > patience && level > 0) { patience *= 2; use(level - 1); }
    },
  };
}
