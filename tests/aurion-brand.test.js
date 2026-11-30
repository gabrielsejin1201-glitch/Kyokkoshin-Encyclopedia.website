const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('AURION es la identidad visible de aplicación y universo Kyokkōshin conserva su identidad', () => {
  const html = read('index.html');
  assert.match(html, /<title>AURION — Archivo del Equilibrio · V2\.7\.5<\/title>/);
  assert.match(html, /<strong>AURION<\/strong>/);
  assert.match(html, /Kyokkōshin/);
});

test('la PWA declara nombre, iconos locales y display instalable', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.name, 'AURION — Archivo del Equilibrio');
  assert.equal(manifest.short_name, 'AURION');
  assert.equal(manifest.display, 'standalone');
  for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(root, icon.src)), `falta icono ${icon.src}`);
});

test('el paquete incluye fuentes de logotipo y recursos de icono', () => {
  for (const file of ['assets/aurion-logo-symbol.svg','assets/aurion-wordmark.svg','assets/aurion-icon-192.png','assets/aurion-icon-512.png']) {
    assert.ok(fs.existsSync(path.join(root, file)), `falta ${file}`);
    assert.ok(fs.statSync(path.join(root, file)).size > 100, `${file} está vacío`);
  }
});

test('la función remota de IA bloquea llamadas facturables con presupuesto cero', () => {
  const edge = read('supabase/functions/editorial-assistant/index.ts');
  assert.match(edge, /AI_FEATURE_ENABLED/);
  assert.match(edge, /AI_SPENDING_ENABLED/);
  assert.match(edge, /AI_BUDGET_COP/);
  assert.match(edge, /AI_BUDGET_DISABLED/);
  assert.match(edge, /budgetCop <= 0/);
  assert.match(edge, /status\s*=\s*402|}, 402,/);
  const assistantUi = read('editorial-assistant.js');
  assert.match(assistantUi, /IA preparada · consumo bloqueado/);
  assert.match(assistantUi, /data-assistant-action="analyze-ai"/);
  assert.match(read('v2-modules.js'), /Desactivada · 0 COP/);
});
