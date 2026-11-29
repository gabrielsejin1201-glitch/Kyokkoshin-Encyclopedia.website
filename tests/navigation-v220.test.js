const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('el menú lateral no presenta rutas duplicadas ni distintivos de versiones anteriores', () => {
  const html = read('index.html');
  const start = html.indexOf('<aside class="sidebar"');
  const end = html.indexOf('<div class="sidebar-foot">', start);
  const sidebar = html.slice(start, end);
  const routes = [...sidebar.matchAll(/class="nav-link(?: active)?" data-page="([^"]+)"/g)].map(m => m[1]);
  assert.ok(routes.length > 35, 'se conserva un menú amplio de departamentos');
  assert.equal(new Set(routes).size, routes.length, 'cada ruta aparece una sola vez en el menú lateral');
  assert.doesNotMatch(sidebar, /<small>\s*(?:V1|V2|LOTE\s+\d)/i);
  assert.equal(routes.filter(x => x === 'academy-studio').length, 1);
  assert.equal(routes.filter(x => x === 'protocol-studio').length, 1);
});

test('las rutas antiguas redirigen a Energy Protocol y Academia completos', () => {
  const app = read('app.js');
  assert.match(app, /const ROUTE_ALIASES=\{protocol:'protocol-studio','learning-academy':'academy-studio'\}/);
  assert.match(app, /target=ROUTE_ALIASES\[target\]\|\|target/);
  assert.match(app, /academy-studio.*AurionLot07/s);
  assert.doesNotMatch(app, /\['research-center','atlas-expanded','civilizations','simulators','museum','admin-center','knowledge-hub','relationship-ledger','data-architecture','learning-academy'/);
});

test('la navegación ofrece historial anterior/siguiente y atajos de teclado', () => {
  const app = read('app.js');
  assert.match(app, /function navigateHistory\(delta\)/);
  assert.match(app, /data-action="history-back"/);
  assert.match(app, /data-action="history-forward"/);
  assert.match(app, /navigateHistory\(-1\)/);
  assert.match(app, /navigateHistory\(1\)/);
  assert.match(app, /else if\(opts\.noHistory\)/);
  assert.match(app, /Alt \+ ←/);
  assert.match(app, /Alt \+ →/);
});

test('los capítulos incluyen anterior y siguiente al principio y al final de la lectura', () => {
  const app = read('app.js');
  assert.match(app, /function readerPagination\(c\)/);
  assert.match(app, /CAPÍTULO ANTERIOR/);
  assert.match(app, /CAPÍTULO SIGUIENTE/);
  assert.match(app, /\$\{readerNav\}<[\s\S]*\$\{readerNav\}/);
});

test('el menú agrupa secciones en controles plegables y conserva sus preferencias', () => {
  const app = read('app.js');
  assert.match(app, /function groupSidebarNavigation\(\)/);
  assert.match(app, /document\.createElement\('details'\)/);
  assert.match(app, /aurion-nav-groups/);
  assert.match(app, /currentGroup\.addEventListener\('toggle'/);
});

test('la interfaz queda en español y no muestra un selector bilingüe incompleto', () => {
  const app = read('app.js');
  const html = read('index.html');
  const translations = read('aurion-lote08.js');
  assert.doesNotMatch(app, /id="languageSetting"|English — próximamente/);
  assert.doesNotMatch(app, /languageSetting:'language'/);
  assert.match(app, /if\(store\.settings\.language==='en'\)store\.settings\.language='es'/);
  assert.match(html, /Traducciones editoriales \(opcional\)/);
  assert.match(translations, /no cambia el idioma de la interfaz/i);
});

test('la guía y la documentación actual no repiten las instrucciones antiguas', () => {
  const guide = read('GUIA_AURION.md');
  const readme = read('README.md');
  assert.match(guide, /Anterior/);
  assert.match(guide, /Capítulo anterior/);
  assert.match(guide, /Supabase/);
  assert.match(guide, /0 COP/);
  assert.match(readme, /GUIA_AURION\.md/);
});
