// For computers without a graphics card, where the processor has to draw everything.
// Most of the island just stands there. So everything that stands still is drawn once and kept, together with how far away it is.
// After that only what moves is drawn, in front of it or behind it. It looks exactly the same.
import * as THREE from './three.module.js';

const STILL = 1, BUSY = 2; // layers. Everything is also in layer 0, and that is what every camera normally sees.
const CLOSE = 0.002; // nobody can see a smaller step than this
const PATIENCE = 15; // how many drawings something has to stand still for. It doubles every time it moves again after that.

const differ = (a, b) => { for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > CLOSE) return true; return false; };

export function makeResting(renderer, scene, camera, lights) {
  const depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
  const target = new THREE.WebGLRenderTarget(1, 1, { depthTexture, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  target.isXRRenderTarget = true; // asks three.js for the same colours as on the screen
  target.texture.colorSpace = THREE.SRGBColorSpace;

  // Puts what was kept back on the screen
  const stamp = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { picture: { value: target.texture }, away: { value: depthTexture } },
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D picture;
      uniform highp sampler2D away;
      void main() { ivec2 at = ivec2(gl_FragCoord.xy); gl_FragColor = texelFetch(picture, at, 0); gl_FragDepth = texelFetch(away, at, 0).r; }`,
    depthFunc: THREE.AlwaysDepth, blending: THREE.NoBlending,
  }));
  stamp.frustumCulled = false;
  stamp.renderOrder = -1;
  stamp.visible = false;
  stamp.layers.enable(BUSY);
  scene.add(stamp);
  for (const light of lights) light.layers.enableAll();

  const known = new WeakMap(); // mesh -> where it was, how much of it was built, and for how long it has been like that
  let kept = 0; // how many meshes are in the picture. 0 = there is none.
  let before = [];

  // Only solid things can be kept. The people are drawn after the city (see shadowOf in kit.js), so they never are.
  const solid = (mesh) => !mesh.isInstancedMesh && !mesh.material.transparent && mesh.renderOrder === 0;

  // Has the picture become wrong? Also decides what would be in the next one.
  function look(moved) {
    let wrong = moved, still = 0;
    scene.traverseVisible((mesh) => {
      if (!mesh.isMesh || mesh === stamp) return;
      const { elements } = mesh.matrixWorld, { count } = mesh.geometry.drawRange;
      let was = known.get(mesh);
      if (!was) known.set(mesh, was = { place: elements.slice(), count, since: 0, patience: PATIENCE, kept: false });
      else if (was.count !== count || differ(elements, was.place)) {
        was.place = elements.slice();
        was.count = count;
        if (!moved) { // when the whole island turns, nobody has really moved
          if (was.kept) { wrong = true; was.patience *= 2; }
          was.since = 0;
        }
      } else was.since++;
      if (was.kept) still++;
    });
    return wrong || still !== kept; // something in it may also have gone away
  }

  function sort() {
    kept = 0;
    scene.traverseVisible((mesh) => {
      if (!mesh.isMesh || mesh === stamp) return;
      const was = known.get(mesh);
      was.kept = solid(mesh) && was.since >= was.patience;
      if (was.kept) kept++;
      mesh.layers.set(0);
      mesh.layers.enable(was.kept ? STILL : BUSY);
    });
  }

  const only = (layer, extra) => {
    camera.layers.set(layer);
    stamp.visible = extra;
    renderer.render(scene, camera);
    stamp.visible = false;
    camera.layers.set(0);
  };

  // island: what turns when you drag it. light: a few numbers that say how bright everything is.
  return function draw(island, light) {
    scene.updateMatrixWorld();
    const { width, height } = renderer.domElement;
    const view = [...camera.matrixWorld.elements, ...island.matrixWorld.elements, ...light.map((each) => each * 0.04), width, height];
    const moved = view.length !== before.length || differ(view, before);
    if (moved) before = view;
    const wrong = look(moved);
    // New shadows fall on everything, so then all of it is drawn, and the next time there is a new picture
    if (wrong || renderer.shadowMap.needsUpdate) {
      kept = 0;
      scene.traverseVisible((mesh) => { if (known.has(mesh)) known.get(mesh).kept = false; });
      renderer.render(scene, camera);
      return;
    }
    if (!kept) {
      sort();
      if (!kept) { renderer.render(scene, camera); return; }
      target.setSize(width, height);
      renderer.setRenderTarget(target);
      only(STILL, false);
      renderer.setRenderTarget(null);
    }
    // Whatever arrived since then moves, as far as we know
    scene.traverseVisible((mesh) => { if (mesh.isMesh && mesh !== stamp && !known.get(mesh).kept) mesh.layers.enable(BUSY); });
    only(BUSY, true);
  };
}
