// Turns pictures and sound into an MP4 with the encoders built into Chromium (H.264 and AAC).

const text = (value) => new TextEncoder().encode(value);
const numbers = (size) => (...values) => {
  const view = new DataView(new ArrayBuffer(values.length * size));
  values.forEach((value, i) => (size === 4 ? view.setUint32(i * 4, value) : view.setUint16(i * 2, value)));
  return new Uint8Array(view.buffer);
};
const u32 = numbers(4);
const u16 = numbers(2);
const zeros = (count) => new Uint8Array(count);
const bytes = (...values) => new Uint8Array(values);

function join(parts) {
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}
const box = (type, ...parts) => {
  const body = join(parts);
  return join([u32(body.length + 8), text(type), body]);
};
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);

function collector(Encoder) {
  const got = { chunks: [], config: null, error: null };
  got.encoder = new Encoder({
    output(chunk, info) {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      got.chunks.push({ data, key: chunk.type === 'key', time: chunk.timestamp });
      if (info?.decoderConfig) got.config = info.decoderConfig;
    },
    error(error) { got.error = error; },
  });
  return got;
}

// Screen colors to standard video colors (BT.709, limited range), which every phone and Instagram expect.
function toVideoColors(rgba, width, height) {
  const out = new Uint8ClampedArray(width * height * 1.5);
  const blue = width * height;
  const red = blue + blue / 4;
  for (let i = 0, p = 0; p < blue; i += 4, p++) {
    out[p] = 16 + 0.1826 * rgba[i] + 0.6142 * rgba[i + 1] + 0.062 * rgba[i + 2];
  }
  const row = width * 4;
  for (let y = 0, p = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2, p++) {
      const i = y * row + x * 4;
      const r = (rgba[i] + rgba[i + 4] + rgba[i + row] + rgba[i + row + 4]) / 4;
      const g = (rgba[i + 1] + rgba[i + 5] + rgba[i + row + 1] + rgba[i + row + 5]) / 4;
      const b = (rgba[i + 2] + rgba[i + 6] + rgba[i + row + 2] + rgba[i + row + 6]) / 4;
      out[blue + p] = 128 - 0.1006 * r - 0.3386 * g + 0.4392 * b;
      out[red + p] = 128 + 0.4392 * r - 0.3989 * g - 0.0403 * b;
    }
  }
  return out;
}

export async function encodePictures(pictures, fps) {
  const got = collector(VideoEncoder);
  got.encoder.configure({
    codec: 'avc1.640028', width: 1080, height: 1920, framerate: fps, bitrate: 12_000_000, latencyMode: 'realtime', avc: { format: 'avc' },
  });
  const pen = new OffscreenCanvas(1080, 1920).getContext('2d', { willReadFrequently: true });
  for (const [i, picture] of pictures.entries()) {
    const image = await createImageBitmap(picture);
    pen.drawImage(image, 0, 0);
    const frame = new VideoFrame(toVideoColors(pen.getImageData(0, 0, 1080, 1920).data, 1080, 1920), {
      format: 'I420', codedWidth: 1080, codedHeight: 1920, colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false }, timestamp: Math.round((i * 1e6) / fps), duration: Math.round(1e6 / fps) });
    got.encoder.encode(frame, { keyFrame: i % (fps * 2) === 0 });
    frame.close();
    image.close();
    while (got.encoder.encodeQueueSize > 4) await new Promise((done) => setTimeout(done, 5));
    if (got.error) throw got.error;
  }
  await got.encoder.flush();
  if (got.chunks.length !== pictures.length) throw new Error(`${got.chunks.length} of ${pictures.length} frames encoded`);
  if (got.chunks.some((chunk, i) => i && chunk.time <= got.chunks[i - 1].time)) throw new Error('frames out of order');
  return got;
}

async function encodeSound(sound) {
  const got = collector(AudioEncoder);
  got.encoder.configure({ codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 });
  for (let at = 0; at < sound.length; at += 1024) {
    const count = Math.min(1024, sound.length - at);
    const data = new Float32Array(count * 2);
    for (let c = 0; c < 2; c++) data.set(sound.getChannelData(c).subarray(at, at + count), c * count);
    got.encoder.encode(new AudioData({
      format: 'f32-planar', sampleRate: 48000, numberOfFrames: count, numberOfChannels: 2, timestamp: Math.round((at / 48000) * 1e6), data,
    }));
  }
  await got.encoder.flush();
  if (got.error) throw got.error;
  return got;
}

function track(id, { scale, duration, movieDuration, chunks, step, entry, isVideo, position }) {
  const [width, height] = isVideo ? [1080 << 16, 1920 << 16] : [0, 0];
  const table = box('stbl',
    box('stsd', u32(0, 1), entry),
    box('stts', u32(0, 1, chunks.length, step)),
    ...(isVideo ? [box('stss', u32(0, chunks.filter((c) => c.key).length, ...chunks.flatMap((c, i) => (c.key ? [i + 1] : []))))] : []),
    box('stsc', u32(0, 1, 1, chunks.length, 1)),
    box('stsz', u32(0, 0, chunks.length, ...chunks.map((c) => c.data.length))),
    box('stco', u32(0, 1, position)));
  return box('trak',
    box('tkhd', u32(3, 0, 0, id, 0, movieDuration, 0, 0), u16(0, 0, isVideo ? 0 : 0x100, 0), MATRIX, u32(width, height)),
    box('mdia',
      box('mdhd', u32(0, 0, 0, scale, duration), u16(0x55c4, 0)),
      box('hdlr', u32(0, 0), text(isVideo ? 'vide' : 'soun'), zeros(12), text('Track\0')),
      box('minf',
        isVideo ? box('vmhd', u32(1), zeros(8)) : box('smhd', u32(0, 0)),
        box('dinf', box('dref', u32(0, 1), box('url ', u32(1)))),
        table)));
}

export async function makeMp4(video, fps, sound) {
  const audio = await encodeSound(sound);
  const space = video.config.colorSpace ?? {};
  window.tool.log(`video ${video.config.codec} ${JSON.stringify(space)} / audio ${audio.config.codec}, ${audio.chunks.length} pieces`);
  const code = { bt709: 1, smpte170m: 6, bt470bg: 5, 'iec61966-2-1': 13 };

  const picture = box('avc1', zeros(6), u16(1), zeros(16), u16(1080, 1920), u32(0x480000, 0x480000, 0), u16(1), zeros(32), u16(24, 0xffff),
    box('avcC', new Uint8Array(video.config.description)),
    box('colr', text('nclx'), u16(code[space.primaries] ?? 1, code[space.transfer] ?? 1, code[space.matrix] ?? 1), bytes(space.fullRange ? 0x80 : 0)));
  const setup = new Uint8Array(audio.config.description);
  const part = (tag, ...content) => { const body = join(content); return join([bytes(tag, body.length), body]); };
  const speaker = box('mp4a', zeros(6), u16(1), zeros(8), u16(2, 16, 0, 0), u32(48000 * 65536),
    box('esds', u32(0), part(3, u16(1), bytes(0),
      part(4, bytes(0x40, 0x15, 0, 0, 0), u32(192000, 192000), part(5, setup)), part(6, bytes(2)))));

  const videoData = join(video.chunks.map((c) => c.data));
  const audioData = join(audio.chunks.map((c) => c.data));
  const length = Math.round((video.chunks.length / fps) * 1000);
  const kind = box('ftyp', text('isom'), u32(512), text('isomiso2avc1mp41'));
  const header = (start) => box('moov',
    box('mvhd', u32(0, 0, 0, 1000, length, 0x10000), u16(0x100, 0), zeros(8), MATRIX, zeros(24), u32(3)),
    track(1, { isVideo: true, scale: fps * 1000, duration: video.chunks.length * 1000, movieDuration: length, chunks: video.chunks, step: 1000, entry: picture, position: start }),
    track(2, { scale: 48000, duration: audio.chunks.length * 1024, movieDuration: length, chunks: audio.chunks, step: 1024, entry: speaker, position: start + videoData.length }));
  const start = kind.length + header(0).length + 8;
  return join([kind, header(start), box('mdat', videoData, audioData)]);
}
