const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('V2.7.5 declara e incorpora sus módulos nuevos', () => {
  const html = read('index.html');
  const sw = read('sw.js');
  assert.match(html, /aurion-v275\.css/);
  assert.match(html, /aurion-v275\.js/);
  assert.match(sw, /aurion-v275\.css/);
  assert.match(sw, /aurion-v275\.js/);
  assert.match(sw, /aurion-archive-v275-spanish-ui-/);
  assert.equal(JSON.parse(read('manifest.webmanifest')).version, '2.7.5');
});

test('el Atlas suma seis sistemas y mantiene el estilo monocromático aislado', () => {
  const atlas = read('atlas-anatomico-expansion.js');
  const css = read('atlas-anatomico-expansion.css');
  for (const key of ['skeletal','muscular','nervous','circulatory','respiratory','digestive']) assert.match(atlas, new RegExp(`${key}:`));
  assert.match(atlas, /data-anat3d-yaw/);
  assert.match(atlas, /data-anat3d-pitch/);
  assert.match(atlas, /data-anat3d-toggle/);
  assert.match(css, /\.aurion-anatomy-mono\s*\{filter:grayscale\(1\)/);
  assert.doesNotMatch(atlas, /documentElement\.classList\.add/);
});

test('la cartografía conserva como pendientes las regiones cosmológicas no definidas', () => {
  const explorer = read('aurion-v275.js');
  assert.match(explorer, /Los siete dioses primordiales/);
  assert.match(explorer, /Vacío absoluto/);
  assert.match(explorer, /Regiones del universo/);
  assert.match(explorer, /status:'Pendiente'/);
  assert.match(explorer, /no asigna nombres ni ubicaciones ficticias/);
});

test('la búsqueda y el comparador amplían el índice sin inventar atributos', () => {
  const app = read('app.js');
  const explorer = read('aurion-v275.js');
  assert.match(app, /normalize\('NFD'\)/);
  assert.match(app, /getSearchIndex/);
  assert.match(app, /Compara entre dos y cuatro registros/);
  assert.match(app, /no se inventan puntuaciones ni atributos/i);
  assert.match(app, /Armas y equipo/);
  assert.match(app, /kind==='weapon'/);
  assert.match(explorer, /Resultados conectables/);
  assert.match(explorer, /PERSONAJES MENCIONADOS/);
  assert.match(explorer, /characterAliasesFor/);
  assert.match(explorer, /creación registrada/);
});
