// The sound of the video: "In the Hall of the Mountain King" by Edvard Grieg and two bangs.
// The music is a real recording by the Czech National Symphony Orchestra for Musopen, released into the public domain:
// https://commons.wikimedia.org/wiki/File:Musopen_-_In_the_Hall_Of_The_Mountain_King.ogg
const RATE = 48000;

// times: { bang, gavel, music: [{ from, to, place, volume, fade }] } in seconds. place: where that part is in the recording
export async function makeSoundtrack(length, times) {
  const ctx = new OfflineAudioContext(2, length * RATE, RATE);
  const master = ctx.createDynamicsCompressor();
  master.threshold.value = -8;
  master.ratio.value = 6;
  master.attack.value = 0.002;
  master.release.value = 0.1;
  master.connect(ctx.destination);

  // The echo of a courtroom
  const room = ctx.createConvolver();
  const echo = ctx.createBuffer(2, RATE * 1.4, RATE);
  for (let c = 0; c < 2; c++) echo.getChannelData(c).forEach((_, i, data) => { data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 5; });
  room.buffer = echo;
  room.connect(master);
  const noise = ctx.createBuffer(1, RATE * 2, RATE);
  noise.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });

  function output(echoing) {
    const gain = ctx.createGain();
    const send = ctx.createGain();
    send.gain.value = echoing;
    gain.connect(master);
    gain.connect(send).connect(room);
    return gain;
  }
  // points: [time after the start, value]
  function curve(param, at, points) {
    param.setValueAtTime(points[0][1], at);
    for (const [after, value] of points.slice(1)) param.linearRampToValueAtTime(value, at + after);
  }
  function wave(type, at, pitch, loud, { low = 9000, echoing = 0 } = {}) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = output(echoing);
    osc.type = type;
    filter.frequency.value = low;
    curve(osc.frequency, at, pitch);
    curve(gain.gain, at, loud);
    osc.connect(filter).connect(gain);
    osc.start(at);
    osc.stop(at + loud.at(-1)[0]);
  }
  function hiss(at, type, frequency, loud, echoing = 0) {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = output(echoing);
    source.buffer = noise;
    source.loop = true;
    filter.type = type;
    curve(filter.frequency, at, frequency);
    curve(gain.gain, at, loud);
    source.connect(filter).connect(gain);
    source.start(at, at % 1);
    source.stop(at + loud.at(-1)[0]);
  }
  const bang = (at, volume, echoing) => {
    wave('sine', at, [[0, 230], [0.1, 75], [0.5, 45]], [[0, 0], [0.003, volume], [0.5, 0]], { echoing });
    hiss(at, 'bandpass', [[0, 1500], [0.08, 700]], [[0, volume * 2], [0.08, 0]], echoing);
  };

  // Never completely silent, so nobody thinks the sound broke.
  hiss(0, 'lowpass', [[0, 500]], [[0, 0.012], [length - 0.01, 0.012]]);
  const music = await ctx.decodeAudioData(await (await fetch('/stage/mountain-king.ogg')).arrayBuffer());
  for (const { from, to, place, volume, fade } of times.music) {
    const source = ctx.createBufferSource();
    const gain = output(0);
    source.buffer = music;
    curve(gain.gain, from, [[0, 0], [0.01, volume], [to - from - fade, volume], [to - from, 0]]);
    source.connect(gain);
    source.start(from, place, to - from);
  }
  bang(times.bang, 0.7, 0.4);
  bang(times.gavel, 0.4, 0.25);

  const mixed = await ctx.startRendering();
  // Bring the loudest moment just under the limit so nothing crackles.
  let peak = 0;
  for (let c = 0; c < 2; c++) for (const value of mixed.getChannelData(c)) peak = Math.max(peak, Math.abs(value));
  for (let c = 0; c < 2; c++) mixed.getChannelData(c).forEach((value, i, data) => { data[i] = (value * 0.88) / peak; });
  return mixed;
}
