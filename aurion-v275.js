/* AURION V2.7.5 · Red de conocimiento, cronología y cosmología interactiva. */
(() => {
  'use strict';
  const D = window.ARCHIVE_DATA || {books:[],docs:[],characters:[],powers:[],timeline:[]};
  const $ = (s, root=document) => root.querySelector(s);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const slug = value => norm(value).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

  function collectNodes() {
    const nodes=[];
    const add=(n)=>{if(n?.title&&!nodes.some(x=>x.id===n.id||(x.type===n.type&&norm(x.title)===norm(n.title))))nodes.push(n);};
    D.books.filter(x=>!x.__archived).forEach(b=>add({id:b.id,type:'Libro',title:`Libro ${b.number} · ${b.name}`,detail:b.subtitle||'Volumen documental.',status:'Índice',target:`book:${b.id}`,bookNumber:b.number}));
    D.books.filter(x=>!x.__archived).forEach(b=>b.chapters.filter(c=>!c.__archived).forEach(c=>add({id:c.id,type:'Capítulo',title:c.title,detail:`Libro ${b.number} · ${b.name}. ${c.brief||''}`,status:c.status,target:`chapter:${c.id}`,bookNumber:b.number,bookId:b.id})));
    D.characters.filter(x=>!x.__archived).forEach(c=>add({id:`character:${c.id}`,type:'Personaje',title:c.name,detail:[c.role,c.description,(c.relations||[]).join(' · '),(c.facts||[]).join(' · ')].filter(Boolean).join(' — '),status:c.status,target:`character:${c.id}`}));
    D.powers.filter(x=>!x.__archived).forEach(p=>add({id:`power:${slug(p.name)}`,type:'Habilidad',title:p.name,detail:`${p.type||'Habilidad'} · ${p.detail||''}`,status:p.status,target:'abilities'}));
    D.timeline.filter(x=>!x.__archived).forEach((e,i)=>add({id:`event:${i}`,type:'Acontecimiento',title:e.label,detail:`${e.period||'Periodo no definido'} · ${e.note||''}`,status:e.status,target:'timeline'}));
    const concepts=[
      ['concept:fragment','Fragmento del Equilibrio','Creado por la convergencia de las siete fuerzas divinas; no constituye un octavo dios.','Confirmado','book:book-2'],
      ['concept:kinko','均衡ノ災厄 — Kinkō no Saiyaku','Conciencia vinculada al sistema del equilibrio.','Confirmado','fragment'],
      ['concept:seven','Los siete dioses primordiales','Fuerzas identificadas por sus conceptos: espacio, tiempo, justicia, caos, vida, muerte y conocimiento.','Confirmado','book:book-1'],
      ['concept:domain','Reino Celestial del Crepúsculo y el Equilibrio','Denominación del dominio de Kyokkōshin.','Confirmado','book:book-7'],
      ['concept:void','Vacío absoluto','Fuera del universo conocido existe un vacío absoluto.','Confirmado','book:book-1'],
    ];
    concepts.forEach(([id,title,detail,status,target])=>add({id,type:'Concepto',title,detail,status,target}));
    const typeMap={weapon:['Arma','arsenal'],battle:['Enfrentamiento','battles'],cosmology:['Registro cosmológico','cosmos'],fragment:['Registro del Fragmento','fragment'],organization:['Organización','organizations'],energy:['Registro energético','laboratory'],classified:['Archivo clasificado','classified'],body_region:['Región anatómica','body-atlas']};
    Object.entries(typeMap).forEach(([type,[label,target]])=>{
      (window.ArchiveUniversal?.displayItems?.(type)||[]).forEach(r=>add({id:`record:${r.id||slug(r.title)}`,type:label,title:r.title||r.name,detail:r.content||r.payload?.description||'',status:r.status||'Pendiente',target}));
    });
    (window.ArchiveKnowledge?.buildIndex?.()||[]).forEach(r=>add({id:`knowledge:${r.id}`,type:r.type||'Expediente',title:r.title,detail:r.description||r.source||'',status:r.status||'Pendiente',target:r.target||'knowledge-hub'}));
    return nodes;
  }
  function characterAliasesFor(character){
    const aliases=[character?.name,character?.id].filter(Boolean);
    if(character?.id==='kinko')aliases.push('Kinko','Kinkō no Saiyaku','Kinkō');
    return [...new Set(aliases)];
  }
  function graphEdges(nodes) {
    const byId=new Map(nodes.map((n,i)=>[n.id,i])),edges=[];
    const add=(a,b,kind='índice')=>{const x=byId.get(a),y=byId.get(b);if(x!==undefined&&y!==undefined&&x!==y&&!edges.some(e=>e.a===Math.min(x,y)&&e.b===Math.max(x,y)))edges.push({a:Math.min(x,y),b:Math.max(x,y),kind});};
    D.books.filter(b=>!b.__archived).forEach(b=>b.chapters.filter(c=>!c.__archived).forEach(c=>add(b.id,c.id,'capítulo del libro')));
    const characterAliases=new Map();
    D.characters.forEach(c=>characterAliasesFor(c).forEach(alias=>characterAliases.set(norm(alias),c)));
    D.characters.forEach(c=>(c.relations||[]).forEach(name=>{const other=characterAliases.get(norm(name));if(other)add(`character:${c.id}`,`character:${other.id}`,'relación registrada');}));
    D.timeline.filter(event=>!event.__archived).forEach((event,i)=>D.characters.forEach(c=>{const hay=norm(`${event.label} ${event.note}`);if(characterAliasesFor(c).some(alias=>hay.includes(norm(alias))))add(`event:${i}`,`character:${c.id}`,'mención en el acontecimiento');}));
    add('concept:seven','concept:fragment','derivación');add('concept:fragment','concept:kinko','vínculo de origen');add('concept:domain','character:kyokkoshin','técnica asociada');
    add('concept:seven','character:sol','creación registrada');add('concept:fragment','character:kyokkoshin','portador confirmado');add('concept:fragment','character:dream-catcher','tercera portadora');add('concept:fragment','character:kinko','entidad creada junto al Fragmento');
    const aliases=new Map();nodes.forEach(n=>{aliases.set(String(n.id),String(n.id));const raw=String(n.id).replace(/^(character|power|event|record|concept|knowledge):/,'');aliases.set(raw,String(n.id));});
    (window.ArchiveKnowledge?.getRelations?.()||[]).filter(r=>!r.deletedAt).forEach(r=>{const a=aliases.get(String(r.from)),b=aliases.get(String(r.to));if(a&&b)add(a,b,r.kind||'relación registrada');});
    return edges;
  }
  const networkState={query:'',type:'all',selected:null};
  function filteredNodes() {
    const nodes=collectNodes(),q=norm(networkState.query);
    return nodes.filter(n=>(networkState.type==='all'||n.type===networkState.type)&&(!q||norm(`${n.title} ${n.type} ${n.detail} ${n.status}`).includes(q)));
  }
  function balancedNodes(nodes) {
    if(networkState.query||networkState.type!=='all')return nodes.slice(0,46);
    const quotas={'Libro':8,'Capítulo':7,'Personaje':8,'Habilidad':7,'Acontecimiento':6,'Concepto':6};
    const out=[];Object.entries(quotas).forEach(([type,count])=>out.push(...nodes.filter(n=>n.type===type).slice(0,count)));
    return out.slice(0,46);
  }
  function nodeColor(type) {return ({'Libro':'#b9c5d2','Capítulo':'#8292a3','Personaje':'#c9b47a','Habilidad':'#9abda9','Acontecimiento':'#a7a1c5','Concepto':'#d8d8d8','Arma':'#b7a08b'})[type]||'#a9b3be';}
  function nodeOpen(node) { if(!node?.target)return; window.ArchiveApp?.navigate?.(node.target); }
  function networkSvg(nodes,edges) {
    const W=980,H=570,cx=W/2,cy=H/2,points=nodes.map((n,i)=>{const ring=i<10?0:i<24?1:i<38?2:3,ringCount=[Math.min(nodes.length,10),Math.max(1,Math.min(nodes.length-10,14)),Math.max(1,Math.min(nodes.length-24,14)),Math.max(1,nodes.length-38)][ring];const inRing=i-[0,10,24,38][ring];const angle=(inRing/Math.max(1,ringCount))*Math.PI*2+(ring*.2)-Math.PI/2;const radius=[0,120,210,280][ring];return {x:cx+Math.cos(angle)*radius,y:cy+Math.sin(angle)*radius*.66};});
    const lines=edges.map(e=>{const a=nodes[e.a],b=nodes[e.b];if(!a||!b)return '';const p=points[e.a],q=points[e.b];return `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" class="v275-edge"><title>${esc(e.kind||'relación documental')}</title></line>`;}).join('');
    const dots=nodes.map((n,i)=>{const p=points[i],c=nodeColor(n.type);return `<g class="v275-node" tabindex="0" role="button" aria-label="Abrir ${esc(n.title)}" data-v275-node="${i}"><circle cx="${p.x}" cy="${p.y}" r="${n.type==='Concepto'?8:6.2}" fill="${c}"/><circle cx="${p.x}" cy="${p.y}" r="13" class="v275-node-halo"/><text x="${p.x}" y="${p.y+21}" text-anchor="middle">${esc(n.title.length>23?n.title.slice(0,21)+'…':n.title)}</text><title>${esc(n.title)} · ${esc(n.type)}</title></g>`;}).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafo interactivo de libros, capítulos, personajes, habilidades, acontecimientos y conceptos"><defs><radialGradient id="v275GraphGlow"><stop offset="0" stop-color="#c9b47a" stop-opacity=".18"/><stop offset="1" stop-color="#c9b47a" stop-opacity="0"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="155" fill="url(#v275GraphGlow)"/><ellipse cx="${cx}" cy="${cy}" rx="132" ry="85" class="v275-orbit"/><ellipse cx="${cx}" cy="${cy}" rx="230" ry="150" class="v275-orbit"/><ellipse cx="${cx}" cy="${cy}" rx="315" ry="205" class="v275-orbit faint"/><g>${lines}</g><g><circle cx="${cx}" cy="${cy}" r="27" class="v275-hub"/><text x="${cx}" y="${cy+4}" class="v275-hub-label" text-anchor="middle">A</text></g><g>${dots}</g></svg>`;
  }
  function renderNetworkView() {
    const matches=filteredNodes(),visual=balancedNodes(matches),edges=graphEdges(visual),host=$('#v275NetworkWorkspace');if(!host)return;
    const categories=[...new Set(['Libro','Capítulo','Personaje','Habilidad','Acontecimiento','Concepto','Arma','Enfrentamiento','Registro cosmológico','Registro del Fragmento','Organización','Registro energético','Archivo clasificado','Región anatómica',...matches.map(n=>n.type)])].sort((a,b)=>a.localeCompare(b,'es'));
    const counts={};matches.forEach(n=>counts[n.type]=(counts[n.type]||0)+1);
    host.innerHTML=`<div class="v275-network-toolbar"><label class="v275-search"><span>⌕</span><input id="v275NetworkQuery" value="${esc(networkState.query)}" placeholder="Buscar personaje, técnica, capítulo, evento o concepto…" aria-label="Buscar conexiones"></label><select id="v275NetworkType" aria-label="Filtrar por tipo"><option value="all">Todos los tipos</option>${categories.map(t=>`<option value="${esc(t)}" ${networkState.type===t?'selected':''}>${esc(t)}</option>`).join('')}</select><span class="v275-match-count">${matches.length} nodos</span></div>
      <div class="v275-network-layout"><div class="v275-network-visual"><div class="v275-graph-head"><span>MAPA DE RELACIONES · VISTA VECTORIAL</span><span>${visual.length} / ${matches.length} EN LA VISTA</span></div><div class="v275-graph-svg">${visual.length?networkSvg(visual,edges):'<div class="empty-state">No hay nodos para los filtros seleccionados.</div>'}</div><div class="v275-graph-legend">${Object.entries(counts).map(([k,v])=>`<span><i style="--dot:${nodeColor(k)}"></i>${esc(k)} <b>${v}</b></span>`).join('')}</div></div><aside class="v275-network-inspector" id="v275NetworkInspector"><span class="v275-kicker">EXPEDIENTE CONECTADO</span><h3>Selecciona un nodo</h3><p>El panel mostrará su descripción, estado documental y acceso al expediente original.</p><div class="v275-inspector-foot">Las conexiones creadas a partir de menciones se identifican como referencias de índice, no como nuevas relaciones canónicas.</div></aside></div>
      <div class="v275-network-list-head"><div><span class="v275-kicker">ÍNDICE COMPLETO DE NODOS</span><h3>Resultados conectables</h3></div><span>${matches.length} registros coincidentes</span></div><div class="v275-network-results" id="v275NetworkResults">${matches.map((n,i)=>`<button class="v275-result" data-v275-result="${i}"><i style="--dot:${nodeColor(n.type)}"></i><span><b>${esc(n.title)}</b><small>${esc(n.type)} · ${esc(n.status||'Sin estado')}</small></span><em>↗</em></button>`).join('')||'<div class="empty-state">No se encontraron registros con esos términos.</div>'}</div><p class="v275-note">La red reúne relaciones explícitas registradas y conexiones de índice por capítulo, tema o mención. Una conexión visual no modifica ni amplía el canon.</p>`;
    host.dataset.nodeIds=JSON.stringify(matches.map(n=>n.id));
    host._v275Nodes=matches;host._v275Visual=visual;
    if(networkState.selected){const n=matches.find(x=>x.id===networkState.selected);if(n)showNetworkInspector(n);}
  }
  function showNetworkInspector(node) {
    networkState.selected=node.id;const box=$('#v275NetworkInspector');if(!box)return;
    box.innerHTML=`<span class="v275-kicker">${esc(node.type.toUpperCase())} · EXPEDIENTE</span><h3>${esc(node.title)}</h3><p>${esc(node.detail||'No hay descripción complementaria en el índice.')}</p><div class="v275-inspector-status"><span>ESTADO</span><b>${esc(node.status||'Pendiente de clasificación')}</b></div><button class="btn primary" type="button" data-v275-open="${esc(node.target||'')}">Abrir expediente ↗</button><div class="v275-inspector-foot">ID de índice: ${esc(node.id)}</div>`;
  }
  function enhanceNetwork() {
    const panel=$('.graph-panel'),access=$('.graph-access-list');if(!panel)return;
    panel.innerHTML=`<div id="v275NetworkWorkspace"></div>`;if(access)access.remove();renderNetworkView();
  }

  const COSMOS={
    origin:{title:'Origen de la existencia',status:'Confirmado',text:'Los siete dioses primordiales combinaron voluntariamente sus poderes. La explosión resultante dio origen al universo, la materia y la existencia.'},
    seven:{title:'Los siete dioses primordiales',status:'Confirmado',text:'Son fuerzas independientes identificadas por sus conceptos: espacio, tiempo, justicia, caos, vida, muerte y conocimiento. No tienen nombres propios establecidos.'},
    universe:{title:'Universo conocido',status:'Confirmado',text:'El universo conocido surgió de la combinación de poderes de los siete dioses. La cartografía es conceptual y no representa distancias ni escalas físicas.'},
    matter:{title:'Materia y existencia',status:'Confirmado',text:'La materia y la existencia aparecieron a partir del acontecimiento cosmogónico originario.'},
    dimensions:{title:'Dimensiones',status:'Pendiente',text:'El canon contempla dimensiones, pero sus nombres, cantidad, estructura y relaciones todavía requieren documentación.'},
    entities:{title:'Entidades y fuerzas',status:'En desarrollo',text:'Los expedientes de entidades se consultan por separado. La ubicación espacial de cada entidad no se presupone en este mapa.'},
    void:{title:'Vacío absoluto',status:'Confirmado',text:'Fuera del universo conocido existe un vacío absoluto. No se le atribuyen aquí regiones, habitantes o propiedades adicionales.'},
    structures:{title:'Estructuras cosmológicas',status:'Pendiente',text:'La organización completa de las estructuras cosmológicas todavía no está definida. Este espacio permanece abierto a futuras precisiones canónicas.'},
    regions:{title:'Regiones del universo',status:'Pendiente',text:'No hay un catálogo confirmado de regiones, sectores o divisiones del universo conocido. Este nodo sirve como índice pendiente y no asigna nombres ni ubicaciones ficticias.'}
  };
  function renderCosmosExplorer(){
    const links=[['origin','seven'],['seven','universe'],['origin','matter'],['universe','dimensions'],['universe','regions'],['universe','entities'],['universe','void'],['universe','structures']];
    const positions={origin:[50,12],seven:[50,34],universe:[50,58],matter:[19,59],dimensions:[81,43],regions:[19,38],entities:[81,73],void:[50,89],structures:[19,82]};
    const lines=links.map(([a,b])=>{const p=positions[a],q=positions[b];return `<line x1="${p[0]}%" y1="${p[1]}%" x2="${q[0]}%" y2="${q[1]}%"/>`;}).join('');
    return `<section class="panel v275-cosmos-suite"><div class="v275-module-heading"><div><span class="v275-kicker">COSMOLOGÍA · MAPA DE RELACIONES</span><h2>Cartografía de la existencia</h2><p>Explora el origen, las fuerzas primordiales, el universo conocido y los conceptos todavía pendientes.</p></div><span class="v275-counter">09 NODOS</span></div><div class="v275-cosmos-layout"><div class="v275-cosmos-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${Object.entries(positions).map(([key,[x,y]])=>`<button type="button" class="v275-cosmos-node ${key==='universe'?'is-core':''}" style="--x:${x}%;--y:${y}%" data-v275-cosmos="${key}"><i></i><span>${esc(COSMOS[key].title)}</span><small>${esc(COSMOS[key].status)}</small></button>`).join('')}<span class="v275-cosmos-caption">DIAGRAMA CONCEPTUAL · SIN ESCALA FÍSICA</span></div><aside class="v275-cosmos-detail" id="v275CosmosDetail"><span class="v275-kicker">FICHA COSMOLÓGICA</span><h3>Selecciona una estructura</h3><p>El panel describe únicamente lo establecido o señala lo que sigue sin definirse.</p><div class="v275-inspector-foot">Los nodos no implican jerarquías de poder ni distancias espaciales.</div></aside></div><div class="v275-cosmos-principles"><span>ESPACIO</span><span>TIEMPO</span><span>JUSTICIA</span><span>CAOS</span><span>VIDA</span><span>MUERTE</span><span>CONOCIMIENTO</span></div></section>`;
  }
  function enhanceCosmos(){
    const old=$('.atlas-view');if(!old||$('#v275Cosmos'))return;old.classList.add('v275-legacy-cosmos');old.nextElementSibling?.classList.add('v275-legacy-cosmos-heading');old.nextElementSibling?.nextElementSibling?.classList.add('v275-legacy-cosmos-grid');old.insertAdjacentHTML('afterend',renderCosmosExplorer());
  }
  function showCosmos(key){const item=COSMOS[key];if(!item)return;const host=$('#v275CosmosDetail');if(!host)return;host.innerHTML=`<span class="v275-kicker">FICHA COSMOLÓGICA</span><h3>${esc(item.title)}</h3><span class="v275-status ${item.status==='Confirmado'?'is-confirmed':'is-pending'}">${esc(item.status)}</span><p>${esc(item.text)}</p><div class="v275-inspector-foot">Registro consultado en la cartografía conceptual del Archivo.</div>`;document.querySelectorAll('[data-v275-cosmos]').forEach(b=>b.classList.toggle('active',b.dataset.v275Cosmos===key));}

  function categoryForEvent(event){
    const text=norm(`${event.title} ${event.period} ${event.note}`);
    if(/dios|universo|existencia|origen|fragmento|creacion/.test(text))return 'Cosmología';
    if(/nacimiento|infancia|entrenamiento|encuentro|edad|fallecimiento|muerte|vida/.test(text))return 'Biografía';
    if(/poder|despertar|adaptacion|dominio|sobrecarga|ascending|energia/.test(text))return 'Poderes';
    if(/conflicto|batalla|oblivion|enfrentamiento|combate|derrota/.test(text))return 'Conflictos';
    if(/sellado|desenlace|reencarnacion|legado|final/.test(text))return 'Desenlace';
    return 'General';
  }
  function timelineRows(){
    const withMentions=row=>({...row,relatedCharacters:D.characters.filter(c=>{const hay=norm(`${row.title} ${row.note}`);return characterAliasesFor(c).some(alias=>hay.includes(norm(alias)));}).map(c=>({name:c.name,target:`character:${c.id}`}))});
    const rows=D.timeline.filter(x=>!x.__archived).map((x,i)=>withMentions({id:`canon-${i}`,title:x.label,period:x.period||'Periodo no establecido',note:x.note||'',status:x.status||'Referencia',source:'Cronología de referencia',category:categoryForEvent({title:x.label,period:x.period,note:x.note}),order:i}));
    const state=window.AurionAdvanced?.getState?.();
    (state?.timelineEvents||[]).forEach((x,i)=>rows.push(withMentions({id:x.id||`local-${i}`,title:x.title||'Acontecimiento adicional',period:x.periodLabel||x.period||'Periodo no establecido',note:x.notes||x.note||'',status:x.status||'Pendiente',source:'Registro adicional',category:categoryForEvent({title:x.title,period:x.periodLabel,note:x.notes}),order:rows.length})));
    (window.ArchiveUniversal?.displayItems?.('event')||[]).forEach((x,i)=>{if(rows.some(r=>norm(r.title)===norm(x.title)))return;rows.push(withMentions({id:x.id||`record-${i}`,title:x.title,period:x.payload?.period||'Periodo no establecido',note:x.content||x.payload?.description||'',status:x.status||'Pendiente',source:'Expediente universal',category:categoryForEvent({title:x.title,note:x.content}),order:rows.length}));});
    return rows;
  }
  const timelineState={query:'',category:'all',status:'all',order:'source'};
  function enhanceTimeline(){
    const host=$('.timeline');if(!host||$('#v275Timeline'))return;const rows=timelineRows();
    const shell=document.createElement('section');shell.className='panel v275-timeline-suite';shell.id='v275Timeline';shell.innerHTML=`<div class="v275-module-heading"><div><span class="v275-kicker">REGISTRO TEMPORAL · FILTRO DOCUMENTAL</span><h2>Explorador cronológico</h2><p>Busca hitos y filtra por tema o estado. Se conserva el orden documental y no se convierten periodos relativos en fechas exactas.</p></div><span class="v275-counter">${rows.length} HITOS</span></div><div class="v275-timeline-filters"><input id="v275TimelineQuery" placeholder="Buscar acontecimiento, personaje o periodo…" aria-label="Buscar en cronología"><select id="v275TimelineCategory"><option value="all">Todas las categorías</option>${['Cosmología','Biografía','Poderes','Conflictos','Desenlace','General'].map(x=>`<option>${x}</option>`).join('')}</select><select id="v275TimelineStatus"><option value="all">Todos los estados</option>${[...new Set(['Confirmado','Pendiente','Interpretativo','Propuesta',...rows.map(x=>x.status).filter(Boolean)])].sort((a,b)=>a.localeCompare(b,'es')).map(x=>`<option>${esc(x)}</option>`).join('')}</select><select id="v275TimelineOrder"><option value="source">Orden documental</option><option value="reverse">Orden inverso</option></select></div><div class="v275-timeline-meta"><span id="v275TimelineCount">${rows.length} acontecimientos</span><span>CLASIFICACIÓN EDITORIAL · NO ALTERA EL CANON</span></div><div class="v275-timeline-list" id="v275TimelineList"></div><div class="v275-timeline-foot">Las categorías agrupan los registros para facilitar la lectura. Los hitos marcados como pendientes conservan sus incertidumbres originales.</div>`;
    host.closest('.panel')?.insertAdjacentElement('afterend',shell);host.closest('.panel')?.classList.add('v275-legacy-timeline');renderTimelineRows();
  }
  function renderTimelineRows(){
    const list=$('#v275TimelineList');if(!list)return;let rows=timelineRows();const q=norm(timelineState.query);rows=rows.filter(x=>(timelineState.category==='all'||x.category===timelineState.category)&&(timelineState.status==='all'||x.status===timelineState.status)&&(!q||norm(`${x.title} ${x.period} ${x.note} ${x.category}`).includes(q)));if(timelineState.order==='reverse')rows.reverse();
    $('#v275TimelineCount').textContent=`${rows.length} acontecimientos`;
    const counter=$('#v275Timeline .v275-counter');if(counter)counter.textContent=`${rows.length} HITOS`;
    list.innerHTML=rows.map((x,i)=>`<article class="v275-timeline-item" data-event-id="${esc(x.id)}"><div class="v275-time-marker"><span>${String(i+1).padStart(2,'0')}</span></div><div class="v275-time-content"><div class="v275-time-meta"><span>${esc(x.category)}</span><b>${esc(x.status)}</b></div><h3>${esc(x.title)}</h3><div class="v275-time-period">${esc(x.period)}</div><p>${esc(x.note)}</p>${x.relatedCharacters?.length?`<div class="v275-time-related"><span>PERSONAJES MENCIONADOS</span>${x.relatedCharacters.map(c=>`<button type="button" data-v275-open="${esc(c.target)}">${esc(c.name)} ↗</button>`).join('')}</div>`:''}<small>${esc(x.source)}</small></div></article>`).join('')||'<div class="empty-state">No hay acontecimientos que coincidan con los filtros.</div>';
  }
  function enhanceSearch(){
    const type=$('#advancedType');if(!type||type.dataset.v275Ready)return;type.dataset.v275Ready='1';
    window.ArchiveApp?.refreshSearchIndex?.();
    const index=window.ArchiveApp?.getSearchIndex?.()||[];
    const labels={'Habilidad':'Habilidades','Acontecimiento':'Acontecimientos','Arma':'Armas','Enfrentamiento':'Enfrentamientos','Concepto':'Conceptos','Registro':'Otros expedientes'};
    [...new Set(index.map(item=>item.type).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')).forEach(value=>{
      if(![...type.options].some(o=>o.value===value)){const opt=document.createElement('option');opt.value=value;opt.textContent=labels[value]||value;type.append(opt);}
    });
    $('#advancedQuery')?.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function enhance(page){
    if(page==='network')enhanceNetwork();
    if(page==='timeline')enhanceTimeline();
    if(page==='cosmos')enhanceCosmos();
    if(page==='advanced-search')enhanceSearch();
  }
  function activePageLabel(){return ($('#pageContainer .page-topline .breadcrumb')?.textContent||'').toLocaleUpperCase('es');}
  function bindApp(){
    const app=window.ArchiveApp;if(!app||app.__v275Wrapped)return;app.__v275Wrapped=true;
    app.refreshSearchIndex?.();
    const navigate=app.navigate.bind(app);app.navigate=(target,opts)=>{app.refreshSearchIndex?.();const result=navigate(target,opts);requestAnimationFrame(()=>enhance(target));return result;};
    const refresh=app.refreshCurrent.bind(app);app.refreshCurrent=(...args)=>{const result=refresh(...args);requestAnimationFrame(()=>{const label=($('#taskbarActive')?.textContent||'').toLowerCase();if(label.includes('interconexiones'))enhance('network');else if(label.includes('cronología'))enhance('timeline');else if(label.includes('cosmológico'))enhance('cosmos');else if($('#advancedQuery'))enhance('advanced-search');});return result;};
  }
  document.addEventListener('input',event=>{
    if(event.target.id==='v275NetworkQuery'){networkState.query=event.target.value;renderNetworkView();const input=$('#v275NetworkQuery');input?.focus();input?.setSelectionRange(input.value.length,input.value.length);}
    if(event.target.id==='v275TimelineQuery'){timelineState.query=event.target.value;renderTimelineRows();}
  });
  document.addEventListener('change',event=>{
    if(event.target.id==='v275NetworkType'){networkState.type=event.target.value;renderNetworkView();}
    if(event.target.id==='v275TimelineCategory'){timelineState.category=event.target.value;renderTimelineRows();}
    if(event.target.id==='v275TimelineStatus'){timelineState.status=event.target.value;renderTimelineRows();}
    if(event.target.id==='v275TimelineOrder'){timelineState.order=event.target.value;renderTimelineRows();}
    if(event.target.id==='compareKind'){const group=event.target.value,host=$('#compareSelects');if(host){const items=compareItems(group);host.innerHTML=Array.from({length:4},(_,i)=>`<div class="field"><label>EXPEDIENTE ${i+1}</label><select class="field-input compare-select" data-index="${i+1}"><option value="">— Seleccionar —</option>${items.map(x=>`<option value="${esc(x.value)}">${esc(x.label)}</option>`).join('')}</select></div>`).join('');}}
  });
  document.addEventListener('keydown',event=>{
    const node=event.target.closest('[data-v275-node]');if(!node||!['Enter',' '].includes(event.key))return;
    event.preventDefault();const host=$('#v275NetworkWorkspace'),visual=host?._v275Visual||[],item=visual[Number(node.dataset.v275Node)];if(item)showNetworkInspector(item);
  });
  document.addEventListener('click',event=>{
    const node=event.target.closest('[data-v275-node]');if(node){const host=$('#v275NetworkWorkspace'),visual=host?._v275Visual||[],item=visual[Number(node.dataset.v275Node)];if(item)showNetworkInspector(item);return;}
    const result=event.target.closest('[data-v275-result]');if(result){const host=$('#v275NetworkWorkspace'),item=host?._v275Nodes?.[Number(result.dataset.v275Result)];if(item){showNetworkInspector(item);const index=(host._v275Visual||[]).findIndex(x=>x.id===item.id);if(index>=0)host.querySelector(`[data-v275-node="${index}"]`)?.classList.add('selected');}return;}
    const open=event.target.closest('[data-v275-open]');if(open){const target=open.dataset.v275Open;if(target)window.ArchiveApp?.navigate?.(target);return;}
    const cosmos=event.target.closest('[data-v275-cosmos]');if(cosmos){showCosmos(cosmos.dataset.v275Cosmos);return;}
  });

  function compareItems(kind){
    if(kind==='character')return D.characters.map(x=>({value:x.id,label:x.name}));
    if(kind==='ability')return D.powers.map((x,i)=>({value:String(i),label:x.name}));
    if(kind==='event')return D.timeline.map((x,i)=>({value:String(i),label:x.label}));
    if(kind==='book')return D.books.map(x=>({value:x.id,label:`Libro ${x.number} · ${x.name}`}));
    if(kind==='weapon')return (window.ArchiveUniversal?.displayItems?.('weapon')||[]).map(x=>({value:x.id,label:x.title||x.name||'Arma sin título'}));
    return D.docs.map(x=>({value:x.id,label:x.title}));
  }

  function setVersionStamp(){
    // Guardia permanente: <html> nunca puede ser una etiqueta de versión visible.
    // Si una actualización futura añade por error el atributo al root, se retira
    // ANTES de consultar [data-aurion-version], para impedir que textContent
    // reemplace y destruya head, body y todos los módulos de AURION.
    const root=document.documentElement;
    if(!root)return;
    root.removeAttribute('data-aurion-version');
    root.dataset.aurionBuild='3.0.0';
    document.querySelectorAll('[data-aurion-version]').forEach(node=>{
      if(node!==root)node.textContent='V3.0.0';
    });
  }
  bindApp();setVersionStamp();
  const pageRoot=$('#pageContainer');
  if(pageRoot&&'MutationObserver' in window){
    let queued=false;
    const observer=new MutationObserver(()=>{
      if(queued)return;queued=true;
      requestAnimationFrame(()=>{
        queued=false;
        const label=activePageLabel();
        if(label.includes('RED DE INTERCONEXIONES')&&$('.graph-panel')&&!$('#v275NetworkWorkspace'))enhanceNetwork();
        if(label.includes('CRONOLOGÍA')&&$('.timeline')&&!$('#v275Timeline'))enhanceTimeline();
        if(label.includes('ATLAS COSMOLÓGICO')&&$('.atlas-view')&&!$('#v275Cosmos'))enhanceCosmos();
        if(label.includes('BÚSQUEDA AVANZADA')&&$('#advancedQuery'))enhanceSearch();
      });
    });
    observer.observe(pageRoot,{childList:true,subtree:true});
  }
  window.AurionV275={collectNodes,categoryForEvent,timelineRows,refresh:()=>{const page=($('#taskbarActive')?.textContent||'').toLowerCase();if(page.includes('interconexiones'))enhanceNetwork();if(page.includes('cronología'))enhanceTimeline();if(page.includes('cosmológico'))enhanceCosmos();if($('#advancedQuery'))enhanceSearch();}};
})();
