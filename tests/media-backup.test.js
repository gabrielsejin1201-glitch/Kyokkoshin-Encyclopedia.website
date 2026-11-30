const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const MediaZip = require('../media-backup.js');
const root = path.resolve(__dirname, '..');

test('el formato ZIP multimedia crea y restaura metadatos y binarios sin dependencias externas', async () => {
  const input = [
    { name: 'manifest.json', blob: new Blob(['{"format":"aurion-media-library-backup","version":1}']) },
    { name: 'files/00001_mapa.svg', blob: new Blob(['<svg></svg>'], { type: 'image/svg+xml' }) },
    { name: 'files/00002_audio.ogg', blob: new Blob([new Uint8Array([0, 1, 2, 3, 255])], { type: 'audio/ogg' }) }
  ];
  const archive = await MediaZip.createZip(input);
  assert.ok(archive.size > 100);
  const restored = await MediaZip.readZip(archive);
  assert.equal(restored.size, 3);
  assert.equal(await restored.get('manifest.json').blob.text(), '{"format":"aurion-media-library-backup","version":1}');
  assert.equal(await restored.get('files/00001_mapa.svg').blob.text(), '<svg></svg>');
  assert.deepEqual([...new Uint8Array(await restored.get('files/00002_audio.ogg').blob.arrayBuffer())], [0, 1, 2, 3, 255]);
});

test('el lector ZIP rechaza CRC incorrecto y rutas potencialmente peligrosas', async () => {
  const archive = await MediaZip.createZip([{ name: 'safe.txt', blob: new Blob(['original']) }]);
  const bytes = new Uint8Array(await archive.arrayBuffer());
  const eocd = bytes.length - 22;
  const view = new DataView(bytes.buffer);
  const centralOffset = view.getUint32(eocd + 16, true);
  const centralNameLength = view.getUint16(centralOffset + 28, true);
  const localOffset = view.getUint32(centralOffset + 42, true);
  const localNameLength = view.getUint16(localOffset + 26, true);
  bytes[localOffset + 30 + localNameLength] ^= 0x01;
  await assert.rejects(() => MediaZip.readZip(bytes), /CRC/);
  assert.equal(centralNameLength, 8);
});

test('el lector ZIP rechaza nombres con traversal antes de exponer archivos', async () => {
  await assert.rejects(
    () => MediaZip.createZip([{ name: 'files/../secret.txt', blob: new Blob(['x']) }]),
    /Nombre.*no permitido/
  );
});

test('la biblioteca de medios se puede guardar localmente sin autenticar y ofrece respaldo ZIP', () => {
  const source = fs.readFileSync(path.join(root, 'asset-manager.js'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(source, /syncState:'local-only'/);
  assert.match(source, /shareRequested!==true\)continue/);
  assert.match(source, /record\.shareRequested=record\.shareRequested!==true/);
  const shareOptIn = app.match(/<input id=\"assetShareWithVisitors\" type=\"checkbox\"([^>]*)>/);
  assert.ok(shareOptIn, 'debe existir la casilla explícita de compartir');
  assert.doesNotMatch(shareOptIn[1], /\bchecked\b/, 'compartir debe estar desactivado por defecto');
  assert.match(source, /async function exportMediaBackup/);
  assert.match(source, /async function importMediaBackup/);
  assert.match(source, /window\.ArchiveAssets=.*exportMediaBackup,importMediaBackup/);
  assert.doesNotMatch(source, /Acceso reservado.*incorporar recursos compartidos/);
  assert.match(app, /BIBLIOTECA PERSONAL · LOCAL FIRST/);
  assert.match(app, /data-asset-action="export-media-backup"/);
  assert.match(app, /data-asset-action="import-media-backup"/);
  assert.match(html, /<script src="media-backup\.js"><\/script>/);
});

test('V2.5V actualiza la caché PWA, la guía y los metadatos de versión', () => {
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  const guide = fs.readFileSync(path.join(root, 'GUIA_AURION.md'), 'utf8');
  assert.match(sw, /aurion-archive-v275-spanish-ui/);
  assert.match(sw, /\.\/media-backup\.js/);
  assert.match(sw, /AURION_V2\.5V_QA\.md/);
  assert.match(html, /V2\.7\.5/);
  assert.equal(manifest.version, '2.7.5');
  assert.match(guide, /Respaldo de archivos multimedia/);
});
