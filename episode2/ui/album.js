// The album: a picture of everything you have seen on the island, and a dark shape for everything you haven't.
// Only the numbers of what was found are saved, as bits: "1f.3.0". What he built doesn't need saving, the age of the world says it all.
import * as THREE from './three.module.js';
import * as make from './buildings.js';
import { makeBuilder } from './builder.js';
import { CYCLE, EXTRAS, eraStart, FORK_ERAS, HISTORY, QUESTIONS } from './history.js';
import { build, night, seeded } from './kit.js';
import { VISITORS } from './visitors.js';

const SIZE = 104; // of a picture, twice as big as it is shown
const AT_ONCE = 3; // pictures drawn between two frames

const ANIMALS = ['dog', 'mammoth', 'deer', 'chicken', 'horse', 'whale', 'pigeon', 'vacuumCat'];
const SET_OUT = ['snowman', 'flowerBed', 'paddlingPool', 'leafPile', 'christmasTree', 'lanterns', 'heartTree', 'riceCakes', 'pumpkins'];
// Which model stands for what
const TOOLS = { rain: 'rainCloud', sun: 'sunBall', lightning: 'stormCloud', wind: 'windCloud', seed: 'seed', food: 'cookie', ball: 'ball', magnet: 'magnet' };
const KINDS = { dog: 'dogSitting', animal: 'coolSheep', tree: 'grove', building: 'cottage', water: 'well', ground: 'groundPatch', fire: 'campfire' };
const HOBBIES = { fish: 'fish', skyFish: 'boot', paint: 'easel', read: 'book', stars: 'spyglass', record: 'gramophone', stones: 'stoneStack', yoga: 'mat' };
const ALONE = ['rails', 'voyage', 'traffic', 'boats', 'hoverCars']; // one of the things that drive round, without the road
const CLOSER = { avenue: [2.1, 0, 0.62], geese: [1.35, 0, 0.45], palisade: [2, -0.75, 0.45] }; // how wide the picture is, and what to aim at
const BACKWARDS = ['book', 'phone']; // made to be looked at by him
const LIFE = { sleep: 'bedWood', harvest: 'field', bean: 'mealBean', sulk: 'him', snack: 'thought', shovel: 'snowShovel' };
const TROUBLES = { spark: 'bolt', hungry: 'mealBerries', drought: 'dryField', fire: 'blaze', snow: 'snowPile', boulder: 'boulder', meteor: 'meteor', lonely: 'glove', smog: 'smogCloud', tired: 'coffee', blackout: 'powerHouse', signal: 'dish', ufo: 'ufo', tornado: 'tornado', earthquake: 'rubble', flood: 'dam', hail: 'hailCloud' };
const FRIEND = { present: 'woodenHand', handStatue: 'handStatue', pot: 'pot', noHands: 'noHands' };
const GAGS = { ouch: 'soreThumb', thief: 'stolenHammer', fart: 'puff', abduction: 'coolSheep', dizzy: 'dizzyStars', huff: 'him', plank: 'bittenPlank', timber: 'gnawedStump', parade: 'motherGoose', perch: 'pigeon', hiccups: 'dogStanding', dig: 'mound', balloons: 'partyBalloon', bee: 'bee', mole: 'mole' };
const MOMENTS = { wheel: 'squareWheel', helmet: 'cauldron', race: 'chariot', turnip: 'giantTurnip', dragon: 'dragon', kraken: 'krakenHello', kettle: 'teaKettle', giantChicken: 'bigChicken', giantAnt: 'giantAnt', disco: 'discoBall', invaders: 'pixelDuck', parcel: 'parcel', iceAge: 'frozenLunch', hunt: 'suspiciousBush', scarecrow: 'braveScarecrow', hug: 'treeHug', teleporter: 'telePod', gravity: 'gravityLever' };
const SKY = { rain: 'umbrella', storm: 'bolt', fog: 'windCloud', blizzard: 'snowCloud', rainbow: 'rainbow', sunset: 'sunsetPiece', spring: 'flowers', summer: 'sunBall', autumn: 'leafPile', winter: 'snowPile', newYear: 'fireworks', coolSun: 'coolSun', fallingStar: 'fallingStar' };

export function makeAlbum({ lines, saved, renderer, canvas, save, notice, diary, takePhoto, savePhoto }) {
  const { album: words, things } = lines;
  const entry = (id, pictures, name, line) => ({ id, pictures, name, line });
  // The order of these groups, and of everything in them, is what the saved numbers mean.
  // New things may only be added at the end of a group, and new groups after the last one.
  const groups = {
    hand: Object.entries(lines.hand).map(([id, [line]]) => {
      const [tool, target] = id.split(' ');
      return entry(id, [TOOLS[tool], KINDS[target] ?? target], `${lines.tools[tool]} + ${words.targets[target] ?? things[target][0]}`, line);
    }),
    hobbies: Object.entries(lines.day.hobbies).map(([id, { now, start }]) => entry(id, [HOBBIES[id] ?? id], now, start[0])),
    foods: Object.entries(lines.day.foods).map(([id, [model, line]]) => entry(id, [model], `${words.dinner}, ${lines.eras[id].name}`, line)),
    life: Object.entries(LIFE).map(([id, model]) => entry(id, [model], words.life[id], lines.day[id][0])),
    troubles: Object.entries(TROUBLES).map(([id, model]) => entry(id, [model], words.troubles[id], lines.troubles[id].ask)),
    gags: Object.entries(GAGS).map(([id, model]) => entry(id, [model], words.gags[id], id === 'huff' ? lines.gags.pokes.at(-1) : [lines.gags[id] ?? lines.toys[id].won].flat(2)[0])),
    nature: [...ANIMALS, ...SET_OUT].map((id) => entry(id, [id === 'dog' ? 'dogSitting' : id], ...things[id])),
    sky: Object.entries(SKY).map(([id, model]) => entry(id, [model], ...words.sky[id])),
    forks: [...FORK_ERAS.flatMap((era) => QUESTIONS[era].options), ...EXTRAS.map(({ name }) => name)].map((id) => entry(id, [id], ...things[id])), // shown on the first page
    visitors: Object.keys(VISITORS).map((id) => entry(id, [id], ...things[id])),
    friend: Object.entries(FRIEND).map(([id, model]) => entry(id, [model], ...words.friend[id])),
    moments: Object.entries(MOMENTS).map(([id, model]) => entry(id, [model], lines.moments[id].name, lines.moments[id].say.at(-1))),
  };
  const optionOf = new Map(HISTORY.flatMap((item) => item.options.map((option) => [option.name, { item, option }])));
  const buildings = [...optionOf].map(([name, { item }]) => ({ ...entry(name, [name], ...things[name]), item })).concat(EXTRAS.map(({ name, era }) => ({ ...entry(name, [name], ...things[name]), item: { fork: true, start: eraStart(era), plot: {} } })));
  const pages = [['built', []], ['hand', ['hand']], ['day', ['hobbies', 'foods', 'life', 'friend']], ['trouble', ['troubles', 'gags', 'moments']], ['nature', ['nature', 'sky', 'visitors']]];
  const EXTRA_PAGES = ['diary', 'photo']; // nothing to find on these

  const found = Object.fromEntries(Object.keys(groups).map((name) => [name, new Set()]));
  const fresh = new Set(); // found, but not looked at yet
  Object.keys(groups).forEach((name, i) => {
    const bits = BigInt(`0x${saved.split('.')[i] || '0'}`);
    groups[name].forEach(({ id }, bit) => { if ((bits >> BigInt(bit)) & 1n) found[name].add(id); });
  });
  const packed = () => Object.entries(groups).map(([name, list]) => list.reduce((bits, { id }, bit) => (found[name].has(id) ? bits | (1n << BigInt(bit)) : bits), 0n).toString(16)).join('.');

  let hours = 0;
  const isBuilt = ({ id, item }) => (item.fork ? found.forks.has(id) : hours >= CYCLE || HISTORY.some((each) => each.name === id && each.end <= hours));
  const missed = ({ id, item }) => item && hours >= item.start && (item.fork || item.name !== id); // something else was built instead
  const listOf = ([page, names]) => (page === 'built'
    ? buildings.map((each) => ({ ...each, known: isBuilt(each), page }))
    : names.flatMap((name) => groups[name].map((each) => ({ ...each, known: found[name].has(each.id), key: `${name} ${each.id}`, page }))));

  // ---------- Pictures ----------

  const table = new THREE.Scene();
  const lamp = new THREE.DirectionalLight('#fff3da', 2.2);
  lamp.position.set(-3, 5, 6);
  table.add(new THREE.HemisphereLight('#ffffff', '#c9b79c', 1.4), lamp);
  const eye = new THREE.OrthographicCamera(-1.12, 1.12, 1.12, -1.12, 0.1, 40);
  eye.position.set(0, 8, 14);
  eye.lookAt(0, 0, 0);
  const pictures = new Map();
  const waiting = []; // [name, what to do with the picture]
  const box = new THREE.Box3(), middle = new THREE.Vector3(), size = new THREE.Vector3();

  const corner = new THREE.Vector3();
  function highest(group, out) {
    out.set(0, -99, 0);
    group.updateMatrixWorld(true);
    group.traverse(({ geometry, matrixWorld }) => {
      const at = geometry?.attributes.position;
      if (at) for (let i = 0; i < at.count; i++) if (corner.fromBufferAttribute(at, i).applyMatrix4(matrixWorld).y > out.y + 0.01) out.copy(corner);
    });
  }
  function takePicture(name) {
    const holder = new THREE.Group(), stand = new THREE.Group();
    let made = null, item = null;
    if (name === 'him') {
      const him = makeBuilder();
      him.act('awkward', 0, 99);
      for (let i = 0; i < 20; i++) him.tick(1 + i * 0.1, 0.1, { target: null, era: 'village', hurry: 1, camera: 0, chores: [], dark: 0 });
      stand.add(him.root);
      him.root.position.set(0, 0, 0);
      // All the hats he isn't wearing would only make the picture smaller
      const unseen = [];
      him.root.traverse((each) => { if (!each.visible) unseen.push(each); });
      for (const each of unseen) each.removeFromParent();
    } else {
      const { option } = optionOf.get(name) ?? {};
      item = optionOf.get(name)?.item;
      made = build((k) => (option ? option.model(k) : make[name](k, seeded(5))), true);
      made.show(Infinity);
      const alone = ALONE.includes(name) && made.group.children[1];
      if (alone) { for (const other of made.group.children.slice()) if (other !== alone) other.removeFromParent(); alone.position.set(0, 0, 0); alone.rotation.set(0, 0, 0); }
      stand.add(made.group);
      stand.rotation.y = BACKWARDS.includes(name) ? 3.6 : item?.plot.along && !alone ? 0 : 0.45;
    }
    holder.add(stand);
    table.add(holder);
    holder.updateMatrixWorld(true);
    box.setFromObject(holder);
    box.getCenter(middle);
    box.getSize(size);
    // Something that goes all the way round the island is too big for a picture. Only its highest bit fits.
    if (name === 'kite') { middle.y += size.y * 0.3; size.multiplyScalar(0.42); } // not all of the string
    if (item?.plot.along && !ALONE.includes(name)) { const [wide, aside, down] = CLOSER[name] ?? [3.4, 0, 0.6]; highest(holder, middle); size.set(wide, wide * 0.6, wide * 0.6); middle.x += aside; middle.y -= down; }
    const scale = 2 / Math.max(size.x, size.y * 0.87 + size.z * 0.5, 0.01);
    holder.scale.setScalar(scale);
    holder.position.copy(middle).multiplyScalar(-scale);
    const dark = night.value;
    night.value = 0;
    renderer.render(table, eye);
    night.value = dark;
    table.remove(holder);
    const picture = document.createElement('canvas');
    picture.width = picture.height = SIZE;
    const pen = picture.getContext('2d');
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(canvas, 0, 0, SIZE, SIZE);
    stand.traverse((each) => each.geometry?.dispose());
    made?.dispose();
    pictures.set(name, picture);
  }
  function drawCell(cell, names) {
    const pen = cell.getContext('2d');
    if (names.length === 1) { pen.drawImage(pictures.get(names[0]), 0, 0); return; }
    pen.drawImage(pictures.get(names[1]), SIZE * 0.26, SIZE * 0.28, SIZE * 0.72, SIZE * 0.72);
    pen.drawImage(pictures.get(names[0]), 0, 0, SIZE * 0.52, SIZE * 0.52);
  }

  // ---------- The book ----------

  const book = document.getElementById('album');
  const make_ = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
  const title = make_('p', 'title'), tabs = make_('div', 'tabs'), grid = make_('div', 'grid'), caption = make_('div', 'caption');
  const close = make_('button', 'close', words.close);
  close.addEventListener('click', () => shut());
  book.append(title, tabs, grid, caption, close);
  let open = 'built';
  let photo = null; // an empty canvas, waiting for the next drawing of the island
  let entries = [];

  const heading = (text) => make_('p', 'age', text);
  function writeDiary() {
    const pages = [];
    let era = null;
    for (const each of entries) {
      if (each.era !== era) { era = each.era; pages.push(heading(`${lines.eras[era].name}, ${lines.eras[era].year}`)); }
      const page = make_('p', 'entry');
      page.append(make_('b', '', words.hour.replace('{n}', Math.floor(each.hour).toLocaleString('en-US'))), ` ${each.text}`);
      pages.push(page);
    }
    grid.replaceChildren(...pages);
  }
  function showPhoto() {
    const picture = document.createElement('canvas');
    const keep = make_('button', '', words.photo.save), again = make_('button', '', words.photo.again), row = make_('div', 'row');
    again.addEventListener('click', () => { photo = picture; keep.disabled = false; describe(null); });
    keep.addEventListener('click', async () => {
      keep.disabled = true;
      const result = await savePhoto(picture).catch(() => 'failed');
      if (open === 'photo' && words.photo[result]) caption.replaceChildren(make_('span', '', words.photo[result]));
      keep.disabled = result === 'saved';
    });
    row.append(keep, again);
    grid.replaceChildren(picture, row);
    photo = picture;
  }

  function describe(each) {
    caption.replaceChildren(make_('b', '', each ? (each.known ? each.name : '???') : words.pages[open]), make_('span', '', each ? (each.known ? each.line : words.hints[missed(each) ? 'fork' : each.page]) : words.about[open]));
  }
  function turnTo(page) {
    open = page;
    waiting.length = 0;
    photo = null;
    entries = diary();
    const tabFor = (name, count) => {
      const tab = make_('button', name === page ? 'on' : '', `${words.pages[name]}\n${count}`);
      tab.addEventListener('click', () => turnTo(name));
      return tab;
    };
    tabs.replaceChildren(...pages.map((each) => {
      const list = listOf(each);
      return tabFor(each[0], `${list.filter(({ known }) => known).length}/${list.length}`);
    }), tabFor('diary', entries.length), tabFor('photo', '\u25CF'));
    const everything = pages.flatMap(listOf);
    title.textContent = words.title.replace('{n}', everything.filter(({ known }) => known).length).replace('{all}', everything.length);
    grid.className = EXTRA_PAGES.includes(page) ? page : 'grid';
    if (page === 'diary') writeDiary();
    else if (page === 'photo') showPhoto();
    else grid.replaceChildren(...listOf(pages.find(([name]) => name === page)).map((each) => {
      const cell = make_('button', `cell${each.known ? '' : ' unknown'}${fresh.delete(each.key) ? ' fresh' : ''}`);
      const picture = document.createElement('canvas');
      picture.width = picture.height = SIZE;
      cell.append(picture);
      cell.setAttribute('aria-label', each.known ? each.name : '???');
      cell.addEventListener('click', () => describe(each));
      cell.addEventListener('pointerenter', () => describe(each));
      waiting.push([picture, each.pictures]);
      return cell;
    }));
    grid.scrollTop = 0;
    describe(null);
  }
  function shut() { book.hidden = true; waiting.length = 0; photo = null; grid.replaceChildren(); }
  addEventListener('keydown', (event) => { if (event.key === 'Escape') shut(); });

  return {
    get isOpen() { return !book.hidden; },
    contains: (element) => !book.hidden && book.contains(element),
    open(total) { hours = total; book.hidden = false; turnTo(open); },
    shut,
    // Something was seen. The first time, it goes into the album.
    knows: (group, id) => found[group].has(id),
    see(group, id) {
      const each = groups[group].find((one) => one.id === id);
      if (!each || found[group].has(id)) return;
      found[group].add(id);
      fresh.add(`${group} ${id}`);
      save(packed());
      notice(words.found.replace('{name}', each.name));
    },
    // What he built after a question. Written down in one go, without a note.
    built(names) {
      const missing = names.filter((name) => !found.forks.has(name));
      if (!missing.length) return;
      for (const name of missing) found.forks.add(name);
      save(packed());
    },
    // Puts pictures on small canvases, in the next few frames
    paint(...cells) { waiting.push(...cells); },
    seeAll() { for (const [name, list] of Object.entries(groups)) for (const { id } of list) found[name].add(id); }, // for the demo
    // Draws a few pictures. Has to be called right before the island itself is drawn. Returns true if it used the canvas.
    tick() {
      const used = Boolean(photo) || waiting.length > 0;
      if (photo) { takePhoto(photo); photo = null; }
      for (let left = AT_ONCE; waiting.length && left > 0;) {
        const [cell, names] = waiting[0];
        const missing = names.find((name) => !pictures.has(name));
        if (missing) { takePicture(missing); left--; continue; }
        drawCell(cell, names);
        waiting.shift();
      }
      return used;
    },
  };
}
