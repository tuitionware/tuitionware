// The only button on the screen. It says which age it is and how far along he is. Everything else unfolds from it.
import * as THREE from './three.module.js';
import * as models from './buildings.js';
import { build } from './kit.js';

const TOO_LONG = 25; // seconds without the mouse until it folds itself up
// How a model is turned on its button
const TILT = { glove: -1.2, cookie: 1.1, book: 0.9, shades: 0.15 };

const element = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });

// pages: name -> function that returns { say, buttons: [{ label, model, on, page, run, tool }] }
export function makeMenu({ box, renderer, canvas, pages, back, folded }) {
  const shelf = element('div', 'shelf');
  const pill = element('button', 'pill');
  const title = element('span', 'title'), track = element('i', 'track'), bar = element('i', 'bar');
  track.append(bar);
  pill.append(title, track);
  box.prepend(shelf);
  box.querySelector('.foot').append(pill);
  shelf.hidden = true;

  let page = null;
  let until = 40; // everybody should see it once
  let last = '';

  // ---------- Little pictures, drawn once by the same renderer ----------

  const pictures = new Map(), waiting = [];
  let studio = null;
  function setUp() {
    const table = new THREE.Scene();
    const lamp = new THREE.DirectionalLight('#fff3da', 2.2);
    lamp.position.set(-2, 4, 6);
    table.add(new THREE.HemisphereLight('#ffffff', '#c9b79c', 1.4), lamp);
    const eye = new THREE.OrthographicCamera(-1.3, 1.3, 1.3, -1.3, 0.1, 20);
    eye.position.set(0, 1.2, 8);
    eye.lookAt(0, 0.05, 0);
    return { table, eye };
  }
  function takePicture(name) {
    studio ??= setUp();
    const shape = build((k) => models[name](k, () => 0.5), true);
    shape.group.rotation.x = TILT[name] ?? 0;
    if (name === 'boot') shape.group.rotation.y = 1.1; // from the front it looks like a door
    // As big as the button allows
    shape.group.updateMatrixWorld(true);
    const around = new THREE.Box3().setFromObject(shape.group);
    const size = 2.2 / Math.max(around.max.x - around.min.x, around.max.y - around.min.y);
    const middle = around.getCenter(new THREE.Vector3());
    shape.group.scale.setScalar(size);
    shape.group.position.set(-middle.x * size, 0.05 - middle.y * size, -middle.z * size);
    studio.table.add(shape.group);
    renderer.render(studio.table, studio.eye);
    studio.table.remove(shape.group);
    const picture = document.createElement('canvas');
    picture.width = picture.height = 88;
    picture.getContext('2d').drawImage(canvas, 0, 0, 88, 88);
    shape.dispose();
    pictures.set(name, picture);
  }
  function iconOf(name) {
    const icon = document.createElement('canvas');
    icon.width = icon.height = 88;
    waiting.push([icon, name]);
    return icon;
  }

  // ---------- Folding and unfolding ----------

  function open(name) {
    back();
    page = name;
    waiting.length = 0;
    const { say, buttons } = pages[name]();
    const row = element('div', 'things');
    if (name !== 'home') buttons.unshift({ label: '‹', page: 'home', slim: true });
    for (const { label, model, on, page: next, run, tool, slim } of buttons) {
      const each = element('button', [slim && 'slim', on && 'on', tool && 'tool'].filter(Boolean).join(' '));
      if (model) each.append(iconOf(model));
      if (!tool) each.append(element('span', '', label));
      if (tool || slim) each.title = slim ? 'Back' : label;
      if (tool || slim) each.setAttribute('aria-label', each.title);
      if (tool) tool(each);
      else each.addEventListener('click', () => { if (next) open(next); else { fold(); run(); } });
      row.append(each);
    }
    shelf.replaceChildren(element('p', 'say', say), row);
    shelf.hidden = false;
    pill.setAttribute('aria-expanded', 'true');
  }
  function fold() {
    if (!page) return;
    back();
    page = null;
    waiting.length = 0;
    shelf.hidden = true;
    pill.setAttribute('aria-expanded', 'false');
    folded?.();
  }
  pill.addEventListener('click', () => (page ? fold() : open('home')));
  pill.setAttribute('aria-expanded', 'false');

  return {
    get isOpen() { return page !== null; },
    fold,
    contains: (target) => shelf.contains(target) || pill.contains(target),
    stay(now) { until = now + 6; },
    // name: the age. part: how much of it is over, 0 to 1. hidden: nobody should see any of this now.
    // Has to be called right before the island itself is drawn.
    tick(now, { name, part, hidden, busy }) {
      if (page && (hidden || (now > until + TOO_LONG && !busy))) fold();
      pill.hidden = hidden || (now > until && !page);
      if (pill.hidden) return;
      const text = `${name}|${Math.round(part * 100)}`;
      if (text !== last) { last = text; title.textContent = name; bar.style.width = `${Math.round(part * 100)}%`; }
      if (!waiting.length) return;
      const [icon, wanted] = waiting[0];
      if (!pictures.has(wanted)) takePicture(wanted);
      icon.getContext('2d').drawImage(pictures.get(wanted), 0, 0);
      waiting.shift();
    },
  };
}
