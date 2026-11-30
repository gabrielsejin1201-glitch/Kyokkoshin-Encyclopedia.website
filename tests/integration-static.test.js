const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('la interfaz ofrece una entrada al asistente editorial', () => {
  const html = read('index.html');
  assert.match(html, /data-page="assistant"/);
  assert.match(html, /editorial-assistant\.css/);
  assert.match(html, /assistant-core\.js/);
  assert.match(html, /editorial-assistant\.js/);
});

test('el enrutador principal renderiza el módulo y ejecuta su posprocesado', () => {
  const app = read('app.js');
  assert.match(app, /page==='assistant'.*ArchiveEditorialAssistant/s);
  assert.match(app, /if\(page==='assistant'\).*afterRender/s);
});

test('el service worker almacena los recursos nuevos del asistente', () => {
  const sw = read('sw.js');
  for (const resource of ['canon-context-v2.js', 'assistant-core.js', 'editorial-assistant.js', 'editorial-assistant.css']) assert.ok(sw.includes(resource));
});

test('los recursos locales enlazados desde HTML existen', () => {
  const html = read('index.html');
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => match[1]);
  const local = refs.filter(ref => !/^(https?:|#|data:|mailto:)/i.test(ref) && !ref.includes('://'));
  const missing = local.filter(ref => !fs.existsSync(path.join(root, ref)));
  assert.deepEqual(missing, []);
});

test('la matriz reconstruida conserva exactamente cien requisitos y declara que no es transcripción literal', () => {
  const matrix = read('MATRIZ_100_REQUISITOS_RECONSTRUIDA.md');
  const items = [...matrix.matchAll(/^\d{3}\. /gm)];
  assert.equal(items.length, 100);
  assert.match(matrix, /no es la transcripción literal/i);
});

test('los exportadores de libro/capítulo ofrecen Markdown, HTML e impresión', () => {
  const app = read('app.js');
  for (const action of ['export-book-html', 'export-book-print', 'export-chapter-html', 'export-chapter-print']) {
    assert.ok(app.includes(action), `falta acción ${action}`);
  }
  assert.match(app, /function htmlToMarkdown/);
  assert.match(app, /function printDocument/);
});

test('las ocho imágenes de personaje están presentes y Dream Catcher usa lienzo vertical homogéneo', () => {
  const dir = path.join(root, 'assets/images/characters');
  const files = fs.readdirSync(dir).filter(x => /\.webp$/i.test(x));
  assert.equal(files.length, 8);
  for (const f of files) assert.ok(fs.statSync(path.join(dir, f)).size > 10_000, `${f} parece incompleto`);
  const { execFileSync } = require('node:child_process');
  const size = execFileSync('python', ['-c', `from PIL import Image; im=Image.open(r'''${path.join(dir,'02_Dream_Catcher.webp')}'''); print(f'{im.width}x{im.height}')`], {encoding:'utf8'}).trim();
  assert.equal(size, '640x800');
});

test('la caché de aplicación se renueva con la entrega V3.0.0 integrada', () => {
  const sw = read('sw.js');
  assert.match(sw, /aurion-archive-v30-core-integrated-atlas-center-20261130-r2/);
  assert.ok(sw.includes('MATRIZ_100_REQUISITOS_RECONSTRUIDA.md'));
  assert.ok(sw.includes('AURION_V2.5V_QA.md')); // añadido al precache final
  assert.ok(sw.includes('docs/historial/informes-lotes/LOTE_03_RESULTADOS.md') === false);
  assert.ok(sw.includes('AURION_V2.5V_CAMBIOS.md'));
  assert.ok(sw.includes('./media-backup.js'));
});

test('la guía avanzada consolida navegación, departamentos, seguridad y límites y se precarga', () => {
  const guide = read('GUIA_AURION.md');
  const sw = read('sw.js');
  for (const section of ['Moverte por AURION','Departamentos y uso recomendado','Sincronización opcional con Supabase','IA y coste','Límites conocidos de esta edición']) assert.ok(guide.includes(section));
  assert.ok(sw.includes('./GUIA_AURION.md'));
});

test('Lote 02 amplía el simulador con catálogo, presets, exportación y límites explícitos', () => {
  const engines = read('aurion-engines.js');
  const advanced = read('aurion-advanced.js');
  assert.match(engines, /function simulateModel/);
  for (const preset of ['harmonic','exponential','logistic','projectile','cooling']) assert.ok(engines.includes(`${preset}:`));
  assert.match(advanced, /export-experiments-csv/);
  assert.match(advanced, /aaLabForm/);
  assert.match(advanced, /modelLimits/);
});

test('Lote 02 ofrece biblioteca multimedia con deduplicación, fichas y papelera recuperable', () => {
  const advanced = read('aurion-advanced.js');
  assert.match(advanced, /fileFingerprint\(file\)/);
  assert.match(advanced, /aaMediaMetaForm/);
  assert.match(advanced, /restore-media/);
  assert.match(advanced, /purge-media-trash/);
  assert.match(advanced, /aaMediaRights/);
  assert.match(advanced, /altText/);
});

test('Lote 02 ofrece una sala 3D espacial interactiva y documenta los formatos no renderizados', () => {
  const advanced = read('aurion-advanced.js');
  const css = read('aurion-advanced.css');
  assert.match(advanced, /aa-3d-world/);
  assert.match(advanced, /bindMuseumControls/);
  assert.match(advanced, /museum-station/);
  assert.match(advanced, /no interpreta su geometría interna/i);
  assert.match(css, /\.aa-3d-viewport/);
  assert.match(css, /transform-style:preserve-3d/);
});

test('la repetición de simulaciones entrega muestras al resumen y a la gráfica', () => {
  const advanced = read('aurion-advanced.js');
  assert.match(advanced, /function computeExperiment\(v\)[\s\S]*?simulateModel\(\{\.\.\.v,xUnit:v\.unit\|\|v\.xUnit\}\)\.samples/);
  assert.match(advanced, /const points=computeExperiment\(x\),summary=engines\.summarizeSeries\(points\)/);
});

test('Lote 03 reúne los nueve departamentos en tres suites de trabajo', () => {
  const advanced = read('aurion-advanced.js');
  for (const tab of ['editorial-suite','knowledge-suite','governance-suite']) assert.match(advanced, new RegExp(tab));
  for (const module of ['editorial-tools','search','graph','timeline','security','sync','personalization']) assert.match(advanced, new RegExp(module));
  assert.match(advanced, /aaPersonalForm/);
  assert.match(advanced, /run-editorial-audit/);
});

test('el respaldo completo incluye un ZIP local cifrado y excluye credenciales y tokens', () => {
  const advanced = read('aurion-advanced.js');
  assert.match(advanced, /writeStoredZip/);
  assert.match(advanced, /readStoredZip/);
  assert.match(advanced, /AES-GCM/);
  assert.match(advanced, /aurion-full-manifest-v1/);
  assert.match(advanced, /token\|password\|secret\|credential\|auth\|session\|supabase/);
  assert.match(advanced, /restoreFullEncrypted/);
});

test('el visor geométrico local procesa mallas OBJ y STL con límites explícitos', () => {
  const advanced = read('aurion-advanced.js');
  assert.match(advanced, /parseObjMesh/);
  assert.match(advanced, /parseStlMesh/);
  assert.match(advanced, /20 000 triángulos/);
  assert.match(advanced, /aaMeshCanvas/);
  assert.match(advanced, /materiales PBR/);
});

test('la personalización local aplica tema, acento, densidad y ancho de lectura', () => {
  const advanced = read('aurion-advanced.js');
  assert.match(advanced, /applyPersonalization/);
  assert.match(advanced, /aaReadingWidth/);
  assert.match(advanced, /dataset\.theme/);
  assert.match(advanced, /setAttribute\('data-density'/);
});

test('Lote 04 carga la capa de orquestación IA antes del asistente editorial', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('ai-orchestrator.js') < html.indexOf('editorial-assistant.js'));
  assert.match(html, /data-page="assistant"/);
  assert.doesNotMatch(html, /IA · V1|IA · V2/);
  assert.match(read('sw.js'), /ai-orchestrator\.js/);
});

test('la consola IA ofrece consentimiento, selección de especialistas y permisos por categoría', () => {
  const assistant = read('editorial-assistant.js');
  for (const role of ['editorial','continuity','research','style','translation','development']) assert.ok(assistant.includes(`value="${role}"`));
  assert.match(assistant, /assistantAiConsent/);
  assert.match(assistant, /assistantAiIncludeContext/);
  assert.match(assistant, /data-ai-permission/);
  assert.match(assistant, /Guardar propuesta/);
});

test('la configuración de IA no solicita ni persiste claves privadas en el navegador', () => {
  const client = read('ai-orchestrator.js') + read('editorial-assistant.js');
  assert.doesNotMatch(client, /OPENAI_API_KEY|AI_API_KEY|providerApiKey|apiKey\s*:/);
  assert.match(client, /localStorage/);
  assert.match(client, /invokeEditorialAssistant/);
});

test('la Edge Function conserva doble bloqueo de presupuesto y no publica ni escribe canon', () => {
  const edge = read('supabase/functions/editorial-assistant/index.ts');
  assert.match(edge, /AI_FEATURE_ENABLED/);
  assert.match(edge, /AI_SPENDING_ENABLED/);
  assert.match(edge, /budgetCop <= 0/);
  assert.match(edge, /consentDraft !== true/);
  assert.match(edge, /AI_ALLOWED_HOSTS/);
  assert.match(edge, /archive_ai_reserve_request/);
  assert.match(edge, /archive_ai_finalize_request/);
  assert.match(edge, /No tienes permiso para escribir en la base de datos/);
  assert.match(edge, /canonChanged: false/);
});

test('la migración IA limita reservas por propietario, día y presupuesto mensual', () => {
  const sql = read('supabase/migrations/20261129_ai_usage_guardrails.sql');
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /archive_ai_reserve_request/);
  assert.match(sql, /archive_ai_finalize_request/);
  assert.match(sql, /pg_advisory_xact_lock/);
  assert.match(sql, /p_daily_limit/);
  assert.match(sql, /p_monthly_budget_cop/);
  assert.doesNotMatch(sql, /grant .* to anon/i);
});

test('la guía IA mantiene el presupuesto permanente en cero y bloquea el despliegue externo', () => {
  const guide = read('AI_CONNECT_SETUP.md');
  assert.match(guide, /presupuesto permanente de 0 COP/i);
  assert.match(guide, /no se debe desplegar/i);
  assert.match(guide, /AI_FEATURE_ENABLED/);
  assert.match(guide, /no introduzcas claves/i);
});
