/* KYOKKŌSHIN — Editor universal y módulos extensibles.
   Los registros nuevos se guardan localmente y pueden sincronizarse con archive_records.
   Los datos del canon no se inventan: las relaciones anatómicas/energéticas son explícitas. */
(() => {
  'use strict';
  const D = window.ARCHIVE_DATA;
  const STORE_KEY = 'archive-universal-records-v1';
  const REV_KEY = 'archive-universal-revisions-v1';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone = value => JSON.parse(JSON.stringify(value ?? null));
  const uid = () => window.crypto?.randomUUID?.() || `rec-${Date.now()}-${Math.random().toString(36).slice(2,10)}`;
  const slug = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90) || uid();
  const parseStore = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } };
  let records = parseStore(STORE_KEY, []);
  let activeType = 'character';
  let editingId = null;
  let pendingRealtime = false;

  const TYPES = [
    ['book','Libros'],['book_editorial','Texto editorial de libros'],['chapter','Capítulos'],['character','Personajes y entidades'],['character_editorial','Biografía ampliada de personajes'],['ability','Habilidades y técnicas'],
    ['weapon','Armas y arsenal'],['organization','Organizaciones'],['event','Acontecimientos y cronología'],
    ['cosmology','Cosmología y dimensiones'],['energy','Energías y fenómenos'],['culture','Civilizaciones y culturas'],
    ['language','Lenguas y escrituras'],['body_model','Modelos anatómicos'],['body_region','Regiones anatómicas'],
    ['emblem','Emblemas y símbolos'],['battle','Enfrentamientos'],['classified','Archivos clasificados'],
    ['artifact','Objetos y patrimonio'],['location','Lugares y regiones'],['research','Informes de investigación'],
    ['institution','Instituciones'],['technology','Tecnología e inventos'],['species','Especies y seres vivos'],['ecosystem','Ecosistemas'],
    ['tradition','Tradiciones y festividades'],['cuisine','Gastronomía'],['instrument','Instrumentos musicales'],['artwork','Obras artísticas'],
    ['trade_route','Rutas comerciales'],['currency','Monedas y economía'],['treaty','Tratados y diplomacia'],['calendar','Calendarios y eras'],
    ['unit','Unidades y sistemas de medida'],['phenomenon','Fenómenos naturales'],['bibliography','Bibliografía y fuentes'],['astronomical_body','Cuerpos celestes'],['continent','Continentes y geografía'],['architecture','Arquitectura y ciudades'],['religion','Religiones y filosofías'],['transport','Transporte y comunicaciones'],['medical','Medicina y salud'],['document','Documentos y manuscritos'],['relation','Relaciones y conexiones'],['fragment','Fragmento y sistemas asociados'],['custom','Colección personalizada']
  ];
  const TYPE_LABEL = Object.fromEntries(TYPES);
  const BASE_WEAPONS = [
    {id:'espada',name:'Espada',status:'Confirmado',description:'Arma favorita de Kyokkōshin; destaca por su versatilidad.',image:'assets/images/arsenal/01-espada.webp'},
    {id:'escudo',name:'Escudo',status:'Confirmado',description:'Forma parte del arsenal establecido. Sus propiedades técnicas específicas permanecen pendientes de documentación.',image:'assets/images/arsenal/02-escudo.webp'},
    {id:'martillo',name:'Martillo',status:'Confirmado',description:'Forma parte del arsenal establecido. Sus propiedades técnicas específicas permanecen pendientes de documentación.',image:'assets/images/arsenal/03-martillo.webp'},
    {id:'lanza',name:'Lanza',status:'Confirmado',description:'Arma con valor sentimental por su relación con Exotic Bat.',image:'assets/images/arsenal/04-lanza.webp'},
    {id:'deadeye',name:'Deadeye',status:'Confirmado',description:'Rifle de precisión creado por Kinko, ya que Kyokkōshin no conocía su estructura.',image:'assets/images/arsenal/05-deadeye.webp'},
    {id:'dagas',name:'Dagas',status:'Confirmado',description:'Par de armas que forma parte del arsenal establecido. Sus propiedades técnicas específicas permanecen pendientes de documentación.',image:'assets/images/arsenal/06-dagas.webp'},
    {id:'guadana',name:'Guadaña',status:'Confirmado',description:'Forma parte del arsenal establecido. Sus propiedades técnicas específicas permanecen pendientes de documentación.',image:'assets/images/arsenal/07-guadana.webp'},
    {id:'cadenas',name:'Cadenas',status:'Confirmado',description:'Forma parte del arsenal establecido. Sus propiedades técnicas específicas permanecen pendientes de documentación.',image:'assets/images/arsenal/08-cadenas.webp'}
  ];
  const BASE_ORGS = [
    {id:'alianza-archivo-central',name:'Alianza · Archivo Central',role:'Institución documental',status:'Confirmado',description:'Infraestructura documental responsable de recopilar, conservar, investigar y clasificar la información conocida.'},
    {id:'departamento-cosmologia',name:'Departamento de Cosmología',role:'Área documental',status:'Interpretativo',description:'Área de trabajo propuesta para organizar universos, dimensiones y leyes universales.'},
    {id:'departamento-energia',name:'Departamento de Energía',role:'Área documental',status:'Interpretativo',description:'Área de trabajo propuesta para ordenar el Fragmento, las energías y los expedientes relacionados.'},
    {id:'departamento-identidades',name:'Departamento de Identidades',role:'Área documental',status:'Interpretativo',description:'Área de trabajo propuesta para organizar personajes, entidades y relaciones.'},
    {id:'departamento-historia',name:'Departamento de Historia',role:'Área documental',status:'Interpretativo',description:'Área de trabajo propuesta para cronologías, acontecimientos y reconstrucciones históricas.'},
    {id:'departamento-anomalias',name:'Departamento de Anomalías',role:'Área documental',status:'Interpretativo',description:'Área de trabajo propuesta para fenómenos y expedientes especiales.'},
    {id:'biblioteca-procedencia',name:'Biblioteca y Procedencia',role:'Área documental',status:'Interpretativo',description:'Área de trabajo propuesta para fuentes, referencias y versionado.'}
  ];
  const BASE_COSMOLOGY = [
    {id:'siete-dioses',name:'Los siete dioses primordiales',status:'Confirmado',description:'Entidades primordiales conocidas por sus conceptos: espacio, tiempo, justicia, caos, vida, muerte y conocimiento.'},
    {id:'universo-conocido',name:'Universo conocido',status:'Confirmado',description:'Universo infinito, con dimensiones infinitas y leyes físicas compartidas.'},
    {id:'dimensiones-paralelas',name:'Dimensiones paralelas',status:'Confirmado',description:'Dimensiones que no pueden establecer contacto; la colisión de dos dimensiones produce la cancelación de sus energías y la desaparición de ambas.'},
    {id:'vacio-absoluto',name:'Vacío absoluto',status:'Confirmado',description:'Vacío absoluto situado más allá del universo conocido.'},
    {id:'fragmento-equilibrio',name:'Fragmento del Equilibrio',status:'Confirmado',description:'Convergencia de poderes de los siete dioses; no constituye un octavo dios.'},
    {id:'reino-crepusculo',name:'Reino Celestial del Crepúsculo y el Equilibrio',status:'Confirmado',description:'Dominio de Kyokkōshin, de expansión abierta y sin barrera.'}
  ];
  const BASE_ENERGIES = (D?.powers || []).filter(x => /energía|energia/i.test(`${x.name} ${x.type}`)).map((x,i)=>({...x,id:slug(x.name)||`energy-${i}`}));
  const BASE_FRAGMENTS = [
    {id:'fragmento-equilibrio',name:'Fragmento del Equilibrio',status:'Confirmado',description:'Creado por la convergencia de las siete fuerzas primordiales. No es un octavo dios ni posee conciencia propia; contiene la voluntad y los poderes divinos, y puede transmitir memorias, pensamientos y voces.'},
    {id:'kinko-identidad',name:'均衡ノ災厄 — Kinkō no Saiyaku',status:'Confirmado',description:'Conciencia autónoma creada junto al Fragmento como administrador y protector. No es una persona humana; conserva voluntad e intereses propios y su cooperación con Kyokkōshin está condicionada por su pacto.'}
  ];
  const BASE_BIBLIOGRAPHY = [
    {id:'fuente-canon-kyokkoshin',name:'Canon de Kyokkōshin',status:'Confirmado',description:'Fuente narrativa interna. Las correcciones y decisiones canónicas del creador prevalecen sobre versiones históricas anteriores.'},
    {id:'documento-maestro-archivo',name:'Documento Maestro — Archivo del Equilibrio',status:'Confirmado',description:'Especificación funcional y editorial del proyecto. Consultar la versión más reciente incluida en el paquete.'}
  ];
  const BASE_BATTLES = [{id:'enfrentamiento-kyokkoshin-oblivion',name:'Kyokkōshin vs. Oblivion',status:'Confirmado',description:'Expediente del enfrentamiento definitivo. Los detalles por fases deben completarse a partir del canon registrado.'}];
  const BASE_CLASSIFIED = [
    {id:'ae-001',name:'AE-001 · Origen del Fragmento',status:'Pendiente',description:'Expediente de clasificación narrativa; completar con fuentes verificadas.'},
    {id:'ae-014',name:'AE-014 · Anomalías dimensionales',status:'Pendiente',description:'Expediente de clasificación narrativa; completar con fuentes verificadas.'},
    {id:'ae-027',name:'AE-027 · Registro de Oblivion',status:'Pendiente',description:'Expediente de clasificación narrativa; completar con fuentes verificadas.'},
    {id:'ae-039',name:'AE-039 · Protocolo SINGULARIDAD',status:'Pendiente',description:'Expediente de clasificación narrativa; completar con fuentes verificadas.'},
    {id:'ae-052',name:'AE-052 · Expedientes de Kinko',status:'Pendiente',description:'Expediente de clasificación narrativa; completar con fuentes verificadas.'},
    {id:'ae-061',name:'AE-061 · Reconstrucción del desenlace',status:'Pendiente',description:'Expediente de clasificación narrativa; completar con fuentes verificadas.'}
  ];

  const original = {
    books: (D?.books || []).map(x=>({id:x.id,name:x.name,subtitle:x.subtitle,number:x.number})),
    docs: clone(D?.docs || []), characters: clone(D?.characters || []), powers: clone(D?.powers || []), timeline: clone(D?.timeline || [])
  };

  function saveLocal() {
    localStorage.setItem(STORE_KEY, JSON.stringify(records));
    window.dispatchEvent(new CustomEvent('archive:universal-records-changed', {detail:{count:records.length}}));
  }
  function addRevision(previous, operation='UPDATE') {
    if (!previous) return;
    const revisions = parseStore(REV_KEY, []);
    revisions.unshift({id:uid(),recordId:previous.id,operation,at:new Date().toISOString(),snapshot:clone(previous)});
    localStorage.setItem(REV_KEY, JSON.stringify(revisions.slice(0,1000)));
  }
  function activeRecords(type) { const admin=!!window.ArchiveCloud?.isAdmin?.(); return records.filter(r => !r.is_deleted && (r.is_published || admin) && (!type || r.record_type===type)); }
  function getRecord(id) { return records.find(r=>r.id===id) || null; }
  function baseItems(type) {
    switch(type) {
      case 'book': return clone(original.books);
      case 'chapter': return clone(original.docs).map(x=>({...x,bookName:D.books.find(b=>b.chapters.some(c=>c.id===x.id))?.name||''}));
      case 'character': return clone(original.characters);
      case 'ability': return clone(original.powers);
      case 'weapon': return BASE_WEAPONS.map(item=>({...item}));
      case 'organization': return BASE_ORGS.map(x=>({...x}));
      case 'event': return clone(original.timeline).map((x,i)=>({...x,id:x.id||slug(x.label)||`event-${i}`}));
      case 'cosmology': return BASE_COSMOLOGY.map(x=>({...x}));
      case 'energy': return BASE_ENERGIES.map(x=>({...x}));
      case 'fragment': return BASE_FRAGMENTS.map(x=>({...x}));
      case 'bibliography': return BASE_BIBLIOGRAPHY.map(x=>({...x}));
      case 'classified': return BASE_CLASSIFIED.map(x=>({...x}));
      case 'battle': return BASE_BATTLES.map(x=>({...x}));
      default: return [];
    }
  }
  function sourceId(type,item) { return String(item.id ?? slug(item.name ?? item.label ?? item.title)); }
  function recordForSource(type, id) { const record=records.find(r=>r.record_type===type && r.source_id===String(id)) || null; if(record && !record.is_published && !window.ArchiveCloud?.isAdmin?.()) return null; return record; }
  function applyRecordToItem(type,item,record) {
    if (!record) return item;
    if (record.is_deleted) { item.__archived = true; return item; }
    const p = record.payload && typeof record.payload==='object' ? record.payload : {};
    Object.assign(item, clone(p));
    if (type==='book') { item.name=record.title || item.name; if(record.content) item.subtitle=record.content; }
    else if (type==='chapter') { item.title=record.title||item.title; item.status=record.status||item.status; if(record.content)item.brief=record.content; }
    else if (type==='character') { item.name=record.title||item.name; item.description=record.content||item.description; item.status=record.status||item.status; }
    else if (type==='ability') { item.name=record.title||item.name; item.detail=record.content||item.detail; item.status=record.status||item.status; }
    else if (type==='event') { item.label=record.title||item.label; item.note=record.content||item.note; item.status=record.status||item.status; }
    else { item.name=record.title||item.name; item.title=record.title||item.title; item.description=record.content||item.description; item.status=record.status||item.status; }
    item.__archived = false;
    return item;
  }
  function applyOverrides() {
    // Reconstruye las colecciones editables desde el índice base para evitar duplicados al sincronizar.
    if (D.characters) D.characters.splice(0,D.characters.length,...clone(original.characters));
    if (D.powers) D.powers.splice(0,D.powers.length,...clone(original.powers));
    if (D.timeline) D.timeline.splice(0,D.timeline.length,...clone(original.timeline));
    // Los libros nuevos creados desde el editor se añaden como volúmenes complementarios.
    activeRecords('book').filter(r=>!r.source_id).forEach(r=>{
      let book=D.books.find(x=>x.id===r.id);
      if(!book){book={id:r.id,number:Number(r.payload?.number)||D.books.length+1,name:r.title,subtitle:r.content||r.payload?.subtitle||'Volumen complementario',chapters:[]};D.books.push(book);}
      book.number=Number(r.payload?.number)||book.number;book.name=r.title||book.name;book.subtitle=r.content||r.payload?.subtitle||book.subtitle;book.__archived=false;
    });
    records.filter(r=>r.record_type==='book'&&!r.source_id&&r.is_deleted).forEach(r=>{const book=D.books.find(x=>x.id===r.id);if(book)book.__archived=true;});
    D.books.forEach(book=>{
      // Conserva títulos y subtítulos aplicados desde registros universales; solo filtra capítulos base.
      book.chapters=book.chapters.filter(ch=>original.docs.some(x=>x.id===ch.id));
    });
    D.docs.splice(0,D.docs.length,...D.books.flatMap(book=>book.chapters));
    D.docs.forEach(chapter=>{const base=original.docs.find(x=>x.id===chapter.id);if(base)Object.assign(chapter,clone(base));});
    for (const [type,items] of [['book',D.books],['chapter',D.docs],['character',D.characters],['ability',D.powers],['event',D.timeline]]) {
      items.forEach(item=>{ const id=sourceId(type,item); applyRecordToItem(type,item,recordForSource(type,id)); });
    }
    // Los capítulos nuevos son registros universales vinculados a un volumen; no sustituyen los 100 capítulos originales.
    activeRecords('chapter').filter(r=>!r.source_id).forEach(r=>{
      const p=clone(r.payload||{});
      const book=D.books.find(b=>b.id===p.bookId)||D.books[0];
      if(!book || D.docs.some(ch=>ch.id===r.id))return;
      const chapter={id:r.id,number:Number(p.number)||book.chapters.length+1,title:r.title,status:r.status||'Pendiente',brief:r.content||p.brief||'Capítulo complementario; completar con información aprobada.',objective:p.objective||'Organizar el tema, sus antecedentes, evidencias y relaciones documentadas.',questions:Array.isArray(p.questions)?p.questions:[],tags:Array.isArray(p.tags)?p.tags:[...(r.tags||[])],__customRecordId:r.id};
      book.chapters.push(chapter);D.docs.push(chapter);
    });
    // Los registros añadidos se integran en catálogos existentes cuando corresponde.
    for (const type of ['character','ability','event']) {
      const dest=type==='character'?D.characters:type==='ability'?D.powers:D.timeline;
      activeRecords(type).filter(r=>!r.source_id).forEach(r=>{
        const p=clone(r.payload||{});
        if(type==='character') dest.push({id:r.id,name:r.title,role:p.role||p.category||'Registro añadido',status:r.status,accent:p.accent||'#c9b47a',symbol:p.symbol||'✧',image:p.image||'',portrait:p.portrait||'',description:r.content||p.description||'',facts:Array.isArray(p.facts)?p.facts:[],relations:Array.isArray(p.relations)?p.relations:[],...p});
        if(type==='ability') dest.push({id:r.id,name:r.title,type:p.type||p.category||'Registro añadido',status:r.status,detail:r.content||p.detail||p.description||'',...p});
        if(type==='event') dest.push({id:r.id,label:r.title,period:p.period||'Periodo no establecido',status:r.status,note:r.content||p.note||p.description||'',...p});
      });
    }
  }

  function sourceRecord(type,item) {
    const id=sourceId(type,item), saved=recordForSource(type,id);
    if (saved) return saved;
    let title=item.name||item.title||item.label||'Registro sin título';
    let content=item.description||item.detail||item.note||item.brief||item.subtitle||'';
    if(type==='book') content=item.subtitle||'';
    if(type==='chapter') content=item.brief||'';
    const payload=clone(item); delete payload.bookName;
    return {id:`base:${type}:${id}`,record_type:type,source_id:id,title,content,status:item.status||'Pendiente',is_published:true,is_deleted:false,tags:Array.isArray(item.tags)?item.tags:[],payload,updated_at:null,local_only:true};
  }
  function listForType(type, includeDeleted=false) {
    const base=baseItems(type).map(item=>sourceRecord(type,item));
    const admin=!!window.ArchiveCloud?.isAdmin?.();
    const custom=records.filter(r=>r.record_type===type&&!r.source_id&&(r.is_published||admin)&&(!r.is_deleted||includeDeleted&&admin));
    return [...base,...custom].filter(r=>includeDeleted||!r.is_deleted);
  }
  function recordsForModule(type) { return activeRecords(type).filter(r=>!r.source_id); }
  function displayItems(type) { return listForType(type,false); }

  function mergeRemoteRows(rows) {
    let changed=false;
    const incoming=Array.isArray(rows)?rows:[];
    const remoteIds=new Set(incoming.map(x=>String(x.id)));
    const remoteSources=new Set(incoming.filter(x=>x.source_id).map(x=>`${x.record_type}:${x.source_id}`));
    // Si una consulta remota válida ya no devuelve un registro previamente sincronizado,
    // puede haber pasado a privado o a papelera. No conservarlo en caché pública.
    const beforeCount=records.length;
    records=records.filter(local=>{
      if(local.sync_state==='pending'||local.local_only) return true;
      if(local.sync_state==='synced'||local.updated_by) return remoteIds.has(String(local.id)) || (local.source_id&&remoteSources.has(`${local.record_type}:${local.source_id}`));
      return true;
    });
    if(records.length!==beforeCount) changed=true;
    for (const raw of incoming) {
      const remote={id:raw.id,record_type:raw.record_type,source_id:raw.source_id||null,title:raw.title||'Registro sin título',content:raw.content||'',status:raw.status||'Pendiente',is_published:!!raw.is_published,is_deleted:!!raw.is_deleted,tags:raw.tags||[],payload:raw.payload||{},position:raw.position||0,created_at:raw.created_at,updated_at:raw.updated_at,updated_by:raw.updated_by||null,sync_state:'synced'};
      const index=records.findIndex(x=>x.id===remote.id || (remote.source_id&&x.record_type===remote.record_type&&x.source_id===remote.source_id));
      if(index<0){records.push(remote);changed=true;continue;}
      const local=records[index];
      const localTime=Date.parse(local.updated_at||local.updatedAt||0)||0;
      const remoteTime=Date.parse(remote.updated_at||0)||0;
      if(local.sync_state==='pending') { if(remoteTime>localTime && JSON.stringify({...local,sync_state:undefined,updated_at:undefined})!==JSON.stringify({...remote,sync_state:undefined,updated_at:undefined})) { local.conflict=true; local.remote_conflict=remote; changed=true; } }
      else if(remoteTime>=localTime) { records[index]=remote; changed=true; }
    }
    if(changed) saveLocal();
    applyOverrides();
    const sharedPrimary=records.find(r=>r.record_type==='emblem'&&!r.is_deleted&&r.is_published&&r.payload?.isPrimary);
    const selectedPrimary=getRecord(localStorage.getItem('archive-primary-emblem'));
    if(sharedPrimary)applyPrimaryEmblem(sharedPrimary);
    else if(selectedPrimary&&(selectedPrimary.is_published||window.ArchiveCloud?.isAdmin?.()))applyPrimaryEmblem(selectedPrimary);
    return changed;
  }
  async function resolveConflict(id,choice) {
    if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Solo la cuenta propietaria puede resolver conflictos.');
    const rec=getRecord(id);if(!rec?.conflict||!rec.remote_conflict)throw new Error('No hay un conflicto pendiente para este registro.');
    if(choice==='remote') { const remote={...rec.remote_conflict,sync_state:'synced',conflict:false};delete remote.remote_conflict;const i=records.findIndex(x=>x.id===id);records[i]=remote;saveLocal();applyOverrides(); }
    else { const local={...rec,conflict:false,updated_at:new Date().toISOString(),sync_state:'pending'};delete local.remote_conflict;await persistRecord(local); }
    renderRecordLists();refreshCurrent();return true;
  }
  function toCloudRow(r) {
    return {id:r.id,record_type:r.record_type,source_id:r.source_id||null,title:r.title,content:r.content||'',status:r.status||'Pendiente',is_published:!!r.is_published,is_deleted:!!r.is_deleted,position:Number(r.position)||0,tags:Array.isArray(r.tags)?r.tags:[],payload:r.payload||{},updated_at:new Date().toISOString()};
  }
  async function persistRecord(record) {
    if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Solo la cuenta propietaria puede modificar el Archivo.');
    record={...record,is_published:record.record_type==='development_snippet'?false:true};
    const previous=getRecord(record.id); if(previous)addRevision(previous,'UPDATE');
    const next={...record,updated_at:new Date().toISOString(),sync_state:'pending'};
    const index=records.findIndex(x=>x.id===next.id);
    if(index>=0)records[index]=next;else records.unshift(next);
    saveLocal(); applyOverrides();
    if(window.ArchiveCloud?.isAdmin?.()) {
      try { await window.ArchiveCloud.saveRecord(toCloudRow(next)); next.sync_state='synced'; next.updated_at=new Date().toISOString(); saveLocal(); }
      catch(err){ next.sync_error=err.message||'No se pudo sincronizar'; saveLocal(); throw err; }
    }
    return next;
  }
  function ensureRecordForSource(type,source) {
    const existing=recordForSource(type,source);if(existing)return existing;
    const item=baseItems(type).find(x=>sourceId(type,x)===String(source));if(!item)return null;
    const snapshot=sourceRecord(type,item);const rec={...snapshot,local_only:false};records.unshift(rec);saveLocal();return rec;
  }
  async function archiveRecord(id) {
    if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Solo la cuenta propietaria puede archivar registros.');
    let rec=getRecord(id);
    if(!rec && String(id).startsWith('base:')) { const parts=String(id).split(':');rec=ensureRecordForSource(parts[1],parts.slice(2).join(':')); }
    if(!rec)throw new Error('No se encontró el registro.');
    if(!confirm(`¿Enviar «${rec.title}» a la papelera? Podrás recuperarlo más adelante.`))return false;
    let next={...rec,is_deleted:true};
    // Los registros base ya forman parte del sitio público. Para que el archivo desaparezca
    // también en otros dispositivos, sincroniza un tombstone público que contiene únicamente
    // la instantánea del propio registro base, nunca un borrador privado del administrador.
    if(rec.source_id){
      const base=baseItems(rec.record_type).find(item=>sourceId(rec.record_type,item)===String(rec.source_id));
      if(base){
        const payload=clone(base);delete payload.bookName;
        const title=base.name||base.title||base.label||rec.title;
        const content=base.description||base.detail||base.note||base.brief||base.subtitle||'';
        next={...rec,title,content,status:base.status||rec.status,payload,is_published:true,is_deleted:true};
      }
    }
    await persistRecord(next); return true;
  }
  async function renderRevisionHistory(recordId) {
    const box=document.getElementById('ueRevisionList');if(!box)return;
    const local=parseStore(REV_KEY,[]).filter(x=>x.recordId===recordId);
    let remote=[];
    if(window.ArchiveCloud?.isAdmin?.()) { try { remote=await window.ArchiveCloud.fetchRecordRevisions(recordId); } catch(err) { console.warn('Historial remoto no disponible:',err); } }
    const merged=[...local.map(x=>({id:x.id,operation:x.operation,changed_at:x.at,snapshot:x.snapshot,origin:'LOCAL'})),...remote.map(x=>({id:x.id,operation:x.operation,changed_at:x.changed_at,snapshot:x.record_snapshot,origin:'SUPABASE'}))].sort((a,b)=>Date.parse(b.changed_at||0)-Date.parse(a.changed_at||0));
    box.innerHTML=`<div class="panel-head"><h3>Historial de versiones</h3><small>${merged.length} VERSIONES</small></div>${merged.length?merged.slice(0,30).map((r)=>`<article class="ue-revision-item"><div><strong>${esc(r.operation||'UPDATE')}</strong><small>${esc(r.origin)} · ${esc(new Date(r.changed_at||Date.now()).toLocaleString())}</small></div><button class="btn" data-ue-restore-revision="${esc(r.id)}" data-origin="${esc(r.origin)}" data-record-id="${esc(recordId)}">Restaurar esta versión</button></article>`).join(''):'<p class="field-help">Todavía no existen versiones anteriores para este registro.</p>'}`;
    box._revisionRows=merged;
  }
  async function restoreRevision(revisionId,origin,recordId) {
    if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Solo la cuenta propietaria puede restaurar versiones.');
    const box=document.getElementById('ueRevisionList');const row=(box?._revisionRows||[]).find(x=>x.id===revisionId);if(!row?.snapshot)throw new Error('No se encontró la instantánea de esa versión.');
    if(!confirm('¿Restaurar esta versión? La versión actual se conservará en el historial.'))return false;
    const current=getRecord(recordId);if(current)addRevision(current,'RESTORE');
    const restored={...row.snapshot,id:recordId,is_published:row.snapshot.record_type==='development_snippet'?false:true,is_deleted:false,updated_at:new Date().toISOString(),sync_state:'pending'};
    const i=records.findIndex(x=>x.id===recordId);if(i>=0)records[i]=restored;else records.unshift(restored);
    saveLocal();applyOverrides();
    if(window.ArchiveCloud?.isAdmin?.()){await window.ArchiveCloud.saveRecord(toCloudRow(restored));restored.sync_state='synced';saveLocal();}
    refreshCurrent();return true;
  }
  async function restoreRecord(id) {
    if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Solo la cuenta propietaria puede restaurar registros.');
    const rec=getRecord(id); if(!rec)throw new Error('No se encontró el registro.');
    await persistRecord({...rec,is_deleted:false}); return true;
  }
  async function publishPending() {
    if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Inicia sesión con la cuenta propietaria para sincronizar el Archivo.');
    let count=0, errors=[], conflicts=0;
    for(const rec of records) {
      if(rec.sync_state==='synced')continue;
      if(rec.conflict&&rec.remote_conflict){conflicts++;continue;}
      try { rec.is_published=rec.record_type==='development_snippet'?false:true; await window.ArchiveCloud.saveRecord(toCloudRow(rec)); rec.sync_state='synced'; delete rec.sync_error; count++; }
      catch(err){rec.sync_error=err.message||'Error de publicación';errors.push(`${rec.title}: ${rec.sync_error}`);}
    }
    saveLocal();
    if(errors.length||conflicts)throw new Error(`${count} registros sincronizados; ${errors.length} con error; ${conflicts} con conflicto sin resolver. Resuelve las comparaciones antes de publicar.`);
    return count;
  }
  function makeDefaultPayload(type) {
    const templates={
      book_editorial:{bookId:'book-1',paragraphs:[],editorialMode:'continuous',description:'Texto editorial adicional del volumen.'},character_editorial:{characterId:'',paragraphs:[],editorialMode:'continuous',description:'Desarrollo biográfico ampliado del personaje.'},chapter:{bookId:'book-1',number:null,objective:'',questions:[],tags:[],brief:'Capítulo complementario. Los datos no establecidos permanecen pendientes.'},
      character:{role:'',accent:'#c9b47a',symbol:'✧',description:'',facts:[],relations:[]}, ability:{type:'',detail:'',requirements:[],limitations:[],users:[]},
      weapon:{history:'',design:'',function:'',capabilities:[],limitations:[],user:'',image:''}, organization:{role:'',objectives:[],structure:'',members:[],history:''},
      event:{period:'Periodo no establecido',note:'',participants:[],consequences:[]}, cosmology:{classification:'',description:'',properties:[],relations:[],evidence:[]},
      energy:{nature:'',classification:'',properties:[],compatibilities:[],limitations:[],users:[],bodyDistribution:'PENDIENTE — no establecida'},
      culture:{region:'',language:'',government:'',architecture:'',customs:[],history:''}, language:{family:'',writing:'',phonetics:'',vocabulary:[],history:''},
      body_model:{species:'Humana / por confirmar',source:'',views:['Frontal','Posterior','Lateral'],regions:[],notes:'Modelo conceptual; no sustituye anatomía médica.'},
      body_region:{regionKey:'',anatomicalSystem:'',description:'',verifiedSource:'',energyRelations:[],relationStatus:'Pendiente',notes:'No asignar energías sin evidencia o canon explícito.'},
      emblem:{symbol:'均',shape:'circle',accent:'#d8dfe8',background:'#090b10',description:'',meaning:'',scope:'Global',animation:'none',source:'Creación propia'},
      battle:{participants:[],context:'',chronology:[],consequences:[]}, classified:{code:'',classification:'Pendiente',source:'',content:''},
      artifact:{origin:'',material:'',purpose:'',history:'',provenance:''}, location:{region:'',coordinates:'',environment:'',culture:'',description:''},
      research:{question:'',method:'',evidence:[],conclusion:'',openQuestions:[]},
      institution:{purpose:'',governance:'',members:[],history:'',sourceStatus:'Pendiente'},technology:{origin:'',principles:[],materials:[],applications:[],limitations:[]},
      species:{classification:'',habitat:'',traits:[],distribution:'',sources:[]},ecosystem:{climate:'',flora:[],fauna:[],relations:[],conservation:'Pendiente'},
      tradition:{culture:'',period:'No establecido',meaning:'',practices:[],sources:[]},cuisine:{culture:'',ingredients:[],preparation:'',history:'',provenance:''},
      instrument:{family:'',materials:[],construction:'',playingTechnique:'',audioReference:''},artwork:{creator:'',period:'',medium:'',provenance:'',license:''},
      trade_route:{origin:'',destination:'',mode:'',period:'No establecido',evidence:[]},currency:{issuer:'',unit:'',material:'',period:'No establecido',exchangeNotes:''},
      treaty:{parties:[],date:'No establecida',purpose:'',terms:[],status:'Pendiente'},calendar:{name:'',epoch:'No establecido',units:[],conversion:'Pendiente'},
      unit:{name:'',symbol:'',definition:'',standard:'',source:''},phenomenon:{category:'',conditions:[],observations:[],hypotheses:[],sources:[]},bibliography:{author:'',title:'',year:'',publisher:'',url:'',license:''},astronomical_body:{kind:'',parentSystem:'',physicalProperties:{},culturalNames:[],sources:[]},continent:{name:'',region:'',geography:'',climate:'',cultures:[],history:''},architecture:{style:'',period:'',materials:[],function:'',location:'',references:[]},religion:{tradition:'',deities:[],beliefs:[],rituals:[],historicalSources:[]},transport:{mode:'',technology:'',region:'',history:'',limitations:[]},medical:{field:'',description:'',source:'',limitations:[]},document:{creator:'',date:'',origin:'',contentType:'',license:'',provenance:''},relation:{from:'',to:'',type:'',evidence:'',status:'Pendiente'},fragment:{classification:'',origin:'',manifestations:[],limitations:[],references:[]},
      custom:{custom_type:'',fields:{}}
    };
    return clone(templates[type]||{description:'',fields:{}});
  }

  function typeOptions(selected='character') { return TYPES.map(([id,label])=>`<option value="${id}" ${selected===id?'selected':''}>${esc(label)}</option>`).join(''); }
  function optionList(type) {
    const items=listForType(type,true);
    return `<option value="">＋ Crear registro nuevo</option>${items.map(r=>{const value=r.source_id?`source:${r.source_id}`:`record:${r.id}`;return `<option value="${esc(value)}" ${r.is_deleted?'disabled':''}>${r.source_id?'BASE · ':''}${esc(r.title)}${r.is_deleted?' · PAPELERA':` · ${esc(r.status)}`}</option>`;}).join('')}`;
  }
  function recordCard(r,trash=false) {
    const state=r.is_deleted?'En papelera':(r.is_published?'Compartido':'Privado / borrador');
    const canEdit=!!window.ArchiveCloud?.isAdmin?.();
    const loadButton=canEdit?`<button class="btn" data-ue-load="${esc(r.id)}" data-ue-type="${esc(r.record_type)}" data-ue-source="${esc(r.source_id||'')}">Editar</button>`:'';
    const conflict=r.conflict&&r.remote_conflict?`<div class="ue-conflict-box"><strong>Conflicto de versiones detectado</strong><p>Este registro cambió en este dispositivo y también en la nube. Revisa los resúmenes antes de decidir.</p><div class="ue-conflict-compare"><div><b>VERSIÓN LOCAL</b><span>${esc(r.title)}</span><small>${esc(String(r.content||'').slice(0,360)||'Sin texto')}</small></div><div><b>VERSIÓN EN LA NUBE</b><span>${esc(r.remote_conflict.title)}</span><small>${esc(String(r.remote_conflict.content||'').slice(0,360)||'Sin texto')}</small></div></div><div><button class="btn" data-ue-resolve-conflict="${esc(r.id)}" data-choice="local">Conservar versión local</button><button class="btn primary" data-ue-resolve-conflict="${esc(r.id)}" data-choice="remote">Usar versión de la nube</button></div></div>`:'';
    const controls=!canEdit?'<span class="micro-label">CONSULTA PÚBLICA · SOLO LECTURA</span>':(trash?`<button class="btn" data-ue-restore="${esc(r.id)}">Restaurar</button>`:`${loadButton}<button class="btn danger" data-ue-archive="${esc(r.id)}">Archivar</button><button class="btn" data-ue-history="${esc(r.id)}">Historial</button>`);
    return `<article class="ue-record-card ${trash?'is-trash':''} ${r.conflict?'has-conflict':''}"><div class="ue-record-top"><span class="ue-type-tag">${esc(TYPE_LABEL[r.record_type]||r.record_type||'Personalizado')}</span><span class="status-pill">${esc(r.status||'Pendiente')}</span></div><h3>${esc(r.title)}</h3><p>${esc(String(r.content||r.payload?.description||'').slice(0,230))}</p><div class="ue-record-meta"><small>${esc(state)} · ${r.sync_state==='synced'?'NUBE':'LOCAL / PENDIENTE'}</small><div>${controls}</div></div>${conflict}</article>`;
  }
  function parsePayloadText() {
    const raw=document.getElementById('uePayload')?.value||'{}';
    const payload=JSON.parse(raw);
    if(!payload||typeof payload!=='object'||Array.isArray(payload))throw new Error('Los campos adicionales deben ser un objeto JSON.');
    return payload;
  }
  function renderPayloadFieldRows(payload={}) {
    const host=document.getElementById('uePayloadFieldList');if(!host)return;
    const entries=Object.entries(payload||{});
    if(!entries.length){host.innerHTML='<p class="field-help">Todavía no hay campos adicionales. Usa «Añadir campo» para construir cualquier propiedad.</p>';return;}
    host.innerHTML=entries.map(([key,value],i)=>{
      const type=value===null?'null':(Array.isArray(value)||typeof value==='object')?'json':typeof value;
      const shown=type==='json'?JSON.stringify(value,null,2):value===null?'null':String(value);
      return `<div class="ue-payload-row" data-ue-field-row><div class="ue-payload-key"><label>CLAVE</label><input class="field-input" data-ue-field-key value="${esc(key)}" maxlength="100"></div><div class="ue-payload-type"><label>TIPO</label><select class="field-input" data-ue-field-type><option value="string" ${type==='string'?'selected':''}>Texto</option><option value="number" ${type==='number'?'selected':''}>Número</option><option value="boolean" ${type==='boolean'?'selected':''}>Verdadero / falso</option><option value="json" ${type==='json'?'selected':''}>Lista / objeto JSON</option><option value="null" ${type==='null'?'selected':''}>Nulo</option></select></div><div class="ue-payload-value"><label>VALOR</label><textarea class="field-area" data-ue-field-value rows="${type==='json'?4:2}">${esc(shown)}</textarea></div><button class="btn danger ue-field-remove" type="button" data-ue-remove-field aria-label="Quitar campo ${esc(key)}">Quitar</button></div>`;
    }).join('');
  }
  function payloadFromRows() {
    const host=document.getElementById('uePayloadFieldList');if(!host)return parsePayloadText();
    const out={};
    for(const row of host.querySelectorAll('[data-ue-field-row]')){
      const key=row.querySelector('[data-ue-field-key]')?.value.trim();if(!key)throw new Error('Cada campo adicional necesita una clave.');
      if(Object.prototype.hasOwnProperty.call(out,key))throw new Error(`La clave «${key}» está repetida.`);
      const type=row.querySelector('[data-ue-field-type]')?.value||'string';const raw=row.querySelector('[data-ue-field-value]')?.value??'';
      if(type==='number'){const n=Number(raw);if(!raw.trim()||!Number.isFinite(n))throw new Error(`El campo «${key}» debe contener un número válido.`);out[key]=n;}
      else if(type==='boolean'){if(!['true','false'].includes(raw.trim().toLowerCase()))throw new Error(`El campo «${key}» debe ser true o false.`);out[key]=raw.trim().toLowerCase()==='true';}
      else if(type==='json'){try{out[key]=JSON.parse(raw||'null');}catch(err){throw new Error(`JSON inválido en «${key}»: ${err.message}`);}}
      else if(type==='null')out[key]=null;
      else out[key]=raw;
    }
    return out;
  }
  function syncPayloadJsonFromRows() {
    const textarea=document.getElementById('uePayload');if(!textarea)return;
    try{textarea.value=JSON.stringify(payloadFromRows(),null,2);textarea.setCustomValidity('');return true;}
    catch(err){textarea.setCustomValidity(err.message);return false;}
  }
  function addPayloadField() {
    const name=document.getElementById('ueNewFieldName'),type=document.getElementById('ueNewFieldType'),value=document.getElementById('ueNewFieldValue');
    const key=name?.value.trim();if(!key){name?.focus();return;}
    let payload;try{payload=payloadFromRows();}catch(err){setFeedback(err.message,true);return;}
    if(Object.prototype.hasOwnProperty.call(payload,key)){setFeedback(`El campo «${key}» ya existe.`,true);return;}
    const raw=value?.value||'';try{
      if(type.value==='number'){const n=Number(raw);if(!raw.trim()||!Number.isFinite(n))throw new Error('Escribe un número válido.');payload[key]=n;}
      else if(type.value==='boolean'){if(!['true','false'].includes(raw.trim().toLowerCase()))throw new Error('Escribe true o false.');payload[key]=raw.trim().toLowerCase()==='true';}
      else if(type.value==='json')payload[key]=JSON.parse(raw||'null');
      else if(type.value==='null')payload[key]=null;
      else payload[key]=raw;
    }catch(err){setFeedback(`Valor no válido: ${err.message}`,true);return;}
    document.getElementById('uePayload').value=JSON.stringify(payload,null,2);renderPayloadFieldRows(payload);name.value='';value.value='';name.focus();
  }
  function emblemControlsToPayload(payload) {
    payload.symbol=document.getElementById('ueEmblemSymbol')?.value||'✧';
    payload.shape=document.getElementById('ueEmblemShape')?.value||'circle';
    payload.accent=document.getElementById('ueEmblemAccent')?.value||'#d8dfe8';
    payload.background=document.getElementById('ueEmblemBackground')?.value||'#090b10';
    payload.scope=document.getElementById('ueEmblemScope')?.value||'Global';
    payload.animation=document.getElementById('ueEmblemAnimation')?.value||'none';
    payload.glow=Number(document.getElementById('ueEmblemGlow')?.value||40);
    return payload;
  }
  function renderEmblemPreview(payload={}) {
    const box=document.getElementById('ueEmblemPreview');if(!box)return;
    const preview={id:'preview-emblem',title:document.getElementById('ueTitle')?.value||'Vista previa',payload};
    box.innerHTML=emblemSvg(preview);
  }
  function setEmblemControls(payload={}) {
    const p=payload||{};const values={ueEmblemSymbol:p.symbol||'✧',ueEmblemShape:p.shape||'circle',ueEmblemAccent:p.accent||'#d8dfe8',ueEmblemBackground:p.background||'#090b10',ueEmblemScope:p.scope||'Global',ueEmblemAnimation:p.animation||'none',ueEmblemGlow:p.glow??40};
    for(const [id,value] of Object.entries(values)){const el=document.getElementById(id);if(el)el.value=String(value);}
    const studio=document.getElementById('ueEmblemStudio');if(studio)studio.hidden=(document.getElementById('ueType')?.value!=='emblem');
    renderEmblemPreview(p);
  }
  function syncEmblemControlsToJson() {
    if(document.getElementById('ueType')?.value!=='emblem')return;
    try{const payload=payloadFromRows();emblemControlsToPayload(payload);document.getElementById('uePayload').value=JSON.stringify(payload,null,2);renderPayloadFieldRows(payload);renderEmblemPreview(payload);}
    catch(err){setFeedback(err.message,true);}
  }

  function renderEditor() {
    const isAdmin=window.ArchiveCloud?.isAdmin?.();
    if(!isAdmin)return `<div class="ue-header"><div><span class="kicker">CENTRO EDITORIAL · ACCESO PROTEGIDO</span><h1 class="page-title">Editor universal</h1><p class="page-description">El Archivo es de consulta pública. Las funciones de edición, publicación, eliminación y restauración pertenecen exclusivamente a la cuenta propietaria.</p></div></div><section class="panel ue-owner-lock"><span class="ue-lock-symbol">⌑</span><h2>Administración privada</h2><p>Los visitantes pueden consultar los libros, capítulos, fichas e imágenes sin iniciar sesión. Para modificar el contenido debes entrar con la única cuenta autorizada desde Configuración.</p><button class="btn primary" data-page="settings">Abrir acceso del propietario ↗</button></section>`;
    const pending=records.filter(r=>r.sync_state!=='synced').length;
    return `<div class="ue-header"><div><span class="kicker">CENTRO EDITORIAL · CONTROL DEL ARCHIVO</span><h1 class="page-title">Editor universal</h1><p class="page-description">Un solo espacio para crear, modificar, organizar, archivar y restaurar libros, capítulos, personajes, habilidades, armas, organizaciones, cosmología, energías, culturas, idiomas, modelos, regiones, emblemas y cualquier colección personalizada. Los campos adicionales se conservan como JSON estructurado para no imponer un esquema rígido.</p></div><div class="ue-header-actions"><button class="btn" data-ue-export>Exportar registros</button><button class="btn" data-ue-import-trigger>Importar registros</button><button class="btn primary" data-ue-publish>Sincronizar cambios (${pending})</button><input id="ueImportFile" type="file" accept="application/json,.json" hidden></div></div>
    <div class="ue-status-strip"><span class="ue-status-dot ${isAdmin?'online':''}"></span><strong>${isAdmin?'ADMINISTRADOR PROPIETARIO':'ACCESO DE SOLO LECTURA'}</strong><span>${pending} registros pendientes de sincronización</span><span>${records.length} registros administrados</span></div>
    <div class="ue-layout"><section class="panel ue-editor-panel"><div class="panel-head"><h3>Ficha de contenido</h3><small>CRUD UNIVERSAL · VERSIONADO</small></div>
      <form id="universalRecordForm"><div class="field-grid">
      <div class="field"><label for="ueType">COLECCIÓN / TIPO DE CONTENIDO</label><select class="field-input" id="ueType">${typeOptions(activeType)}</select></div>
      <div class="field"><label for="ueExisting">REGISTRO EXISTENTE</label><select class="field-input" id="ueExisting"><option value="">＋ Crear registro nuevo</option></select></div>
      <div class="field" id="ueCustomTypeWrap" hidden><label for="ueCustomType">NOMBRE DE LA COLECCIÓN PERSONALIZADA</label><input id="ueCustomType" class="field-input" maxlength="60" placeholder="Ej. Reliquias botánicas"></div>
      <div class="field"><label for="ueTitle">TÍTULO / NOMBRE</label><input id="ueTitle" class="field-input" maxlength="240" required placeholder="Nombre del registro"></div>
      <div class="field"><label for="ueStatus">ESTADO DOCUMENTAL / CANON</label><select id="ueStatus" class="field-input"><option>Confirmado</option><option selected>Pendiente</option><option>Interpretativo</option><option>Propuesta</option><option>Histórico</option><option>Descartado</option></select></div>
      <div class="field"><label for="ueTags">ETIQUETAS (separadas por comas)</label><input id="ueTags" class="field-input" placeholder="cosmología, personaje, energía"></div>
      <div class="field ue-publish-field"><label for="uePublished">PUBLICACIÓN</label><label class="ue-check-label"><input id="uePublished" type="checkbox" checked disabled> Al guardar, el cambio se publica automáticamente para todos los visitantes</label></div>
      <div class="field" style="grid-column:1/-1"><label for="ueContent">CONTENIDO PRINCIPAL · TEXTO LIBRE / MARKDOWN</label><textarea id="ueContent" class="field-area ue-content-area" rows="10" placeholder="Escribe cualquier explicación, historia, descripción o documentación. Se conserva el texto sin limitar su extensión."></textarea></div>
      <div class="field" style="grid-column:1/-1"><label for="uePayload">CAMPOS ESTRUCTURADOS ADICIONALES · JSON</label><textarea id="uePayload" class="field-area ue-json-area" rows="8" spellcheck="false"></textarea><small class="field-help">El JSON sigue disponible para estructuras avanzadas. Debajo encontrarás un editor visual de campos para añadir propiedades sin escribir toda la sintaxis.</small></div>
      <div class="ue-schema-tools" style="grid-column:1/-1"><div class="panel-head"><h3>Editor de campos estructurados</h3><small>PROPIEDADES PERSONALIZADAS</small></div><div id="uePayloadFieldList" class="ue-payload-field-list"></div><div class="ue-add-field-row"><div class="field"><label for="ueNewFieldName">NOMBRE DEL CAMPO</label><input id="ueNewFieldName" class="field-input" placeholder="Ej. periodo, procedencia, requisitos"></div><div class="field"><label for="ueNewFieldType">TIPO DE DATO</label><select id="ueNewFieldType" class="field-input"><option value="string">Texto</option><option value="number">Número</option><option value="boolean">Verdadero / falso</option><option value="json">Lista u objeto JSON</option><option value="null">Nulo</option></select></div><div class="field ue-new-field-value"><label for="ueNewFieldValue">VALOR INICIAL</label><input id="ueNewFieldValue" class="field-input" placeholder="Contenido del campo"></div><button class="btn" type="button" data-ue-add-field>＋ Añadir campo</button></div></div>
      <section class="ue-emblem-studio" id="ueEmblemStudio" hidden style="grid-column:1/-1"><div class="panel-head"><h3>Estudio gráfico de emblemas</h3><small>VISTA PREVIA VECTORIAL</small></div><div class="ue-emblem-studio-layout"><div class="ue-emblem-preview-panel" id="ueEmblemPreview"></div><div class="field-grid"><div class="field"><label for="ueEmblemSymbol">SÍMBOLO CENTRAL</label><input id="ueEmblemSymbol" class="field-input" maxlength="8" value="✧"></div><div class="field"><label for="ueEmblemShape">GEOMETRÍA</label><select id="ueEmblemShape" class="field-input"><option value="circle">Círculo</option><option value="diamond">Rombo</option><option value="hexagon">Hexágono</option><option value="square">Cuadrado</option></select></div><div class="field"><label for="ueEmblemAccent">COLOR PRINCIPAL</label><input id="ueEmblemAccent" class="field-input" type="color" value="#d8dfe8"></div><div class="field"><label for="ueEmblemBackground">COLOR DE FONDO</label><input id="ueEmblemBackground" class="field-input" type="color" value="#090b10"></div><div class="field"><label for="ueEmblemScope">ÁMBITO</label><select id="ueEmblemScope" class="field-input"><option>Global</option><option>Personaje</option><option>Organización</option><option>Civilización</option><option>Concepto</option><option>Libro</option><option>Sección</option></select></div><div class="field"><label for="ueEmblemAnimation">ANIMACIÓN</label><select id="ueEmblemAnimation" class="field-input"><option value="none">Estática</option><option value="pulse">Pulso luminoso</option><option value="rotate">Rotación lenta</option><option value="shimmer">Destello</option></select></div><div class="field" style="grid-column:1/-1"><label for="ueEmblemGlow">INTENSIDAD DE BRILLO</label><input id="ueEmblemGlow" type="range" min="0" max="100" value="40"></div></div></div><p class="field-help">El editor genera emblemas vectoriales básicos y mantiene una versión estática accesible. Las animaciones complejas y composiciones por capas avanzadas quedan como ampliación posterior.</p></section>
      </div><input type="hidden" id="ueRecordId"><input type="hidden" id="ueSourceId"><div class="ue-form-actions"><button class="btn" type="button" data-ue-new>Nuevo registro</button><button class="btn primary" type="submit">Guardar registro</button><button class="btn danger" type="button" id="ueArchiveCurrent" data-ue-archive-current disabled>Enviar a papelera</button><button class="btn" type="button" data-ue-open-full-chapter>Editar los 18 párrafos del capítulo ↗</button></div><p class="field-help" id="ueFormFeedback">Al guardar con la cuenta propietaria, el registro se sincroniza con Supabase y se publica para todos los visitantes. Sin conexión, queda pendiente en este dispositivo hasta poder sincronizarse.</p></form><div id="ueRevisionList" class="ue-revision-list" aria-live="polite"></div>
      </section><aside class="panel ue-library-panel"><div class="panel-head"><h3>Explorador de registros</h3><small>BASE + CONTENIDO AÑADIDO</small></div><div class="field"><label for="ueSearch">BUSCAR EN ESTA COLECCIÓN</label><input id="ueSearch" class="field-input" placeholder="Buscar título, contenido o estado…"></div><div id="ueRecordList" class="ue-record-list"></div><div class="panel-head ue-trash-head"><h3>Papelera recuperable</h3><small>NO SE BORRA AUTOMÁTICAMENTE</small></div><div id="ueTrashList" class="ue-record-list"></div></aside></div>
    <div class="ue-help-grid"><div class="panel"><h3>Edición integral</h3><p>Selecciona un registro existente para editar su ficha completa. Los campos JSON admiten estructuras adicionales y los registros personalizados no están limitados a los tipos predefinidos.</p></div><div class="panel"><h3>Canon y propuestas</h3><p>Usa «Confirmado» solo para información aprobada. Las propuestas creativas deben permanecer como «Propuesta» o «Pendiente» hasta que el propietario las apruebe.</p></div><div class="panel"><h3>Publicación automática</h3><p>Los cambios guardados con la cuenta propietaria se publican para visitantes sin sesión. Las políticas RLS de Supabase bloquean la escritura a cualquier otra cuenta.</p></div></div>`;
  }
  function getRegionRecord(key) { return activeRecords('body_region').find(r=>r.payload?.regionKey===key || r.source_id===key) || null; }
  const BODY_REGIONS = [
    ['head','Cabeza','Región anatómica general'],['neck','Cuello','Región anatómica general'],['chest','Tórax','Región anatómica general'],['abdomen','Abdomen','Región anatómica general'],['pelvis','Pelvis','Región anatómica general'],['left-arm','Brazo izquierdo','Región anatómica general'],['right-arm','Brazo derecho','Región anatómica general'],['left-hand','Mano izquierda','Región anatómica general'],['right-hand','Mano derecha','Región anatómica general'],['left-leg','Pierna izquierda','Región anatómica general'],['right-leg','Pierna derecha','Región anatómica general']
  ];
  function renderCharacterEditorial(characterId) {
    const rec=activeRecords('character_editorial').find(r=>r.payload?.characterId===characterId);
    if(!rec)return null;
    const source=Array.isArray(rec.payload?.paragraphs)&&rec.payload.paragraphs.length?rec.payload.paragraphs.join('\n\n'):rec.content;
    const paragraphs=String(source||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
    return `<section class="character-editorial-custom"><div class="article-section-heading"><span class="micro-label">BIOGRAFÍA EDITORIAL PERSONALIZADA · ${esc(rec.status)}</span><h2>${esc(rec.title)}</h2></div>${paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}${window.ArchiveCloud?.isAdmin?.()?`<div class="book-editorial-actions"><button class="btn" data-ue-character-editorial="${esc(characterId)}">Modificar biografía ampliada</button></div>`:''}</section>`;
  }
  function renderBookEditorial(bookId) {
    const rec=activeRecords('book_editorial').find(r=>r.payload?.bookId===bookId);
    if(!rec)return null;
    const source=Array.isArray(rec.payload?.paragraphs)&&rec.payload.paragraphs.length?rec.payload.paragraphs.join('\n\n'):rec.content;
    const paragraphs=String(source||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
    return `<section class="book-editorial-custom"><div class="article-section-heading"><span class="micro-label">TEXTO EDITORIAL PERSONALIZADO · ${esc(rec.status)}</span><h2>${esc(rec.title)}</h2></div>${paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}${window.ArchiveCloud?.isAdmin?.()?`<div class="book-editorial-actions"><button class="btn" data-ue-book-editorial="${esc(bookId)}">Modificar texto editorial</button></div>`:''}</section>`;
  }
  function renderBodyAtlas() {
    const regions=BODY_REGIONS.map(([id,name,kind])=>{const r=getRegionRecord(id);return {id,name,kind,record:r};});const customRegions=activeRecords('body_region').filter(r=>r.payload?.regionKey&&!BODY_REGIONS.some(x=>x[0]===r.payload.regionKey));const energyItems=listForType('energy',false).filter(r=>!r.is_deleted);const selectedLayers=parseStore('archive-atlas-energy-layers-v1',[]);const centers={head:[210,78],neck:[210,136],chest:[210,220],abdomen:[210,328],pelvis:[210,386],'left-arm':[119,225],'right-arm':[301,225],'left-hand':[92,310],'right-hand':[328,310],'left-leg':[178,490],'right-leg':[242,490]};const energyOverlay=regions.flatMap(region=>{const rel=region.record?.payload?.energyRelations;if(!Array.isArray(rel)||region.record?.payload?.relationStatus!=='Confirmado'||region.record?.status!=='Confirmado')return[];return rel.map(x=>typeof x==='string'?{energyId:x,regionKey:region.id}:x).filter(x=>x&&selectedLayers.includes(x.energyId||x.id)&&(!x.status||x.status==='Confirmado')).map(x=>({regionKey:region.id,energyId:x.energyId||x.id,color:x.color||'#e8edf5'}));});
    return `<div class="ue-header"><div><span class="kicker">ESTACIÓN DE INVESTIGACIÓN CORPORAL</span><h1 class="page-title">Atlas Anatómico-Energético</h1><p class="page-description">Modelo esquemático de exploración. Las regiones son puntos de navegación documental; no se atribuye ninguna distribución energética hasta que exista un registro anatómico o una decisión canónica explícita.</p></div><div class="ue-header-actions">${window.ArchiveCloud?.isAdmin?.()?`<button class="btn" data-page="universal-editor" data-ue-type-open="body_model">Administrar modelos</button><button class="btn primary" data-page="universal-editor" data-ue-type-open="body_region">Añadir región</button>`:''}</div></div>
    <div class="body-atlas-layout"><section class="panel body-atlas-view"><div class="panel-head"><h3>Modelo corporal esquemático</h3><small>VISTA FRONTAL · 2D</small></div><div class="body-atlas-tabs"><span class="connection-status"><i></i> MODELO CONCEPTUAL · NO MÉDICO</span><div class="body-atlas-views"><button class="btn" data-body-view="front">Frontal</button><button class="btn" data-body-view="back">Posterior</button><button class="btn" data-body-view="side">Lateral</button><button class="btn" data-body-view="depth">Profundidad 3D conceptual</button></div></div><svg class="body-schematic" viewBox="0 0 420 660" role="img" aria-label="Silueta humana esquemática con regiones seleccionables">
      <defs><linearGradient id="bodyMetal" x1="0" x2="1"><stop offset="0" stop-color="#66717e"/><stop offset=".5" stop-color="#e2e7ec"/><stop offset="1" stop-color="#66717e"/></linearGradient><radialGradient id="bodyGlow"><stop offset="0" stop-color="#d8e4f4" stop-opacity=".35"/><stop offset="1" stop-color="#d8e4f4" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="210" cy="325" rx="150" ry="270" fill="url(#bodyGlow)"/>
      <g fill="rgba(180,195,213,.12)" stroke="url(#bodyMetal)" stroke-width="2.2" stroke-linejoin="round">
        <path data-body-region="head" class="body-region-shape" d="M178 37 Q210 13 242 37 L251 77 Q247 111 210 122 Q173 111 169 77 Z"/>
        <path data-body-region="neck" class="body-region-shape" d="M190 119 L230 119 L235 153 L185 153 Z"/>
        <path data-body-region="chest" class="body-region-shape" d="M157 151 Q210 132 263 151 L279 250 L256 292 L164 292 L141 250 Z"/>
        <path data-body-region="abdomen" class="body-region-shape" d="M164 292 L256 292 L251 365 L169 365 Z"/>
        <path data-body-region="pelvis" class="body-region-shape" d="M169 365 L251 365 L260 408 L160 408 Z"/>
        <path data-body-region="left-arm" class="body-region-shape" d="M143 160 L116 174 L84 284 L101 291 L151 205 Z"/>
        <path data-body-region="right-arm" class="body-region-shape" d="M277 160 L304 174 L336 284 L319 291 L269 205 Z"/>
        <path data-body-region="left-hand" class="body-region-shape" d="M84 284 L74 324 L94 337 L110 296 Z"/>
        <path data-body-region="right-hand" class="body-region-shape" d="M336 284 L346 324 L326 337 L310 296 Z"/>
        <path data-body-region="left-leg" class="body-region-shape" d="M160 408 L207 408 L201 574 L176 600 L152 594 Z"/>
        <path data-body-region="right-leg" class="body-region-shape" d="M213 408 L260 408 L268 594 L244 600 L219 574 Z"/>
      </g><g class="body-energy-overlays">${energyOverlay.map(mark=>{const pt=centers[mark.regionKey];return pt?`<circle cx="${pt[0]}" cy="${pt[1]}" r="17" fill="${esc(mark.color)}" fill-opacity=".18" stroke="${esc(mark.color)}" stroke-opacity=".9" stroke-width="2"><title>${esc(mark.energyId)} · relación confirmada</title></circle>`:''}).join('')}</g><g fill="none" stroke="rgba(220,230,242,.38)" stroke-width="1"><path d="M210 124 V603" stroke-dasharray="3 7"/><path d="M141 250 H279 M164 365 H256 M160 408 H260"/></g>
      <g fill="#dce5ee" font-family="monospace" font-size="8"><text x="210" y="20" text-anchor="middle">ANATOMICAL REFERENCE · NOT TO SCALE</text></g>
    </svg><div class="body-region-index">${regions.map(r=>`<button class="body-region-chip ${r.record?'has-data':''}" data-body-region="${r.id}"><span>${esc(r.name)}</span><small>${r.record?esc(r.record.status):'SIN REGISTRO'}</small></button>`).join('')}${customRegions.map(r=>`<button class="body-region-chip has-data" data-body-region="${esc(r.id)}"><span>${esc(r.title)}</span><small>${esc(r.status)}</small></button>`).join('')}</div></section>
    <section class="panel body-region-detail" id="bodyRegionDetail"><div class="panel-head"><h3>Expediente de región</h3><small>SELECCIÓN REQUERIDA</small></div><div class="empty-state">Selecciona una zona del modelo para consultar su documentación. Las energías desconocidas permanecen sin asignación.</div><div class="body-layer-panel"><div class="panel-head"><h3>Capas energéticas disponibles</h3><small>SOLO REGISTROS EXPLÍCITOS</small></div>${energyItems.length?energyItems.map(x=>`<label class="body-layer-toggle"><input type="checkbox" data-atlas-layer="${esc(x.id)}" ${selectedLayers.includes(x.id)?'checked':''}><span>${esc(x.title||x.payload?.name||x.content)}</span><small>${esc(x.status||'Pendiente')}</small></label>`).join(''):'<p class="field-help">No hay expedientes de energía añadidos todavía.</p>'}<p class="field-help">Activar una capa no asigna una energía a ninguna región. Solo se resaltan relaciones documentadas explícitamente.</p></div></section></div>
    <div class="note-box"><p><strong>Integridad de datos:</strong> este esquema no es un modelo médico ni establece ubicaciones energéticas del canon. Los sistemas anatómicos y las relaciones energéticas deben añadirse con fuentes, procedencia y estado documental.</p></div>`;
  }
  function emblemSvg(r) {
    const p=r.payload||{}, symbol=esc(p.symbol||'✧'), accent=esc(p.accent||'#d8dfe8'), background=esc(p.background||'#090b10'), shape=p.shape||'circle';
    const geom=shape==='diamond'?'<path d="M100 22 L178 100 L100 178 L22 100 Z"/>':shape==='hexagon'?'<path d="M55 22 H145 L178 100 L145 178 H55 L22 100 Z"/>':shape==='square'?'<rect x="28" y="28" width="144" height="144" rx="18"/>':'<circle cx="100" cy="100" r="76"/>';
    const anim=['pulse','rotate','shimmer'].includes(p.animation)?p.animation:'none',glow=Math.max(0,Math.min(100,Number(p.glow??40)));
    return `<svg class="ue-emblem-svg" data-animation="${anim}" style="--emblem-glow:${glow/100}" viewBox="0 0 200 200" role="img" aria-label="${esc(r.title)}"><defs><radialGradient id="eg-${esc(r.id.replace(/[^a-z0-9]/gi,''))}"><stop offset="0" stop-color="${accent}" stop-opacity="${.08+glow/250}"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs><rect class="emblem-background" x="2" y="2" width="196" height="196" rx="18" fill="${background}"/><circle cx="100" cy="100" r="96" fill="url(#eg-${esc(r.id.replace(/[^a-z0-9]/gi,''))})"/><g fill="none" stroke="${accent}" stroke-width="2.2">${geom}</g><g fill="${accent}" font-size="58" text-anchor="middle" dominant-baseline="central" font-family="serif"><text x="100" y="101">${symbol}</text></g></svg>`;
  }
  function renderEmblems() {
    const items=activeRecords('emblem');
    return `<div class="ue-header"><div><span class="kicker">IDENTIDAD VISUAL · BIBLIOTECA CENTRAL</span><h1 class="page-title">Heráldica y emblemas</h1><p class="page-description">Colección editable de símbolos, insignias y emblemas. Los diseños creados aquí son recursos visuales; su significado narrativo solo será canónico cuando se documente y apruebe.</p></div><div class="ue-header-actions">${window.ArchiveCloud?.isAdmin?.()?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="emblem">＋ Crear emblema</button>`:''}</div></div>
    ${items.length?`<div class="ue-emblem-grid">${items.map(r=>`<article class="panel ue-emblem-card">${emblemSvg(r)}<div><span class="ue-type-tag">${esc(r.payload?.scope||'Colección')}</span><h3>${esc(r.title)}</h3><p>${esc(r.content||r.payload?.description||'Sin descripción.')}</p><small>${esc(r.status)} · ${r.is_published?'COMPARTIDO':'BORRADOR'}</small><div class="ue-emblem-actions"><button class="btn" data-ue-emblem-apply="${esc(r.id)}">Aplicar a interfaz</button>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn" data-page="universal-editor" data-ue-record-open="${esc(r.id)}">Editar</button>`:''}</div></div></article>`).join('')}</div>`:`<section class="panel ue-empty-module"><div class="ue-empty-symbol">✧</div><h2>La biblioteca está preparada</h2><p>Aún no hay emblemas personalizados. Crea el primero desde el estudio gráfico; podrás asignarle símbolo, geometría, colores, significado, procedencia y variantes.</p>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="emblem">Abrir estudio gráfico ↗</button>`:''}</section>`}
    <div class="note-box"><p>Los emblemas aplicados a la interfaz afectan a la apariencia de este navegador. La asignación como identidad general puede sincronizarse mediante la ficha del emblema, pero las preferencias personales permanecen locales.</p></div>`;
  }
  function renderCustomRecordsPage() {
    const canEdit=window.ArchiveCloud?.isAdmin?.();const all=activeRecords().filter(r=>!r.source_id&&(r.is_published||canEdit));
    return `<div class="ue-header"><div><span class="kicker">ARCHIVO EXTENSIBLE</span><h1 class="page-title">Registros ampliados</h1><p class="page-description">Contenido adicional creado desde el Editor Universal. Los registros se agrupan por tipo y estado, y conservan sus relaciones en campos estructurados.</p></div><div class="ue-header-actions"><button class="btn primary" data-page="universal-editor">Abrir Editor Universal</button></div></div>${all.length?`<div class="ue-custom-grid">${all.map(r=>`<article class="panel ue-record-card"><div class="ue-record-top"><span class="ue-type-tag">${esc(TYPE_LABEL[r.record_type]||r.record_type)}</span><span class="status-pill">${esc(r.status)}</span></div><h3>${esc(r.title)}</h3><p>${esc(r.content||r.payload?.description||'')}</p><small>${r.is_published?'PUBLICADO':'PRIVADO'} · ${esc((r.tags||[]).join(' · '))}</small>${canEdit?`<div class="ue-form-actions"><button class="btn" data-ue-load="${esc(r.id)}" data-ue-type="${esc(r.record_type)}">Editar</button><button class="btn danger" data-ue-archive="${esc(r.id)}">Archivar</button><button class="btn" data-ue-history="${esc(r.id)}">Historial</button></div>`:''}</article>`).join('')}</div>`:'<div class="empty-state">Todavía no hay registros personalizados.</div>'}<div class="note-box"><p>Este registro acepta tipos personalizados y campos arbitrarios. La información se conserva en el campo estructurado payload y se sincroniza mediante la tabla universal de Supabase cuando la migración está instalada.</p></div>`;
  }
  function populateTypeControls(type=activeType) {
    activeType=type;
    const typeSelect=document.getElementById('ueType'); if(typeSelect)typeSelect.value=type;
    const existing=document.getElementById('ueExisting'); if(existing)existing.innerHTML=optionList(type);
    const customWrap=document.getElementById('ueCustomTypeWrap'); if(customWrap)customWrap.hidden=type!=='custom';
    const studio=document.getElementById('ueEmblemStudio');if(studio)studio.hidden=type!=='emblem';
    renderRecordLists();
  }
  function loadIntoForm(value) {
    const type=document.getElementById('ueType')?.value||activeType;
    let rec=null;
    if(value.startsWith('source:')) { const source=value.slice(7); const item=baseItems(type).find(x=>sourceId(type,x)===source); if(item)rec=sourceRecord(type,item); }
    else if(value.startsWith('record:')) rec=getRecord(value.slice(7));
    if(!rec)return resetForm(false);
    editingId=rec.id;
    const $=id=>document.getElementById(id);
    $('ueRecordId').value=rec.id||''; $('ueSourceId').value=rec.source_id||''; $('ueTitle').value=rec.title||''; $('ueStatus').value=rec.status||'Pendiente'; $('ueContent').value=rec.content||''; $('ueTags').value=(rec.tags||[]).join(', '); $('uePublished').checked=true; $('uePublished').disabled=true; $('uePayload').value=JSON.stringify(rec.payload||{},null,2);
    $('ueArchiveCurrent').disabled=false;
    $('ueExisting').value=rec.source_id?`source:${rec.source_id}`:`record:${rec.id}`;
    renderPayloadFieldRows(rec.payload||{});setEmblemControls(rec.payload||{});
    const feedback=$('ueFormFeedback'); if(feedback)feedback.textContent=`Editando ${rec.source_id?'registro base':'registro añadido'} · ${rec.id}`;
  }
  function resetForm(populate=true) {
    editingId=null;
    const $=id=>document.getElementById(id); if(!$('ueRecordId'))return;
    $('ueRecordId').value=''; $('ueSourceId').value=''; $('ueTitle').value=''; $('ueStatus').value='Pendiente'; $('ueContent').value=''; $('ueTags').value=''; $('uePublished').checked=!!window.ArchiveCloud?.isAdmin?.(); $('uePublished').disabled=true; $('uePayload').value=JSON.stringify(makeDefaultPayload($('ueType').value),null,2); $('ueArchiveCurrent').disabled=true;
    $('ueExisting').value=''; $('ueFormFeedback').textContent='Nuevo registro. Completa los campos y guarda.';
    try{renderPayloadFieldRows(JSON.parse($('uePayload').value||'{}'));}catch{renderPayloadFieldRows({});}setEmblemControls({});
    if(populate)populateTypeControls($('ueType').value);
  }
  function renderRecordLists() {
    const type=document.getElementById('ueType')?.value||activeType;
    const list=document.getElementById('ueRecordList'),trash=document.getElementById('ueTrashList');
    if(!list||!trash)return;
    const query=(document.getElementById('ueSearch')?.value||'').toLowerCase();
    const items=listForType(type,true);
    const visible=items.filter(r=>!r.is_deleted&&(!query||`${r.title} ${r.content} ${r.status} ${(r.tags||[]).join(' ')}`.toLowerCase().includes(query)));
    const removed=items.filter(r=>r.is_deleted);
    list.innerHTML=visible.length?visible.map(r=>recordCard(r)).join(''):'<div class="empty-state">No hay registros en esta colección. Puedes crear uno nuevo.</div>';
    trash.innerHTML=removed.length?removed.map(r=>recordCard(r,true)).join(''):'<div class="empty-state">La papelera está vacía para esta colección.</div>';
    const select=document.getElementById('ueExisting'); if(select){const val=select.value;select.innerHTML=optionList(type);if([...select.options].some(o=>o.value===val))select.value=val;}
  }
  function setFeedback(message, error=false) { const el=document.getElementById('ueFormFeedback'); if(el){el.textContent=message;el.classList.toggle('is-error',error);} }
  function refreshCurrent(){ window.ArchiveApp?.refreshCurrent?.(); }
  async function handleSave(form) {
    if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Solo la cuenta propietaria puede modificar el Archivo.');
    const $=id=>document.getElementById(id); const type=$('ueType').value;
    const title=$('ueTitle').value.trim(); if(!title)throw new Error('El título es obligatorio.');
    let payload; try { payload=payloadFromRows();if(type==='emblem')emblemControlsToPayload(payload);$('uePayload').value=JSON.stringify(payload,null,2); } catch(err){ throw new Error(`Campos estructurados no válidos: ${err.message}`); }
    const selected=$('ueExisting').value; let source=$('ueSourceId').value||null; let previous=null;
    if(selected.startsWith('source:')) { source=selected.slice(7); previous=recordForSource(type,source) || (baseItems(type).find(x=>sourceId(type,x)===source)?sourceRecord(type,baseItems(type).find(x=>sourceId(type,x)===source)):null); }
    else if(selected.startsWith('record:')) previous=getRecord(selected.slice(7));
    const id=previous?.id || (source?`base:${type}:${source}`:uid());
    const content=$('ueContent').value;
    if(type==='character'){payload.name=title;payload.description=content;payload.status=$('ueStatus').value;}
    else if(type==='ability'){payload.name=title;payload.detail=content;payload.status=$('ueStatus').value;}
    else if(type==='book'){payload.name=title;payload.subtitle=content;if(!source)payload.number=Number(payload.number)||D.books.length+1;}
    else if(type==='chapter'){payload.title=title;payload.brief=content;payload.status=$('ueStatus').value;if(!source){payload.bookId=payload.bookId||D.books[0]?.id||'book-1';payload.number=Number(payload.number)||((D.books.find(b=>b.id===payload.bookId)?.chapters.length||0)+1);payload.tags=Array.isArray(payload.tags)&&payload.tags.length?payload.tags:$('ueTags').value.split(',').map(x=>x.trim()).filter(Boolean);}}
    else if(type==='event'){payload.label=title;payload.note=content;payload.status=$('ueStatus').value;}
    else {payload.title=title;payload.name=payload.name||title;payload.description=content;payload.status=$('ueStatus').value;}
    if(type==='custom')payload.custom_type=$('ueCustomType').value.trim()||payload.custom_type||'Colección personalizada';
    if(previous)addRevision(previous,'UPDATE');
    const rec={id,record_type:type,source_id:source,title,content,status:$('ueStatus').value,is_published:true,is_deleted:false,tags:$('ueTags').value.split(',').map(x=>x.trim()).filter(Boolean),payload,updated_at:new Date().toISOString(),sync_state:'pending',local_only:false};
    const index=records.findIndex(x=>x.id===id); if(index>=0)records[index]=rec;else records.unshift(rec);
    saveLocal();applyOverrides();
    if(window.ArchiveCloud?.isAdmin?.()) {
      try { rec.is_published=rec.record_type==='development_snippet'?false:true; await window.ArchiveCloud.saveRecord(toCloudRow(rec)); rec.sync_state='synced'; delete rec.sync_error; saveLocal(); setFeedback('Registro guardado y sincronizado con Supabase.'); }
      catch(err){rec.sync_error=err.message;saveLocal();setFeedback(`Se guardó localmente, pero no se sincronizó: ${err.message}`,true);throw err;}
    } else setFeedback('Registro guardado en este dispositivo. Inicia sesión como administradora para compartirlo.');
    activeType=type;renderRecordLists();refreshCurrent();
    return rec;
  }
  async function createRecord(type,data={}) {
    if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Solo la cuenta propietaria puede crear registros.');
    if(!TYPE_LABEL[type]) throw new Error('Tipo de registro no reconocido.');
    const rec={id:uid(),record_type:type,source_id:null,title:String(data.title||'Registro sin título').trim(),content:String(data.content||''),status:String(data.status||'Pendiente'),is_published:true,is_deleted:false,tags:Array.isArray(data.tags)?data.tags:[],payload:data.payload&&typeof data.payload==='object'?clone(data.payload):{},position:Number(data.position)||0,updated_at:new Date().toISOString(),sync_state:'pending',local_only:false};
    return persistRecord(rec);
  }
  function selectRecordInEditor(id) {
    const rec=getRecord(id); if(!rec)return;
    localStorage.setItem('archive-ue-open-record',id);
    if(document.getElementById('ueType')) { populateTypeControls(rec.record_type); loadIntoForm(`record:${id}`); }
  }
  function appendModuleRecords(page, root) {
    const map={}; // Los módulos Fragmento y Bibliografía renderizan sus registros directamente; evita duplicados.
    const spec=map[page]; if(!spec)return;
    const items=listForType(spec[0],false); if(!items.length)return;
    const section=document.createElement('section');section.className='panel ue-module-records';
    const canEdit=window.ArchiveCloud?.isAdmin?.();
    section.innerHTML=`<div class="panel-head"><h3>${esc(spec[1])}</h3><small>${items.length} REGISTROS · BASE / LOCAL / NUBE</small></div><div class="ue-module-record-grid">${items.map(r=>`<article class="ue-module-record"><span class="ue-type-tag">${esc(r.status||'Pendiente')}</span><h4>${esc(r.title)}</h4><p>${esc(r.content||r.payload?.description||'Sin descripción ampliada.')}</p><small>${esc((r.tags||[]).join(' · '))}</small>${canEdit?`<button class="btn" data-ue-load="${esc(r.id)}" data-ue-type="${esc(r.record_type)}" data-ue-source="${esc(r.source_id||'')}">Editar ficha ↗</button>`:''}</article>`).join('')}</div>`;
    root.appendChild(section);
  }
  function renderRegionDetail(key) {
    const reg=BODY_REGIONS.find(x=>x[0]===key);const record=getRegionRecord(key)||activeRecords('body_region').find(r=>r.id===key);const name=reg?.[1]||record?.title||'Región personalizada';const box=document.getElementById('bodyRegionDetail');if(!box)return;
    box.innerHTML=`<div class="panel-head"><h3>${esc(name)}</h3><small>${record?'EXPEDIENTE DISPONIBLE':'SIN DOCUMENTACIÓN'}</small></div>${record?`<span class="status-pill">${esc(record.status)}</span><div class="body-region-content">${esc(record.content||record.payload.description||'Sin descripción.')}</div><div class="detail-grid"><div class="detail-cell"><label>SISTEMA ANATÓMICO</label><b>${esc(record.payload.anatomicalSystem||'No especificado')}</b></div><div class="detail-cell"><label>RELACIÓN ENERGÉTICA</label><b>${esc(record.payload.relationStatus||'Pendiente')}</b></div><div class="detail-cell"><label>FUENTE / PROCEDENCIA</label><b>${esc(record.payload.verifiedSource||'No registrada')}</b></div></div><p class="field-help">Las relaciones energéticas solo se muestran si han sido introducidas y aprobadas explícitamente.</p>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn" data-ue-edit-region="${esc(record.id)}">Editar expediente</button>`:''}`:`<div class="empty-state">No hay datos confirmados para esta región. No se asignará ninguna energía por inferencia.</div><button class="btn primary" data-page="universal-editor" data-ue-type-open="body_region">Crear expediente de región ↗</button>`}`;
  }
  function applyPrimaryEmblem(record) {
    if(!record?.id){return false;}
    if(!record.is_published && !window.ArchiveCloud?.isAdmin?.())return false;
    const p=record.payload||{};localStorage.setItem('archive-primary-emblem',record.id);
    document.documentElement.style.setProperty('--archive-emblem-accent',p.accent||'#d8dfe8');
    const sigil=document.querySelector('.brand-sigil');if(sigil){sigil.dataset.customSymbol=p.symbol||'✧';sigil.setAttribute('aria-label',record.title||'Emblema del Archivo');}
    document.body.dataset.emblemShape=p.shape||'circle';
    document.body.dataset.emblemAnimation=p.animation||'none';
    return true;
  }

  document.addEventListener('input', e=>{
    if(e.target.closest('#uePayloadFieldList')){syncPayloadJsonFromRows();if(document.getElementById('ueType')?.value==='emblem'){try{renderEmblemPreview(payloadFromRows());}catch{}}}
    if(e.target.matches('#ueEmblemSymbol,#ueEmblemShape,#ueEmblemAccent,#ueEmblemBackground,#ueEmblemScope,#ueEmblemAnimation,#ueEmblemGlow'))syncEmblemControlsToJson();
  });
  document.addEventListener('change', e=>{
    if(e.target.id==='uePayload'){try{renderPayloadFieldRows(parsePayloadText());setEmblemControls(parsePayloadText());}catch(err){setFeedback(`JSON no válido: ${err.message}`,true);}}
    if(e.target.matches('#ueEmblemSymbol,#ueEmblemShape,#ueEmblemAccent,#ueEmblemBackground,#ueEmblemScope,#ueEmblemAnimation,#ueEmblemGlow'))syncEmblemControlsToJson();
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-ue-add-field]')){addPayloadField();return;}
    const remove=e.target.closest('[data-ue-remove-field]');if(remove){const row=remove.closest('[data-ue-field-row]');row?.remove();syncPayloadJsonFromRows();return;}
    if(e.target.closest('[data-ue-open-full-chapter]')){const source=document.getElementById('ueSourceId')?.value;const recordId=document.getElementById('ueRecordId')?.value;const type=document.getElementById('ueType')?.value;if(type!=='chapter'){window.ArchiveApp?.notify?.('Selecciona un capítulo','El editor completo de 18 párrafos está disponible para capítulos.');return;}const chapterId=source||recordId;if(chapterId&&D.docs.some(x=>x.id===chapterId)){window.ArchiveApp?.openChapterEditor?.(chapterId);return;}window.ArchiveApp?.notify?.('Primero guarda el capítulo','Guarda el registro nuevo y vuelve a abrir el editor de los 18 párrafos.');return;}
  });

  document.addEventListener('change', e=>{
    if(e.target.id==='ueType') { populateTypeControls(e.target.value); resetForm(false); }
    if(e.target.id==='ueExisting') { if(e.target.value)loadIntoForm(e.target.value);else resetForm(false); }
  });
  document.addEventListener('input', e=>{if(e.target.id==='ueSearch')renderRecordLists();});
  document.addEventListener('submit', async e=>{
    if(e.target.id!=='universalRecordForm')return;
    e.preventDefault();try{await handleSave(e.target);window.ArchiveApp?.notify?.('Registro guardado','La ficha se conservó y se actualizó su estado de sincronización.');}catch(err){window.ArchiveApp?.notify?.('No se pudo guardar completamente',err.message);}
  });
  document.addEventListener('click', async e=>{
    const typeOpen=e.target.closest('[data-ue-type-open]');if(typeOpen){sessionStorage.setItem('archive-ue-type',typeOpen.dataset.ueTypeOpen);sessionStorage.removeItem('archive-ue-record');if(typeOpen.dataset.ueBookId)sessionStorage.setItem('archive-ue-book-id',typeOpen.dataset.ueBookId);else sessionStorage.removeItem('archive-ue-book-id');}
    const editRegion=e.target.closest('[data-ue-edit-region]');if(editRegion){sessionStorage.setItem('archive-ue-record',editRegion.dataset.ueEditRegion);window.ArchiveApp?.navigate?.('universal-editor');return;}
    const load=e.target.closest('[data-ue-load]');if(load){e.stopPropagation();const type=load.dataset.ueType||activeType;if(!document.getElementById('ueType')){sessionStorage.setItem('archive-ue-type',type);if(load.dataset.ueSource){sessionStorage.setItem('archive-ue-source',load.dataset.ueSource);sessionStorage.removeItem('archive-ue-record');}else{sessionStorage.setItem('archive-ue-record',load.dataset.ueLoad);sessionStorage.removeItem('archive-ue-source');}window.ArchiveApp?.navigate?.('universal-editor');return;}populateTypeControls(type);if(load.dataset.ueSource)loadIntoForm(`source:${load.dataset.ueSource}`);else loadIntoForm(`record:${load.dataset.ueLoad}`);document.getElementById('ueTitle')?.focus();return;}
    const restore=e.target.closest('[data-ue-restore]');if(restore){try{await restoreRecord(restore.dataset.ueRestore);renderRecordLists();refreshCurrent();window.ArchiveApp?.notify?.('Registro restaurado','El elemento salió de la papelera.');}catch(err){window.ArchiveApp?.notify?.('No se pudo restaurar',err.message);}return;}
    const archive=e.target.closest('[data-ue-archive]');if(archive){try{const ok=await archiveRecord(archive.dataset.ueArchive);if(ok){renderRecordLists();refreshCurrent();window.ArchiveApp?.notify?.('Registro archivado','Puedes recuperarlo desde la papelera.');}}catch(err){window.ArchiveApp?.notify?.('No se pudo archivar',err.message);}return;}
    const conflict=e.target.closest('[data-ue-resolve-conflict]');if(conflict){try{await resolveConflict(conflict.dataset.ueResolveConflict,conflict.dataset.choice);window.ArchiveApp?.notify?.('Conflicto resuelto',conflict.dataset.choice==='remote'?'Se conservó la versión de Supabase.':'Se conservará la versión local y se volverá a sincronizar.');}catch(err){window.ArchiveApp?.notify?.('No se pudo resolver',err.message);}return;}
    const history=e.target.closest('[data-ue-history]');if(history){await renderRevisionHistory(history.dataset.ueHistory);return;}
    const restoreRevisionButton=e.target.closest('[data-ue-restore-revision]');if(restoreRevisionButton){try{await restoreRevision(restoreRevisionButton.dataset.ueRestoreRevision,restoreRevisionButton.dataset.origin,restoreRevisionButton.dataset.recordId);window.ArchiveApp?.notify?.('Versión restaurada','La versión elegida se ha recuperado.');}catch(err){window.ArchiveApp?.notify?.('No se pudo restaurar',err.message);}return;}
    if(e.target.closest('[data-ue-new]')){resetForm();return;}
    if(e.target.closest('[data-ue-archive-current]')){let id=document.getElementById('ueRecordId')?.value;const source=document.getElementById('ueSourceId')?.value;const type=document.getElementById('ueType')?.value;if(source&&!getRecord(id)){const rec=ensureRecordForSource(type,source);id=rec?.id||id;}if(id){try{const ok=await archiveRecord(id);if(ok){resetForm();renderRecordLists();refreshCurrent();window.ArchiveApp?.notify?.('Registro archivado','Puedes recuperarlo desde la papelera.');}}catch(err){window.ArchiveApp?.notify?.('No se pudo archivar',err.message);}}return;}
    if(e.target.closest('[data-ue-publish]')){try{const n=await publishPending();refreshCurrent();window.ArchiveApp?.notify?.('Sincronización completada',`${n} registros universales enviados a Supabase.`);}catch(err){window.ArchiveApp?.notify?.('Sincronización incompleta',err.message);}return;}
    if(e.target.closest('[data-ue-export]')){const blob=new Blob([JSON.stringify({format:'kyokkoshin-universal-records',version:1,exportedAt:new Date().toISOString(),records,revisions:parseStore(REV_KEY,[])},null,2)],{type:'application/json'});downloadBlob(blob,`kyokkoshin-registros-universales-${new Date().toISOString().slice(0,10)}.json`);return;}
    if(e.target.closest('[data-ue-import-trigger]')){if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Solo la cuenta propietaria puede importar registros.');document.getElementById('ueImportFile')?.click();return;}
    const emblem=e.target.closest('[data-ue-emblem-apply]');if(emblem){if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Solo la cuenta propietaria puede modificar emblemas.');const rec=getRecord(emblem.dataset.ueEmblemApply);if(rec){records.filter(r=>r.record_type==='emblem').forEach(r=>{r.payload={...(r.payload||{}),isPrimary:r.id===rec.id};if(r.id===rec.id||r.payload?.isPrimary){r.sync_state='pending';}});rec.payload={...(rec.payload||{}),isPrimary:true};saveLocal();applyPrimaryEmblem(rec);if(window.ArchiveCloud?.isAdmin?.())publishPending().catch(err=>window.ArchiveApp?.notify?.('Emblema aplicado localmente','No se pudo compartir: '+err.message));}window.ArchiveApp?.notify?.('Emblema aplicado','La selección se guardó en este navegador y se publicará si tienes sesión administradora.');return;}
    const editEmblem=e.target.closest('[data-ue-record-open]');if(editEmblem){sessionStorage.setItem('archive-ue-record',editEmblem.dataset.ueRecordOpen);window.ArchiveApp?.navigate?.('universal-editor');return;}
  });
  document.addEventListener('change', async e=>{
    if(e.target.id!=='ueImportFile'||!e.target.files?.[0])return;
    try{if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Solo la cuenta propietaria puede importar registros.');const data=JSON.parse(await e.target.files[0].text());if(data.format!=='kyokkoshin-universal-records'||!Array.isArray(data.records))throw new Error('El archivo no tiene el formato de registros universales.');for(const r of data.records){const imported={...r,is_published:r.record_type==='development_snippet'?false:true,sync_state:'pending'};const i=records.findIndex(x=>x.id===r.id);if(i>=0)addRevision(records[i],'IMPORT');if(i>=0)records[i]=imported;else records.push(imported);}saveLocal();applyOverrides();await publishPending();refreshCurrent();window.ArchiveApp?.notify?.('Importación completada',`${data.records.length} registros procesados y publicados.`);}catch(err){window.ArchiveApp?.notify?.('No se pudo importar',err.message);}e.target.value='';
  });
  function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}

  // La cola universal se reintenta desde el publicador global de ArchiveApp para evitar dos procesos simultáneos.
  window.addEventListener('archive:records-changed',e=>{if(Array.isArray(e.detail?.records)){mergeRemoteRows(e.detail.records);refreshCurrent();}else if(e.detail?.refresh){window.ArchiveApp?.syncCloudPublic?.();}});
  function afterEditorRender(){const type=sessionStorage.getItem('archive-ue-type');const recordId=sessionStorage.getItem('archive-ue-record');const sourceIdValue=sessionStorage.getItem('archive-ue-source');const bookId=sessionStorage.getItem('archive-ue-book-id');const characterId=sessionStorage.getItem('archive-ue-character-id');if(type){populateTypeControls(type);sessionStorage.removeItem('archive-ue-type');}else populateTypeControls(activeType);if(sourceIdValue){loadIntoForm(`source:${sourceIdValue}`);sessionStorage.removeItem('archive-ue-source');}else if(recordId){selectRecordInEditor(recordId);sessionStorage.removeItem('archive-ue-record');}else if(type){resetForm(false);if(type==='book_editorial'&&bookId){const book=D.books.find(x=>x.id===bookId);document.getElementById('ueTitle').value=`Desarrollo editorial · ${book?.name||bookId}`;const payload=makeDefaultPayload('book_editorial');payload.bookId=bookId;document.getElementById('uePayload').value=JSON.stringify(payload,null,2);document.getElementById('ueContent').value='';renderPayloadFieldRows(payload);sessionStorage.removeItem('archive-ue-book-id');}if(type==='character_editorial'&&characterId){const character=D.characters.find(x=>x.id===characterId);document.getElementById('ueTitle').value=`Biografía ampliada · ${character?.name||characterId}`;const payload=makeDefaultPayload('character_editorial');payload.characterId=characterId;document.getElementById('uePayload').value=JSON.stringify(payload,null,2);document.getElementById('ueContent').value='';renderPayloadFieldRows(payload);sessionStorage.removeItem('archive-ue-character-id');}if(type==='chapter'&&bookId){const payload=makeDefaultPayload('chapter');payload.bookId=bookId;payload.number=(D.books.find(x=>x.id===bookId)?.chapters.length||0)+1;document.getElementById('uePayload').value=JSON.stringify(payload,null,2);document.getElementById('ueTitle').value='Nuevo capítulo complementario';document.getElementById('ueContent').value='';renderPayloadFieldRows(payload);sessionStorage.removeItem('archive-ue-book-id');}}else{try{renderPayloadFieldRows(parsePayloadText());}catch{renderPayloadFieldRows({});}setEmblemControls({});}}
  window.ArchiveUniversal={
    renderEditor,renderBodyAtlas,renderEmblems,renderCustomRecordsPage,appendModuleRecords,afterEditorRender,
    applyOverrides,mergeRemoteRows,resolveConflict,publishPending,allRecords:()=>clone(records),getRecord,sourceId,listForType,recordsForModule,displayItems,saveLocal,
    getBookEditorial:(bookId)=>{const rec=activeRecords('book_editorial').find(r=>r.payload?.bookId===bookId);return rec?{title:rec.title,content:rec.content,payload:clone(rec.payload)}:null;},getSourceRecord:(type,id)=>{const rec=records.find(r=>r.record_type===type&&r.source_id===String(id)&&!r.is_deleted);return rec&&(rec.is_published||window.ArchiveCloud?.isAdmin?.())?clone(rec):null;},renderBookEditorial,renderCharacterEditorial,
    selectRecordInEditor,applyPrimaryEmblem,refreshCurrent,downloadBlob,getRegionRecord,renderRegionDetail,
    createRecord,archiveRecord,restoreRecord, getSyncSummary:()=>({total:records.length,pending:records.filter(r=>r.sync_state!=='synced').length,private:records.filter(r=>!r.is_published&&!r.is_deleted).length,deleted:records.filter(r=>r.is_deleted).length})
  };
  document.addEventListener('click',e=>{
    const view=e.target.closest('[data-body-view]');if(view){const svg=document.querySelector('.body-schematic');if(svg){svg.classList.remove('view-front','view-back','view-side','view-depth');svg.classList.add('view-'+view.dataset.bodyView);document.querySelectorAll('[data-body-view]').forEach(x=>x.classList.toggle('active',x===view));}return;}
    const bookEditorial=e.target.closest('[data-ue-book-editorial]');if(bookEditorial){const bookId=bookEditorial.dataset.ueBookEditorial;const existing=activeRecords('book_editorial').find(r=>r.payload?.bookId===bookId);sessionStorage.setItem('archive-ue-type','book_editorial');if(existing)sessionStorage.setItem('archive-ue-record',existing.id);else{sessionStorage.removeItem('archive-ue-record');sessionStorage.setItem('archive-ue-book-id',bookId);}window.ArchiveApp?.navigate?.('universal-editor');return;}
    const characterEditorial=e.target.closest('[data-ue-character-editorial]');if(characterEditorial){const characterId=characterEditorial.dataset.ueCharacterEditorial;const existing=activeRecords('character_editorial').find(r=>r.payload?.characterId===characterId);sessionStorage.setItem('archive-ue-type','character_editorial');if(existing)sessionStorage.setItem('archive-ue-record',existing.id);else{sessionStorage.removeItem('archive-ue-record');sessionStorage.setItem('archive-ue-character-id',characterId);}window.ArchiveApp?.navigate?.('universal-editor');return;}
    const region=e.target.closest('[data-body-region]');if(region){const key=region.dataset.bodyRegion;document.querySelectorAll('[data-body-region]').forEach(x=>x.classList.toggle('selected',x.dataset.bodyRegion===key));renderRegionDetail(key);return;}
  });
  document.addEventListener('change',e=>{if(e.target.matches('[data-atlas-layer]')){const list=parseStore('archive-atlas-energy-layers-v1',[]);const id=e.target.dataset.atlasLayer;const next=e.target.checked?[...new Set([...list,id])]:list.filter(x=>x!==id);localStorage.setItem('archive-atlas-energy-layers-v1',JSON.stringify(next));}});
  window.ArchiveUniversal.applyPrimaryEmblem(getRecord(localStorage.getItem('archive-primary-emblem'))||{});
})();
