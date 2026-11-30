const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('el Atlas anatómico ofrece dos modelos y carga mallas glTF comprimidas', () => {
  const source = read('aurion-anatomy-atlas.js');
  assert.match(source, /anatomy-male\.glb/);
  assert.match(source, /anatomy-female\.glb/);
  assert.match(source, /GLTFLoader/);
  assert.match(source, /MeshoptDecoder/);
  assert.match(source, /OrbitControls/);
});

test('el visor contiene siete capas y modos de anatomía/energía', () => {
  const source = read('aurion-anatomy-atlas.js');
  for (const system of ['skin','skeleton','muscles','organs','vessels','nerves','joints']) {
    assert.ok(source.includes(`id: '${system}'`), `falta la capa ${system}`);
  }
  for (const mode of ['anatomy','combined','energy']) assert.ok(source.includes(`data-aa3d-mode="${mode}"`));
});

test('el módulo incluye búsqueda, fichas de selección y tejido microscópico didáctico', () => {
  const source = read('aurion-anatomy-atlas.js');
  for (const token of ['data-aa3d-search','data-aa3d-pick','data-aa3d-selection','epithelial','connective','muscular','nervous','blood']) {
    assert.ok(source.includes(token), `falta la función o sección ${token}`);
  }
  assert.match(source, /no microfotografías ni cortes histológicos diagnósticos/i);
});

test('la simulación energética es conceptual y cuenta con pausa y reinicio', () => {
  const source = read('aurion-anatomy-atlas.js');
  assert.match(source, /data-aa3d-charge/);
  assert.match(source, /data-aa3d-energy-reset/);
  assert.match(source, /sobrecarga conceptual/i);
  assert.match(source, /no representa órganos, meridianos ni un campo fisiológico/i);
});

test('el módulo conserva la versión V3.0.0 y no manipula el contenido de la raíz HTML', () => {
  const source = read('aurion-anatomy-atlas.js');
  assert.match(source, /const VERSION = '3\.0\.0'/);
  assert.doesNotMatch(source, /document\.documentElement\.(?:textContent|innerHTML)/);
  assert.doesNotMatch(source, /data-aurion-version/);
});

test('los estilos incluyen visor adaptable y piel azul translúcida', () => {
  const css = read('aurion-anatomy-atlas.css');
  assert.match(css, /\.aa3d-canvas-shell/);
  assert.match(css, /\.aa3d-art-epithelial/);
  const source = read('aurion-anatomy-atlas.js');
  assert.match(source, /material\.opacity=\.19/);
  assert.match(source, /0x28bfff/);
  assert.match(css, /@media\(max-width:520px\)/);
});
