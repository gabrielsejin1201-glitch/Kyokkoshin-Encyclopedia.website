const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

function loadV2Modules(initialWorkspace = null) {
  const dataSandbox = { window: {} };
  vm.runInNewContext(read('data.js'), dataSandbox, { filename: 'data.js' });
  const listeners = {};
  const nodes = {
    '#v2CalcInput': { value: 'sqrt(81)+π' },
    '#v2CalcResult': { textContent: '' }
  };
  const localStore = new Map();
  if (initialWorkspace) localStore.set('archive-v2-workspace-v1', JSON.stringify(initialWorkspace));
  const document = {
    addEventListener(type, handler) { listeners[type] = handler; },
    querySelector(selector) { return nodes[selector] || null; },
    querySelectorAll() { return []; },
    documentElement: { style: { setProperty() {} } },
    body: { dataset: {} }
  };
  const window = {
    ARCHIVE_DATA: dataSandbox.window.ARCHIVE_DATA,
    ArchiveApp: { notify() {}, refreshCurrent() {}, navigate() {} },
    ArchiveCloud: { connectionInfo: () => ({ configured: false, connected: false }) },
    ArchiveUniversal: { getSyncSummary: () => ({ total: 0, pending: 0 }) }
  };
  const sandbox = {
    window, document, console, Date, Math, JSON, URL, Blob,
    localStorage: {
      getItem(key) { return localStore.get(key) ?? null; },
      setItem(key, value) { localStore.set(key, value); }
    },
    FormData: class {}, navigator: { storage: { estimate: async () => ({ usage: 0, quota: 0 }) } },
    location: { reload() {} }, setTimeout, confirm: () => true
  };
  vm.runInNewContext(read('v2-modules.js'), sandbox, { filename: 'v2-modules.js' });
  return { window, document, listeners, nodes, data: dataSandbox.window.ARCHIVE_DATA, localStore };
}

test('los seis centros V2.0 renderizan contenido y formularios', () => {
  const { window } = loadV2Modules();
  const expected = {
    'research-center': ['Centro de investigación', 'v2ResearchForm'],
    'atlas-expanded': ['Atlas universal', 'v2AtlasForm'],
    civilizations: ['Civilizaciones y culturas', 'v2CivForm'],
    simulators: ['Simuladores científicos', 'v2CalcForm'],
    museum: ['Museo virtual', 'Ocho identidades'],
    'admin-center': ['Administración y diagnóstico', 'Diez departamentos']
  };
  for (const [page, markers] of Object.entries(expected)) {
    const html = window.ArchiveV2Modules.render(page);
    assert.ok(html.length > 1000, `${page} debe producir una vista completa`);
    for (const marker of markers) assert.ok(html.includes(marker), `${page} debe incluir ${marker}`);
  }
});

test('el museo incluye exactamente los ocho retratos canónicos V2.0', () => {
  const { window, data } = loadV2Modules();
  const expected = [
    'assets/images/characters/01_Kyokkoshin.webp',
    'assets/images/characters/02_Dream_Catcher.webp',
    'assets/images/characters/03_Kinko_no_Saiyaku.webp',
    'assets/images/characters/04_Kirey_Tenka.webp',
    'assets/images/characters/05_Exotic_Bat.webp',
    'assets/images/characters/06_Sol.webp',
    'assets/images/characters/07_Astraios.webp',
    'assets/images/characters/08_Oblivion.webp'
  ];
  assert.equal(data.characters.length, 8);
  const html = window.ArchiveV2Modules.render('museum');
  for (const source of expected) {
    assert.ok(fs.existsSync(path.join(root, source)), `falta ${source}`);
    assert.ok(html.includes(source), `museo no enlaza ${source}`);
  }
  assert.ok(html.includes('均衡ノ災厄 — Kinkō no Saiyaku'));
});

test('el simulador usa un analizador matemático acotado y calcula sqrt(81)+π', () => {
  const { listeners, nodes } = loadV2Modules();
  let prevented = false;
  listeners.submit({
    target: { id: 'v2CalcForm' },
    preventDefault() { prevented = true; }
  });
  assert.equal(prevented, true);
  const result = nodes['#v2CalcResult'].textContent.replace(/\s/g, '').replace(',', '.');
  assert.ok(Math.abs(Number(result) - (9 + Math.PI)) < 0.001, `resultado inesperado: ${result}`);
});

test('la navegación principal expone los módulos base y la versión 3.0.0', () => {
  const html = read('index.html');
  const app = read('app.js');
  for (const page of ['research-center', 'atlas-center', 'civilizations', 'simulators', 'museum', 'admin-center']) {
    assert.match(html, new RegExp(`data-page="${page}"`));
    assert.ok(app.includes(`'${page}'`));
  }
  const atlasCenter = read('aurion-atlas-center.js');
  for (const route of ['cosmos', 'atlas-expanded', 'body-atlas', 'atlas-studio']) assert.ok(atlasCenter.includes(`id:'${route}'`), `el centro conserva el módulo ${route}`);
  assert.match(html, /<strong>AURION<\/strong>[\s\S]*ARCHIVO DEL EQUILIBRIO[\s\S]*V3\.0\.0/);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.name, 'AURION — Archivo del Equilibrio');
  assert.equal(manifest.short_name, 'AURION');
});

test('el service worker solo referencia recursos existentes para la versión nueva', () => {
  const sw = read('sw.js');
  const refs = [...sw.matchAll(/"(\.\/[^" ]+)"/g)].map(match => match[1]);
  const missing = refs.filter(ref => !fs.existsSync(path.join(root, ref.replace(/^\.\//, ''))));
  assert.deepEqual(missing, []);
  assert.match(sw, /aurion-archive-v30-core-integrated-atlas-center-20261130-r2/);
});


test('la instalación nueva recibe datos de arranque y civilizaciones marcadas como propuestas', () => {
  const { localStore, window } = loadV2Modules();
  const state = JSON.parse(localStore.get('archive-v2-workspace-v1'));
  assert.equal(state.research.length, 8);
  assert.equal(state.civilizations.length, 6);
  assert.equal(state.atlas.length, 6);
  assert.equal(state.scenarios.length, 3);
  assert.ok(state.civilizations.every(item => item.status === 'Propuesta'));
  assert.ok(state.atlas.some(item => item.name === 'Universo conocido' && item.status === 'Confirmado'));
  assert.equal(state.settings.starterSeedV2, true);
  const civPage = window.ArchiveV2Modules.render('civilizations');
  for (const name of ['Auralis', 'Luneth', 'Atheria', 'Asterel', 'Nebrialis', 'Naevora']) assert.ok(civPage.includes(name));
});

test('el arranque V2 nunca reemplaza datos locales que ya existían', () => {
  const initial = {
    research: [{ id: 'mine', title: 'Mi investigación', kind: 'project', status: 'Pendiente', updatedAt: '2026-11-28T00:00:00.000Z' }],
    civilizations: [], atlas: [], scenarios: [], trash: [], revisions: [], settings: { starterSeedV2: false }
  };
  const { localStore } = loadV2Modules(initial);
  const state = JSON.parse(localStore.get('archive-v2-workspace-v1'));
  assert.equal(state.research.length, 1);
  assert.equal(state.research[0].id, 'mine');
  assert.equal(state.civilizations.length, 6);
});

test('los registros V2 permiten volver a publicar modificaciones y archivar/restaurar entradas remotas', () => {
  const v2 = read('v2-modules.js');
  const universal = read('universal-editor.js');
  assert.match(v2, /if\(item\.remoteId\)[\s\S]*?ArchiveCloud\.saveRecord/);
  assert.match(v2, /ArchiveUniversal\.archiveRecord\(item\.remoteId\)/);
  assert.match(v2, /ArchiveUniversal\.restoreRecord\(item\.item\.remoteId\)/);
  assert.match(universal, /createRecord,archiveRecord,restoreRecord/);
});

test('la propuesta de culturas deja claro que sus nombres y detalles no son canon confirmado', () => {
  const v2 = read('v2-modules.js');
  assert.match(v2, /fichas precargadas son propuestas creativas, no canon confirmado/i);
  assert.match(v2, /proposal-civilization-auralis/);
  assert.match(v2, /status:'Propuesta'/);
});

test('el Centro de Investigación incorpora afirmaciones vinculadas a evidencias y balance de contradicciones', () => {
  const js = fs.readFileSync(path.join(root, 'aurion-advanced.js'), 'utf8');
  assert.match(js, /aaClaimForm/);
  assert.match(js, /claimId/);
  assert.match(js, /evaluateClaim\(c,items\)/);
  assert.match(js, /export-claims/);
});

test('el Atlas incorpora jerarquías, filtros temporales y validación de intervalos', () => {
  const js = fs.readFileSync(path.join(root, 'aurion-advanced.js'), 'utf8');
  const engines = fs.readFileSync(path.join(root, 'aurion-engines.js'), 'utf8');
  assert.match(js, /aaAtlasSearch/);
  assert.match(js, /parentId/);
  assert.match(js, /validateAtlasRecord/);
  assert.match(engines, /buildAtlasHierarchy/);
});

test('los expedientes civilizatorios incluyen cobertura documental y comparación de hasta cuatro fichas', () => {
  const js = fs.readFileSync(path.join(root, 'aurion-advanced.js'), 'utf8');
  const engines = fs.readFileSync(path.join(root, 'aurion-engines.js'), 'utf8');
  assert.match(js, /languageFamily/);
  assert.match(js, /aaCultureSearch/);
  assert.match(js, /Comparar seleccionadas/);
  assert.match(js, /Límite de comparación/);
  assert.match(engines, /civilizationCompleteness/);
  assert.match(engines, /compareCivilizations/);
});
