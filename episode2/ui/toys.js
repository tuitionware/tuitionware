// Everything he built can be poked. It wobbles, whatever turns on it turns faster, and something falls out.
// Poke it too often and it has had enough. Nothing breaks, and nothing of this is saved.
import * as THREE from './three.module.js';
import { build } from './kit.js';
import { kindOf } from './hand.js';
import { TREATS } from './treats.js';

const MANY = 6, PATIENCE = 4, LIMIT = 8; // how many things fall out; after how many pokes he says something; after how many it jumps
const AGAIN = 3.5; // seconds after which a building has forgotten about it
const LASTS = 2.3;

const INSIDE = {
  leaf: 'treeHouse gardenTower treeTower greenhouse timberTower ecoHomes hillHouse skyTerraces leanTo barkHut',
  petal: 'roseGarden tulipField flowerMeadow flowerBed cactusGarden',
  heart: 'heartTree motel handStatue giantThumb',
  apple: 'appleOrchard giantTree verticalFarm',
  berry: 'berryPatch bushes',
  olive: 'oliveTrees villa',
  drop: 'waterTower waterMill waterWorks bathhouse coolingTowers bigSlide fireStation',
  fish: 'dryingRack voyage ship lighthouse stiltHouse canalHouses stoneBridge whale',
  loaf: 'bakery granary feastHall inn windmill riceCakes',
  toast: 'giantToaster',
  donut: 'donutShop',
  chocolate: 'chocolateWorks',
  cup: 'coffeeHouse diner containerCafe noodleBar palmClub',
  page: 'library cityLibrary schoolHouse newsTower brutalHall ringOffice billboard missionControl glassCampus obelisk postmodern mirrorTower stackTower slabTower twistTower sailTower archTower helixTower',
  coin: 'market forumShops merchantHouse guildHall shoppingStreet shoppingMall departmentStore skyscraper twinTowers arcade glassStore triumphArch decoTower',
  note: 'bandstand chapel basilica clockTower eventSphere totem',
  record: 'recordShop',
  spark: 'campfire smithy bloomery kiln powerHouse poles batteryPark tvTower giantLamp reactor hologram neonPyramid orbTower solarFarm windTurbine atomium lanterns christmasTree dataCentre gasStation',
  feather: 'dovecote chicken pigeon geese tent',
  bubble: 'duckShop gasometer moonLab pyramidLab biodome airCleaner paddlingPool swimmingPool',
  ball: 'footballPitch playground stadium swing colosseum park',
  pin: 'bowlingAlley',
  parcel: 'parcelHub station rocketHangar skyPort boats balloon airship',
  gear: 'factory mineHead crane robot orrery ferrisWheel parkingDeck tubeStation metroStop rails maglev rover giantJoystick traffic ringRoad hoverCars',
  bone: 'mammoth mammothHut ribs caveHouse dogCastle dogPark',
  wool: 'sheepPen',
  stone: 'standingStones stoneFace paintedRock smoothPyramid ziggurat temple tower stoneTower keep statue leaningTower aqueduct mossGarden insula',
  straw: 'barn field mudHut roundhouse longhouse mudBrickHouse pitHouse vegetablePatch horse deer',
  star: 'observatory dish saucerTower launchPad rocket spaceLift moonCatapult gate spire cinema driveIn giantGlobe',
  mouse: 'catTower vacuumCat',
  log: 'firewood logCabin palisade beaverLodge',
  snow: 'snowman',
};
const TREAT = Object.fromEntries(Object.entries(INSIDE).flatMap(([treat, names]) => names.split(' ').map((name) => [name, treat])));
const BY_KIND = { tree: 'leaf', water: 'drop', fire: 'spark', animal: 'heart', field: 'straw' };
export const treatOf = (name) => TREAT[name] ?? BY_KIND[kindOf(name)] ?? 'sock'; // somebody lives there. He left in a hurry.

const SOUNDS = { leaf: 'wood', log: 'wood', petal: 'wood', apple: 'wood', stone: 'stone', bone: 'stone', coin: 'metal', gear: 'metal', star: 'metal', spark: 'metal', bubble: 'squeak', sock: 'squeak', ball: 'squeak', mouse: 'squeak' };

export function makeToys({ world, sound, say, lines }) {
  const { land } = world;
  const made = {}; // what was needed before is used again
  const flying = [];
  let last = null, count = 0, pokedAt = -99;

  function treat(kind) {
    const list = (made[kind] ??= []);
    let free = list.find((each) => !each.visible);
    if (!free) {
      if (list.length >= MANY * 3) return null;
      free = list[0] ? list[0].clone() : build(TREATS[kind], true, true).group;
      land.add(free);
      list.push(free);
    }
    free.visible = true;
    return free;
  }

  // Throws count small things up from a place. They never land next to the island.
  function toss(kind, from, count, { base = 0, wide = 0 } = {}) {
    const front = -land.rotation.y;
    for (let i = 0; i < count; i++) {
      const object = treat(kind);
      if (!object) break;
      // All round, but a little more to the front, where you can see it
      const a = front + ((i + Math.random()) / count - 0.5) * 4.4;
      let out = 0.9 + Math.random() * 0.9;
      const ends = (far) => Math.hypot(from.x + Math.sin(a) * (wide + far), from.z + Math.cos(a) * (wide + far));
      while (out > 0.05 && ends(out * 1.6) > world.size - 0.4) out *= 0.6;
      flying.push({ object, since: null, base, x: from.x + Math.sin(a) * wide, y: from.y, z: from.z + Math.cos(a) * wide, out: [Math.sin(a) * out, 2.6 + Math.random() * 1.6, Math.cos(a) * out], turn: (Math.random() - 0.5) * 9, tilt: Math.random() * 6 });
    }
  }

  return {
    used: false,
    toss,
    // spot: where it was hit, for things that go all the way round. quiet: he has other things on his mind.
    // Returns true if the building has already been introduced, and he doesn't have to say it again.
    poke({ name, item, model, group }, spot, now, { quiet = false, silent = false } = {}) {
      this.used = true;
      const round = Boolean(item?.plot.along);
      count = last === (item ?? name) && now - pokedAt < AGAIN ? count + 1 : 1;
      last = item ?? name;
      pokedAt = now;
      const enough = count >= LIMIT && !round && Boolean(item) && !item.plot.rocket;
      if (item && !round) world.poke(item, enough);
      const kind = treatOf(name);
      if (!silent) sound.play(SOUNDS[kind] ?? 'wood', 0.35);
      if (enough) sound.play('stone', 0.6, 1);
      const from = round ? spot : group.position, high = round ? 0.2 : group.position.y + (model ? Math.min(model.height * 0.75, 3.4) : 0.5), wide = round || !model ? 0 : 0.7;
      toss(kind, { x: from.x, y: high, z: from.z }, MANY, { wide, base: round ? 0 : item ? world.rise(item.plot) : 0 });
      if (enough) { count = 0; last = null; if (!quiet) say(lines.jumped[Math.floor(Math.random() * lines.jumped.length)], 6); return true; }
      if (count === PATIENCE && !quiet) say(lines.again[Math.floor(Math.random() * lines.again.length)], 5);
      return count > 1;
    },
    get busy() { return flying.length; },
    tick(now) {
      for (let i = flying.length - 1; i >= 0; i--) {
        const { object, base, x, y, z, out, turn, tilt } = flying[i], age = now - (flying[i].since ??= now);
        if (age > LASTS) { object.visible = false; flying.splice(i, 1); continue; }
        // Up, down, one small bounce, and then it lies there for a moment
        const floor = base + 0.24, g = 8.5, lands = (out[1] + Math.sqrt(out[1] ** 2 + 2 * g * Math.max(0, y - floor))) / g, again = age - lands, hop = 0.45;
        const way = Math.min(age, lands + hop * 0.6);
        object.position.set(x + out[0] * way, again < 0 ? y + out[1] * age - (g / 2) * age * age : floor + (again < hop ? Math.sin((again / hop) * Math.PI) * 0.28 : 0), z + out[2] * way);
        object.rotation.set(0, -land.rotation.y, tilt + turn * way);
        object.scale.setScalar(1.35 * Math.max(0.01, Math.min(1, age * 9, (LASTS - age) * 4)));
      }
    },
  };
}
