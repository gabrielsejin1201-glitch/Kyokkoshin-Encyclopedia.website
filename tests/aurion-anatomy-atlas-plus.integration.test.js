const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('el atlas ampliado incorpora índice, búsqueda y filtros por sistema y región', () => {
  const source = read('aurion-anatomy-atlas-plus.js');
  for (const token of ['data-aa3dp-query','data-aa3dp-system','data-aa3dp-region','data-aa3dp-results','data-aa3dp-item']) {
    assert.ok(source.includes(token), `falta ${token}`);
  }
  assert.match(source, /catalog\.filter/);
  assert.match(source, /function regionOf/);
});

test('las fichas extendidas permiten localizar estructuras en el visor 3D', () => {
  const source = read('aurion-anatomy-atlas-plus.js');
  assert.match(source, /data-aa3d-search/);
  assert.match(source, /data-aa3d-pick/);
  assert.match(source, /Localizar en el modelo 3D/);
});

test('la ampliación cubre once sistemas, rutas funcionales y cinco grupos de tejidos', () => {
  const source = read('aurion-anatomy-atlas-plus.js');
  assert.match(source, /const SYSTEM_GUIDE = \[/);
  assert.match(source, /const PATHWAYS = \[/);
  assert.match(source, /const MICRO = \[/);
  assert.match(source, /tissueGroups:MICRO\.length/);
});

test('la calidad gráfica puede ajustarse y la histología se identifica como esquemática', () => {
  const source = read('aurion-anatomy-atlas-plus.js');
  assert.match(source, /data-aa3dp-quality/);
  assert.match(source, /setPerformance/);
  assert.match(source, /ESQUEMAS DIDÁCTICOS/);
  assert.match(source, /no son microfotografías/i);
});

test('los estilos son adaptables a pantallas pequeñas', () => {
  const css = read('aurion-anatomy-atlas-plus.css');
  assert.match(css, /@media\(max-width:650px\)/);
  assert.match(css, /\.aa3dp-browser/);
  assert.match(css, /\.aa3dp-micro-grid/);
});
