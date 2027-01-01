// You are the town planner. Before he starts on the next building he asks what it should be, and where it goes.
// Nobody has to answer: then he builds what he had in mind.
import * as THREE from './three.module.js';
import { build, seeded } from './kit.js';
import * as make from './buildings.js';
import { canChoose, CYCLE, EXTRAS, hasPlan, HISTORY, offersFor, PLACES, placesFor } from './history.js';

const NEAR = 1.7; // how close to a place the mouse has to be
const FREE = '#8fd06a', TAKEN = '#f2b45a', CHOSEN = '#fffef6';

export function makePlan({ world, rise }) {
  const rings = PLACES.map(({ radius, angle }) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.95, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, opacity: 0.9 }));
    ring.position.set(Math.sin(angle) * radius, 0.06, Math.cos(angle) * radius);
    ring.renderOrder = 5;
    ring.visible = false;
    world.land.add(ring);
    return ring;
  });
  let placing = null; // { item, name, places, at, ghost }

  function clearGhost() {
    if (!placing?.ghost) return;
    world.land.remove(placing.ghost.group);
    placing.ghost.dispose();
    placing.ghost = null;
  }
  const thereOn = (place) => world.buildings.find(({ item }) => item.plot === PLACES[place]);

  return {
    // The next thing he will start on, if you can still decide about it
    next(hours, plans) {
      const i = HISTORY.findIndex(({ start }) => start > hours % CYCLE), item = HISTORY[i];
      return item && canChoose(item) && !hasPlan(plans, i) ? { i, item } : null;
    },
    offers: (item) => offersFor(item).map((what) => ({ what, name: what ? EXTRAS[what - 1].name : item.name })),
    get active() { return placing !== null; },
    start(item, name) {
      placing = { item, name, places: placesFor(item), at: -1, ghost: null };
      for (const place of placing.places) rings[place].visible = true;
    },
    stop() {
      clearGhost();
      placing = null;
      for (const ring of rings) ring.visible = false;
    },
    // Which place is under the mouse? ground: a spot on the island, or null. Shows the building there.
    point(ground) {
      if (!placing) return -1;
      let best = -1, far = NEAR;
      if (ground) for (const place of placing.places) {
        const { x, z } = rings[place].position, away = Math.hypot(x - ground.x, z - ground.z);
        if (away < far) { best = place; far = away; }
      }
      if (best !== placing.at) {
        clearGhost();
        placing.at = best;
        if (best >= 0) {
          const { item, name } = placing, { angle, face } = PLACES[best];
          placing.ghost = build((k) => (name === item.name ? item.model(k) : make[name](k, seeded(item.seed))), true);
          placing.ghost.show(Infinity);
          placing.ghost.group.rotation.y = face > 0 ? angle : angle + Math.PI;
          world.land.add(placing.ghost.group);
        }
      }
      return best;
    },
    // What would have to make room?
    replaces: (place) => thereOn(place)?.item.name ?? null,
    tick(now) {
      if (!placing) return;
      for (const place of placing.places) {
        const ring = rings[place], there = thereOn(place);
        ring.position.y = 0.06 + rise(PLACES[place]);
        ring.material.color.set(place === placing.at ? CHOSEN : there ? TAKEN : FREE);
        ring.scale.setScalar(place === placing.at ? 1.35 : 1 + Math.sin(now * 4 + place) * 0.07);
        // What stands there now steps aside for a moment
        if (there && place === placing.at) there.group.scale.setScalar(0.001);
      }
      if (placing.ghost) placing.ghost.group.position.copy(rings[placing.at].position).setY(rings[placing.at].position.y - 0.06 + Math.abs(Math.sin(now * 3)) * 0.12);
    },
  };
}
