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

test('la función de versión protege el contenido completo del documento', () => {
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

test('el atlas 3D nuevo se carga después de los scripts clásicos y del import map', () => {
  const html = read('index.html');
  const importMap = html.indexOf('<script type="importmap">');
  const classicEnd = html.indexOf('<script src="aurion-v275.js"></script>');
  const atlasModule = html.indexOf('<script type="module" src="aurion-anatomy-atlas.js"></script>');
  const plusModule = html.indexOf('<script type="module" src="aurion-anatomy-atlas-plus.js"></script>');
  assert.ok(importMap >= 0, 'falta el import map de Three.js');
  assert.ok(classicEnd >= 0 && atlasModule > classicEnd, 'el módulo 3D debe ejecutarse tras los scripts clásicos');
  assert.ok(plusModule > atlasModule, 'la ampliación debe cargar después del módulo 3D principal');
  assert.match(html, /href="aurion-anatomy-atlas\.css"/);
  assert.match(html, /href="aurion-anatomy-atlas-plus\.css"/);
});

test('el service worker precarga todos los archivos locales del atlas ampliado', () => {
  const sw = read('sw.js');
  for (const item of [
    './aurion-anatomy-atlas.js', './aurion-anatomy-atlas.css',
    './aurion-anatomy-atlas-plus.js', './aurion-anatomy-atlas-plus.css',
    './aurion-3d-model.js', './aurion-3d-model.css',
    './assets/models/aurion-anatomia-energia.json', './assets/models/aurion-anatomia-energia.glb'
  ]) assert.ok(sw.includes(item), `falta precargar ${item}`);
  assert.match(sw, /aurion-archive-v30-anatomy-complete-r7/);
});

test('la integración conserva la versión pública V3.0.0', () => {
  assert.match(read('index.html'), /V3\.0\.0/);
  assert.match(read('VERSION.txt'), /Versión visible: V3\.0\.0/);
  assert.match(read('manifest.webmanifest'), /"version":\s*"3\.0\.0"/);
});
