// When you hide the island, only his head stays, looking round the edge of the screen.
import * as THREE from './three.module.js';
import { makeBuilder } from './builder.js';

export function makePeek(looks) {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#c9b79c', 1.2));
  const sun = new THREE.DirectionalLight('#fff3da', 2.1);
  sun.position.set(-3, 6, 8);
  scene.add(sun);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
  camera.position.set(0, 0, 10);
  const heads = looks.map((look) => { const person = makeBuilder(look); person.act('peek', 0, Infinity); scene.add(person.root); return person; });
  let out = 0;
  return {
    scene, camera,
    start() { out = 0; },
    // Which side of the screen, and is the mouse on him?
    tick(now, delta, { who, era, left, hover }) {
      const tall = 1.12, wide = (tall * innerWidth) / innerHeight;
      Object.assign(camera, { left: -wide, right: wide, top: tall, bottom: -tall });
      camera.updateProjectionMatrix();
      // Every now and then he ducks away and has another look.
      const shy = !hover && now % 17 > 15.4 ? 0.55 : 0;
      out += ((hover ? 1.12 : 1 - shy) - out) * Math.min(1, delta * 5);
      heads.forEach((person, i) => {
        person.root.visible = i === who;
        if (i !== who) return;
        person.tick(now, delta, { target: null, era, hurry: 1, camera: left ? 0.3 : -0.3, chores: [], dark: 0 });
        const side = left ? -1 : 1;
        const lean = side * (0.5 + Math.sin(now * 1.3) * 0.04);
        person.root.rotation.z = lean;
        // The middle of his head is 1.3 above his feet. The feet are somewhere outside the screen.
        const x = side * (wide + 0.62 - out * 0.95), y = -0.12;
        person.root.position.set(x + Math.sin(lean) * 1.3, y - Math.cos(lean) * 1.3, 0);
      });
    },
  };
}
