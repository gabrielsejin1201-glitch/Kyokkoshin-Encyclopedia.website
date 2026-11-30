const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('la versión visible nunca se coloca en el elemento raíz <html>', () => {
  const html = read('index.html');
  const openingTag = html.match(/<html\b[^>]*>/i)?.[0] || '';
  assert.ok(openingTag, 'index.html debe conservar la raíz HTML');
  assert.doesNotMatch(openingTag, /data-aurion-version/i);
  assert.match(html, /<em\s+data-aurion-version>V3\.0\.0<\/em>/i);
});

test('la función de versión retira el atributo del root antes de seleccionar etiquetas visibles', () => {
  const source = read('aurion-v275.js');
  const start = source.indexOf('function setVersionStamp()');
  const end = source.indexOf('\n  }', start) + 4;
  assert.ok(start >= 0 && end > start, 'setVersionStamp debe existir');
  const block = source.slice(start, end);
  assert.match(block, /root\.removeAttribute\('data-aurion-version'\)/);
  assert.ok(block.indexOf("root.removeAttribute('data-aurion-version')") < block.indexOf("querySelectorAll('[data-aurion-version]')"));
  assert.match(block, /if\(node!==root\)node\.textContent='V3\.0\.0'/);
  assert.match(block, /root\.dataset\.aurionBuild='3\.0\.0'/);
});

test('el visor anatómico volumétrico se carga después del módulo anatómico anterior', () => {
  const html = read('index.html');
  const legacy = html.indexOf('<script src="atlas-anatomico-expansion.js"></script>');
  const mesh = html.indexOf('<script src="aurion-3d-model.js"></script>');
  assert.ok(legacy >= 0 && mesh > legacy, 'el visor WebGL debe sobrescribir la vista SVG anterior');
  assert.match(html, /href="aurion-3d-model\.css"/);
});

test('service worker precarga visor, estilos y archivos 3D locales', () => {
  const sw = read('sw.js');
  for (const item of [
    './aurion-3d-model.js',
    './aurion-3d-model.css',
    './assets/models/aurion-anatomia-energia.json',
    './assets/models/aurion-anatomia-energia.glb'
  ]) assert.ok(sw.includes(item), `falta precargar ${item}`);
  assert.match(sw, /aurion-archive-v30-anatomy-volume-r6-dom-guard/);
});

test('la integración mantiene AURION en V3.0.0', () => {
  assert.match(read('index.html'), /V3\.0\.0/);
  assert.match(read('VERSION.txt'), /Versión visible: V3\.0\.0/);
  assert.match(read('manifest.webmanifest'), /"version":\s*"3\.0\.0"/);
});
