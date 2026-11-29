const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../aurion-engines.js');

test('el motor matemático calcula expresiones con funciones y variables sin eval', () => {
  assert.ok(Math.abs(E.safeMath('sqrt(x^2) + sin(pi/2)', { x: 3 }) - 4) < 1e-10);
  assert.equal(E.safeMath('clamp(12, 0, 10)'), 10);
});

test('el motor matemático rechaza código arbitrario, división por cero y resultados infinitos', () => {
  assert.throws(() => E.safeMath('window.alert(1)'));
  assert.throws(() => E.safeMath('8/0'), /cero/i);
  assert.throws(() => E.safeMath('10^1001'), /límite/i);
});

test('el importador CSV conserva comillas, separadores y saltos de línea', () => {
  const rows = E.parseCSV('Nombre,Nota\n"A, B","línea 1\nlínea 2"\nC,3');
  assert.deepEqual(rows, [['Nombre','Nota'], ['A, B','línea 1\nlínea 2'], ['C','3']]);
  assert.deepEqual(E.parseCSV(E.toCSV(rows)), rows);
});

test('el importador CSV detecta registros mal cerrados', () => {
  assert.throws(() => E.parseCSV('a,"b'), /comilla/i);
});

test('el exportador CSV neutraliza celdas con fórmulas potenciales', () => {
  const csv = E.toCSV([['=1+1', '+cmd', '-texto', '@SUM(A1:A2)', 'normal']]);
  assert.match(csv, /'=1\+1/);
  assert.match(csv, /'\+cmd/);
  assert.match(csv, /'-texto/);
  assert.match(csv, /'@SUM/);
});

test('el buscador avanzado procesa filtros, frases y negación', () => {
  const rows = [
    {id:'a', title:'Origen del universo', type:'chapter', status:'confirmed', book:'I', tags:['cosmology']},
    {id:'b', title:'Origen de Sol', type:'record', status:'proposal', book:'II', tags:['sol']},
    {id:'c', title:'Historia de Kinko', type:'chapter', status:'confirmed', book:'III', tags:['character']}
  ];
  assert.deepEqual(E.searchRecords(rows, '"origen del universo" type:chapter status:confirmed').map(x=>x.id), ['a']);
  assert.deepEqual(E.searchRecords(rows, 'type:chapter NOT kinko').map(x=>x.id), ['a']);
  assert.deepEqual(E.searchRecords(rows, 'origen OR kinko').map(x=>x.id).sort(), ['a','b','c']);
});

test('las relaciones semánticas validan extremos, autos enlaces y duplicados', () => {
  const existing = [{id:'r1',from:'a',to:'b',type:'derives',label:'deriva de'}];
  assert.equal(E.validateRelation({from:'a',to:'c',type:'derives',label:'deriva de'}, existing).valid, true);
  assert.equal(E.validateRelation({from:'a',to:'a',type:'derives',label:'deriva de'}, existing).valid, false);
  assert.equal(E.validateRelation({from:'a',to:'b',type:'derives',label:'deriva de'}, existing).valid, false);
});

test('las series experimentales calculan estadísticos e integral trapezoidal', () => {
  const s = E.summarizeSeries([{x:0,y:0},{x:1,y:2},{x:2,y:4}]);
  assert.equal(s.count, 3);
  assert.equal(s.mean, 2);
  assert.equal(s.median, 2);
  assert.equal(s.integral, 4);
  assert.equal(s.min, 0);
  assert.equal(s.max, 4);
});

test('el análisis de relaciones detecta nodos aislados, componentes y grado', () => {
  const a = E.analyzeRelations([{id:'a'},{id:'b'},{id:'c'},{id:'d'}], [
    {from:'a',to:'b',type:'related'}, {from:'b',to:'c',type:'related'}, {from:'x',to:'d',type:'invalid'}
  ]);
  assert.equal(a.nodeCount, 4);
  assert.equal(a.edgeCount, 2);
  assert.deepEqual(a.isolated, ['d']);
  assert.equal(a.componentCount, 2);
  assert.equal(a.degree.a.out, 1);
  assert.equal(a.degree.b.total, 2);
});

test('el validador de coordenadas distingue ubicación ausente de 0,0', () => {
  assert.deepEqual(E.validateCoordinates('', ''), {valid:true,located:false,lat:null,lon:null});
  assert.equal(E.validateCoordinates('0','0').located, true);
  assert.equal(E.validateCoordinates('91','0').valid, false);
  assert.equal(E.validateCoordinates('10','').valid, false);
});

test('la genealogía rechaza ciclos y construye un bosque de linajes', () => {
  const existing = [{parent:'A', person:'B', child:'C'}];
  assert.equal(E.validateGenealogyLink(existing, {parent:'C',person:'D',child:'A'}).valid, false);
  assert.equal(E.validateGenealogyLink(existing, {parent:'A',person:'B',child:'C'}).valid, false);
  const forest = E.buildGenealogyForest(existing);
  assert.equal(forest.nodeCount, 3);
  assert.equal(forest.edgeCount, 2);
  assert.equal(forest.roots[0].name, 'A');
});

test('la calculadora de contraste produce la relación WCAG del blanco y negro', () => {
  assert.equal(E.calculateContrast('#ffffff', '#000000'), 21);
  assert.equal(E.calculateContrast('zzzzzz', '#000000'), null);
});


test('la matriz de investigación solo cuenta como apoyo o contradicción la evidencia marcada como verificada', () => {
  const claim={id:'c1'};
  const evidence=[
    {claimId:'c1',review:'Verificada',polarity:'Apoya'},
    {claimId:'c1',review:'Verificada',polarity:'Contradice'},
    {claimId:'c1',review:'En revisión',polarity:'Apoya'},
    {claimId:'c2',review:'Verificada',polarity:'Apoya'}
  ];
  const result=E.evaluateClaim(claim,evidence);
  assert.equal(result.linked,3);
  assert.equal(result.verified,2);
  assert.equal(result.support,1);
  assert.equal(result.contradict,1);
  assert.equal(result.balance,'Evidencia mixta');
});

test('el atlas valida intervalos temporales, referencias padre y ciclos jerárquicos', () => {
  const existing=[{id:'a',parentId:''},{id:'b',parentId:'a'}];
  assert.equal(E.validateAtlasRecord({id:'c',name:'C',parentId:'b',periodStart:'-1200',periodEnd:'-800'},existing).valid,true);
  assert.equal(E.validateAtlasRecord({id:'c',name:'C',parentId:'missing'},existing).valid,false);
  assert.equal(E.validateAtlasRecord({id:'c',name:'C',periodStart:'1200',periodEnd:'900'},existing).valid,false);
  const cyclic=[{id:'a',parentId:'b'},{id:'b',parentId:'a'}];
  assert.ok(E.validateAtlasRecord({id:'c',name:'C',parentId:'a'},cyclic).errors.some(x=>/ciclo/i.test(x)));
});

test('la jerarquía del atlas separa raíces y elementos huérfanos sin perder registros', () => {
  const h=E.buildAtlasHierarchy([{id:'a',name:'A'},{id:'b',name:'B',parentId:'a'},{id:'c',name:'C',parentId:'missing'}]);
  assert.equal(h.count,3);
  assert.equal(h.roots[0].children[0].id,'b');
  assert.deepEqual(h.orphaned.map(x=>x.id),['c']);
});

test('la completitud civilizatoria calcula cobertura sin alterar el expediente', () => {
  const item={name:'Test',region:'Norte',language:'Luma',government:'Consejo'};
  const result=E.civilizationCompleteness(item);
  assert.equal(result.present,3);
  assert.equal(result.total,22);
  assert.ok(result.percent>0);
  assert.equal(item.name,'Test');
});

test('el comparador civilizatorio conserva valores por expediente y muestra campos ausentes', () => {
  const rows=E.compareCivilizations([{id:'a',name:'A',language:'Luma'},{id:'b',name:'B',language:'Neral'}]);
  const language=rows.find(x=>x.field==='language');
  const economy=rows.find(x=>x.field==='economy');
  assert.deepEqual(language.values.map(x=>x.value),['Luma','Neral']);
  assert.deepEqual(economy.values.map(x=>x.value),['Sin documentar','Sin documentar']);
});

test('el filtro temporal del atlas admite años negativos y rangos parciales', () => {
  assert.equal(E.atlasPeriodOverlaps({periodStart:'-1200',periodEnd:'-800'},'-1000','-500'), true);
  assert.equal(E.atlasPeriodOverlaps({periodStart:'-1200',periodEnd:'-1100'},'-1000','-500'), false);
  assert.equal(E.atlasPeriodOverlaps({periodStart:'1200',periodEnd:'1300'},'1250','1400'), true);
});

test('el catálogo de simuladores ofrece modelos científicos reproducibles y documenta sus límites', () => {
  const presets = E.listSimulationPresets();
  const ids = presets.map(x => x.id);
  for (const id of ['manual','linear','harmonic','exponential','logistic','projectile','cooling']) assert.ok(ids.includes(id));
  assert.match(presets.find(x => x.id === 'projectile').description, /resistencia del aire/i);
});

test('el simulador calcula una trayectoria vertical ideal con parámetros controlados', () => {
  const result = E.simulateModel({modelPreset:'projectile',a:0,b:20,c:10,xmin:0,xmax:4,steps:10});
  assert.equal(result.samples.length, 11);
  assert.equal(result.samples[5].x, 2);
  assert.equal(result.samples[5].y, 20);
  assert.equal(result.summary.max, 20);
  assert.equal(result.xUnit, 's');
});

test('el simulador logístico se aproxima a su capacidad límite y rechaza muestras fuera de dominio', () => {
  const result = E.simulateModel({modelPreset:'logistic',xmin:0,xmax:20,steps:40});
  assert.ok(result.samples.at(-1).y > result.samples[0].y);
  assert.ok(result.samples.at(-1).y < 100);
  assert.throws(() => E.simulateModel({modelPreset:'manual',equation:'sqrt(x)',xmin:-1,xmax:1,steps:20}), /muestras válidas/i);
  assert.throws(() => E.simulateModel({modelPreset:'manual',equation:'window.alert(1)',xmin:0,xmax:1}), /muestras válidas/i);
});

test('el verificador de derechos distingue licencias declaradas de licencias pendientes', () => {
  assert.equal(E.mediaLicenseStatus('CC BY').known, true);
  assert.equal(E.mediaLicenseStatus('Creación propia').requiresReview, false);
  assert.equal(E.mediaLicenseStatus('Pendiente de verificar').requiresReview, true);
  assert.match(E.mediaLicenseStatus('Pendiente de verificar').note, /No publicar/i);
});

test('el catálogo ampliado incluye modelos físicos, biológicos, ambientales y de crecimiento', () => {
  const presets = E.listSimulationPresets();
  for (const id of ['damped','radioactive','uniform','quadratic','wave','interest']) {
    assert.ok(presets.some(x => x.id === id), `falta el modelo ${id}`);
  }
  const run = E.simulateModel({modelPreset:'damped', steps:30});
  assert.equal(run.samples.length, 31);
  assert.match(run.modelLimits, /idealizado/i);
});

test('el control editorial es heurístico y localiza contenido vacío, repetición y falta de fuente', () => {
  const report = E.evaluateEditorialQuality([
    {id:'a',title:'Capítulo A',content:'',status:'Borrador'},
    {id:'b',title:'Capítulo B',content:'Un párrafo de prueba suficientemente breve.\n\nUn párrafo de prueba suficientemente breve.',status:'En revisión'}
  ]);
  assert.equal(report.checked, 2);
  assert.ok(report.rows[0].issues.some(x => x.code === 'EMPTY'));
  assert.ok(report.rows[1].issues.some(x => x.code === 'REPEATED'));
  assert.ok(report.rows[1].issues.some(x => x.code === 'SOURCE'));
});

test('la cronología normaliza etiquetas sin convertir periodos relativos en fechas exactas', () => {
  const rows = E.normalizeTimelineRows([
    {id:'a',period:'alrededor de los 70 años',sequence:2},
    {id:'b',periodLabel:'2025-04-12',sequence:1}
  ]);
  assert.deepEqual(rows.map(x => x.id), ['b','a']);
  assert.equal(rows[0].datePrecision, 'calendar');
  assert.equal(rows[1].datePrecision, 'relative');
  assert.equal(rows[1].periodLabel, 'alrededor de los 70 años');
});

test('las estadísticas multimedia separan tipos, derechos pendientes y tamaño agregado', () => {
  const result = E.mediaCollectionStats([
    {category:'image',size:1024,license:'Creación propia'},
    {category:'model',size:2048,license:'Pendiente de verificar'},
    {category:'image',size:512,license:'CC BY'}
  ]);
  assert.equal(result.total, 3);
  assert.equal(result.byType.image, 2);
  assert.equal(result.byType.model, 1);
  assert.equal(result.byRights.pending, 1);
  assert.equal(result.totalBytes, 3584);
});

test('la búsqueda avanzada aplica filtros temporales antes y después de una fecha ISO', () => {
  const rows = [
    {id:'old',title:'Registro viejo',date:'2020-01-01'},
    {id:'new',title:'Registro nuevo',date:'2025-01-01'}
  ];
  assert.deepEqual(E.searchRecords(rows,'before:2022-01-01').map(x=>x.id), ['old']);
  assert.deepEqual(E.searchRecords(rows,'after:2022-01-01').map(x=>x.id), ['new']);
});
