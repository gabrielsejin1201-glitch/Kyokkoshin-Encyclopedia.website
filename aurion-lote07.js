/* AURION Lote 07 · Genealogía, Energy Protocol y Academia.
   Relaciones nuevas y avances se guardan como registros de trabajo, no como canon automático; importar personajes no crea vínculos y el módulo no modifica el canon. */
(() => {
'use strict';
const root=typeof window!=='undefined'?window:globalThis,STORE='aurion.lote07.workspace.v1';
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=p=>`${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`;
const read=()=>{try{if(typeof localStorage==='undefined')return {};return JSON.parse(localStorage.getItem(STORE)||'{}')||{};}catch{return {};}};
const state=read();state.graph||={nodes:[],relations:[]};state.graph.nodes||=[];state.graph.relations||=[];state.protocol||={solved:[],attempts:0,hints:0};state.protocol.solved||=[];state.academy||={completed:[],dismissed:[]};state.academy.completed||=[];state.academy.dismissed||=[];state.academy.modulesCompleted||=[];
const save=()=>{try{if(typeof localStorage!=='undefined')localStorage.setItem(STORE,JSON.stringify(state));return true;}catch{return false;}};
const notify=(a,b='')=>{if(root.showToast)root.showToast(a,b);else if($('#toastRegion'))$('#toastRegion').textContent=`${a} · ${b}`;};
const download=(name,obj)=>{const u=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
const characters=()=>root.ARCHIVE_DATA?.characters||[];
const tutorials=[
{id:'start',title:'Primer recorrido por AURION',level:'Inicial',time:'4 min',desc:'Aprende a moverte entre los espacios de lectura, investigación y edición.',steps:['Abre el Centro de operaciones y localiza el índice lateral.','Entra en un libro y abre uno de sus capítulos.','Utiliza el panel contextual para consultar referencias y relaciones.','Guarda el escritorio para conservar tu distribución local.']},
{id:'research',title:'Investigar sin perder procedencia',level:'Investigación',time:'6 min',desc:'Organiza preguntas, hipótesis y evidencias sin confundirlas con conclusiones.',steps:['Crea un proyecto en el Centro de investigación.','Formula una afirmación o hipótesis comprobable.','Añade fuentes y registra sus limitaciones.','Marca la evidencia como verificada solo después de revisarla.']},
{id:'atlas',title:'Construir un atlas con coordenadas',level:'Exploración',time:'5 min',desc:'Registra nodos, capas y relaciones con coordenadas explícitas.',steps:['Abre Atlas de estructuras.','Añade un nodo y elige una capa.','Revisa el estado documental y añade su referencia.','Conecta dos nodos desde el registro de relaciones.']},
{id:'energy',title:'Ejecutar una cadena experimental',level:'Laboratorio',time:'5 min',desc:'Compara modelos idealizados y registra cómo se transfieren sus parámetros.',steps:['Selecciona un modelo en el Laboratorio energético avanzado.','Modifica un parámetro y ejecuta el cálculo.','Añade el resultado a la cadena experimental.','Prueba una transferencia y exporta el historial.']},
{id:'battle',title:'Documentar un enfrentamiento',level:'Archivo',time:'6 min',desc:'Construye una secuencia verificable sin completar huecos con suposiciones.',steps:['Crea un expediente de enfrentamiento.','Añade fases con orden y participantes.','Vincula cada fase con una fuente.','Deja como propuesta todo detalle que aún no esté confirmado.']},
{id:'media',title:'Gestionar recursos multimedia',level:'Biblioteca',time:'4 min',desc:'Mantén licencias, procedencia y archivos originales vinculados a sus fichas.',steps:['Abre Biblioteca multimedia.','Registra autor, licencia y origen.','Revisa derechos antes de publicar o redistribuir.','Exporta el catálogo y conserva una copia de los binarios.']}
];
const moduleLessons=[
{id:'basics',title:'Estructura del Archivo',desc:'Conoce los diez libros, cien capítulos, expedientes y estados editoriales.',target:'knowledge-hub'},
{id:'editor',title:'Edición universal',desc:'Crea, renombra, versiona y recupera fichas sin romper identificadores.',target:'universal-editor'},
{id:'canon',title:'Integridad del canon',desc:'Distingue confirmado, pendiente, propuesta, interpretación, histórico y descartado.',target:'assistant'},
{id:'relations',title:'Relaciones y procedencia',desc:'Registra vínculos con IDs estables y conserva su evidencia.',target:'relationship-ledger'},
{id:'research',title:'Centro de investigación',desc:'Documenta objetivos, método, evidencia, hipótesis y fuentes.',target:'research-center'},
{id:'media',title:'Biblioteca multimedia',desc:'Incorpora recursos y añade créditos, licencias y asociación documental.',target:'assets'},
{id:'backup',title:'Versiones y respaldos',desc:'Exporta el archivo, verifica copias y recupera estados anteriores.',target:'versions'},
{id:'cloud',title:'Supabase y propietario',desc:'Conecta el proyecto y configura la única cuenta propietaria.',target:'settings'},
{id:'ai',title:'Asistente de IA',desc:'Usa revisión editorial sin entregar la aprobación del canon al modelo.',target:'assistant'},
{id:'atlas',title:'Atlas y simuladores',desc:'Distingue los modelos experimentales de los datos canónicos confirmados.',target:'atlas-expanded'}
];
// Migra el progreso de la antigua Academia al espacio principal sin borrarlo del almacenamiento anterior.
try{const legacy=JSON.parse(localStorage.getItem('archive-knowledge-workspace-v2')||'null')?.academy||{};const migrated=moduleLessons.filter(x=>legacy[x.id]===true).map(x=>x.id);state.academy.modulesCompleted=[...new Set([...(state.academy.modulesCompleted||[]),...migrated])];}catch{state.academy.modulesCompleted||=[];}
const challenges=[
{id:'balance',title:'Balance de magnitudes',area:'Álgebra',question:'Si un sistema parte de 18 unidades, recibe 7 y pierde 9, ¿cuál es el valor final?',options:['14','16','18','34'],answer:1,hint:'Suma la entrada y resta la salida.',explain:'18 + 7 − 9 = 16. Revisa las opciones: la respuesta correcta es 16.',difficulty:'Inicial'},
{id:'vector',title:'Componentes de un vector',area:'Vectores',question:'Un vector tiene componentes (3, 4). ¿Cuál es su magnitud euclidiana?',options:['5','7','12','25'],answer:0,hint:'Calcula la raíz cuadrada de la suma de los cuadrados.',explain:'√(3² + 4²) = √25 = 5.',difficulty:'Inicial'},
{id:'sequence',title:'Secuencia de crecimiento',area:'Patrones',question:'En la secuencia 2, 6, 18, 54…, ¿qué número sigue?',options:['108','144','162','216'],answer:2,hint:'Cada término se obtiene multiplicando el anterior por el mismo factor.',explain:'La razón es 3; 54 × 3 = 162.',difficulty:'Inicial'},
{id:'energy',title:'Conservación ideal',area:'Modelos',question:'En un modelo cerrado ideal, si la energía total inicial es 40 unidades y no hay intercambio neto, ¿cuál es la energía total final?',options:['0','20','40','Depende del color'],answer:2,hint:'La condición del enunciado establece que no hay intercambio neto.',explain:'En el modelo planteado, la energía total permanece en 40 unidades. Es un ejercicio abstracto, no una regla adicional del canon.',difficulty:'Intermedio'},
{id:'probability',title:'Probabilidad simple',area:'Estadística',question:'Un evento tiene 1 posibilidad favorable entre 4 resultados equiprobables. ¿Cuál es su probabilidad?',options:['10 %','20 %','25 %','40 %'],answer:2,hint:'Divide los casos favorables entre el total y convierte a porcentaje.',explain:'1/4 = 0,25 = 25 %.',difficulty:'Inicial'},
{id:'function',title:'Lectura de una función',area:'Funciones',question:'Para f(x) = 2x + 3, ¿cuánto vale f(4)?',options:['8','10','11','14'],answer:2,hint:'Sustituye x por 4 y respeta el orden de las operaciones.',explain:'f(4) = 2·4 + 3 = 11.',difficulty:'Inicial'},
{id:'oscillation',title:'Periodo armónico',area:'Oscilaciones',question:'Para una oscilación ideal con frecuencia f = 2 Hz, ¿cuál es el periodo?',options:['0,25 s','0,5 s','2 s','4 s'],answer:1,hint:'El periodo es el inverso de la frecuencia: T = 1/f.',explain:'T = 1/2 = 0,5 segundos.',difficulty:'Intermedio'},
{id:'logic',title:'Compatibilidad lógica',area:'Lógica',question:'Si A implica B y A es verdadero, ¿qué se deduce necesariamente?',options:['B es verdadero','B es falso','A y B son falsos','No se puede deducir nada'],answer:0,hint:'Aplica la regla de modus ponens.',explain:'De A → B y A se deduce B.',difficulty:'Intermedio'}
];
function shell(kicker,title,desc,body){return `<section class="l7-page"><header class="l7-hero"><div class="l7-hero-orbit"></div><span class="l7-kicker">${esc(kicker)}</span><h1>${esc(title)}</h1><p>${esc(desc)}</p><b class="l7-mark">07</b></header>${body}<footer class="l7-foot">ESPACIO DE APRENDIZAJE · LOCAL · NO CANÓNICO</footer></section>`;}
function renderGenealogy(){
const chars=characters(),nodes=state.graph.nodes,relations=state.graph.relations;
return shell('ESTRUCTURA DE VÍNCULOS','Genealogía y matriz de relaciones','Construye redes de parentesco, mentoría, alianza y otros vínculos a partir de datos que tú confirmes. AURION no completa relaciones por inferencia.',`
<div class="l7-toolbar"><div class="l7-tabs"><button class="l7-tab active" data-l7-action="graph-tab" data-tab="graph">Grafo</button><button class="l7-tab" data-l7-action="graph-tab" data-tab="matrix">Matriz</button><button class="l7-tab" data-l7-action="graph-tab" data-tab="records">Registros</button></div><div><button class="l7-btn" data-l7-action="graph-import">＋ Importar personajes existentes</button><button class="l7-btn primary" data-l7-action="graph-add-open">Añadir vínculo</button></div></div>
<div class="l7-panel" id="l7GraphView"><div class="l7-panel-head"><div><span class="l7-label">MAPA DE CONEXIONES</span><h2>Red de relaciones</h2></div><span class="l7-counter">${nodes.length} nodos · ${relations.length} vínculos</span></div><div id="l7GraphCanvas" class="l7-graph-canvas"></div><p class="l7-note">Las líneas representan vínculos que tú has registrado. La dirección, reciprocidad y estado dependen de cada ficha.</p></div>
<div class="l7-panel" id="l7MatrixView" hidden><div class="l7-panel-head"><div><span class="l7-label">LECTURA CRUZADA</span><h2>Matriz de relaciones</h2></div><input id="l7GraphFilter" placeholder="Filtrar personajes…"></div><div id="l7MatrixTable" class="l7-table-wrap"></div></div>
<div class="l7-panel" id="l7RecordsView" hidden><div class="l7-panel-head"><div><span class="l7-label">PROCEDENCIA</span><h2>Vínculos registrados</h2></div><button class="l7-btn" data-l7-action="graph-export">Exportar matriz JSON</button></div><div id="l7RelationList">${relations.map(r=>`<article class="l7-record"><div><b>${esc(nameOf(r.from))} → ${esc(nameOf(r.to))}</b><small>${esc(r.type)} · ${r.status==='confirmed'?'Confirmado':'Propuesta'} · ${esc(r.source)}</small></div><button class="l7-icon" data-l7-action="graph-delete" data-id="${esc(r.id)}">×</button></article>`).join('')||'<p class="l7-empty">Todavía no hay vínculos registrados.</p>'}</div></div>
<dialog class="l7-dialog" id="l7GraphDialog"><form id="l7GraphForm" method="dialog"><h2>Registrar relación</h2><label>Origen<select name="from">${nodes.map(n=>`<option value="${esc(n.id)}">${esc(n.name)}</option>`).join('')}</select></label><label>Destino<select name="to">${nodes.map(n=>`<option value="${esc(n.id)}">${esc(n.name)}</option>`).join('')}</select></label><label>Tipo<select name="type"><option>Familiar</option><option>Mentoría</option><option>Alianza</option><option>Rivalidad</option><option>Romántica</option><option>Creación / origen</option><option>Administración / protección</option><option>Otra</option></select></label><label>Dirección<select name="direction"><option value="directed">Direccional</option><option value="mutual">Mutua</option></select></label><label>Estado<select name="status"><option value="proposal">Propuesta / pendiente</option><option value="confirmed">Confirmada por el autor</option></select></label><label>Fuente o justificación<input name="source" required placeholder="Capítulo, ficha o referencia"></label><div class="l7-actions"><button class="l7-btn" value="cancel">Cancelar</button><button class="l7-btn primary" type="submit">Guardar vínculo</button></div></form></dialog>`);
}
function nameOf(id){return state.graph.nodes.find(n=>n.id===id)?.name||id;}
function graphStats(){return {nodes:state.graph.nodes.length,relations:state.graph.relations.length,confirmed:state.graph.relations.filter(r=>r.status==='confirmed').length,proposals:state.graph.relations.filter(r=>r.status!=='confirmed').length};}
function validateRelation(input,nodes=state.graph.nodes,existing=state.graph.relations){
const ids=new Set(nodes.map(n=>n.id)),from=String(input.from||''),to=String(input.to||''),source=String(input.source||'').trim(),type=String(input.type||'Otra');
if(!ids.has(from)||!ids.has(to))return {valid:false,error:'El origen y el destino deben existir en el registro.'};
if(from===to)return {valid:false,error:'Una relación requiere dos registros distintos.'};
if(!source)return {valid:false,error:'Añade una fuente o justificación.'};
if(input.status==='confirmed'&&/pendiente|por verificar|sin fuente/i.test(source))return {valid:false,error:'La fuente sigue pendiente y no permite confirmar la relación.'};
if(existing.some(r=>r.from===from&&r.to===to&&r.type===type))return {valid:false,error:'Ya existe una relación de ese tipo entre esos registros.'};
return {valid:true,relation:{id:uid('rel'),from,to,type,direction:input.direction==='mutual'?'mutual':'directed',status:input.status==='confirmed'?'confirmed':'proposal',source,createdAt:new Date().toISOString()}};
}
function isChallengeCorrect(id,index){const c=challenges.find(x=>x.id===id);return !!c&&Number(index)===c.answer;}

function renderGraphCanvas(){
const box=$('#l7GraphCanvas');if(!box)return;const ns=state.graph.nodes,rs=state.graph.relations;
if(!ns.length){box.innerHTML='<div class="l7-empty">Importa personajes del archivo para empezar. La importación solo añade nodos; no crea relaciones.</div>';return;}
const width=760,height=420,cx=width/2,cy=height/2,radius=Math.min(155,90+ns.length*7),pos={};
ns.forEach((n,i)=>{const a=-Math.PI/2+i*2*Math.PI/ns.length;pos[n.id]={x:cx+Math.cos(a)*radius,y:cy+Math.sin(a)*radius};});
const lines=rs.map(r=>{const a=pos[r.from],b=pos[r.to];if(!a||!b)return '';return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="${r.status==='confirmed'?'confirmed':'proposal'}"/>`;}).join('');
const circles=ns.map(n=>{const p=pos[n.id];return `<g><circle cx="${p.x}" cy="${p.y}" r="23" class="${n.status==='confirmed'?'node-confirmed':'node-proposal'}"/><text x="${p.x}" y="${p.y+4}">${esc(n.name.slice(0,14))}</text></g>`;}).join('');
box.innerHTML=`<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafo de personajes y relaciones"><defs><pattern id="l7dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="rgba(255,255,255,.12)"/></pattern></defs><rect width="100%" height="100%" fill="url(#l7dots)"/>${lines}${circles}</svg><div class="l7-graph-legend"><span>● Confirmado</span><span>○ Propuesta</span><span>${rs.length} relaciones</span></div>`;
}
function renderMatrix(){
const box=$('#l7MatrixTable');if(!box)return;const q=($('#l7GraphFilter')?.value||'').toLowerCase(),ns=state.graph.nodes.filter(n=>n.name.toLowerCase().includes(q));
if(!ns.length){box.innerHTML='<p class="l7-empty">No hay personajes en el filtro. Importa los personajes existentes primero.</p>';return;}
box.innerHTML=`<table class="l7-matrix"><thead><tr><th>Origen / destino</th>${ns.map(n=>`<th>${esc(n.name)}</th>`).join('')}</tr></thead><tbody>${ns.map(a=>`<tr><th>${esc(a.name)}</th>${ns.map(b=>{const r=state.graph.relations.filter(x=>x.from===a.id&&x.to===b.id||x.direction==='mutual'&&x.from===b.id&&x.to===a.id);return `<td>${r.map(x=>`<span class="${x.status==='confirmed'?'ok':'pending'}" title="${esc(x.type)} · ${esc(x.source)}">${esc(x.type.slice(0,3).toUpperCase())}</span>`).join(' ')||'—'}</td>`;}).join('')}</tr>`).join('')}</tbody></table>`;
}
function renderProtocol(){
const solved=new Set(state.protocol.solved);
return shell('RETOS Y APRENDIZAJE','EQUILIBRIUM: ENERGY PROTOCOL','Un circuito de desafíos de lógica, matemáticas y modelos abstractos. Cada prueba mide comprensión; no añade reglas nuevas al sistema de poderes.',`
<div class="l7-protocol-head"><div><span class="l7-label">PROGRESO DEL CIRCUITO</span><b>${solved.size} / ${challenges.length} desafíos superados</b><div class="l7-progress"><i style="width:${solved.size/challenges.length*100}%"></i></div></div><div class="l7-score"><b>${state.protocol.attempts}</b><small>INTENTOS</small></div></div>
<div class="l7-challenge-grid">${challenges.map((c,i)=>`<button class="l7-challenge ${solved.has(c.id)?'solved':''}" data-l7-action="challenge-open" data-id="${c.id}"><span>${String(i+1).padStart(2,'0')} · ${esc(c.area)}</span><b>${esc(c.title)}</b><small>${esc(c.difficulty)} · ${solved.has(c.id)?'SUPERADO':'PENDIENTE'}</small></button>`).join('')}</div>
<div class="l7-panel l7-challenge-active" id="l7ChallengeActive"><div class="l7-empty">Selecciona un desafío para comenzar.</div></div>`);
}
function renderAcademy(){
const completed=new Set(state.academy.completed),modulesCompleted=new Set(state.academy.modulesCompleted||[]),solved=state.protocol.solved.length,relations=state.graph.relations.length;
const achievements=[
{id:'first-tutorial',title:'Primer aprendizaje',desc:'Completa tu primer tutorial guiado.',ok:completed.size>=1},
{id:'academy-master',title:'Guía del Archivo',desc:'Completa cuatro tutoriales guiados.',ok:completed.size>=4},
{id:'module-scholar',title:'Explorador metódico',desc:'Marca cinco rutas de módulos como revisadas.',ok:modulesCompleted.size>=5},
{id:'archive-master',title:'Dominio del Archivo',desc:'Revisa las diez rutas principales.',ok:modulesCompleted.size>=moduleLessons.length},
{id:'network-builder',title:'Tejedor de vínculos',desc:'Registra cinco relaciones.',ok:relations>=5},
{id:'protocol-starter',title:'Operador inicial',desc:'Supera tres desafíos del Energy Protocol.',ok:solved>=3},
{id:'protocol-master',title:'Dominio del circuito',desc:'Supera los ocho desafíos.',ok:solved>=8}
];
return shell('CENTRO DE FORMACIÓN','Academia del Archivo','Centro unificado de formación: diez rutas prácticas para dominar los departamentos, seis tutoriales paso a paso, ocho desafíos y logros. El progreso es local y no modifica el canon.',`
<div class="l7-academy-stats"><div><b>${modulesCompleted.size}/${moduleLessons.length}</b><span>RUTAS REVISADAS</span></div><div><b>${completed.size}/${tutorials.length}</b><span>TUTORIALES</span></div><div><b>${solved}/${challenges.length}</b><span>DESAFÍOS</span></div><div><b>${relations}</b><span>VÍNCULOS</span></div><div><b>${achievements.filter(a=>a.ok).length}/${achievements.length}</b><span>LOGROS</span></div></div>
<section class="l7-panel l7-academy-modules"><div class="l7-panel-head"><div><span class="l7-label">RECORRIDOS DEL SISTEMA</span><h2>Diez rutas de aprendizaje</h2><p>Abre cada departamento y marca la ruta como revisada cuando conozcas sus funciones.</p></div></div><div class="l7-module-grid">${moduleLessons.map((m,i)=>`<article class="l7-module-card ${modulesCompleted.has(m.id)?'done':''}"><div><span class="l7-label">RUTA ${String(i+1).padStart(2,'0')} · ${modulesCompleted.has(m.id)?'REVISADA':'PENDIENTE'}</span><b>${esc(m.title)}</b><p>${esc(m.desc)}</p></div><div class="l7-module-actions"><button class="l7-btn" data-page="${esc(m.target)}">Abrir módulo ↗</button><button class="l7-btn ${modulesCompleted.has(m.id)?'':'primary'}" data-l7-action="module-complete" data-id="${m.id}">${modulesCompleted.has(m.id)?'Quitar marca':'Marcar revisada'}</button></div></article>`).join('')}</div></section>
<div class="l7-academy-layout"><section class="l7-panel"><div class="l7-panel-head"><div><span class="l7-label">APRENDIZAJE GUIADO</span><h2>Biblioteca de tutoriales</h2></div></div>${tutorials.map(t=>`<article class="l7-tutorial"><div><span class="l7-label">${esc(t.level)} · ${esc(t.time)}</span><b>${esc(t.title)}</b><p>${esc(t.desc)}</p></div><button class="l7-btn ${completed.has(t.id)?'':'primary'}" data-l7-action="tutorial-open" data-id="${t.id}">${completed.has(t.id)?'Revisar':'Comenzar'}</button></article>`).join('')}</section>
<section class="l7-panel"><div class="l7-panel-head"><div><span class="l7-label">HITOS DE EXPLORACIÓN</span><h2>Logros</h2></div></div>${achievements.map(a=>`<article class="l7-achievement ${a.ok?'unlocked':''}"><span>${a.ok?'✦':'◇'}</span><div><b>${esc(a.title)}</b><small>${esc(a.desc)}</small></div><em>${a.ok?'DESBLOQUEADO':'BLOQUEADO'}</em></article>`).join('')}</section></div>
<div class="l7-panel" id="l7TutorialView" hidden></div>`);
}
function render(page){if(page==='genealogy-studio')return renderGenealogy();if(page==='protocol-studio')return renderProtocol();if(page==='academy-studio')return renderAcademy();return '';}
function showTutorial(id){const t=tutorials.find(x=>x.id===id);if(!t)return;const box=$('#l7TutorialView');if(!box)return;box.hidden=false;box.innerHTML=`<div class="l7-panel-head"><div><span class="l7-label">${esc(t.level)} · ${esc(t.time)}</span><h2>${esc(t.title)}</h2></div><button class="l7-icon" data-l7-action="tutorial-close">×</button></div><p>${esc(t.desc)}</p><ol class="l7-steps">${t.steps.map((s,i)=>`<li><span>${String(i+1).padStart(2,'0')}</span>${esc(s)}</li>`).join('')}</ol><button class="l7-btn primary" data-l7-action="tutorial-complete" data-id="${t.id}">${state.academy.completed.includes(t.id)?'Marcar como completado':'Completar tutorial'}</button>`;box.scrollIntoView({behavior:'smooth',block:'nearest'});}
function showChallenge(id){
const c=challenges.find(x=>x.id===id),box=$('#l7ChallengeActive');if(!c||!box)return;
box.dataset.challenge=id;box.innerHTML=`<div class="l7-panel-head"><div><span class="l7-label">${esc(c.area)} · ${esc(c.difficulty)}</span><h2>${esc(c.title)}</h2></div><span class="l7-label">${state.protocol.solved.includes(id)?'SUPERADO':'EN CURSO'}</span></div><p class="l7-question">${esc(c.question)}</p><div class="l7-options">${c.options.map((o,i)=>`<button data-l7-action="challenge-answer" data-id="${id}" data-answer="${i}">${String.fromCharCode(65+i)} · ${esc(o)}</button>`).join('')}</div><div class="l7-actions"><button class="l7-btn" data-l7-action="challenge-hint" data-id="${id}">Solicitar pista</button><button class="l7-btn" data-l7-action="challenge-reset" data-id="${id}">Reiniciar intento</button></div><div class="l7-feedback" id="l7ChallengeFeedback"></div>`;
}
function answerChallenge(id,index){
const c=challenges.find(x=>x.id===id);if(!c)return;state.protocol.attempts++;const ok=isChallengeCorrect(id,index);
if(ok&&!state.protocol.solved.includes(id))state.protocol.solved.push(id);
save();const f=$('#l7ChallengeFeedback');if(f)f.innerHTML=`<b class="${ok?'correct':'incorrect'}">${ok?'Respuesta correcta':'Todavía no es correcto'}</b><p>${esc(c.explain)}</p>`;
if(ok){notify('Desafío superado',c.title);const old=$('.l7-protocol-head');if(old){const prog=$('.l7-progress i');if(prog)prog.style.width=`${state.protocol.solved.length/challenges.length*100}%`;const score=old.querySelector('.l7-score b');if(score)score.textContent=state.protocol.attempts;}}
else notify('Inténtalo de nuevo','Puedes solicitar una pista antes del siguiente intento.');
}
function afterRender(page){if(page==='genealogy-studio'){renderGraphCanvas();renderMatrix();}if(page==='protocol-studio'){/* cards are rendered statically */}if(page==='academy-studio'){/* progress derives from saved local records */}}
function handle(e){
const b=e.target.closest('[data-l7-action]');if(!b)return;const a=b.dataset.l7Action,id=b.dataset.id;
try{
if(a==='graph-tab'){document.querySelectorAll('[data-l7-action="graph-tab"]').forEach(x=>x.classList.toggle('active',x.dataset.tab===b.dataset.tab));$('#l7GraphView').hidden=b.dataset.tab!=='graph';$('#l7MatrixView').hidden=b.dataset.tab!=='matrix';$('#l7RecordsView').hidden=b.dataset.tab!=='records';if(b.dataset.tab==='matrix')renderMatrix();}
if(a==='graph-import'){const chars=characters();let added=0;for(const c of chars){if(!state.graph.nodes.some(n=>n.id===c.id)){state.graph.nodes.push({id:c.id,name:c.name,status:c.status==='Confirmado'?'confirmed':'proposal',source:'ARCHIVE_DATA · ficha existente'});added++;}}save();renderGraphCanvas();renderMatrix();notify('Personajes incorporados',`${added} nodos añadidos; no se crearon vínculos.`);}
if(a==='graph-add-open'){const d=$('#l7GraphDialog');if(!state.graph.nodes.length)throw new Error('Importa primero personajes existentes o añade nodos en el archivo.');const from=d.querySelector('[name="from"]'),to=d.querySelector('[name="to"]');from.innerHTML=to.innerHTML=state.graph.nodes.map(n=>`<option value="${esc(n.id)}">${esc(n.name)}</option>`).join('');d.showModal();}
if(a==='graph-export')download('AURION_matriz_relaciones.json',{generatedAt:new Date().toISOString(),...state.graph});
if(a==='graph-delete'){state.graph.relations=state.graph.relations.filter(r=>r.id!==id);save();renderGenealogyInto();notify('Vínculo eliminado','El nodo original permanece intacto.');}
if(a==='challenge-open')showChallenge(id);
if(a==='challenge-answer')answerChallenge(id,b.dataset.answer);
if(a==='challenge-hint'){const c=challenges.find(x=>x.id===id);if(c){state.protocol.hints++;save();$('#l7ChallengeFeedback').innerHTML=`<b>Pista</b><p>${esc(c.hint)}</p>`;}}
if(a==='challenge-reset')showChallenge(id);
if(a==='module-complete'){state.academy.modulesCompleted||=[];state.academy.modulesCompleted=state.academy.modulesCompleted.includes(id)?state.academy.modulesCompleted.filter(x=>x!==id):[...state.academy.modulesCompleted,id];save();renderAcademyInto();notify('Progreso actualizado','La ruta de aprendizaje quedó registrada localmente.');}
if(a==='tutorial-open')showTutorial(id);
if(a==='tutorial-close')$('#l7TutorialView').hidden=true;
if(a==='tutorial-complete'){if(!state.academy.completed.includes(id))state.academy.completed.push(id);save();renderAcademyInto();}
}catch(err){notify('No se completó la acción',err.message||'Error inesperado.');}
}
function renderGenealogyInto(){const p=document.querySelector('[data-page="genealogy-studio"]');p?.click();}
function renderAcademyInto(){root.ArchiveApp?.refreshCurrent?.();}
if(typeof document!=='undefined'){
document.addEventListener('click',handle);
document.addEventListener('submit',e=>{
if(e.target.id==='l7GraphForm'){e.preventDefault();const f=Object.fromEntries(new FormData(e.target).entries()),check=validateRelation(f);if(!check.valid){notify('Relación inválida',check.error);return;}state.graph.relations.push(check.relation);save();e.target.closest('dialog')?.close();renderGenealogyInto();notify('Vínculo registrado','Guardado localmente, separado del canon.');}
});
document.addEventListener('input',e=>{if(e.target.id==='l7GraphFilter')renderMatrix();});
}
const api={render,afterRender,getState:()=>JSON.parse(JSON.stringify(state)),challenges,tutorials,moduleLessons,graphStats,validateRelation,isChallengeCorrect};
root.AurionLot07=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();