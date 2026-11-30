const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('la edición visible y la caché PWA identifican AURION V3.0.0', () => {
  const html = read('index.html');
  const version = read('VERSION.txt');
  const app = read('app.js');
  const sw = read('sw.js');
  assert.match(html, /V3\.0\.0/);
  assert.match(version, /Versión visible: V3\.0\.0/);
  assert.match(app, /EDICIÓN ACTUAL · 3\.0\.0/);
  assert.match(app, /SISTEMA DOCUMENTAL · EDICIÓN 3\.0\.0/);
  assert.doesNotMatch(app, /SISTEMA DOCUMENTAL · EDICIÓN 2\.2/);
  assert.match(sw, /aurion-archive-v30-core-integrated-atlas-center/);
  assert.match(sw, /\.\/media-backup\.js/);
});

test('la consola de inteligencia no muestra la etiqueta V1', () => {
  const ai = read('editorial-assistant.js');
  assert.match(ai, /AURION INTELLIGENCE LAYER · V3\.0\.0/);
  assert.doesNotMatch(ai, /AURION INTELLIGENCE LAYER · V1/);
});

test('la guía técnica vigente fusiona las instrucciones de Editor Universal y DEVELOPMENT CORE', () => {
  const guide = read('GUIA_EDITOR_UNIVERSAL.md');
  for (const term of ['Guía unificada', 'Editor Universal', 'DEVELOPMENT CORE', 'sandbox', 'Preparar un parche', 'Supabase', 'Respaldo y restauración', 'Compatibilidad e identificadores antiguos']) {
    assert.ok(guide.includes(term), `la guía unificada debe incluir ${term}`);
  }
  assert.doesNotMatch(guide, /V1\.1|DEVELOPMENT_CORE_V1/);
});

test('los documentos históricos siguen disponibles sin ser manuales activos', () => {
  assert.ok(fs.existsSync(path.join(root, 'docs/historial/guias-anteriores/GUIA_EDITOR_UNIVERSAL_V1.1.md')));
  assert.ok(fs.existsSync(path.join(root, 'docs/historial/versiones-anteriores/GUIA_DEVELOPMENT_CORE_V1.0.md')));
  assert.match(read('docs/historial/guias-anteriores/INDICE.md'), /únicamente como antecedentes/i);
});

test('se conservan los identificadores de almacenamiento antiguos para no perder datos', () => {
  assert.match(read('v2-modules.js'), /archive-v2-workspace-v1/);
  assert.match(read('aurion-lote08.js'), /aurion\.lote08\.workspace\.v1/);
  assert.match(read('app.js'), /archive-universal-revisions-v1/);
});

test('la documentación no describe una migración RLS por número de versión antiguo', () => {
  const supabase = read('SUPABASE_SETUP.md');
  assert.match(supabase, /migration_single_owner_public_read\.sql/);
  assert.doesNotMatch(supabase, /migración V1\.1/i);
});
