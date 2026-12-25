// Takes the two judges used in the shared picture out of the drawing in index.html.
// Run after changing the drawing: node tools/make-judge-pictures.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ui = path.join(import.meta.dirname, '..', 'episode1', 'ui');
const html = readFileSync(path.join(ui, 'index.html'), 'utf8');
const judge = html.match(/<svg viewBox="0 0 200 200"[^>]*>([\s\S]*?)<\/svg>/)[1];

const without = (svg, face) => svg.replace(new RegExp(`\\s*<g class="when-${face}">[\\s\\S]*?</g>`), '');
const save = (name, viewBox, body) => {
  const [, , width, height] = viewBox.split(' ');
  writeFileSync(path.join(ui, name),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width * 4}" height="${height * 4}">${body}</svg>\n`);
};

save('judge-guilty.svg', '0 -110 210 312', without(without(judge, 'asleep'), 'awake')
  .replace('<g id="wig"', '<g id="wig" transform="translate(4 -122) rotate(14 100 90)"')
  .replace('fill="#f5c9a5"', 'fill="#f08e74"'));
save('judge-innocent.svg', '0 0 200 202', without(without(judge, 'asleep'), 'rage')
  .replace(/\s*<path id="hair"[^>]*\/>/, ''));
