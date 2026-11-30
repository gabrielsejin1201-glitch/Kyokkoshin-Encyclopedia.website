const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const core = require('../aurion-lote06.js');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('Lote 06 conecta los tres departamentos y sus recursos', () => {
  const html=read('index.html'),app=read('app.js'),sw=read('sw.js');
  for(const page of ['energy-studio','battle-studio']) {
    assert.match(html,new RegExp(`data-page="${page}"`));
    assert.match(app,new RegExp(`'${page}'`));
  }
  assert.match(read('aurion-atlas-center.js'), /id:'atlas-studio'/);
  assert.match(html,/aurion-lote06\.js/);
  assert.match(html,/aurion-lote06\.css/);
  assert.match(sw,/aurion-lote06\.js/);
  assert.match(sw,/aurion-lote06\.css/);
});

test('atlas valida nombres, coordenadas y estados sin inventar nodos', () => {
  assert.equal(core.validateAtlasNode({name:'A',x:0,y:0,z:0}).valid,false);
  assert.equal(core.validateAtlasNode({name:'Nebulosa',x:0,y:0,z:0}).valid,true);
  assert.equal(core.validateAtlasNode({name:'Nodo',x:Infinity,y:0,z:0}).valid,false);
  const existing=[{name:'Nebulosa'}];
  assert.equal(core.validateAtlasNode({name:'nebulosa',x:1,y:2,z:3},existing).valid,false);
});

test('relaciones del atlas requieren dos nodos distintos y existentes', () => {
  const nodes=[{id:'a'},{id:'b'}];
  assert.equal(core.validateAtlasEdge('a','b',nodes).valid,true);
  assert.equal(core.validateAtlasEdge('a','a',nodes).valid,false);
  assert.equal(core.validateAtlasEdge('a','c',nodes).valid,false);
});

test('proyección espacial devuelve coordenadas finitas y métricas de red', () => {
  const p=core.projectPoint({x:1,y:2,z:3});
  assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));
  const graph=core.buildAtlasGraph([{id:'a',layer:'cosmic',status:'confirmed'},{id:'b',layer:'dimension',status:'proposal'}],[{from:'a',to:'b'}]);
  assert.deepEqual({nodes:graph.nodes,edges:graph.edges,layers:graph.layers.length,unverified:graph.unverified},{nodes:2,edges:1,layers:2,unverified:1});
});

test('fases de enfrentamiento exigen participantes y fuente', () => {
  assert.equal(core.validateBattlePhase({title:'Fase 1',order:1,participants:'A'}).valid,false);
  assert.equal(core.validateBattlePhase({title:'Fase 1',order:1,participants:'A, B',source:'Capítulo 4'}).valid,true);
  assert.equal(core.validateBattlePhase({title:'Fase 1',order:1,participants:'A, B',source:'Pendiente de fuente',status:'confirmed'}).valid,false);
  assert.equal(core.validateBattlePhase({title:'Fase 1',order:0,participants:'A',source:'Fuente'}).valid,false);
});

test('reconstrucciones y fases mantienen orden y estado documental', () => {
  const r=core.createBattleRecord({title:'Combate de prueba'});
  assert.equal(r.valid,true);
  const phases=core.sortPhases([{id:'b',order:2},{id:'a',order:1}]);
  assert.deepEqual(phases.map(x=>x.id),['a','b']);
  const summary=core.summarizeBattle({phases:[{order:1,status:'confirmed',participants:'A, B',source:'Cap 1'},{order:2,status:'proposal',participants:'B, C',source:'Pendiente'}]});
  assert.equal(summary.documented,1);
  assert.deepEqual(summary.participants,['A','B','C']);
});

test('interfaces declaran los límites científicos y no canónicos', () => {
  const js=read('aurion-lote06.js');
  assert.match(js,/no constituyen una ley física universal/);
  assert.match(js,/no se incorporan automáticamente al canon/);
  assert.match(js,/coordenadas son valores definidos por el usuario/);
  assert.match(js,/source/);
});
