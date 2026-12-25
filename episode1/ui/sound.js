// Sounds. All made with code, no recordings.

const VOLUME = 0.4;
let muted = false;
let context = null;
let closing = 0;

export const isMuted = () => muted;
export function toggleMute() {
  muted = !muted;
}

// One note. Slides from one pitch to another while it fades.
function tone(ctx, out, { type = 'sine', from, to = from, at = 0, length, volume }) {
  const start = ctx.currentTime + at;
  const wave = ctx.createOscillator();
  const gain = ctx.createGain();
  wave.type = type;
  wave.frequency.setValueAtTime(from, start);
  wave.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  wave.connect(gain).connect(out);
  wave.start(start);
  wave.stop(start + length);
}

// The "knock" of wood on wood
function knock(ctx, out, { at = 0, volume }) {
  const length = 0.09;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  const noise = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  noise.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = 1100;
  gain.gain.value = volume;
  noise.connect(filter).connect(gain).connect(out);
  noise.start(ctx.currentTime + at);
}

export const sounds = {
  // The number climbing
  tick(ctx, out) {
    tone(ctx, out, { type: 'square', from: 900, length: 0.025, volume: 0.12 });
  },
  // The gavel's "bang" and the wig's "boing"
  guilty(ctx, out) {
    knock(ctx, out, { volume: 1.4 });
    tone(ctx, out, { from: 190, to: 48, length: 0.35, volume: 0.8 });
    tone(ctx, out, { type: 'triangle', from: 260, to: 1250, at: 0.1, length: 0.24, volume: 0.35 });
  },
  // Two gavel knocks for the verdict
  gavel(ctx, out) {
    for (const at of [0, 0.19]) {
      knock(ctx, out, { at, volume: 1 });
      tone(ctx, out, { from: 210, to: 80, at, length: 0.14, volume: 0.5 });
    }
  },
  // Half-asleep mumbling
  mumble(ctx, out) {
    const mouth = ctx.createBiquadFilter();
    mouth.type = 'lowpass';
    mouth.frequency.value = 520;
    mouth.connect(out);
    let at = 0;
    const syllables = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < syllables; i++) {
      const pitch = 95 + Math.random() * 45;
      const length = 0.09 + Math.random() * 0.09;
      tone(ctx, mouth, { type: 'sawtooth', from: pitch * 1.15, to: pitch * 0.85, at, length, volume: 0.45 });
      at += length + 0.02;
    }
  },
};

export function play(name) {
  if (muted) return;
  context ??= new AudioContext();
  const volume = context.createGain();
  volume.gain.value = VOLUME;
  volume.connect(context.destination);
  sounds[name](context, volume);
  // Let go of the audio device once it's quiet. Nothing is held while he sleeps.
  clearTimeout(closing);
  closing = setTimeout(() => {
    context.close();
    context = null;
  }, 2000);
}
