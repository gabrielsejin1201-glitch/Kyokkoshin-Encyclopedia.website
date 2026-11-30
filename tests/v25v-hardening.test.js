const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');

test('el cliente Supabase no se carga externamente hasta que existe configuración válida',()=>{
  const html=read('index.html'),bridge=read('supabase-bridge.js');
  assert.doesNotMatch(html,/<script[^>]+src=["']https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase/);
  assert.match(bridge,/function loadSupabaseSdk\(/);
  assert.match(bridge,/if\(!validConfig\(config\)\)/);
});

test('el puente rechaza claves secretas y service_role antes de guardarlas',()=>{
  const bridge=read('supabase-bridge.js');
  assert.match(bridge,/sb_secret_/i);
  assert.match(bridge,/payload\?\.role==='service_role'/);
  assert.match(bridge,/if\(isPrivateKey\(normalized\.anonKey\)\)throw/);
});

test('el respaldo incluye almacenes locales permitidos y no incluye credenciales',()=>{
  const app=read('app.js');
  for(const key of ['aurion.lote06.workspace.v1','aurion.lote07.workspace.v1','aurion.lote08.workspace.v1','archive-v2-workspace-v1','archive-knowledge-workspace-v2','archive-universal-records-v1','kyokkoshin-editorial-assistant-drafts-v1','aurion-ai-local-proposals-v1','archive-upload-target']) assert.ok(app.includes(key),`falta ${key}`);
  assert.match(app,/localWorkspaces:collectLocalWorkspaceData\(\)/);
  assert.match(app,/restoreLocalWorkspaceData\(data\.localWorkspaces\)/);
  assert.doesNotMatch(app,/localWorkspaces[^;]*kyok-supabase-config-v1/);
});

test('la restauración valida la estructura antes de modificar el estado y pide confirmación',()=>{
  const app=read('app.js');
  assert.match(app,/data\.format!=='kyokkoshin-archive-backup'/);
  assert.match(app,/const arrayKeys=/);
  assert.match(app,/!Array\.isArray\(data\[key\]\)/);
  assert.match(app,/const objectKeys=/);
  assert.match(app,/!isRecord\(data\[key\]\)/);
  assert.match(app,/window\.confirm\('Restaurar este respaldo/);
  assert.match(app,/file\.size>100\*1024\*1024/);
});

test('el Service Worker separa su caché, usa fallback de navegación y no entrega HTML a recursos ausentes',()=>{
  const sw=read('sw.js');
  assert.match(sw,/aurion-archive-v275-spanish-ui-/);
  assert.match(sw,/key\.startsWith\(CACHE_PREFIX\)/);
  assert.match(sw,/request\.mode\s*===\s*'navigate'/);
  assert.match(sw,/new Response\('Recurso no disponible sin conexión\.'/);
  assert.doesNotMatch(sw,/cache\.match\('\.\/index\.html'\)\s*\|\|\s*new Response\('Recurso no disponible/);
});

test('el documento incluye navegación accesible y la interfaz anuncia cambios de sección',()=>{
  const html=read('index.html'),app=read('app.js'),css=read('styles.css');
  assert.match(html,/<a class="skip-link" href="#mainContent">/);
  assert.match(html,/id="routeAnnouncement" role="status" aria-live="polite"/);
  assert.match(app,/setAttribute\('aria-current','page'\)/);
  assert.match(app,/announcement\.textContent=`Sección actual:/);
  assert.match(css,/\.skip-link:focus/);
});

test('los perfiles de rendimiento son distintos y mantienen una opción equilibrada',()=>{
  const app=read('app.js'),css=read('styles.css');
  for(const mode of ['performance','balanced','cinematic']) assert.ok(app.includes(`'${mode}'`));
  assert.match(css,/body\[data-performance="performance"\]/);
  assert.match(css,/body\[data-performance="cinematic"\]/);
});

test('la edición y documentación coinciden en V2.7.5',()=>{
  const html=read('index.html'),version=read('VERSION.txt'),manifest=JSON.parse(read('manifest.webmanifest'));
  assert.match(html,/V2\.7\.5/);
  assert.match(version,/Versión visible: V2\.7\.5/);
  assert.equal(manifest.version,'2.7.5');
  for(const file of ['AURION_V2.5V_CAMBIOS.md','AURION_V2.5V_QA.md','AURION_V2.5V_PENDIENTES.md','GUIA_AURION.md','GUIA_EDITOR_UNIVERSAL.md']) assert.ok(fs.existsSync(path.join(root,file)),`falta ${file}`);
});
