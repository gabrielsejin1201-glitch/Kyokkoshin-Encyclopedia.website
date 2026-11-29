const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const core = require('../aurion-lote05.js');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('Lote 05 incorpora una ruta accesible y recursos precargados', () => {
  const html=read('index.html'), app=read('app.js'), sw=read('sw.js');
  assert.match(html,/data-page="lot05-studio"/);
  assert.match(html,/aurion-lote05\.js/);
  assert.match(html,/aurion-lote05\.css/);
  assert.match(app,/page==='lot05-studio'/);
  assert.match(app,/AurionLot05\?\.afterRender/);
  assert.match(sw,/aurion-lote05\.js/);
  assert.match(sw,/aurion-lote05\.css/);
});

test('búsqueda local interpreta filtros y frases exactas', () => {
  const rows=[
    {id:'a',title:'Fragmento del Equilibrio',type:'chapter',book:'2',status:'Confirmado',content:'Convergencia de energía divina'},
    {id:'b',title:'Kinko',type:'character',book:'3',status:'Canon',content:'Entidad autónoma del equilibrio'}
  ];
  assert.equal(core.searchRecords(rows,'type:chapter book:2 equilibrio')[0].id,'a');
  assert.equal(core.searchRecords(rows,'"Fragmento del Equilibrio"')[0].id,'a');
  assert.equal(core.searchRecords(rows,'personaje')[0].id,'b');
});

test('parser OBJ triangula polígonos y normaliza coordenadas', () => {
  const mesh=core.parseOBJ('v 0 0 0\nv 2 0 0\nv 2 2 0\nv 0 2 0\nf 1 2 3 4');
  assert.equal(mesh.sourceVertices,4);
  assert.equal(mesh.triangles,2);
  assert.ok(mesh.vertices.flat().every(v=>v>=-1.001&&v<=1.001));
});

test('parser STL binario reconoce triángulos', () => {
  const buffer=new ArrayBuffer(134),view=new DataView(buffer);
  view.setUint32(80,1,true);
  const pts=[[0,0,0],[1,0,0],[0,1,0]];
  let offset=84; for(const p of pts){for(let i=0;i<3;i++)view.setFloat32(offset+12+i*4,p[i],true);offset+=12;}
  const mesh=core.parseSTL(buffer);
  assert.equal(mesh.triangles,1);
  assert.equal(mesh.sourceVertices,3);
});

test('buffers de geometría contienen posiciones y normales por vértice', () => {
  const mesh=core.parseOBJ('v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3');
  const b=core.meshBuffers(mesh);
  assert.equal(b.count,3);
  assert.equal(b.positions.length,9);
  assert.equal(b.normals.length,9);
});

test('diagnóstico local no requiere credenciales ni entorno de navegador', () => {
  const d=core.diagnostics();
  assert.ok(d.generatedAt);
  assert.equal(d.ai.budget,'0 COP default; check Supabase secrets');
  assert.ok(Array.isArray(d.structure.duplicateChapterIds));
});

test('OCR es explícito y se carga solo desde la acción del usuario', () => {
  const js=read('aurion-lote05.js');
  assert.match(js,/data-l5-action="ocr"/);
  assert.match(js,/cdn\.jsdelivr\.net\/npm\/tesseract\.js/);
  assert.match(js,/async function runOCR/);
  assert.doesNotMatch(js,/document\.head\.append\(s\).*DOMContentLoaded/);
});
