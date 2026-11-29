const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function loadKnowledge(seed = {}, cloud = undefined) {
  const store = new Map(Object.entries(seed).map(([k,v]) => [k, JSON.stringify(v)]));
  const document = {
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    body: { append() {} }
  };
  const window = {
    crypto: { randomUUID: () => 'test-uuid' },
    ARCHIVE_DATA: {
      books: [{ id:'book-1', name:'Libro I', number:1, subtitle:'Cosmología', chapters:[{id:'chapter-1'}] }],
      docs: [{ id:'chapter-1', title:'Origen', brief:'Cosmología inicial', objective:'Describir origen', status:'Confirmado', tags:['origen'] }],
      characters: [{ id:'kyokkoshin', name:'Kyokkōshin', role:'Protagonista', description:'Portador del Fragmento', facts:['Sanya'], relations:['Kinko'], status:'Confirmado' }],
      powers: [{ id:'power-1', name:'Adaptación', description:'Sistema de adaptación', status:'Pendiente' }],
      timeline: [{ label:'Despertar', period:'Adolescencia', note:'Primer despertar', status:'Confirmado' }]
    },
    ARCHIVE_CANON_CONTEXT: { records: [{ id:'canon-kinko', title:'Kinkō no Saiyaku', content:'Entidad gusano', status:'Confirmado', keywords:['gusano'] }] },
    ArchiveUniversal: { allRecords: () => [] },
    ArchiveV2Modules: { render: () => '', afterRender() {} },
    ArchiveApp: { refreshSearchIndex() {}, refreshCurrent() {}, navigate() {}, notify() {} },
    addEventListener() {}
  };
  if (cloud) window.ArchiveCloud = cloud;
  const localStorage = {
    getItem(key) { return store.has(key) ? store.get(key) : null; },
    setItem(key, value) { store.set(key, String(value)); },
    removeItem(key) { store.delete(key); }
  };
  const sandbox = { window, document, localStorage, console, URL, Date, Math, JSON, String, Array, Object, Map, Set, confirm:()=>true };
  vm.runInNewContext(read('archive-knowledge-v2.js'), sandbox, { filename:'archive-knowledge-v2.js' });
  return { api: window.ArchiveKnowledge, window, store };
}

test('el explorador indexa libros, capítulos, personajes, poderes y continuidad', () => {
  const { api } = loadKnowledge();
  const rows = api.buildIndex();
  for (const label of ['Libro','Capítulo','Personaje','Habilidad','Acontecimiento','Canon']) {
    assert.ok(rows.some(r => r.type === label), `falta el tipo ${label}`);
  }
  assert.ok(api.search('kyokkoshin').some(r => r.title === 'Kyokkōshin'));
  assert.ok(api.search('gusano').some(r => r.title === 'Kinkō no Saiyaku'));
});

test('el explorador integra relaciones, fuentes y expedientes locales', () => {
  const seed = {
    'archive-knowledge-workspace-v2': {
      relations:[{id:'rel-1',from:'local-1',to:'kyokkoshin',kind:'mentor de',status:'Propuesta',source:'Cuaderno',evidence:'Hipótesis'}],
      records:[{id:'local-1',type:'Personaje',title:'Nuevo personaje',content:'Entrada de prueba',status:'Pendiente',aliases:['Alias del registro'],source:'Borrador'}],
      sources:[{id:'src-1',title:'Documento fuente',kind:'Documento interno',citation:'Página 4',notes:'Nota',status:'Pendiente'}],
      trash:[],revisions:[],bookmarks:[],academy:{},settings:{}
    }
  };
  const { api } = loadKnowledge(seed);
  const rows = api.buildIndex();
  assert.ok(rows.some(r => r.id === 'local-1' && r.type === 'Personaje'));
  assert.ok(rows.some(r => r.id === 'src-1' && r.type === 'Fuente'));
  assert.ok(rows.some(r => r.id === 'rel-1' && r.type === 'Relación'));
  assert.ok(api.search('alias del registro').some(r => r.id === 'local-1'));
  assert.ok(api.search('mentor').some(r => r.id === 'rel-1'));
});

test('la base de conocimiento conserva ID y estado y no publica sin propietario', async () => {
  const seed = {'archive-knowledge-workspace-v2':{records:[{id:'stable-1',type:'Fenómeno',title:'Fenómeno X',content:'Entrada',status:'Propuesta',aliases:['X'],createdAt:'2026-01-01'}],relations:[],sources:[],trash:[],revisions:[],bookmarks:[],academy:{},settings:{}}};
  const { api, window } = loadKnowledge(seed);
  const record = api.getState().records[0];
  assert.equal(record.id,'stable-1');
  assert.equal(record.status,'Propuesta');
  assert.equal(window.ArchiveCloud, undefined);
  await assert.rejects(() => api.publishLocalItem('record','stable-1'), /Conecta Supabase/);
});

test('el respaldo general incorpora y restaura la base de conocimiento V2', () => {
  const app = read('app.js');
  assert.match(app, /knowledgeWorkspace:safeJSON\('archive-knowledge-workspace-v2',null\)/);
  assert.match(app, /restoreLocalWorkspaceData\(data\.localWorkspaces\)/);
  assert.match(app, /archive-knowledge-workspace-v2/);
});

test('el grafo principal incorpora relaciones locales sin índices de nodos fijos', () => {
  const app = read('app.js');
  assert.match(app, /ArchiveKnowledge\?\.getRelations\?\./);
  assert.match(app, /relationEdges/);
  assert.doesNotMatch(app, /links\.push\(\[i,20\]/);
});


test('fuentes y relaciones remotas se integran sin pisar borradores locales pendientes', () => {
  const seed = {'archive-knowledge-workspace-v2':{
    sources:[{id:'src-local',title:'Borrador local',status:'Pendiente',syncState:'pending',updatedAt:'2026-11-27T12:00:00Z'}],
    relations:[{id:'rel-local',from:'a',to:'b',kind:'deriva de',status:'Propuesta',syncState:'pending',updatedAt:'2026-11-27T12:00:00Z'}],
    records:[],trash:[],revisions:[],bookmarks:[],academy:{},settings:{}
  }};
  const { api } = loadKnowledge(seed);
  api.mergeRemoteData({
    sources:[{id:'src-local',title:'Versión nube antigua',source_type:'Documento',status:'Pendiente',updated_at:'2026-11-26T12:00:00Z',is_published:true,is_deleted:false},{id:'src-remote',title:'Fuente compartida',source_type:'Bibliografía',status:'Confirmado',updated_at:'2026-11-27T09:00:00Z',is_published:true,is_deleted:false}],
    relations:[{id:'rel-local',source_record_id:'a',target_record_id:'b',relation_type:'deriva de',status:'Propuesta',updated_at:'2026-11-26T12:00:00Z',is_published:true,is_deleted:false}]
  });
  const state=api.getState();
  assert.equal(state.sources.find(x=>x.id==='src-local').title,'Borrador local');
  assert.ok(state.sources.find(x=>x.id==='src-local').remoteConflict);
  assert.equal(state.sources.find(x=>x.id==='src-remote').syncState,'synced');
  assert.equal(state.relations[0].from,'a');
});

test('la cola V2 publica fuentes y relaciones con la cuenta propietaria', async () => {
  const seed = {'archive-knowledge-workspace-v2':{
    sources:[{id:'src-p',title:'Fuente',kind:'Documento interno',status:'Pendiente',syncState:'pending'}],
    relations:[{id:'rel-p',from:'a',to:'b',kind:'se relaciona con',status:'Propuesta',syncState:'pending'}],
    records:[],trash:[],revisions:[],bookmarks:[],academy:{},settings:{}
  }};
  const calls=[];
  const cloud={isAdmin:()=>true,async saveV2Source(x){calls.push(['source',x]);return {id:x.id,status:x.status};},async saveV2Relation(x){calls.push(['relation',x]);return {id:x.id,status:x.status};}};
  const {api}=loadKnowledge(seed,cloud);
  const result=await api.publishPending();
  assert.equal(result.published,2);
  assert.equal(result.failed,0);
  assert.deepEqual(calls.map(x=>x[0]).sort(),['relation','source']);
  assert.ok(api.getState().sources[0].remoteId);
  assert.ok(api.getState().relations[0].remoteId);
});
