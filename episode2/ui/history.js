// The history of the world: what gets built, where, and when.
// He builds one thing at a time, one part at a time, and every part takes a little longer than the last.
import * as make from './buildings.js';
import { Kit, seeded } from './kit.js';

// Plots stand in circles with a road between the first two. Angle 0 is the front, and they go round to the right.
export const ROAD = 4.6;
// Doors face the front half of the island, where they can be seen.
const plotAt = (radius, angle) => ({ radius, angle, face: Math.cos(angle) > -0.01 ? 1 : -1 });
const I = Array.from({ length: 7 }, (_, i) => plotAt(3.1, (i / 7) * Math.PI * 2));
const O = Array.from({ length: 12 }, (_, i) => plotAt(6.25, (i / 12) * Math.PI * 2));
// A third circle, once the island is big enough. These lie behind the gaps in the second one.
const X = Array.from({ length: 12 }, (_, i) => plotAt(10.15, ((i + 0.5) / 12) * Math.PI * 2));
const centre = { radius: 0, angle: 0, face: 1 };
const around = (radius) => ({ ...centre, along: radius }); // things that go all the way round
const pad = { ...O[2], rocket: true, y: 0.25 };

// Every entry: where, the name of the model in buildings.js, and its settings.
// Building on a plot that is taken replaces what was there.
const ERAS = {
  stone: [
    [centre, 'campfire'], [I[1], 'leanTo'], [I[6], 'mammothHut'], [I[2], 'dryingRack'], [I[5], 'ribs'], [I[3], 'paintedRock'],
  ],
  tribe: [
    [I[0], 'firewood'], [I[1], 'tent'], [I[2], 'bushes'], [I[4], 'tent'], [I[3], 'totem'],
  ],
  farm: [
    [O[0], 'field'], [I[1], 'mudHut'], [O[2], 'sheepPen'], [I[0], 'well'], [I[3], 'longhouse'], [O[8], 'granary'], [O[1], 'field'], [O[6], 'standingStones'], [O[4], 'grove'],
  ],
  bronze: [
    [I[5], 'kiln'], [I[6], 'mudBrickHouse'], [O[5], 'ziggurat'], [I[2], 'market'], [O[7], 'obelisk'],
  ],
  iron: [
    [O[9], 'bloomery'], [I[1], 'roundhouse'], [O[11], 'bushes'], [around(8.05), 'palisade', 8.05], [I[4], 'stoneTower'], [I[6], 'feastHall'], [O[3], 'grove'],
  ],
  empire: [
    [I[3], 'villa'], [O[4], 'aqueduct'], [O[6], 'temple'], [I[0], 'fountain'], [O[8], 'triumphArch'], [O[10], 'colosseum'], [I[5], 'insula'],
  ],
  village: [
    [O[9], 'barn'], [I[6], 'inn'], [I[1], 'cottage'], [O[8], 'windmill'], [I[3], 'bakery'], [O[2], 'field'], [O[7], 'grove'], [O[5], 'chapel'], [O[11], 'field'], [I[4], 'waterMill'],
  ],
  kingdom: [
    [O[5], 'tower'], [O[10], 'smithy'], [O[6], 'keep'], [O[7], 'leaningTower'], [around(9.5), 'moat'], [I[2], 'townhouse'], [I[4], 'clockTower'], [I[0], 'well'], [I[5], 'guildHall'], [O[4], 'statue'],
  ],
  discovery: [
    [O[3], 'observatory'], [I[3], 'library'], [around(9.55), 'voyage', 9.55], [O[6], 'basilica'], [O[11], 'lighthouse'], [I[1], 'canalHouses'], [O[0], 'hedgeGarden'], [I[4], 'orrery'], [I[6], 'merchantHouse'], [O[1], 'ship'],
  ],
  steam: [
    [O[7], 'gasometer'], [around(8.05), 'rails', 8.05], [O[9], 'factory'], [I[6], 'brickRow'], [O[5], 'mineHead'], [O[2], 'waterTower'], [O[6], 'station'], [O[8], 'glassPalace'], [I[1], 'bayHouse'], [O[10], 'balloon'],
  ],
  electric: [
    [O[3], 'powerHouse'], [around(5.3), 'poles', 5.3], [I[5], 'cinema'], [O[0], 'park'], [O[6], 'decoTower'], [I[2], 'gasStation'], [O[10], 'tvTower'], [O[4], 'airship'], [I[4], 'departmentStore'], [O[2], 'ferrisWheel'],
  ],
  atomic: [
    [around(9.5), 'ringRoad'], [I[6], 'suburb'], [O[1], 'diner'], [around(9.55), 'traffic', 8.71], [X[1], 'duckShop'], [O[6], 'atomium'], [O[8], 'coolingTowers'], [X[8], 'driveIn'], [X[10], 'donutShop'], [O[5], 'motel'], [I[1], 'flatRoofHouse'], [O[7], 'saucerTower'], [O[9], 'bowlingAlley'], [I[0], 'shelter'],
  ],
  city: [
    [I[2], 'crane'], [I[3], 'slabTower'], [around(7.1), 'avenue', 7.1], [O[6], 'brutalHall'], [X[4], 'concreteFlats'], [I[1], 'apartments'], [O[4], 'parkingDeck'], [I[2], 'capsuleTower'], [X[7], 'cornTower'], [I[6], 'noodleBar'], [O[3], 'cityLibrary'], [O[11], 'stadium'], [X[0], 'metroStop'],
  ],
  neon: [
    [I[5], 'arcade'], [I[0], 'billboard'], [O[6], 'neonPyramid'], [O[8], 'postmodern'], [X[2], 'palmClub'], [I[4], 'shoppingMall'], [X[5], 'skyscraper', 9], [X[9], 'mirrorTower'], [I[1], 'shoppingStreet'], [O[10], 'dish'],
  ],
  online: [
    [O[9], 'dataCentre'], [O[3], 'windTurbine'], [O[6], 'twistTower'], [X[1], 'solarFarm'], [O[7], 'newsTower'], [I[2], 'ringOffice'], [X[10], 'glassCampus'], [O[4], 'parcelHub'], [X[8], 'batteryPark'], [I[5], 'glassStore'],
  ],
  green: [
    [around(9.5), 'canal'], [I[1], 'treeTower'], [around(8.05), 'maglev', 8.05], [O[0], 'greenhouse'], [around(9.55), 'boats', 8.77], [I[3], 'timberTower'], [O[5], 'windTrees'], [I[4], 'hillHouse'], [O[6], 'biodome'], [X[11], 'ecoHomes'], [I[6], 'waterWorks'], [X[7], 'gardenTower'], [O[8], 'beaverLodge'], [X[2], 'grove'], [X[0], 'bushes'], [O[2], 'verticalFarm'],
  ],
  future: [
    [I[3], 'helixTower'], [around(5.3), 'hoverCars', 5.3], [I[1], 'tubeStation'], [O[6], 'orbTower'], [X[5], 'skyTerraces'], [O[11], 'pyramidLab'], [I[5], 'eventSphere'], [O[4], 'skyPort'], [X[9], 'archTower'], [O[8], 'sailTower'], [X[4], 'stackTower'], [O[7], 'twinTowers'], [O[1], 'airCleaner'],
  ],
  space: [
    [I[2], 'reactor'], [X[8], 'habitat'], [O[6], 'spaceLift'], [X[10], 'rover'], [I[0], 'hologram'], [X[2], 'moonLab'], [O[9], 'missionControl'], [X[0], 'rocketHangar'], [O[2], 'launchPad'], [pad, 'rocket'],
  ],
};
// Once in every age he asks which of two things to build. The first one is what he builds if nobody answers.
// The order is what the saved answers mean: one sign for every age, '-' = no answer, 0 = the first, 1 = the second.
const FORKS = {
  tribe: ['totem', 'swing'], farm: ['standingStones', 'stoneFace'], bronze: ['ziggurat', 'smoothPyramid'], iron: ['palisade', 'geese'], empire: ['temple', 'bathhouse'],
  village: ['cottage', 'treeHouse'], kingdom: ['keep', 'dogCastle'], discovery: ['basilica', 'giantGlobe'], steam: ['factory', 'chocolateWorks'], electric: ['decoTower', 'giantLamp'],
  atomic: ['atomium', 'giantToaster'], city: ['brutalHall', 'bigSlide'], neon: ['neonPyramid', 'giantJoystick'], online: ['twistTower', 'giantThumb'], green: ['biodome', 'giantTree'],
  future: ['orbTower', 'catTower'], space: ['spaceLift', 'moonCatapult'],
};
export const FORK_ERAS = Object.keys(FORKS);
export const ERA_NAMES = ['nothing', ...Object.keys(ERAS)];

export const LAUNCH = 1000; // hours. clock.js knows this number too. More than half a year at five hours a day.
export const CYCLE = LAUNCH + 1; // then the land is empty again and he starts over
// The last hour, counted from LAUNCH. The flight takes about half a minute, then the empty city stands for a while.
export const ENDING = { ignite: 0.002, lift: 0.004, away: 0.012, sink: 0.9, sunk: 0.93, signFalls: 0.99 };

const plotKey = (plot) => `${plot.radius}/${plot.angle.toFixed(3)}/${plot.along ?? ''}/${plot.rocket ? 'rocket' : ''}`;

export const HISTORY = [];

// The ring road is laid over the water and the canal is dug out of the road, one piece at a time. What was there stays until the last piece.
// The boats and the cars are put away before he starts.
const OVER = { ringRoad: 'voyage', canal: 'traffic' };
const makesWay = (item) => (OVER[item.name] ? item.end : item.start);
function putAway() {
  for (const [ring, name] of Object.entries(OVER)) HISTORY.find((item) => item.name === name).gone = HISTORY.find((item) => item.name === ring).start;
}
for (const [era, items] of Object.entries(ERAS)) {
  for (const [plot, name, ...settings] of items) {
    const seed = HISTORY.length + 1;
    const fork = FORKS[era]?.[0] === name;
    const options = (fork ? FORKS[era] : [name]).map((each) => ({ name: each, model: (kit) => make[each](kit, seeded(seed), ...settings) }));
    const kit = new Kit(true);
    options[0].model(kit);
    // The number of parts always comes from the first option, so an answer never moves anything else in time.
    HISTORY.push({ era, plot, home: plot, fork, options, base: options, ...options[0], seed, parts: kit.steps.length, key: plotKey(plot), gone: Infinity });
  }
}

// When every single part goes up, in hours. The campfire is ready after two minutes.
// The next parts take a few minutes each, and the last ones close to three hours.
export const MOMENTS = [0.01];
{
  const count = HISTORY.reduce((sum, item) => sum + item.parts, 0);
  const quick = 1.5 / 60;
  const campfire = HISTORY[0].parts;
  const slowness = (i) => (i < campfire ? 0 : ((i + 1) / count) ** 0.9);
  const least = (i) => (i < campfire ? 0.4 / 60 : quick);
  let total = 0;
  for (let i = 0; i < count; i++) total += slowness(i);
  let fixed = MOMENTS[0];
  for (let i = 0; i < count; i++) fixed += least(i);
  const slow = (LAUNCH - fixed) / total;
  for (let i = 0; i < count; i++) MOMENTS.push(MOMENTS[i] + least(i) + slow * slowness(i));
  MOMENTS[count] = LAUNCH;

  let first = 0;
  const standing = new Map();
  for (const item of HISTORY) {
    item.moments = MOMENTS.slice(first, first + item.parts);
    item.start = MOMENTS[first];
    first += item.parts;
    item.end = MOMENTS[first];
    if (standing.has(item.key)) standing.get(item.key).gone = makesWay(item);
    standing.set(item.key, item);
  }
  putAway();
}

// The question of every age: from when to when it can be answered
export const QUESTIONS = Object.fromEntries(FORK_ERAS.map((era) => {
  const items = HISTORY.filter((item) => item.fork && item.era === era);
  return [era, { from: HISTORY.find((item) => item.era === era).start, until: items[0].start, options: FORKS[era], items }];
}));

// ---------- What you choose ----------

// Things he can build instead of what he had in mind: one building and one garden for every age.
// The place in this list is what is saved, so new ones may only be added at the end, and there can be 35.
export const EXTRAS = [
  ['stone', 'caveHouse', 'berryPatch'], ['tribe', 'barkHut', 'flowerMeadow'], ['farm', 'pitHouse', 'vegetablePatch'], ['bronze', 'stiltHouse', 'oliveTrees'], ['iron', 'logCabin', 'appleOrchard'],
  ['empire', 'forumShops', 'atriumGarden'], ['village', 'dovecote', 'herbGarden'], ['kingdom', 'stoneBridge', 'roseGarden'], ['discovery', 'coffeeHouse', 'tulipField'], ['steam', 'schoolHouse', 'bandstand'],
  ['electric', 'fireStation', 'lilyPond'], ['atomic', 'swimmingPool', 'cactusGarden'], ['city', 'footballPitch', 'playground'], ['neon', 'recordShop', 'palmGarden'], ['online', 'containerCafe', 'dogPark'],
  ['green', 'clayHouse', 'wildPond'], ['future', 'cubeHomes', 'mossGarden'],
].flatMap(([era, building, garden]) => [{ era, name: building }, { era, name: garden, garden: true }]);

// All the places where a building can stand. In what is saved, they are 0 to 9 and then a to u.
export const PLACES = [...I, ...O, ...X];
const NOTHING = '--', PAD = 9; // the rocket needs its own place
const placeOf = (plot) => PLACES.indexOf(plot);
export const canChoose = (item) => item.seed > 1 && placeOf(item.home) >= 0 && item.base[0].name !== 'launchPad';
const readPlan = (plans, i) => {
  const [what, where] = plans.slice(i * 2, i * 2 + 2) || NOTHING;
  return { what: /[0-9a-z]/.test(what) ? parseInt(what, 36) : -1, where: /[0-9a-u]/.test(where) ? parseInt(where, 36) : -1 };
};
export const writePlan = (plans, i, what, where) => {
  const all = plans === '-' ? '' : plans;
  return `${all.padEnd(i * 2, '-').slice(0, i * 2)}${what.toString(36)}${where < 0 ? '-' : where.toString(36)}${all.slice(i * 2 + 2)}`;
};
export const hasPlan = (plans, i) => (plans.slice(i * 2, i * 2 + 2) || NOTHING) !== NOTHING;

// Puts the answers and the plans into the history. answers: for example '01-1'. plans: two signs for everything he builds,
// what (0 = what he had in mind, or a number from EXTRAS) and where. A dash means he decides.
// Whatever you chose stays until you build something else there yourself. He only builds over it when the whole island is yours.
export function follow(answers, plans = '-') {
  const standing = new Map(); // place -> what is there
  HISTORY.forEach((item, i) => {
    const { what, where } = readPlan(plans, i), mine = canChoose(item) && (what >= 0 || where >= 0);
    const usual = item.base[item.fork && answers[FORK_ERAS.indexOf(item.era)] === '1' ? 1 : 0];
    const extra = mine && !item.fork ? EXTRAS[what - 1] : null;
    Object.assign(item, usual, { gone: Infinity, extra: Boolean(extra), mine });
    if (extra) Object.assign(item, { name: extra.name, model: (kit) => make[extra.name](kit, seeded(item.seed)) });
    let plot = item.home;
    if (mine && where >= 0 && placesFor(item).includes(where)) plot = PLACES[where];
    else if (canChoose(item) && standing.get(plotKey(plot))?.mine) plot = otherPlace(item, standing) ?? plot;
    item.plot = plot;
    item.key = plotKey(plot);
    const before = standing.get(item.key);
    if (before) before.gone = makesWay(item);
    standing.set(item.key, item);
  });
  putAway();
}
// The places the island has room for when he starts on this
export const placesFor = (item) => PLACES.map((_, i) => i).filter((i) => (i < 7 || item.start >= eraStart(i < 19 ? 'farm' : 'atomic')) && !(i === PAD && item.start > LAST_PAD));
// Your building is where he wanted to go. He takes an empty place, or replaces the oldest thing that is his own, in the same circle if he can.
function otherPlace(item, standing) {
  const near = placesFor(item).map((i) => PLACES[i]);
  const far = ({ radius }) => (radius === item.home.radius ? 0 : 10);
  const apart = (plot) => far(plot) + 1 - Math.cos(plot.angle - item.home.angle);
  const empty = near.filter((plot) => !standing.has(plotKey(plot))).sort((one, other) => apart(one) - apart(other));
  const old = near.map((plot) => [plot, standing.get(plotKey(plot))]).filter(([, there]) => there && !there.mine).sort((one, other) => far(one[0]) * 100 + one[1].seed - far(other[0]) * 100 - other[1].seed);
  // An empty place in another circle comes last: the island should fill up slowly
  return [empty.find((plot) => !far(plot)), old.find(([plot]) => !far(plot))?.[0], empty[0], old[0]?.[0]].find(Boolean);
}
const LAST_PAD = HISTORY.find(({ name }) => name === 'launchPad').start - 1e-6;
// What he offers to build: what he had in mind, a building and a garden. As numbers, 0 is the first.
// They take turns: the one of this age, then those of the last few ages that you never had, so two questions in a row look different.
export function offersFor(item) {
  if (item.fork) return [0];
  const age = Math.max(ERA_NAMES.indexOf('tribe'), ERA_NAMES.indexOf(item.era)), had = new Set(HISTORY.filter((each) => each.extra && each.start < item.start).map(({ name }) => name));
  const turn = HISTORY.filter((each) => each.era === item.era && each.start < item.start && canChoose(each) && !each.fork).length;
  const newestFirst = EXTRAS.map((each, i) => ({ ...each, what: i + 1 })).filter((each) => ERA_NAMES.indexOf(each.era) <= age).reverse();
  const buildings = newestFirst.filter((each) => !each.garden && !had.has(each.name)).slice(0, 4);
  const gardens = newestFirst.filter((each) => each.garden), fresh = gardens.filter(({ name }) => !had.has(name));
  const green = (fresh.length > 1 ? fresh : gardens).slice(0, 5);
  const pick = (list, i) => list[i % list.length].what;
  return [0, buildings.length ? pick(buildings, turn) : pick(green, turn + 1), pick(green, turn)];
}

export function eraAt(hours) {
  if (hours >= LAUNCH) return 'leaving';
  return HISTORY.findLast((item) => hours >= item.start)?.era ?? 'nothing';
}
export const eraStart = (era) => HISTORY.find((item) => item.era === era)?.start ?? 0;

// The demo goes from part to part, however long they really take.
export const DEMO_STOPS = [0, ...MOMENTS, ...[0.004, 0.008, 0.012, 0.012, 0.5, 0.9, 0.915, 0.93, 1].map((part) => LAUNCH + part)];
export function demoHours(step) {
  const at = step % (DEMO_STOPS.length - 1);
  const i = Math.floor(at);
  return DEMO_STOPS[i] + (DEMO_STOPS[i + 1] - DEMO_STOPS[i]) * (at - i);
}
