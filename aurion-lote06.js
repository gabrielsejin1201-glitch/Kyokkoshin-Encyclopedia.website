/* AURION Lote 06 · Atlas espacial, laboratorio encadenado y reconstrucción documental.
   Todo el contenido creado aquí es un espacio de trabajo local; no modifica el canon. */
(() => {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const STORE = 'aurion.lote06.workspace.v1';
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`;
  const readStore = () => { try { if(typeof localStorage==='undefined')return {}; const v=JSON.parse(localStorage.getItem(STORE)||'{}'); return v&&typeof v==='object'?v:{}; } catch { return {}; } };
  const writeStore = value => { try { if(typeof localStorage==='undefined')return false; localStorage.setItem(STORE,JSON.stringify(value)); return true; } catch { return false; } };
  const state = readStore();
  state.atlas ||= {nodes:[],edges:[],layer:'all'};
  state.energy ||= {runs:[],chain:[],label:'Experimento sin título'};
  state.battles ||= {records:[],activeId:null};
  const DEMO_NODES = [
    {id:'demo-core',name:'Núcleo central',x:0,y:0,z:0,layer:'custom',status:'proposal',description:'Nodo demostrativo central; no forma parte de los registros guardados.'},
    {id:'demo-upper',name:'Estructura superior',x:0,y:118,z:-12,layer:'dimension',status:'proposal',description:'Ejemplo de posición elevada en el eje Y.'},
    {id:'demo-left',name:'Módulo lateral A',x:-142,y:22,z:46,layer:'cosmic',status:'proposal',description:'Ejemplo de estructura lateral.'},
    {id:'demo-right',name:'Módulo lateral B',x:142,y:22,z:-46,layer:'cosmic',status:'proposal',description:'Ejemplo de estructura lateral.'},
    {id:'demo-lower',name:'Estructura inferior',x:0,y:-116,z:8,layer:'anatomical',status:'proposal',description:'Ejemplo de base estructural.'},
    {id:'demo-front',name:'Conector frontal',x:-84,y:-65,z:112,layer:'custom',status:'proposal',description:'Ejemplo de profundidad positiva.'},
    {id:'demo-back',name:'Conector posterior',x:92,y:-55,z:-112,layer:'custom',status:'proposal',description:'Ejemplo de profundidad negativa.'},
    {id:'demo-bridge',name:'Puente transversal',x:0,y:65,z:122,layer:'cultural',status:'proposal',description:'Ejemplo de conexión transversal.'}
  ];
  const DEMO_EDGES = [['demo-core','demo-upper'],['demo-core','demo-left'],['demo-core','demo-right'],['demo-core','demo-lower'],['demo-left','demo-front'],['demo-right','demo-back'],['demo-upper','demo-bridge'],['demo-bridge','demo-front'],['demo-bridge','demo-back']].map(([from,to],i)=>({id:`demo-edge-${i}`,from,to,label:'conexión demostrativa',status:'proposal'}));
  let view = {page:'atlas-studio',tab:'map',yaw:.55,pitch:.32,zoom:1,drag:null,chart:null};
  let atlasAnimationFrame=0, atlasLastPaint=0, atlasPhase=0, atlasMetricsSignature='';
  const notify = (title, detail='') => {
    if (typeof root.showToast === 'function') root.showToast(title,detail);
    else { const n=$('#toastRegion'); if(n){n.innerHTML=`<div class="toast"><b>${esc(title)}</b><span>${esc(detail)}</span></div>`;setTimeout(()=>n.innerHTML='',3200);} }
  };
  const save = () => writeStore(state);
  const download = (name,data,type='application/json') => {
    const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  const format = n => Number.isFinite(Number(n))?Number(n).toLocaleString('es-CO',{maximumFractionDigits:3}):'—';

  function validateAtlasNode(input, existing=[]) {
    const name=String(input.name||'').trim(),x=Number(input.x),y=Number(input.y),z=Number(input.z);
    if(name.length<2||name.length>100) return {valid:false,error:'El nombre debe tener entre 2 y 100 caracteres.'};
    if(![x,y,z].every(Number.isFinite)) return {valid:false,error:'Las tres coordenadas deben ser números finitos.'};
    if([x,y,z].some(v=>Math.abs(v)>1000000)) return {valid:false,error:'Las coordenadas superan el rango permitido (±1.000.000).'};
    if(existing.some(n=>n.name.trim().toLowerCase()===name.toLowerCase())) return {valid:false,error:'Ya existe un nodo con ese nombre.'};
    return {valid:true,node:{id:uid('node'),name,x,y,z,layer:['cosmic','dimension','anatomical','cultural','custom'].includes(String(input.layer))?String(input.layer):'custom',status:input.status==='confirmed'?'confirmed':'proposal',description:String(input.description||'').slice(0,1000),source:String(input.source||'').slice(0,500)}};
  }
  function validateAtlasEdge(from,to,nodes) {
    const ids=new Set(nodes.map(n=>n.id));
    if(!ids.has(from)||!ids.has(to)) return {valid:false,error:'Selecciona dos nodos existentes.'};
    if(from===to) return {valid:false,error:'Una relación necesita dos nodos distintos.'};
    return {valid:true,edge:{id:uid('edge'),from,to,label:'relación documentada',status:'proposal'}};
  }
  function projectPoint(point, yaw=view.yaw, pitch=view.pitch, zoom=view.zoom, width=640, height=420) {
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const x=point.x*cy-point.z*sy, z=point.x*sy+point.z*cy, y=point.y*cp-z*sp, depth=point.y*sp+z*cp;
    const perspective=420/Math.max(80,420+depth*zoom*.012);
    return {x:width/2+x*perspective*zoom*.72,y:height/2-y*perspective*zoom*.72,scale:perspective,depth};
  }
  function buildAtlasGraph(nodes,edges) {
    const ids=new Set(nodes.map(n=>n.id));
    return {nodes:nodes.length,edges:edges.filter(e=>ids.has(e.from)&&ids.has(e.to)).length,layers:[...new Set(nodes.map(n=>n.layer))],unverified:nodes.filter(n=>n.status!=='confirmed').length};
  }
  function validateBattlePhase(phase) {
    const title=String(phase.title||'').trim(),order=Number(phase.order),participants=String(phase.participants||'').trim(),source=String(phase.source||'').trim();
    if(!title) return {valid:false,error:'Cada fase necesita un título.'};
    if(!Number.isInteger(order)||order<1||order>999) return {valid:false,error:'El orden debe ser un entero entre 1 y 999.'};
    if(!participants) return {valid:false,error:'Indica los participantes documentados de esta fase.'};
    if(!source) return {valid:false,error:'Añade una fuente, referencia o marca explícitamente que la fase está pendiente de fuente.'};
    if(phase.status==='confirmed'&&/pendiente|por verificar|sin fuente/i.test(source)) return {valid:false,error:'Una fase no puede marcarse como confirmada mientras su fuente siga pendiente.'};
    return {valid:true,phase:{id:uid('phase'),title,order,participants,technique:String(phase.technique||'').trim(),description:String(phase.description||'').trim(),consequence:String(phase.consequence||'').trim(),source,status:phase.status==='confirmed'?'confirmed':'proposal'}};
  }
  function sortPhases(phases=[]) { return [...phases].sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id)); }
  function createBattleRecord(input={}) {
    const title=String(input.title||'').trim();
    if(title.length<3) return {valid:false,error:'El enfrentamiento necesita un título de al menos 3 caracteres.'};
    return {valid:true,record:{id:uid('battle'),title,participants:String(input.participants||'').trim(),status:'proposal',phases:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}};
  }
  function summarizeBattle(record) {
    const phases=sortPhases(record?.phases||[]);
    return {phases:phases.length,documented:phases.filter(p=>p.status==='confirmed').length,pending:phases.filter(p=>p.status!=='confirmed').length,participants:[...new Set(phases.flatMap(p=>p.participants.split(',').map(x=>x.trim()).filter(Boolean)))],sources:phases.filter(p=>p.source).length};
  }

  function pageShell(kicker,title,subtitle,active,body) {
    return `<section class="l6-page" data-l6-page="${active}">
      <header class="l6-hero"><div class="l6-hero-orbit" aria-hidden="true"><i></i><i></i><i></i></div><div class="l6-hero-copy"><span class="l6-kicker">${esc(kicker)}</span><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div><div class="l6-hero-index"><span>LOTE</span><b>06</b><small>EXPLORACIÓN</small></div></header>
      ${body}<footer class="l6-footnote"><span>ARCHIVO DE TRABAJO · REGISTRO INDEPENDIENTE</span><b>Los registros de este módulo no se incorporan automáticamente al canon.</b></footer>
    </section>`;
  }
  function renderAtlas() {
    const body=`<section class="l6-atlas-guide"><div class="l6-atlas-guide-head"><div><span class="l6-label">GUÍA DE EXPLORACIÓN</span><h2>Cómo funciona el mapa estructural</h2><p>El atlas organiza nodos y relaciones sobre tres ejes espaciales. La perspectiva se proyecta en pantalla para facilitar la lectura; no es un modelo físico ni sustituye al visor de mallas anatómicas.</p></div><span class="l6-electric-mark"><i></i> CIRCUITO DE DATOS</span></div><div class="l6-atlas-guide-grid">
      <article><span>01 / COORDENADAS</span><h3>Ejes X · Y · Z</h3><p>X representa el desplazamiento horizontal, Y la altura y Z la profundidad. Al girar la vista, cambia la perspectiva con la que se proyectan los puntos.</p></article>
      <article><span>02 / NODOS</span><h3>Estructuras registradas</h3><p>Cada nodo identifica una región, dimensión, sistema o referencia. Guarda nombre, posición, capa, descripción y estado de verificación.</p></article>
      <article><span>03 / CONEXIONES</span><h3>Rutas de energía visual</h3><p>Los trazos funcionan como pistas de circuito: muestran qué nodos están relacionados. El pulso luminoso es decorativo; no mide energía ni distancia física.</p></article>
      <article><span>04 / CAPAS</span><h3>Información por categorías</h3><p>Separa registros cosmológicos, dimensionales, anatómicos o energéticos, culturales y personalizados para evitar mezclar temas distintos.</p></article>
      <article><span>05 / CONTROLES</span><h3>Explora y organiza</h3><p>Arrastra el mapa para rotarlo, usa la rueda para acercar o alejar, centra la vista cuando lo necesites y administra los enlaces en Nodos y relaciones.</p></article>
      <article><span>06 / CRITERIO</span><h3>Canon y propuestas separados</h3><p>Un nodo confirmado está respaldado por una decisión del autor. Las propuestas permanecen pendientes hasta verificarse; el atlas no inventa posiciones canónicas.</p></article>
    </div><p class="l6-atlas-guide-note">Nota: la escena utiliza una proyección espacial conceptual sobre un lienzo 2D; no es una malla 3D física ni representa mediciones reales. El visor anatómico-energético es el módulo de geometría tridimensional real.</p></section>
      <div class="l6-toolbar"><div class="l6-tabs"><button class="l6-tab active" data-l6-action="atlas-tab" data-tab="map">Mapa espacial</button><button class="l6-tab" data-l6-action="atlas-tab" data-tab="records">Nodos y relaciones</button></div><div class="l6-toolbar-actions"><button class="l6-btn ghost" data-l6-action="atlas-export">Exportar atlas</button><button class="l6-btn primary" data-l6-action="atlas-add-open">＋ Añadir nodo</button></div></div>
      <div class="l6-atlas-map" id="l6AtlasMap"><div class="l6-map-head"><div><span class="l6-label">MAPA DE RELACIONES · EJES X / Y / Z</span><b>Atlas estructural</b></div><div class="l6-map-controls"><button data-l6-action="atlas-rotate" data-dir="left" aria-label="Girar a la izquierda">↶</button><button data-l6-action="atlas-rotate" data-dir="right" aria-label="Girar a la derecha">↷</button><button data-l6-action="atlas-zoom" data-dir="out" aria-label="Alejar">−</button><button data-l6-action="atlas-zoom" data-dir="in" aria-label="Acercar">＋</button><button data-l6-action="atlas-reset">Centrar</button></div></div><canvas id="l6AtlasCanvas" width="900" height="520" aria-label="Mapa estructural espacial con nodos y conexiones de demostración"></canvas><div class="l6-map-empty" id="l6AtlasEmpty" hidden><b>La vista de demostración se ha ocultado.</b><span>Añade estructuras propias para construir tu mapa documental.</span><button class="l6-btn primary" data-l6-action="atlas-add-open">Crear primer nodo</button></div><div class="l6-scene-notice" id="l6AtlasSceneNotice">ESCENA DEMOSTRATIVA · LOS NODOS NO SE GUARDAN NI REPRESENTAN CANON</div><div class="l6-map-legend"><span><i class="confirmed"></i> Confirmado</span><span><i class="proposal"></i> Propuesta / pendiente</span><span><i class="edge"></i> Conexión</span><span><i class="l6-pulse-key"></i> Pulso visual</span></div></div>
      <div class="l6-metric-grid" id="l6AtlasMetrics"></div><div class="l6-panel l6-node-panel" id="l6AtlasRecords" hidden></div>
      <dialog class="l6-dialog" id="l6AtlasDialog"><form method="dialog" id="l6AtlasForm"><div class="l6-dialog-head"><div><span class="l6-label">NUEVA ESTRUCTURA</span><h2>Registrar nodo espacial</h2></div><button class="l6-close" value="cancel" aria-label="Cerrar">×</button></div><label>Nombre<input name="name" required maxlength="100" placeholder="Nombre de la estructura"></label><div class="l6-form-grid"><label>Coordenada X<input name="x" type="number" step="any" required value="0"></label><label>Coordenada Y<input name="y" type="number" step="any" required value="0"></label><label>Coordenada Z<input name="z" type="number" step="any" required value="0"></label></div><label>Capa<select name="layer"><option value="cosmic">Cosmológica</option><option value="dimension">Dimensional</option><option value="anatomical">Anatómica / energética</option><option value="cultural">Cultural / territorial</option><option value="custom">Personalizada</option></select></label><label>Estado<select name="status"><option value="proposal">Propuesta / pendiente</option><option value="confirmed">Confirmado por el autor</option></select></label><label>Descripción<textarea name="description" rows="3" placeholder="Descripción y alcance del nodo"></textarea></label><label>Fuente o referencia<input name="source" placeholder="Capítulo, expediente o referencia"></label><p class="l6-caution">Las coordenadas son valores definidos por el usuario; AURION no presupone escalas ni posiciones canónicas.</p><div class="l6-dialog-actions"><button class="l6-btn ghost" value="cancel">Cancelar</button><button class="l6-btn primary" type="submit" value="save">Guardar nodo</button></div></form></dialog>`;
    return pageShell('CARTOGRAFÍA DEL ARCHIVO','Atlas de estructuras','Una vista espacial para organizar dimensiones, regiones y sistemas. Cada coordenada debe proceder de una decisión o referencia explícita.', 'atlas',body);
  }
  function renderEnergy() {
    const presets=root.ArchiveEngines?.listSimulationPresets?.()||[];
    const options=presets.map(p=>`<option value="${esc(p.id)}">${esc(p.label)} · ${esc(p.category)}</option>`).join('');
    const body=`<div class="l6-toolbar"><div class="l6-tabs"><button class="l6-tab active" data-l6-action="energy-tab" data-tab="model">Modelo</button><button class="l6-tab" data-l6-action="energy-tab" data-tab="chain">Cadena experimental</button><button class="l6-tab" data-l6-action="energy-tab" data-tab="history">Historial</button></div><div class="l6-toolbar-actions"><button class="l6-btn ghost" data-l6-action="energy-export">Exportar resultados</button></div></div>
      <div class="l6-energy-grid"><section class="l6-panel"><div class="l6-panel-title"><div><span class="l6-label">CONFIGURACIÓN DEL MODELO</span><h2>Parámetros de simulación</h2></div><span class="l6-orb">∿</span></div><label>Modelo base<select id="l6EnergyPreset">${options}</select></label><label>Nombre del experimento<input id="l6EnergyName" maxlength="100" value="Exploración energética"></label><label>Ecuación segura<input id="l6EnergyEquation" value="a*cos(b*x+c)+d" spellcheck="false"></label><div class="l6-form-grid four"><label>Parámetro a<input id="l6EnergyA" type="number" step="any" value="1"></label><label>b<input id="l6EnergyB" type="number" step="any" value="2"></label><label>c<input id="l6EnergyC" type="number" step="any" value="0"></label><label>d<input id="l6EnergyD" type="number" step="any" value="0"></label></div><div class="l6-form-grid"><label>Inicio X<input id="l6EnergyMin" type="number" step="any" value="0"></label><label>Final X<input id="l6EnergyMax" type="number" step="any" value="12.566370614"></label><label>Muestras<input id="l6EnergySteps" type="number" min="10" max="2000" value="240"></label></div><div class="l6-form-grid"><label>Unidad X<input id="l6EnergyXUnit" value="s"></label><label>Unidad Y<input id="l6EnergyYUnit" value="amplitud"></label></div><label>Transferencia al siguiente paso<select id="l6EnergyTransfer"><option value="none">Sin transferencia automática</option><option value="a">Último resultado → parámetro a</option><option value="b">Último resultado → parámetro b</option><option value="c">Último resultado → parámetro c</option><option value="d">Último resultado → parámetro d</option></select></label><p class="l6-caution">Los modelos son idealizados y no constituyen una ley física universal ni una medición real. Una cadena aplica una regla matemática seleccionada entre pasos.</p><div class="l6-action-row"><button class="l6-btn primary" data-l6-action="energy-run">Ejecutar modelo</button><button class="l6-btn ghost" data-l6-action="energy-chain-add">Añadir paso a la cadena</button></div></section><section class="l6-panel l6-energy-output"><div class="l6-panel-title"><div><span class="l6-label">LECTURA DEL SISTEMA</span><h2>Respuesta del modelo</h2></div></div><canvas id="l6EnergyChart" width="900" height="460" aria-label="Gráfica del modelo energético"></canvas><div class="l6-metric-grid compact" id="l6EnergyMetrics"><div class="l6-empty">Ejecuta un modelo para obtener resultados.</div></div><div id="l6EnergyNotice" class="l6-notice">Sin ejecución activa. No se han generado datos.</div></section></div><div class="l6-panel l6-chain-panel" id="l6EnergyChain" hidden></div><div class="l6-panel l6-history-panel" id="l6EnergyHistory" hidden></div>`;
    return pageShell('SIMULACIÓN Y ANÁLISIS','Laboratorio energético avanzado','Construye secuencias reproducibles, ajusta parámetros y compara escenarios sin convertir resultados matemáticos en hechos del universo.', 'energy',body);
  }
  function renderBattle() {
    const records=state.battles.records||[];
    const active=records.find(r=>r.id===state.battles.activeId)||null;
    const recordOptions=records.map(r=>`<option value="${esc(r.id)}" ${active?.id===r.id?'selected':''}>${esc(r.title)}</option>`).join('');
    const phases=active?sortPhases(active.phases):[];
    const body=`<div class="l6-toolbar"><div class="l6-tabs"><button class="l6-tab active" data-l6-action="battle-tab" data-tab="sequence">Secuencia</button><button class="l6-tab" data-l6-action="battle-tab" data-tab="map">Mapa de participantes</button><button class="l6-tab" data-l6-action="battle-tab" data-tab="archive">Archivo de reconstrucciones</button></div><div class="l6-toolbar-actions"><button class="l6-btn ghost" data-l6-action="battle-export">Exportar reconstrucción</button><button class="l6-btn primary" data-l6-action="battle-create-open">＋ Nuevo enfrentamiento</button></div></div>
      <div class="l6-panel l6-battle-select"><label>Reconstrucción activa<select id="l6BattleSelect"><option value="">Selecciona un enfrentamiento</option>${recordOptions}</select></label>${active?`<div class="l6-record-state"><b>${esc(active.title)}</b><span class="l6-state-pill">${active.status==='confirmed'?'Confirmado':'PROPUESTA · NO CANÓNICA'}</span><small>${summarizeBattle(active).phases} fases · ${summarizeBattle(active).documented} documentadas</small></div>`:'<p class="l6-empty">Crea una reconstrucción para ordenar acontecimientos y registrar su procedencia.</p>'}</div>
      <div class="l6-panel l6-phase-builder"><div class="l6-panel-title"><div><span class="l6-label">REGISTRO SECUENCIAL</span><h2>Añadir fase documentada</h2></div><span class="l6-orb">⌁</span></div><form id="l6PhaseForm"><div class="l6-form-grid"><label>Orden<input name="order" type="number" min="1" max="999" required value="${phases.length+1}"></label><label>Nombre de la fase<input name="title" required placeholder="Nombre breve"></label></div><label>Participantes (separados por coma)<input name="participants" required placeholder="Nombres tal como aparecen en el registro"></label><label>Técnicas o acciones registradas<input name="technique" placeholder="Solo lo que esté documentado"></label><label>Descripción de la fase<textarea name="description" rows="2" placeholder="Resumen sin añadir hechos no confirmados"></textarea></label><label>Consecuencia registrada<input name="consequence" placeholder="Resultado documentado o pendiente"></label><div class="l6-form-grid"><label>Fuente / referencia<input name="source" required placeholder="Capítulo, cita, expediente o 'Pendiente de fuente'"></label><label>Clasificación<select name="status"><option value="proposal">Propuesta / por verificar</option><option value="confirmed">Confirmado por el autor</option></select></label></div><button class="l6-btn primary" type="submit" ${active?'':'disabled'}>Añadir fase</button></form><div id="l6BattlePhases" class="l6-phase-list">${renderPhases(active)}</div></div>
      <div class="l6-panel l6-battle-map" id="l6BattleMap" hidden><div class="l6-panel-title"><div><span class="l6-label">MAPA DE PRESENCIA</span><h2>Participantes por fase</h2></div></div><div id="l6BattleMapContent"></div><p class="l6-caution">El mapa representa únicamente quién aparece registrado en cada fase; no infiere posiciones físicas ni tácticas.</p></div>
      <div class="l6-panel l6-battle-archive" id="l6BattleArchive" hidden>${renderBattleArchive()}</div>
      <dialog class="l6-dialog" id="l6BattleDialog"><form method="dialog" id="l6BattleForm"><div class="l6-dialog-head"><div><span class="l6-label">NUEVO EXPEDIENTE</span><h2>Crear reconstrucción</h2></div><button class="l6-close" value="cancel">×</button></div><label>Título del enfrentamiento<input name="title" required minlength="3" placeholder="Nombre del enfrentamiento"></label><label>Participantes principales<input name="participants" placeholder="Participantes conocidos"></label><p class="l6-caution">El expediente comienza como propuesta y no modifica la historia ni el canon.</p><div class="l6-dialog-actions"><button class="l6-btn ghost" value="cancel">Cancelar</button><button class="l6-btn primary" value="save" type="submit">Crear expediente</button></div></form></dialog>`;
    return pageShell('SECUENCIA DOCUMENTAL','Reconstrucción de enfrentamientos','Organiza cada acontecimiento por fases, participantes, técnicas y fuentes. El sistema separa lo confirmado de lo que aún necesita revisión.', 'battle',body);
  }
  function renderPhases(record) {
    if(!record)return '<p class="l6-empty">Selecciona o crea un enfrentamiento antes de añadir fases.</p>';
    const phases=sortPhases(record.phases);
    return phases.map(p=>`<article class="l6-phase"><div class="l6-phase-order">${String(p.order).padStart(2,'0')}</div><div class="l6-phase-content"><div class="l6-phase-title"><b>${esc(p.title)}</b><span class="l6-state-pill ${p.status==='confirmed'?'confirmed':''}">${p.status==='confirmed'?'CONFIRMADO':'PROPUESTA'}</span></div><p>${esc(p.description||'Sin descripción adicional.')}</p><div class="l6-phase-meta"><span>Participantes: ${esc(p.participants)}</span>${p.technique?`<span>Técnica: ${esc(p.technique)}</span>`:''}${p.consequence?`<span>Consecuencia: ${esc(p.consequence)}</span>`:''}<span>Fuente: ${esc(p.source)}</span></div></div><button class="l6-icon-btn" data-l6-action="battle-remove-phase" data-id="${esc(p.id)}" aria-label="Eliminar fase">×</button></article>`).join('')||'<p class="l6-empty">Aún no hay fases registradas.</p>';
  }
  function renderBattleArchive() {
    return (state.battles.records||[]).map(r=>{const s=summarizeBattle(r);return `<article class="l6-archive-row"><div><b>${esc(r.title)}</b><small>${s.phases} fases · ${s.documented} confirmadas · ${s.pending} pendientes</small></div><button class="l6-btn small ghost" data-l6-action="battle-select" data-id="${esc(r.id)}">Abrir</button><button class="l6-icon-btn" data-l6-action="battle-delete" data-id="${esc(r.id)}" aria-label="Eliminar expediente">×</button></article>`;}).join('')||'<p class="l6-empty">No hay reconstrucciones guardadas todavía.</p>';
  }
  function render(page) {
    view.page=page;
    if(page==='atlas-studio') return renderAtlas();
    if(page==='energy-studio') return renderEnergy();
    if(page==='battle-studio') return renderBattle();
    return '';
  }
  function drawAtlas() {
    const canvas=$('#l6AtlasCanvas'); if(!canvas)return;
    const ctx=canvas.getContext('2d'); if(!ctx)return;
    const w=canvas.width,h=canvas.height,t=atlasPhase;
    ctx.clearRect(0,0,w,h);
    const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#08090c');bg.addColorStop(.52,'#111318');bg.addColorStop(1,'#07080b');
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    const halo=ctx.createRadialGradient(w*.5,h*.48,20,w*.5,h*.48,w*.72);halo.addColorStop(0,'rgba(235,239,247,.10)');halo.addColorStop(.65,'rgba(190,198,210,.035)');halo.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
    // Grid de placa electrónica en perspectiva.
    ctx.save();ctx.strokeStyle='rgba(220,226,236,.095)';ctx.lineWidth=1;
    for(let x=0;x<=w;x+=36){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let y=0;y<=h;y+=36){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    ctx.restore();
    const drawPath=(points,color='rgba(220,226,236,.42)',width=1.6,glow=9)=>{
      if(points.length<2)return;
      ctx.save();ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor=color;ctx.shadowBlur=glow;ctx.stroke();ctx.shadowBlur=0;
      ctx.strokeStyle='rgba(242,245,250,.48)';ctx.lineWidth=Math.max(.65,width*.36);ctx.stroke();ctx.restore();
      points.slice(1,-1).forEach(([x,y])=>{ctx.save();ctx.beginPath();ctx.arc(x,y,2.3,0,Math.PI*2);ctx.fillStyle='#9af2ff';ctx.shadowColor='#35dfff';ctx.shadowBlur=10;ctx.fill();ctx.restore();});
    };
    const pulse=(points,progress,color='#c5fbff')=>{
      if(points.length<2)return;
      const lengths=[];let total=0;
      for(let i=1;i<points.length;i++){const dx=points[i][0]-points[i-1][0],dy=points[i][1]-points[i-1][1],len=Math.hypot(dx,dy);lengths.push(len);total+=len;}
      if(!total)return;let distance=((progress%1)+1)%1*total,x=points[0][0],y=points[0][1];
      for(let i=0;i<lengths.length;i++){if(distance<=lengths[i]){const f=distance/lengths[i];x=points[i][0]+(points[i+1][0]-points[i][0])*f;y=points[i][1]+(points[i+1][1]-points[i][1])*f;break;}distance-=lengths[i];}
      ctx.save();ctx.beginPath();ctx.arc(x,y,3.2,0,Math.PI*2);ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=18;ctx.fill();ctx.beginPath();ctx.arc(x,y,7.5,0,Math.PI*2);ctx.strokeStyle='rgba(75,224,255,.32)';ctx.lineWidth=1;ctx.stroke();ctx.restore();
    };
    // Ramales decorativos: placa/circuito en los márgenes del atlas.
    const boardTraces=[
      [[0,72],[62,72],[62,108],[143,108],[143,142],[188,142]],
      [[w,80],[824,80],[824,118],[758,118],[758,154],[714,154]],
      [[0,h-76],[72,h-76],[72,h-124],[130,h-124],[130,h-154],[184,h-154]],
      [[w,h-70],[830,h-70],[830,h-112],[774,h-112],[774,h-146],[724,h-146]],
      [[w*.5,0],[w*.5,38],[w*.5+38,38],[w*.5+38,62]]
    ];
    boardTraces.forEach((p,i)=>{drawPath(p,'rgba(205,212,222,.24)',1.4,8);pulse(p,t*.13+i*.21,'#dfe3ea');});
    // Ejes XYZ: la perspectiva gira con el control del usuario.
    const origin=projectPoint({x:0,y:0,z:0},view.yaw,view.pitch,view.zoom,w,h);
    const axes=[['X',1,0,0,'#e0e4eb'],['Y',0,1,0,'#aab0ba'],['Z',0,0,1,'#707782']];
    axes.forEach(([label,x,y,z,color])=>{const p=projectPoint({x:x*180,y:y*180,z:z*180},view.yaw,view.pitch,view.zoom,w,h);drawPath([[origin.x,origin.y],[p.x,p.y]],color,1.3,8);ctx.save();ctx.fillStyle=color;ctx.font='bold 15px monospace';ctx.shadowColor=color;ctx.shadowBlur=9;ctx.fillText(label,p.x+8,p.y-8);ctx.restore();});
    const hasSavedNodes=(state.atlas.nodes||[]).length>0,nodes=hasSavedNodes?state.atlas.nodes:DEMO_NODES,edges=hasSavedNodes?state.atlas.edges:DEMO_EDGES,pos=new Map(nodes.map(n=>[n.id,projectPoint(n,view.yaw,view.pitch,view.zoom,w,h)]));
    // Cada conexión se dibuja como una pista de circuito con dos codos y un pulso animado.
    edges.forEach((e,i)=>{const a=pos.get(e.from),b=pos.get(e.to);if(!a||!b)return;const mx=a.x+(b.x-a.x)*.5,pts=[[a.x,a.y],[mx,a.y],[mx,b.y],[b.x,b.y]];drawPath(pts,'rgba(225,231,240,.76)',2.2,15);pulse(pts,t*.28+i*.31,'#f3f5f8');});
    nodes.forEach((n,i)=>{
      const p=pos.get(n.id),r=Math.max(5,Math.min(13,8*p.scale)),color=n.status==='confirmed'?'#f3f5f8':'#b4bac4',breath=.65+.25*Math.sin(t*2.4+i*1.2);
      ctx.save();ctx.beginPath();ctx.arc(p.x,p.y,r+7+breath*3,0,Math.PI*2);ctx.strokeStyle=n.status==='confirmed'?'rgba(244,246,250,.28)':'rgba(180,186,198,.23)';ctx.lineWidth=1.2;ctx.stroke();
      ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=20;ctx.fill();ctx.shadowBlur=0;ctx.lineWidth=1.5;ctx.strokeStyle='#dffaff';ctx.stroke();
      const label=n.name.slice(0,28),tw=ctx.measureText(label).width,tx=p.x+14,ty=p.y-12;ctx.fillStyle='rgba(3,12,22,.86)';ctx.fillRect(tx-5,ty-13,tw+12,21);ctx.strokeStyle='rgba(218,224,234,.42)';ctx.lineWidth=.8;ctx.strokeRect(tx-5,ty-13,tw+12,21);ctx.font='12px Manrope, sans-serif';ctx.fillStyle='#eef1f5';ctx.fillText(label,tx,ty+2);ctx.restore();
    });
    const empty=$('#l6AtlasEmpty');if(empty)empty.hidden=true;
    const notice=$('#l6AtlasSceneNotice');if(notice){notice.hidden=hasSavedNodes;notice.textContent=hasSavedNodes?'':'ESCENA DEMOSTRATIVA · LOS NODOS NO SE GUARDAN NI REPRESENTAN CANON';}
    const stats=buildAtlasGraph(nodes,edges),signature=[hasSavedNodes?'saved':'demo',stats.nodes,stats.edges,stats.layers.join(','),stats.unverified].join('|');
    if(signature!==atlasMetricsSignature){atlasMetricsSignature=signature;const metrics=$('#l6AtlasMetrics');if(metrics)metrics.innerHTML=`<div class="l6-metric"><span>${hasSavedNodes?'NODOS':'NODOS DEMO'}</span><b>${stats.nodes}</b></div><div class="l6-metric"><span>CONEXIONES</span><b>${stats.edges}</b></div><div class="l6-metric"><span>CAPAS</span><b>${stats.layers.length}</b></div><div class="l6-metric"><span>PENDIENTES</span><b>${hasSavedNodes?stats.unverified:'—'}</b></div>`;}
  }
  function startAtlasAnimation(){
    if(atlasAnimationFrame||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    const tick=now=>{
      if(view.page!=='atlas-studio'||document.hidden||$('#l6AtlasRecords')&&!$('#l6AtlasRecords').hidden){atlasAnimationFrame=0;return;}
      if(now-atlasLastPaint>=42){atlasPhase=now/1000;atlasLastPaint=now;drawAtlas();}
      atlasAnimationFrame=requestAnimationFrame(tick);
    };
    atlasAnimationFrame=requestAnimationFrame(tick);
  }
  function stopAtlasAnimation(){if(atlasAnimationFrame){cancelAnimationFrame(atlasAnimationFrame);atlasAnimationFrame=0;}}
  function drawEnergy(result) {
    const canvas=$('#l6EnergyChart');if(!canvas||!result)return;
    const ctx=canvas.getContext('2d');if(!ctx)return;const w=canvas.width,h=canvas.height,pad=48;
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#080b12';ctx.fillRect(0,0,w,h);
    const xs=result.samples.map(p=>p.x),ys=result.samples.map(p=>p.y),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys),yr=(ymax-ymin)||1;
    ctx.strokeStyle='rgba(150,170,190,.17)';ctx.lineWidth=1;for(let i=0;i<=5;i++){const y=pad+(h-pad*2)*i/5;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(w-pad,y);ctx.stroke();}
    ctx.strokeStyle='#d8bd87';ctx.lineWidth=3;ctx.beginPath();result.samples.forEach((p,i)=>{const x=pad+(p.x-xmin)/(xmax-xmin)*(w-pad*2),y=h-pad-(p.y-ymin)/yr*(h-pad*2);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();
    ctx.fillStyle='#b9c3d0';ctx.font='14px monospace';ctx.fillText(`${result.xUnit} → ${result.yUnit}`,pad,24);ctx.fillText(`mín ${format(ymin)} · máx ${format(ymax)}`,pad,h-12);
  }
  function setTab(prefix,tab) {
    document.querySelectorAll(`[data-l6-action="${prefix}-tab"]`).forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
    if(prefix==='atlas'){const map=$('#l6AtlasMap'),records=$('#l6AtlasRecords');if(map)map.hidden=tab!=='map';if(records)records.hidden=tab!=='records';renderAtlasRecords();if(tab==='map')startAtlasAnimation();else stopAtlasAnimation();}
    if(prefix==='energy'){const chain=$('#l6EnergyChain'),history=$('#l6EnergyHistory'),grid=$('.l6-energy-grid');if(grid)grid.hidden=tab!=='model';if(chain)chain.hidden=tab!=='chain';if(history)history.hidden=tab!=='history';if(tab==='chain')renderEnergyChain();if(tab==='history')renderEnergyHistory();}
    if(prefix==='battle'){const sequence=$('.l6-phase-builder'),map=$('#l6BattleMap'),archive=$('#l6BattleArchive'),select=$('.l6-battle-select');if(sequence)sequence.hidden=tab!=='sequence';if(map)map.hidden=tab!=='map';if(archive)archive.hidden=tab!=='archive';if(select)select.hidden=tab==='archive';if(tab==='map')renderBattleMap();}
  }
  function renderAtlasRecords(){
    const box=$('#l6AtlasRecords');if(!box)return;
    const nodes=state.atlas.nodes||[];
    box.innerHTML=`<div class="l6-panel-title"><div><span class="l6-label">REGISTRO DE COORDENADAS</span><h2>Nodos y relaciones</h2></div><button class="l6-btn primary" data-l6-action="atlas-add-open">＋ Nodo</button></div>
      <div class="l6-node-list">${nodes.map(n=>`<article class="l6-node-row"><div><b>${esc(n.name)}</b><small>${esc(n.layer)} · (${format(n.x)}, ${format(n.y)}, ${format(n.z)}) · ${n.status==='confirmed'?'Confirmado':'Propuesta'}</small><p>${esc(n.description||'Sin descripción')}</p></div><button class="l6-icon-btn" data-l6-action="atlas-remove" data-id="${esc(n.id)}">×</button></article>`).join('')||'<p class="l6-empty">No hay nodos. Añade el primero para construir el mapa.</p>'}</div>
      <div class="l6-relation-form"><b>Crear relación entre nodos</b><div class="l6-form-grid"><select id="l6EdgeFrom">${nodes.map(n=>`<option value="${esc(n.id)}">${esc(n.name)}</option>`).join('')}</select><select id="l6EdgeTo">${nodes.map(n=>`<option value="${esc(n.id)}">${esc(n.name)}</option>`).join('')}</select><button class="l6-btn ghost" data-l6-action="atlas-edge-add" ${nodes.length<2?'disabled':''}>Conectar</button></div><div class="l6-relation-list">${(state.atlas.edges||[]).map(e=>{const a=nodes.find(n=>n.id===e.from),b=nodes.find(n=>n.id===e.to);return a&&b?`<span>${esc(a.name)} ↔ ${esc(b.name)} <button data-l6-action="atlas-edge-remove" data-id="${esc(e.id)}">×</button></span>`:'';}).join('')}</div></div>`;
  }
  function currentEnergyConfig() {
    const preset=$('#l6EnergyPreset')?.value||'harmonic',presets=root.ArchiveEngines?.listSimulationPresets?.()||[],base=presets.find(p=>p.id===preset)||presets[0]||{};
    const get=(id,fallback)=>{const v=$(`#l6Energy${id}`)?.value;return v===''||v==null?fallback:Number(v);};
    return {modelPreset:preset,equation:$('#l6EnergyEquation')?.value||base.equation,a:get('A',base.a),b:get('B',base.b),c:get('C',base.c),d:get('D',base.d),xmin:get('Min',base.xmin),xmax:get('Max',base.xmax),steps:get('Steps',base.steps),xUnit:$('#l6EnergyXUnit')?.value||base.xUnit,yUnit:$('#l6EnergyYUnit')?.value||base.yUnit};
  }
  function runEnergy(addToChain=false) {
    const engine=root.ArchiveEngines;if(!engine?.simulateModel)throw new Error('El motor matemático no está disponible.');
    const config=currentEnergyConfig(),result=engine.simulateModel(config);
    const item={id:uid('run'),name:$('#l6EnergyName')?.value||'Experimento',createdAt:new Date().toISOString(),config,result};
    state.energy.runs.unshift(item);state.energy.runs=state.energy.runs.slice(0,20);
    if(addToChain){const transfer=$('#l6EnergyTransfer')?.value||'none';const previous=state.energy.chain.at(-1);if(previous&&transfer!=='none'){config[transfer]=previous.result.summary.last.y;item.config={...config};item.result=engine.simulateModel(config);}state.energy.chain.push(item);state.energy.chain=state.energy.chain.slice(-12);}
    save();drawEnergy(item.result);renderEnergyMetrics(item);$('#l6EnergyNotice').textContent=`${item.name} · ${item.result.samples.length} muestras · ${item.result.modelLimits}`;return item;
  }
  function renderEnergyMetrics(item){
    const s=item.result.summary,box=$('#l6EnergyMetrics');if(!box)return;
    box.innerHTML=[['MÍNIMO',format(s.min)],['MÁXIMO',format(s.max)],['PROMEDIO',format(s.mean)],['INTEGRAL',format(s.integral)],['MUESTRAS',s.count],['CRUCES POR CERO',s.zeroCrossings]].map(([a,b])=>`<div class="l6-metric"><span>${a}</span><b>${b}</b></div>`).join('');
  }
  function renderEnergyChain(){
    const box=$('#l6EnergyChain');if(!box)return;
    box.innerHTML=`<div class="l6-panel-title"><div><span class="l6-label">SECUENCIA DE EJECUCIONES</span><h2>Cadena experimental</h2></div><button class="l6-btn ghost" data-l6-action="energy-chain-clear">Vaciar cadena</button></div><p class="l6-caution">Cada paso conserva su configuración y resultado. Si activaste transferencia, el último valor Y del paso anterior se asignó al parámetro elegido en el siguiente.</p>${state.energy.chain.map((r,i)=>`<article class="l6-chain-row"><span>${String(i+1).padStart(2,'0')}</span><div><b>${esc(r.name)}</b><small>${esc(r.result.label)} · ${esc(r.result.equation)} · final Y ${format(r.result.summary.last.y)}</small></div></article>`).join('')||'<p class="l6-empty">La cadena está vacía. Configura un modelo y pulsa “Añadir paso a la cadena”.</p>'}`;
  }
  function renderEnergyHistory(){
    const box=$('#l6EnergyHistory');if(!box)return;
    box.innerHTML=`<div class="l6-panel-title"><div><span class="l6-label">REGISTRO DE EJECUCIONES</span><h2>Historial de ejecuciones</h2></div><button class="l6-btn ghost" data-l6-action="energy-history-clear">Borrar historial</button></div>${state.energy.runs.map(r=>`<article class="l6-chain-row"><span>∿</span><div><b>${esc(r.name)}</b><small>${new Date(r.createdAt).toLocaleString('es-CO')} · ${esc(r.result.label)} · ${r.result.samples.length} muestras</small></div><button class="l6-btn small ghost" data-l6-action="energy-replay" data-id="${esc(r.id)}">Ver</button></article>`).join('')||'<p class="l6-empty">Todavía no hay ejecuciones guardadas.</p>'}`;
  }
  function renderBattleMap(){
    const box=$('#l6BattleMapContent');if(!box)return;
    const r=state.battles.records.find(x=>x.id===state.battles.activeId);
    if(!r){box.innerHTML='<p class="l6-empty">Selecciona un enfrentamiento.</p>';return;}
    const phases=sortPhases(r.phases);
    box.innerHTML=`<div class="l6-presence-map">${phases.map(p=>`<section><b>FASE ${p.order} · ${esc(p.title)}</b><div>${p.participants.split(',').map(x=>`<span>${esc(x.trim())}</span>`).join('')}</div><small>${p.status==='confirmed'?'Documentada':'Pendiente de confirmar'}</small></section>`).join('')||'<p class="l6-empty">Añade fases para visualizar la presencia de participantes.</p>'}</div>`;
  }
  function afterRender(page){
    view.page=page;
    if(page!=='atlas-studio')stopAtlasAnimation();
    if(page==='atlas-studio'){drawAtlas();renderAtlasRecords();setTab('atlas','map');startAtlasAnimation();}
    if(page==='energy-studio'){
      const presets=root.ArchiveEngines?.listSimulationPresets?.()||[],select=$('#l6EnergyPreset');
      if(select){select.value='harmonic';select.addEventListener('change',()=>{const p=presets.find(x=>x.id===select.value);if(!p)return;$('#l6EnergyEquation').value=p.equation;for(const k of ['a','b','c','d'])$(`#l6Energy${k.toUpperCase()}`).value=p[k];$('#l6EnergyMin').value=p.xmin;$('#l6EnergyMax').value=p.xmax;$('#l6EnergySteps').value=p.steps;$('#l6EnergyXUnit').value=p.xUnit;$('#l6EnergyYUnit').value=p.yUnit;});}
      if(state.energy.runs[0]){drawEnergy(state.energy.runs[0].result);renderEnergyMetrics(state.energy.runs[0]);}
      setTab('energy','model');
    }
    if(page==='battle-studio'){if(!state.battles.activeId&&state.battles.records[0])state.battles.activeId=state.battles.records[0].id;setTab('battle','sequence');}
  }
  function exportAtlas(){download('AURION_atlas_espacial.json',JSON.stringify({format:'aurion-atlas-v1',generatedAt:new Date().toISOString(),...state.atlas},null,2));}
  function exportEnergy(){download('AURION_experimentos_energeticos.json',JSON.stringify({format:'aurion-energy-lab-v1',generatedAt:new Date().toISOString(),...state.energy},null,2));}
  function exportBattle(){const r=state.battles.records.find(x=>x.id===state.battles.activeId);if(!r)throw new Error('Selecciona un expediente antes de exportar.');download('AURION_reconstruccion_'+r.id+'.json',JSON.stringify(r,null,2));}
  function handleClick(e){
    const b=e.target.closest('[data-l6-action]');if(!b)return;
    const a=b.dataset.l6Action;
    try{
      if(a==='atlas-tab')setTab('atlas',b.dataset.tab);
      if(a==='atlas-add-open')$('#l6AtlasDialog')?.showModal();
      if(a==='atlas-export')exportAtlas();
      if(a==='atlas-rotate'){view.yaw+=(b.dataset.dir==='left'?.16:-.16);drawAtlas();}
      if(a==='atlas-zoom'){view.zoom=Math.max(.25,Math.min(3,view.zoom+(b.dataset.dir==='in'?.15:-.15)));drawAtlas();}
      if(a==='atlas-reset'){view.yaw=.55;view.pitch=.32;view.zoom=1;drawAtlas();}
      if(a==='atlas-remove'){state.atlas.nodes=state.atlas.nodes.filter(n=>n.id!==b.dataset.id);state.atlas.edges=state.atlas.edges.filter(x=>x.from!==b.dataset.id&&x.to!==b.dataset.id);save();drawAtlas();renderAtlasRecords();}
      if(a==='atlas-edge-add'){const r=validateAtlasEdge($('#l6EdgeFrom').value,$('#l6EdgeTo').value,state.atlas.nodes);if(!r.valid)throw new Error(r.error);state.atlas.edges.push(r.edge);save();drawAtlas();renderAtlasRecords();}
      if(a==='atlas-edge-remove'){state.atlas.edges=state.atlas.edges.filter(x=>x.id!==b.dataset.id);save();drawAtlas();renderAtlasRecords();}
      if(a==='energy-tab')setTab('energy',b.dataset.tab);
      if(a==='energy-run'){const r=runEnergy(false);notify('Modelo ejecutado',`${r.result.samples.length} muestras calculadas localmente.`);}
      if(a==='energy-chain-add'){const r=runEnergy(true);notify('Paso añadido',`La cadena contiene ${state.energy.chain.length} pasos.`);}
      if(a==='energy-chain-clear'){state.energy.chain=[];save();renderEnergyChain();}
      if(a==='energy-history-clear'){state.energy.runs=[];save();renderEnergyHistory();}
      if(a==='energy-replay'){const r=state.energy.runs.find(x=>x.id===b.dataset.id);if(r){drawEnergy(r.result);renderEnergyMetrics(r);$('#l6EnergyNotice').textContent=`Revisión histórica · ${r.name}`;setTab('energy','model');}}
      if(a==='energy-export')exportEnergy();
      if(a==='battle-tab')setTab('battle',b.dataset.tab);
      if(a==='battle-create-open')$('#l6BattleDialog')?.showModal();
      if(a==='battle-export')exportBattle();
      if(a==='battle-select'){state.battles.activeId=b.dataset.id;save();if($('#l6BattleSelect'))$('#l6BattleSelect').value=b.dataset.id;setTab('battle','sequence');renderBattleActive();}
      if(a==='battle-remove-phase'){const r=state.battles.records.find(x=>x.id===state.battles.activeId);if(r){r.phases=r.phases.filter(p=>p.id!==b.dataset.id);r.updatedAt=new Date().toISOString();save();renderBattleActive();}}
      if(a==='battle-delete'){state.battles.records=state.battles.records.filter(x=>x.id!==b.dataset.id);if(state.battles.activeId===b.dataset.id)state.battles.activeId=state.battles.records[0]?.id||null;save();$('#l6BattleArchive').innerHTML=renderBattleArchive();}
    }catch(err){notify('No se pudo completar la acción',err.message||'Error inesperado.');}
  }
  function renderBattleActive(){
    const r=state.battles.records.find(x=>x.id===state.battles.activeId);if(!r)return;
    const select=$('#l6BattleSelect');if(select)select.value=r.id;
    const box=$('#l6BattlePhases');if(box)box.innerHTML=renderPhases(r);
    const status=$('.l6-record-state');if(status){const s=summarizeBattle(r);status.innerHTML=`<b>${esc(r.title)}</b><span class="l6-state-pill">PROPUESTA · NO CANÓNICA</span><small>${s.phases} fases · ${s.documented} documentadas</small>`;}
  }
  if (typeof document !== 'undefined') {
  document.addEventListener('click',handleClick);
  document.addEventListener('submit',e=>{
    if(e.target.id==='l6AtlasForm'){e.preventDefault();const f=new FormData(e.target),r=validateAtlasNode(Object.fromEntries(f.entries()),state.atlas.nodes);if(!r.valid){notify('Revisa las coordenadas',r.error);return;}state.atlas.nodes.push(r.node);save();e.target.closest('dialog')?.close();e.target.reset();drawAtlas();renderAtlasRecords();notify('Nodo registrado','Se guardó en este atlas.');}
    if(e.target.id==='l6BattleForm'){e.preventDefault();const f=new FormData(e.target),r=createBattleRecord(Object.fromEntries(f.entries()));if(!r.valid){notify('No se creó el expediente',r.error);return;}state.battles.records.unshift(r.record);state.battles.activeId=r.record.id;save();e.target.closest('dialog')?.close();document.querySelector('[data-page="battle-studio"]')?.click();}
    if(e.target.id==='l6PhaseForm'){e.preventDefault();const active=state.battles.records.find(x=>x.id===state.battles.activeId);if(!active){notify('Falta un expediente','Crea o selecciona un enfrentamiento.');return;}const f=new FormData(e.target),r=validateBattlePhase(Object.fromEntries(f.entries()));if(!r.valid){notify('Fase incompleta',r.error);return;}if(active.phases.some(p=>p.order===r.phase.order)){notify('Orden duplicado','Utiliza un número de fase diferente.');return;}active.phases.push(r.phase);active.updatedAt=new Date().toISOString();save();e.target.reset();e.target.elements.order.value=active.phases.length+1;renderBattleActive();notify('Fase añadida','La fase quedó guardada en el expediente local.');}
  });
  document.addEventListener('change',e=>{
    if(e.target.id==='l6BattleSelect'){state.battles.activeId=e.target.value||null;save();renderBattleActive();}
  });
  document.addEventListener('pointerdown',e=>{if(e.target.id==='l6AtlasCanvas'){view.drag={x:e.clientX,y:e.clientY};e.target.setPointerCapture?.(e.pointerId);}});
  document.addEventListener('pointermove',e=>{if(view.drag&&e.target.id==='l6AtlasCanvas'){view.yaw+=(e.clientX-view.drag.x)*.008;view.pitch=Math.max(-1.35,Math.min(1.35,view.pitch+(e.clientY-view.drag.y)*.008));view.drag={x:e.clientX,y:e.clientY};drawAtlas();}});
  document.addEventListener('pointerup',e=>{if(e.target.id==='l6AtlasCanvas')view.drag=null;});
  document.addEventListener('wheel',e=>{if(e.target.id==='l6AtlasCanvas'){view.zoom=Math.max(.25,Math.min(3,view.zoom-e.deltaY*.001));drawAtlas();}},{passive:true});
  }
  const api={render,afterRender,validateAtlasNode,validateAtlasEdge,projectPoint,buildAtlasGraph,validateBattlePhase,sortPhases,createBattleRecord,summarizeBattle,getState:()=>JSON.parse(JSON.stringify(state))};
  root.AurionLot06=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();