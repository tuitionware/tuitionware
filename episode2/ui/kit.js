// The modelling kit. Everything on the island is made from the few shapes in here.
// A model is a list of steps, and every step is something the builder puts in place.
import * as THREE from './three.module.js';

const INK = '#17141f';

// ---------- Materials, shared by everything ----------

// From shadow to light, without steps
export const ramp = new THREE.DataTexture(new Uint8Array([92, 122, 158, 196, 228, 247, 255]), 7, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.LinearFilter;
ramp.needsUpdate = true;

export const night = { value: 0 }; // 0 is day, 1 is night. Lights the windows.
// climate.js turns these. ground: the colour of grass now. leaf and turned: what trees turn into, and how far. snow: 0 to 1. thick: how high it lies on a roof (see snow.js)
export const season = { ground: { value: new THREE.Color('#8fca62') }, leaf: { value: new THREE.Color('#5fae48') }, turned: { value: 0 }, snow: { value: 0 }, thick: { value: 0 } };

// What a colour is made of. The pattern is drawn by the graphics card, so it costs nothing to build with.
const BRICK = 1, BLOCKS = 2, PLANKS = 3, STRAW = 4, PLASTER = 5, LEAF = 6, GRASS = 7, WATER = 8, FUR = 9, GLASS = 10, ASPHALT = 11;
const GRAIN = {
  '#7ea6ba': GLASS, '#54788c': GLASS, '#83aca6': GLASS, '#8f9fac': GLASS,
  // Only what loses its leaves. Firs, palms, hedges and vegetables use #70ae4f and #4d8c47, which look the same but stay green.
  '#6fae4e': LEAF, '#4c8c46': LEAF, '#8fca62': GRASS, '#5f9e45': GRASS, '#86bd5c': GRASS, '#8fce6a': GRASS, '#7fae5a': GRASS, '#4fa8d0': WATER,
  '#5b606b': ASPHALT, '#ffe9a9': ASPHALT, '#8d99a7': ASPHALT, // roads and rails
  '#b0713f': FUR, '#dfae6c': FUR,
  '#b85c42': BRICK, '#c98b5e': BRICK, '#a9574f': BRICK, '#cc8a5c': BRICK, '#c2553d': BRICK, '#c96f4a': BRICK, '#5f8f9e': BRICK,
  '#b9b4ab': BLOCKS, '#8f8a86': BLOCKS, '#c5c0b6': BLOCKS, '#d9cdb0': BLOCKS, '#cbbf9f': BLOCKS, '#ddd6c6': BLOCKS, '#d8b48c': BLOCKS, '#c99f78': BLOCKS, '#dcc79d': BLOCKS, '#cdb58a': BLOCKS, '#d2a878': BLOCKS, '#c0956a': BLOCKS,
  '#a8703f': PLANKS, '#7a4b2a': PLANKS, '#b97f4c': PLANKS, '#8a5a36': PLANKS,
  '#e8c65a': STRAW, '#d8b750': STRAW, '#c9a65c': STRAW, '#b8935a': STRAW,
  '#f6ead0': PLASTER, '#e9c9a0': PLASTER, '#dfe3cf': PLASTER, '#d9b48a': PLASTER, '#c98f5a': PLASTER, '#d49c66': PLASTER, '#e4cda5': PLASTER,
};

// Snow on a roof: every corner that points up is moved up a little, and so is the black line around it.
// People, fur, grass and water stay as they are.
const LIFT = `uniform float thick;
float lifted(vec4 out4, float kind) {
  float grain = floor(kind / 3. + .01) - 1.;
  if (grain < -.5 || grain > 6.5 && grain < 9.5 || mod(kind, 3.) > .5 || out4.w < .01) return 0.;
  return smoothstep(.25, .5, out4.y);
}`;

// glow: 0 = normal, 1 = a window that lights up at night, 2 = always shines (fire, neon)
export const paint = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
paint.onBeforeCompile = (shader) => {
  shader.uniforms.night = night;
  Object.assign(shader.uniforms, { ground: season.ground, leaf: season.leaf, turned: season.turned, snow: season.snow, thick: season.thick });
  shader.vertexShader = `${LIFT}\nattribute float kind;\nattribute vec4 swell;\nvarying float vGlow;\nvarying float vGrain;\nvarying float vLift;\nvarying float vHigh;\nvarying vec3 vSpot;\nvarying vec3 vFace;\n${shader.vertexShader}`
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrain = floor(kind / 3. + .01) - 1.; vGlow = kind - (vGrain + 1.) * 3.; vSpot = position; vFace = normal;\nvLift = lifted(swell, kind); transformed.y += vLift * thick; vHigh = transformed.y;');
  shader.fragmentShader = `uniform float night;
uniform vec3 ground;
uniform vec3 leaf;
uniform float turned;
uniform float snow;
uniform float thick;
varying float vGlow;
varying float vGrain;
varying float vLift;
varying float vHigh;
varying vec3 vSpot;
varying vec3 vFace;
// A dark line at every whole number, as thin as the screen allows
float seam(float x, float width) {
  float soft = fwidth(x) * .7;
  float edge = abs(fract(x + .5) - .5);
  return (1. - smoothstep(width, width + soft, edge)) * (1. - smoothstep(.25, .6, soft));
}
float dice(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float bricks(vec2 at, vec2 size) {
  vec2 p = at / size;
  p.x += .5 * mod(floor(p.y), 2.);
  return 1. - .3 * max(seam(p.x, .04), seam(p.y, .07)) + (dice(floor(p)) - .5) * .16;
}
float pattern() {
  // Lay the pattern along the wall, whichever way the wall faces
  vec3 face = abs(vFace);
  vec2 at = face.y > .8 ? vSpot.xz : vec2(face.x > face.z ? vSpot.z : vSpot.x, vSpot.y);
  if (vGrain < .5) return 1.;
  if (vGrain < 1.5) return bricks(at, vec2(.26, .13));
  if (vGrain < 2.5) return bricks(at, vec2(.46, .27));
  if (vGrain < 3.5) return 1. - .22 * seam(at.y / .15, .06) + (dice(vec2(floor(at.y / .15), 3.)) - .5) * .16;
  if (vGrain < 4.5) return .86 + .24 * dice(vec2(floor(at.x / .06), floor(at.y / .22)));
  if (vGrain < 5.5) return .95 + .09 * dice(floor(at / .11));
  if (vGrain > 10.5) return 1.; // the cars keep it clear of snow
  if (vGrain > 9.5) {
    // Panes between thin bars. Every pane mirrors a slightly different piece of the sky.
    vec2 p = at / vec2(.13, .2);
    float bars = max(seam(p.x, .05), seam(p.y, .07));
    return (.86 + .26 * dice(floor(p)) + .16 * smoothstep(-.2, .9, vFace.y + vSpot.y * .1)) * (1. - .3 * bars);
  }
  if (vGrain > 8.5) {
    // Little hairs, one in every other square, all combed down
    at = vec2(atan(vSpot.x, vSpot.z) * .5, vSpot.y) / vec2(.1, .12);
    at.x += .5 * mod(floor(at.y), 2.);
    vec2 cell = floor(at), in1 = fract(at) - .5;
    in1.x += (in1.y * in1.y - .1) * (dice(cell) - .5) * 1.6;
    float soft = max(fwidth(at.x), fwidth(at.y));
    float hair = (1. - smoothstep(.05, .05 + soft, abs(in1.x) - .05 * in1.y)) * (1. - smoothstep(.24, .24 + soft, abs(in1.y)));
    return 1. - .13 * hair * step(.66, dice(cell + 7.)) * (1. - smoothstep(.15, .45, soft));
  }
  return 1.;
}
vec3 inSeason(vec3 color) {
  if (vGrain < -.5 || vGrain > 8.5 || vGlow > .5) return color; // people, fur and lamps
  if (vGrain > 7.5) color = mix(color, vec3(.72, .86, .93), snow * .75); // the water freezes
  else if (vGrain > 6.5) color = ground * (color.g / .59);
  else if (vGrain > 5.5) color = mix(color, leaf * (.75 + .5 * dice(floor(vSpot.xz * 2.5))), turned);
  // Snow lies on everything that faces up
  if (vGrain < 6.5) {
    float lies = smoothstep(.55, .9, vFace.y) * .85;
    // The walls were made a little higher (see LIFT). That last bit of them is the side of the snow.
    if (thick > .004 && vLift > .02) {
      vec2 slope = vec2(dFdx(vLift), dFdy(vLift)), rise = vec2(dFdx(vHigh), dFdy(vHigh));
      float tall = length(rise) / max(length(slope), 1e-5);
      lies = max(lies, step((1. - vLift) * tall, thick * 1.02) * step(-.2, vFace.y) * .85);
    }
    color = mix(color, vec3(.93, .96, 1.), snow * lies);
  }
  return color;
}
${shader.fragmentShader}`
    .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = inSeason(diffuseColor.rgb * pattern());')
    .replace('#include <opaque_fragment>', '// Cartoons have stronger colours than the world does\noutgoingLight = max(vec3(0.), mix(vec3(dot(outgoingLight, vec3(.3, .59, .11))), outgoingLight, 1.06));\n#include <opaque_fragment>')
    .replace('#include <emissivemap_fragment>', `
      float lamp = step(.5, vGlow) * step(vGlow, 1.5) * night;
      // Behind some of the panes somebody is still working
      if (vGrain > 9.5 && vGrain < 10.5) { vec2 at = abs(vFace.x) > abs(vFace.z) ? vSpot.zy : vSpot.xy; lamp = night * step(.8, dice(floor(at / vec2(.13, .2)) + 3.)) * step(abs(vFace.y), .7) * .9; }
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .72, .25), lamp);
      totalEmissiveRadiance += diffuseColor.rgb * (lamp * .9 + step(1.5, vGlow) * .75);`);
};

const LINE = 0.034;
// The thick black line: the same shape again, a little bigger, seen from the inside.
const outline = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: { ink: { value: new THREE.Color(INK) }, thick: season.thick },
  vertexShader: `${LIFT}
    attribute vec4 swell;
    attribute float kind;
    void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position + swell.xyz * swell.w * ${LINE} + vec3(0., lifted(swell, kind) * thick, 0.), 1.); }`,
  fragmentShader: 'uniform vec3 ink; void main() { gl_FragColor = vec4(ink, 1.);\n#include <colorspace_fragment>\n}',
});

// ---------- Kit ----------

// Small things don't need to be as round as big ones.
const roundness = (r, fine) => (fine ? (r < 0.1 ? 14 : 26) : r < 0.07 ? 7 : r < 0.16 ? 10 : r < 0.26 ? 13 : 18);


export class Kit {
  // counting: only the number of steps matters, so nothing is really made
  // fine: for people, who are looked at from close by
  constructor(counting = false, fine = false) { this.counting = counting; this.fine = fine; }
  steps = [];
  moving = []; // things that keep moving once the model is finished
  #open = null;

  // Everything added inside one step appears at the same moment.
  step(fill) {
    this.#open = [];
    fill();
    this.steps.push(this.#open);
    this.#open = null;
  }

  add(geometry, color, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, glow = 0, line = 1 } = {}) {
    const piece = geometry && { geometry, color, glow, line };
    if (geometry) {
      if (rx) geometry.rotateX(rx);
      if (ry) geometry.rotateY(ry);
      if (rz) geometry.rotateZ(rz);
      geometry.translate(x, y, z);
    }
    if (this.#open) this.#open.push(piece);
    else this.steps.push([piece]);
  }

  // Boxes, cylinders and roofs stand on y. Balls are centred on y.
  box(w, h, d, color, x, y = 0, z, options) {
    this.add(!this.counting && new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), color, x, y, z, options);
  }
  cyl(top, bottom, h, color, x, y = 0, z, options) {
    this.add(!this.counting && new THREE.CylinderGeometry(top, bottom, h, options?.seg ?? roundness(Math.max(top, bottom), this.fine)).translate(0, h / 2, 0), color, x, y, z, options);
  }
  cone(r, h, color, x, y, z, options) { this.cyl(0, r, h, color, x, y, z, options); }
  ball(r, color, x, y, z, options) {
    const round = roundness(r, this.fine);
    this.add(!this.counting && new THREE.SphereGeometry(r, round, Math.round(round * 0.7)).scale(1, options?.flat ?? 1, 1), color, x, y, z, options);
  }
  ring(r, tube, color, x, y, z, options) {
    this.add(!this.counting && new THREE.TorusGeometry(r, tube, this.fine ? 12 : 6, options?.seg ?? (this.fine ? 40 : 24)), color, x, y, z, options);
  }
  // A roof with its ridge along x
  roof(w, h, d, color, x, y, z, options) {
    if (this.counting) { this.add(null); return; }
    const side = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
    const geometry = new THREE.ExtrudeGeometry(side, { depth: w, bevelEnabled: false });
    this.add(geometry.translate(0, 0, -w / 2).rotateY(Math.PI / 2), color, x, y, z, options);
  }
  // Rows of windows on all four sides of a box. Small houses get frames; on a tower they would only be noise.
  windows(w, d, y, rows, columns, random, { height = 0.22, gap = 0.42, color = '#a8d8ea', frame = rows < 4 && '#fff3dc' } = {}) {
    for (let row = 0; row < rows; row++) {
      for (let side = 0; side < 4; side++) {
        const [wide, deep] = side % 2 ? [d, w] : [w, d];
        for (let i = 0; i < columns; i++) {
          const size = (wide / columns) * 0.58;
          const pane = !this.counting && new THREE.PlaneGeometry(size, height) // nobody sees the back of a window
            .translate((i + 0.5) * (wide / columns) - wide / 2, y + row * gap + height / 2, deep / 2 + 0.035).rotateY((side * Math.PI) / 2);
          this.add(pane, color, 0, 0, 0, { glow: random() < 0.7 ? 1 : 0, line: 0 });
          if (this.counting || !frame) continue;
          // It comes with its window, so nothing takes longer to build
          const behind = new THREE.PlaneGeometry(size + 0.07, height + 0.07).translate((i + 0.5) * (wide / columns) - wide / 2, y + row * gap + height / 2, deep / 2 + 0.028).rotateY((side * Math.PI) / 2);
          (this.#open ?? this.steps.at(-1)).push({ geometry: behind, color: frame, glow: 0, line: 0 });
        }
      }
    }
  }
  move(fill, x, y, z, tick) {
    if (this.counting) return;
    const kit = new Kit();
    fill(kit);
    this.moving.push({ kit, at: [x, y, z], tick });
  }
}

// ---------- From kit to mesh ----------

const tint = new THREE.Color();
// Paint outside is never as bright as in the pot. People and animals keep their colours.
const hsl = {};
function calm(color) { color.getHSL(hsl); color.setHSL(hsl.h, hsl.s * (hsl.s > 0.6 ? 0.68 : 0.8), hsl.l * 0.97); }

// Puts all steps into one mesh. Showing the first n steps is then just a matter of drawing less of it.
// plain: seasons leave it alone
export function assemble(kit, plain = false) {
  // Every corner is stored once, in as few bytes as it needs. That is most of what the graphics card has to do.
  let most = 0, sides = 0;
  for (const step of kit.steps) for (const { geometry: { index, attributes } } of step) { most += attributes.position.count; sides += (index ?? attributes.position).count; }
  const position = new Float32Array(most * 3), normal = new Int8Array(most * 4), swell = new Int8Array(most * 4);
  const look = new Uint16Array(most * 4); // red, green, blue, and what it is made of
  const order = most > 65535 ? new Uint32Array(sides) : new Uint16Array(sides);
  const edged = new order.constructor(sides); // the same without what has no black line, so nobody draws an outline of nothing
  let count = 0, used = 0, usedEdged = 0;
  const ends = [0], endsEdged = [0];
  for (const step of kit.steps) {
    for (const { geometry: { index, attributes }, color, glow, line } of step) {
      const from = attributes.position.array, facing = attributes.normal.array;
      tint.set(color);
      if (!kit.fine) calm(tint);
      const kind = ((plain && GRAIN[color] !== FUR ? -1 : GRAIN[color] ?? 0) + 1) * 3 + glow;
      // Corners need one shared direction to swell in, or the black line would have gaps.
      const corners = new Map(); // a place -> the sum of all directions its sides face
      const known = new Map(); // a place and a direction -> its number
      const sums = [], own = [];
      const first = count;
      const total = (index ?? attributes.position).count;
      for (let i = 0; i < total; i++) {
        const at = (index ? index.array[i] : i) * 3;
        const x = from[at], y = from[at + 1], z = from[at + 2], nx = facing[at], ny = facing[at + 1], nz = facing[at + 2];
        const place = ((Math.round(x * 1000) + 65536) * 131072 + Math.round(y * 1000) + 65536) * 131072 + Math.round(z * 1000) + 65536;
        let corner = corners.get(place);
        if (corner === undefined) { corner = sums.length / 3; corners.set(place, corner); sums.push(0, 0, 0); }
        const key = ((corner * 256 + Math.round(nx * 100) + 128) * 256 + Math.round(ny * 100) + 128) * 256 + Math.round(nz * 100) + 128;
        let number = known.get(key);
        if (number === undefined) {
          number = count++;
          known.set(key, number);
          own.push(corner);
          sums[corner * 3] += nx; sums[corner * 3 + 1] += ny; sums[corner * 3 + 2] += nz;
          position[number * 3] = x; position[number * 3 + 1] = y; position[number * 3 + 2] = z;
          normal[number * 4] = Math.round(nx * 127); normal[number * 4 + 1] = Math.round(ny * 127); normal[number * 4 + 2] = Math.round(nz * 127);
          // Darker near the ground and on undersides, where less light gets in
          const shade = (glow || kit.fine ? 1 : (0.74 + 0.26 * Math.min(1, Math.max(0, y) / 0.7)) * (ny < -0.5 ? 0.8 : 1)) * 65535;
          look[number * 4] = tint.r * shade; look[number * 4 + 1] = tint.g * shade; look[number * 4 + 2] = tint.b * shade; look[number * 4 + 3] = kind;
        }
        order[used++] = number;
        if (line) edged[usedEdged++] = number;
      }
      for (let number = first; number < count; number++) {
        const sum = own[number - first] * 3;
        const size = (Math.hypot(sums[sum], sums[sum + 1], sums[sum + 2]) || 1) / 127;
        for (let k = 0; k < 3; k++) swell[number * 4 + k] = Math.round(sums[sum + k] / size);
        swell[number * 4 + 3] = Math.round(line * (kit.fine ? 100 : 66)); // thinner round a building than round somebody
      }
    }
    ends.push(used);
    endsEdged.push(usedEdged);
  }

  const geometry = new THREE.BufferGeometry();
  const looks = new THREE.InterleavedBuffer(look.slice(0, count * 4), 4);
  geometry.setAttribute('position', new THREE.BufferAttribute(position.slice(0, count * 3), 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normal.slice(0, count * 4), 4, true));
  geometry.setAttribute('swell', new THREE.BufferAttribute(swell.slice(0, count * 4), 4, true));
  geometry.setAttribute('color', new THREE.InterleavedBufferAttribute(looks, 3, 0, true));
  geometry.setAttribute('kind', new THREE.InterleavedBufferAttribute(looks, 1, 3, false));
  geometry.setIndex(new THREE.BufferAttribute(order, 1));
  const mesh = new THREE.Mesh(geometry, paint);
  mesh.castShadow = mesh.receiveShadow = true;
  const edges = new THREE.BufferGeometry();
  for (const name of ['position', 'swell', 'kind']) edges.setAttribute(name, geometry.attributes[name]);
  edges.setIndex(new THREE.BufferAttribute(edged.slice(0, usedEdged), 1));
  const line = new THREE.Mesh(edges, outline);
  mesh.add(line);
  mesh.matrixAutoUpdate = line.matrixAutoUpdate = false; // only the group around them ever moves

  const group = new THREE.Group();
  group.add(mesh);
  const moving = kit.moving.map(({ kit: part, at, tick }) => {
    const { group: object } = assemble(part, plain);
    object.position.set(...at);
    object.visible = false;
    group.add(object);
    return { object, tick };
  });
  return {
    group,
    count: kit.steps.length,
    show(steps) {
      const last = Math.min(steps, ends.length - 1);
      geometry.setDrawRange(0, ends[last]);
      edges.setDrawRange(0, endsEdged[last]);
      for (const { object } of moving) object.visible = steps >= kit.steps.length;
    },
    tick(time) { for (const { object, tick } of moving) if (object.visible) tick(object, time); },
    set moving(on) { for (const { object } of moving) object.visible = on; },
    get height() { geometry.computeBoundingBox(); return geometry.boundingBox.max.y; },
    dispose() { group.traverse((each) => each.geometry?.dispose()); },
  };
}

export function build(fill, plain, fine) {
  const kit = new Kit(false, fine);
  fill(kit);
  return assemble(kit, plain);
}

// Draws a dark shape wherever the model is hidden behind something else.
const hidden = new THREE.MeshBasicMaterial({ color: '#34365a', depthFunc: THREE.GreaterDepth, depthWrite: false });
// Something small right in front of him doesn't count, like a guitar.
hidden.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    vec4 nearer = projectionMatrix * (mvPosition + vec4(0., 0., 1.8, 0.));
    gl_Position.z = nearer.z / nearer.w * gl_Position.w;`);
};
export function shadowOf(object) {
  const meshes = [];
  object.traverse((each) => { if (each.isMesh) meshes.push(each); });
  for (const mesh of meshes) {
    if (mesh.material === paint) {
      const shape = new THREE.Mesh(mesh.geometry, hidden);
      shape.renderOrder = 1; // after the city, before the man himself
      mesh.add(shape);
    }
    mesh.renderOrder = 2;
  }
}

// The same numbers every time, so the city looks the same after a restart.
export function seeded(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
