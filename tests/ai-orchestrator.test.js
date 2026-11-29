const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const project = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(project, 'ai-orchestrator.js'), 'utf8');
function readyCloud(overrides = {}) { return { getSessionInfo: async () => ({ configured: true, authenticated: true, admin: true }), invokeEditorialAssistant: async payload => payload.action === 'status' ? ({ state: 'ready', enabled: true, message: 'ready' }) : payload, ...overrides }; }
function setup(cloud = {}) {
  const store = new Map();
  const window = { ArchiveCloud: cloud };
  const context = { window, localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) }, JSON, Object, String, Number, Promise };
  vm.runInNewContext(source, context, { filename: 'ai-orchestrator.js' });
  return { api: window.AurionAI, store };
}

test('la capa IA declara seis especialistas con responsabilidades diferenciadas', () => {
  const { api } = setup();
  assert.equal(Object.keys(api.specialists).length, 6);
  assert.match(api.specialist('continuity').description, /tensiones|versiones/i);
  assert.match(api.specialist('research').description, /evidencia|fuentes/i);
  assert.match(api.specialist('translation').description, /español|inglés/i);
});

test('los permisos locales se conservan y el envío de contexto queda apagado al iniciar', () => {
  const { api } = setup();
  assert.equal(api.getPreferences().allowCanonContext, false);
  api.savePreferences({ allowCanonContext: true, allowResearch: false });
  assert.equal(api.getPreferences().allowCanonContext, true);
  assert.equal(api.getPreferences().allowResearch, false);
  assert.equal(api.getPreferences().allowCanonWrite, undefined);
});

test('la consulta requiere consentimiento explícito para el borrador', async () => {
  const { api } = setup(readyCloud());
  await assert.rejects(() => api.review({ draft: 'Texto', consentDraft: false }), /Confirma expresamente/);
});

test('el contexto canónico necesita permiso adicional y consentimiento separado', async () => {
  const { api } = setup(readyCloud());
  await assert.rejects(() => api.review({ draft: 'Texto', context: 'Extracto', consentDraft: true, consentContext: true }), /contexto del canon está bloqueado/);
  api.savePreferences({ allowCanonContext: true });
  await assert.rejects(() => api.review({ draft: 'Texto', context: 'Extracto', consentDraft: true, consentContext: false }), /confirma su inclusión/);
});

test('el orquestador solo envía solicitudes a la función Supabase y nunca una clave privada', async () => {
  let captured;
  const { api } = setup(readyCloud({ invokeEditorialAssistant: async payload => { if (payload.action === 'status') return { state: 'ready', enabled: true, message: 'ready' }; captured = payload; return { ok: true }; } }));
  const result = await api.review({ specialist: 'editorial', title: 'Borrador', draft: 'Texto de prueba', consentDraft: true });
  assert.equal(result.ok, true);
  assert.equal(captured.action, 'review');
  assert.equal(captured.specialist, 'editorial');
  assert.equal(captured.draft, 'Texto de prueba');
  assert.equal(Object.hasOwn(captured, 'apiKey'), false);
});

test('una pasarela bloqueada se detiene antes de transmitir el borrador', async () => {
  let reviewCalled = false;
  const cloud = readyCloud({ invokeEditorialAssistant: async payload => {
    if (payload.action === 'status') return { state: 'locked', enabled: false, message: 'Presupuesto 0 COP.' };
    reviewCalled = true; return {};
  }});
  const { api } = setup(cloud);
  await assert.rejects(() => api.review({ draft: 'Texto privado', consentDraft: true }), /Presupuesto 0 COP/);
  assert.equal(reviewCalled, false);
});

test('los tipos de especialista se validan contra la matriz local de permisos', async () => {
  const { api } = setup(readyCloud());
  api.savePreferences({ allowResearch: false });
  await assert.rejects(() => api.review({ specialist: 'research', draft: 'Texto', consentDraft: true }), /tipo de asistencia está desactivado/);
});
