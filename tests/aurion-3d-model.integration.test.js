const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('el Atlas usa mallas WebGL y controles de perspectiva, no capas SVG giratorias', () => {
  const viewer = read('aurion-3d-model.js');
  assert.match(viewer, /getContext\('webgl'/);
  assert.match(viewer, /perspective\(/);
  assert.match(viewer, /gl\.drawElements\(gl\.TRIANGLES/);
  assert.match(viewer, /data-a3d-view="oblique"/);
  assert.match(viewer, /data-a3d-layer/);
  assert.match(viewer, /aurion-anatomia-energia\.json/);
});

test('las mallas combinan seis capas volumétricas y mantienen alcance educativo', () => {
  const model = JSON.parse(read('assets/models/aurion-anatomia-energia.json'));
  assert.equal(model.format, 'aurion-3d-mesh-v1');
  assert.equal(model.stats.groups['Anatomía exterior'], 46);
  assert.equal(model.stats.groups['Músculos'], 66);
  for (const group of ['Esqueleto','Órganos','Sistema nervioso','Campo energético']) assert.ok(model.stats.groups[group] > 0);
  assert.equal(model.stats.objects, model.meshes.length);
  assert.ok(model.stats.triangles > 80000);
  const outer = model.meshes.find(m => m.name === 'Tronco exterior volumétrico');
  assert.ok(outer && outer.vertices.length > 300 && outer.indices.length > 300);
  assert.ok(outer.opacity >= 0.4, 'la envoltura corporal debe tener volumen visible y no parecer una hoja transparente');
  const ys = outer.vertices.filter((_,i)=>i%3===1);
  assert.ok(Math.max(...ys) - Math.min(...ys) > 0.5, 'el tronco debe tener altura y volumen 3D');
});

test('el archivo GLB independiente tiene cabecera glTF binaria', () => {
  const glb = fs.readFileSync(path.join(root, 'assets/models/aurion-anatomia-energia.glb'));
  assert.equal(glb.subarray(0,4).toString('ascii'), 'glTF');
  assert.ok(glb.length > 100000);
});
