(() => {
  'use strict';
  const D = window.ARCHIVE_DATA;
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeJSON = (key, fallback) => { try { const v=JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const BACKUP_STORAGE_KEYS = ['archive-universal-records-v1','archive-universal-revisions-v1','archive-v2-workspace-v1','archive-knowledge-workspace-v2','aurion.lote06.workspace.v1','aurion.lote07.workspace.v1','aurion.lote08.workspace.v1','aurion-nav-groups','archive-ue-open-record','archive-upload-target','kyokkoshin-v2-workspace','kyokkoshin-editorial-assistant-drafts-v1','aurion-ai-local-proposals-v1','archive-atlas-energy-layers-v1','archive-primary-emblem','archive-custom-ambient-id','aurion-gallery-records-v1'];
  const BACKUP_STORAGE_PREFIXES = ['archive-custom-sfx-'];
  const DEFAULT_SETTINGS = {theme:'dark',density:'compact',motion:'full',performance:'balanced',sidebar:false,right:true,topbar:true,taskbar:true,statusbar:true,sound:false,ambient:false,master:0.92,uiVolume:0.92,musicVolume:0.82,brightness:100,language:'es',readingMode:'compact'};
  const store = {
    settings: safeJSON('archive-settings', DEFAULT_SETTINGS),
    progress: safeJSON('archive-progress', {visited:[],visitedBooks:[],discoveries:[],completed:[]}),
    favorites: safeJSON('archive-favorites', []),
    recent: safeJSON('archive-recent', []),
    drafts: safeJSON('archive-drafts', []),
    sources: safeJSON('archive-sources', []),
    remoteImages: safeJSON('archive-remote-images', []),
    notes: safeJSON('archive-notes', {}),
    workspace: safeJSON('archive-workspace', []),
    history: safeJSON('archive-history', []),
    contentEdits: safeJSON('archive-content-edits', {}),
    cloudConflicts: safeJSON('archive-cloud-conflicts', {}),
    customSections: safeJSON('archive-custom-sections', []),
    galleryRecords: safeJSON('aurion-gallery-records-v1', [])
  };
  // Normaliza datos locales antiguos o dañados sin descartar campos compatibles.
  const isRecord = value => !!value && typeof value === 'object' && !Array.isArray(value);
  store.settings = {...DEFAULT_SETTINGS, ...(isRecord(store.settings) ? store.settings : {})};
  // V2.5V compact-layout migration: conserva preferencias personalizadas y actualiza el antiguo modo estructurado por defecto.
  try {
    const migrationKey = 'aurion-compact-layout-default-v1';
    if (localStorage.getItem(migrationKey) !== 'done') {
      if (store.settings.readingMode === 'structured') store.settings.readingMode = 'compact';
      localStorage.setItem('archive-settings', JSON.stringify(store.settings));
      localStorage.setItem(migrationKey, 'done');
    }
  } catch (error) { console.warn('No se pudo guardar la preferencia compacta inicial.', error); }
  store.progress = {...{visited:[],visitedBooks:[],discoveries:[],completed:[]}, ...(isRecord(store.progress) ? store.progress : {})};
  ['visited','visitedBooks','discoveries','completed'].forEach(key => { if (!Array.isArray(store.progress[key])) store.progress[key]=[]; });
  ['favorites','recent','drafts','sources','remoteImages','workspace','history','customSections','galleryRecords'].forEach(key => { if (!Array.isArray(store[key])) store[key]=[]; });
  ['notes','contentEdits','cloudConflicts'].forEach(key => { if (!isRecord(store[key])) store[key]={}; });
  let storageWarningShown = false;
  // Snapshot inmutable de los metadatos originales: permite ocultar borradores privados
  // cuando la sesión administradora termina, sin perder el borrador guardado localmente.
  const baseChapterMeta = new Map(D.docs.map(c=>[c.id,{title:c.title,status:c.status}]));
  const isAdminSession = () => !!window.ArchiveCloud?.isAdmin?.();
  const visibleChapterEdit = id => {const edit=store.contentEdits[id];return edit && (isAdminSession() || edit.isPublished!==false) ? edit : null;};
  function applyChapterEditsForCurrentViewer(){
    D.docs.forEach(c=>{
      const universal=window.ArchiveUniversal?.getSourceRecord?.('chapter',c.id);
      const saved=visibleChapterEdit(c.id);
      const base=baseChapterMeta.get(c.id);
      // The universal editor owns chapter identity metadata when a source record exists.
      // The dedicated chapter editor still owns paragraph bodies; both layers can coexist.
      if(universal){if(universal.title)c.title=universal.title;if(universal.status)c.status=universal.status;}
      else if(saved){if(saved.title)c.title=saved.title;if(saved.status)c.status=saved.status;}
      else if(base){c.title=base.title;c.status=base.status;}
    });
  }
  // Aplicar únicamente ediciones visibles para la sesión actual.
  applyChapterEditsForCurrentViewer();
  let page='home', activeBook=null, activeChapter=null, activeCharacter=null, rightTab='references', currentSearchItems=[];
  let historyIndex=Math.max(-1,store.history.length-1);
  let audioContext=null, masterGain=null, ambientNodes=[], ambientTimer=null, terminalHistory=[];
  let graphState={nodes:[],positions:[],drag:null};

  function persist() {
    const entries = {
      'archive-settings':store.settings,'archive-progress':store.progress,'archive-favorites':store.favorites,
      'archive-recent':store.recent,'archive-drafts':store.drafts,'archive-sources':store.sources,
      'archive-remote-images':store.remoteImages,'archive-notes':store.notes,'archive-workspace':store.workspace,
      'archive-history':store.history.slice(-60),'archive-content-edits':store.contentEdits,
      'archive-cloud-conflicts':store.cloudConflicts,'archive-custom-sections':store.customSections,
      'aurion-gallery-records-v1':store.galleryRecords
    };
    const failed=[];
    for (const [key,value] of Object.entries(entries)) {
      try { localStorage.setItem(key,JSON.stringify(value)); }
      catch (error) { failed.push({key,error}); }
    }
    if (failed.length && !storageWarningShown) {
      storageWarningShown=true;
      const names=failed.slice(0,3).map(x=>x.key).join(', ');
      setTimeout(()=>toast('Almacenamiento local limitado',`No se pudieron guardar ${failed.length} grupos de datos (${names}). Exporta un respaldo y libera espacio antes de seguir editando.`),0);
    }
    if (!failed.length) storageWarningShown=false;
    return failed.length===0;
  }
  function collectLocalWorkspaceData() {
    const snapshot={};
    const allowed=new Set(BACKUP_STORAGE_KEYS);
    try {
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i);
        if(!key || (!allowed.has(key) && !BACKUP_STORAGE_PREFIXES.some(prefix=>key.startsWith(prefix)))) continue;
        const value=localStorage.getItem(key);
        if(value!==null) snapshot[key]=value;
      }
    } catch(error) { console.warn('No se pudieron recopilar todos los espacios locales para el respaldo.',error); }
    return snapshot;
  }
  function restoreLocalWorkspaceData(snapshot) {
    if(!isRecord(snapshot)) return 0;
    const allowed=new Set(BACKUP_STORAGE_KEYS); let restored=0;
    for(const [key,value] of Object.entries(snapshot)){
      if((!allowed.has(key) && !BACKUP_STORAGE_PREFIXES.some(prefix=>key.startsWith(prefix))) || typeof value!=='string' || value.length>12_000_000) continue;
      try { localStorage.setItem(key,value); restored++; }
      catch(error) { console.warn(`No se pudo restaurar el espacio ${key}.`,error); }
    }
    return restored;
  }
  function applySettings(){
    // La traducción integral de la interfaz aún no está terminada: evita mostrar
    // una mezcla de idiomas si el navegador conserva una preferencia antigua.
    if(store.settings.language==='en')store.settings.language='es';
    document.body.dataset.theme=store.settings.theme;
    document.body.dataset.density=store.settings.density;
    document.body.dataset.motion=store.settings.motion;
    document.body.dataset.performance=['performance','balanced','cinematic'].includes(store.settings.performance)?store.settings.performance:'balanced';
    document.body.dataset.reading=store.settings.readingMode||'structured';
    document.documentElement.style.setProperty('--brightness',`${store.settings.brightness}%`);
    document.body.style.filter=store.settings.brightness===100?'':'brightness('+store.settings.brightness/100+')';
    document.body.classList.toggle('sidebar-hidden',!!store.settings.sidebar);
    document.body.classList.toggle('right-hidden',!store.settings.right);
    document.body.classList.toggle('topbar-hidden',store.settings.topbar===false);
    document.body.classList.toggle('taskbar-hidden',store.settings.taskbar===false);
    document.body.classList.toggle('statusbar-hidden',store.settings.statusbar===false);
    $('#sidebarRestore').style.display = store.settings.sidebar ? 'block' : '';
    updateBarControls();
  }

  function updateBarControls(){
    const dock=$('#barRestoreDock'); if(!dock)return;
    const items=[];
    if(store.settings.topbar===false)items.push(['toggle-topbar','⌃','Mostrar cabecera']);
    if(!store.settings.right)items.push(['toggle-right','◫','Mostrar panel contextual']);
    if(store.settings.taskbar===false)items.push(['toggle-taskbar','▤','Mostrar barra de tareas']);
    if(store.settings.statusbar===false)items.push(['toggle-statusbar','◷','Mostrar barra de estado']);
    dock.innerHTML=items.map(([action,glyph,label])=>`<button class="bar-restore-chip" data-action="${action}" title="${label}" aria-label="${label}"><span>${glyph}</span><small>${label}</small></button>`).join('');
    dock.classList.toggle('visible',items.length>0);
    updateTaskbar();
  }

  function updateTaskbar(){
    const label=$('#taskbarActive'); if(!label)return;
    const names={home:'CENTRO DE OPERACIONES',core:'NÚCLEO CENTRAL AURION','atlas-center':'CENTRO UNIFICADO DE ATLAS',directory:'DIRECTORIO GENERAL','admin-guide':'GUÍA DEL ADMINISTRADOR',characters:'PERSONAJES Y ENTIDADES',abilities:'HABILIDADES Y TÉCNICAS',arsenal:'ARSENAL',battles:'ENFRENTAMIENTOS',cosmos:'ATLAS COSMOLÓGICO',laboratory:'LABORATORIO ENERGÉTICO',fragment:'FRAGMENTO Y KINKO',network:'RED DE INTERCONEXIONES',timeline:'CRONOLOGÍA',organizations:'ORGANIZACIONES',classified:'ARCHIVOS CLASIFICADOS','protocol-studio':'ENERGY PROTOCOL',multimedia:'BIBLIOTECA MULTIMEDIA',assets:'MIS ARCHIVOS','body-atlas':'ATLAS ANATÓMICO-ENERGÉTICO',emblems:'HERÁLDICA Y EMBLEMAS','universal-editor':'EDITOR UNIVERSAL','custom-records':'REGISTROS AMPLIADOS',progress:'PROGRESO', 'advanced-search':'BÚSQUEDA AVANZADA',bibliography:'BIBLIOGRAFÍA',terminal:'DEVELOPMENT CORE',manual:'GUÍA DE USUARIO',editor:'MODIFICAR ENCICLOPEDIA',versions:'VERSIONES Y RESPALDO','research-center':'CENTRO DE INVESTIGACIÓN','atlas-expanded':'ATLAS UNIVERSAL','atlas-studio':'ATLAS ESTRUCTURAL',civilizations:'CIVILIZACIONES Y CULTURAS',simulators:'SIMULADORES CIENTÍFICOS',museum:'MUSEO VIRTUAL','admin-center':'ADMINISTRACIÓN Y DIAGNÓSTICO','knowledge-hub':'EXPLORADOR INTEGRAL','relationship-ledger':'RELACIONES Y PROCEDENCIA','data-architecture':'ARQUITECTURA DE DATOS','academy-studio':'ACADEMIA DEL ARCHIVO','advanced-workbench':'AURION STUDIO','sound-studio':'ESTUDIO SONORO','bilingual-center':'CENTRO BILINGÜE','publication-center':'CENTRO DE PUBLICACIÓN',settings:'CONFIGURACIÓN'};
    const key=page.startsWith('book:')?'home':page.startsWith('chapter:')?'home':page.startsWith('character:')?'characters':page;
    label.textContent=page.startsWith('chapter:')?'LECTURA DE CAPÍTULO':page.startsWith('book:')?'LECTURA DE LIBRO':page.startsWith('character:')?'EXPEDIENTE DE PERSONAJE':(names[key]||String(page).toUpperCase());
    $$('#taskbar .taskbar-link').forEach(b=>b.classList.toggle('active',b.dataset.page===key));
  }
  function toast(message, detail=''){ const region=$('#toastRegion'); const el=document.createElement('div');el.className='toast';el.innerHTML=`${esc(message)}${detail?`<small>${esc(detail)}</small>`:''}`;region.append(el);setTimeout(()=>el.remove(),3400); }
  function recordVisit(id, title){
    if(id && !store.progress.visited.includes(id)) store.progress.visited.push(id);
    store.recent=[{id,title,at:new Date().toISOString()},...store.recent.filter(x=>x.id!==id)].slice(0,8);
    persist();
  }
  function openHome(){navigate('home');}
  const ROUTE_ALIASES={protocol:'protocol-studio','learning-academy':'academy-studio'};
  function navigateHistory(delta){
    const next=historyIndex+delta;
    if(next<0||next>=store.history.length)return false;
    const entry=store.history[next];
    if(!entry?.page)return false;
    navigate(entry.page,{noHistory:true,historyIndex:next});
    return true;
  }
  function navigate(target, opts={}){
    target=ROUTE_ALIASES[target]||target;
    page=target;
    // Evita que el panel contextual conserve un expediente anterior al cambiar de sección.
    activeBook=null;activeChapter=null;activeCharacter=null;
    if(opts.historyIndex!==undefined)historyIndex=Math.max(0,Math.min(Number(opts.historyIndex)||0,store.history.length-1));
    else if(opts.noHistory){
      // Las transiciones internas reemplazan la entrada actual, pero no dejan un historial desfasado.
      if(historyIndex<store.history.length-1)store.history=store.history.slice(0,historyIndex+1);
      if(historyIndex>=0&&store.history[historyIndex])store.history[historyIndex]={...store.history[historyIndex],page:target,at:new Date().toISOString()};
      else {store.history=[{page:target,at:new Date().toISOString()}];historyIndex=0;}
      persist();
    }else{
      if(historyIndex<store.history.length-1)store.history=store.history.slice(0,historyIndex+1);
      store.history.push({page:target,at:new Date().toISOString()});
      if(store.history.length>60)store.history=store.history.slice(-60);
      historyIndex=store.history.length-1;
      persist();
    }
    if(target.startsWith('book:')){activeBook=D.books.find(b=>b.id===target.split(':')[1])||null;activeChapter=null;}
    if(target.startsWith('chapter:')){activeChapter=D.docs.find(c=>c.id===target.split(':')[1])||null;activeBook=D.books.find(b=>b.chapters.some(c=>c.id===target.split(':')[1]))||null;}
    if(target.startsWith('character:')){activeCharacter=D.characters.find(c=>c.id===target.split(':')[1])||null;}
    $$('.nav-link').forEach(b=>{
      const active=b.dataset.page===target || (target.startsWith('book:')&&b.dataset.page==='home') || (target.startsWith('chapter:')&&b.dataset.page==='home');
      b.classList.toggle('active',active);
      if(active)b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
      if(active){const group=b.closest('.nav-group');if(group)group.open=true;}
    });
    renderPage(); updateRightPanel(); updateTaskbar();
    const label = target.startsWith('book:') ? activeBook?.name : target.startsWith('chapter:') ? activeChapter?.title : target.startsWith('character:') ? activeCharacter?.name : target.toUpperCase().replaceAll('-',' ');
    $('#currentLocation').textContent=String(label||'ARCHIVO').toUpperCase();
    const announcement=$('#routeAnnouncement');if(announcement)announcement.textContent=`Sección actual: ${String(label||'Archivo')}`;
    if(target.startsWith('chapter:')&&activeChapter) recordVisit(activeChapter.id,activeChapter.title);
    if(target.startsWith('book:')&&activeBook){if(!store.progress.visitedBooks.includes(activeBook.id))store.progress.visitedBooks.push(activeBook.id);persist();}
    if(window.innerWidth<760){document.body.classList.remove('mobile-nav-open');}
    $('#mainContent').scrollTo({top:0,behavior:store.settings.motion==='reduced'?'auto':'smooth'});
    sound('page');
  }
  function buildNavigation(){
    $('#bookNavigation').innerHTML=D.books.filter(b=>!b.__archived).map(b=>`<div class="book-nav-item" data-book-item="${b.id}"><button class="book-nav-main" data-book="${b.id}"><span class="book-number">${String(b.number).padStart(2,'0')}</span><span>${esc(b.name)}</span><span class="book-chevron">›</span></button><div class="book-chapters">${b.chapters.filter(c=>!c.__archived).map(c=>`<button class="chapter-nav" data-chapter="${c.id}">${String(c.number).padStart(2,'0')} · ${esc(c.title)}</button>`).join('')}</div></div>`).join('');
  }
  function groupSidebarNavigation(){
    const host=$('#sidebar .sidebar-scroll');if(!host||host.querySelector('.nav-group'))return;
    const original=[...host.children],saved=safeJSON('aurion-nav-groups',{});let group=null,content=null;
    original.forEach((node,index)=>{
      if(index===0&&node.matches('.nav-link[data-page="home"]'))return;
      if(node.classList.contains('nav-section-label')){
        const title=[...node.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent).join(' ').trim().replace(/\s+/g,' ');
        group=document.createElement('details');group.className='nav-group';group.dataset.navGroup=title;
        const summary=document.createElement('summary');summary.className='nav-group-title';summary.innerHTML=`<span>${esc(title)}</span><i aria-hidden="true">＋</i>`;
        content=document.createElement('div');content.className='nav-group-content';group.append(summary,content);host.append(group);
        const defaultOpen=['ENCICLOPEDIA','SISTEMAS DE INVESTIGACIÓN','ATLAS GENERALES'].includes(title);
        group.open=Object.prototype.hasOwnProperty.call(saved,title)?!!saved[title]:defaultOpen;
        const currentGroup=group;
        currentGroup.addEventListener('toggle',()=>{const latest=safeJSON('aurion-nav-groups',{});latest[title]=currentGroup.open;try{localStorage.setItem('aurion-nav-groups',JSON.stringify(latest));}catch{}});
        node.remove();
      }else if(group&&content){content.append(node);}
    });
  }
  function banner(kicker,title,desc,actions=''){return `<div class="page-banner"><span class="kicker">${esc(kicker)}</span><h1 class="page-title">${title}</h1><p class="page-description">${desc}</p>${actions?`<div class="hero-actions" style="margin-top:16px">${actions}</div>`:''}</div>`;}
  function pageTop(label, actions=''){
    const directoryShortcut=page==='directory'?'':`<button class="btn aurion-global-shortcut" data-page="directory" title="Abrir el directorio y saltar a cualquier sección">▦ Directorio</button>`;
    const guideShortcut=page==='admin-guide'?'':`<button class="btn aurion-global-shortcut" data-page="admin-guide" title="Guía de administración y navegación">? Guía admin</button>`;
    return `<div class="page-topline"><div class="breadcrumb">ALIANZA <span>/</span> ${esc(label.toUpperCase())}</div><div class="page-actions">${directoryShortcut}${guideShortcut}${actions}</div></div>`;
  }
  function readingModeControls(){
    const mode=store.settings.readingMode||'compact';
    return `<div class="reading-mode-switch" role="group" aria-label="Estilo de lectura">
      <span class="reading-mode-label">PRESENTACIÓN DEL CONTENIDO</span>
      <button class="reading-mode-btn ${mode==='compact'?'active':''}" data-action="set-reading-mode" data-mode="compact" aria-pressed="${mode==='compact'}">▦ Bloques compactos</button>
      <button class="reading-mode-btn ${mode==='structured'?'active':''}" data-action="set-reading-mode" data-mode="structured" aria-pressed="${mode==='structured'}">✧ Apartados abiertos</button>
      <button class="reading-mode-btn ${mode==='continuous'?'active':''}" data-action="set-reading-mode" data-mode="continuous" aria-pressed="${mode==='continuous'}">≡ Texto continuo</button>
      <span class="reading-mode-actions"><button class="reading-mode-btn reading-mode-utility" data-action="editorial-open-all">Abrir todos</button><button class="reading-mode-btn reading-mode-utility" data-action="editorial-close-all">Cerrar todos</button></span>
    </div>`;
  }
  function applyCompactEditorialBlocks(root=$('#pageContainer')){
    if(!root)return;
    const shouldCollapse=store.settings.readingMode==='compact';
    [...root.querySelectorAll('.article-body .article-section')].forEach((section,index)=>{
      if(section.matches('details.compact-editorial-block')){section.open=!shouldCollapse;return;}
      const heading=[...section.children].find(child=>child.classList?.contains('article-section-heading'))||section.querySelector('.article-section-heading');
      const block=document.createElement('details');
      block.className=[...section.classList,'compact-editorial-block'].filter(Boolean).join(' ');
      block.open=!shouldCollapse;
      block.dataset.compactEditorial='true';
      if(section.id)block.id=section.id;
      const summary=document.createElement('summary');
      summary.className='article-section-heading compact-editorial-summary';
      if(heading){
        while(heading.firstChild)summary.appendChild(heading.firstChild);
        heading.remove();
      }else{
        const label=document.createElement('span');label.className='micro-label';label.textContent=`APARTADO ${String(index+1).padStart(2,'0')}`;
        const title=document.createElement('h3');title.textContent=`Desarrollo ${index+1}`;
        summary.append(label,title);
      }
      const content=document.createElement('div');content.className='compact-editorial-content';
      while(section.firstChild)content.appendChild(section.firstChild);
      block.append(summary,content);
      section.replaceWith(block);
    });
  }

  function bookCard(b){const visible=b.chapters.filter(c=>!c.__archived);const read=visible.filter(c=>store.progress.visited.includes(c.id)).length;return `<button class="book-card" data-number="${String(b.number).padStart(2,'0')}" data-open-book="${b.id}"><span class="book-index">LIBRO ${String(b.number).padStart(2,'0')} / 10</span><strong>${esc(b.name)}</strong><small>${esc(b.subtitle)}</small><div class="book-progress"><i style="width:${read*10}%"></i></div></button>`;}
  function statusPill(s){const cls=s==='Confirmado'?'confirmed':s==='Interpretativo'?'interpretive':'pending';return `<span class="status-pill ${cls}">${esc(s)}</span>`;}
  function chapterSectionsHtml(c,b){
    const holder=document.createElement('div');
    if(c.__customRecordId){
      const blocks=String(c.brief||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
      holder.innerHTML=blocks.map((text,i)=>`<section class="article-section"><div class="article-section-heading"><span class="micro-label">CAPÍTULO COMPLEMENTARIO</span><h3>Desarrollo ${i+1}</h3></div><p>${esc(text)}</p></section>`).join('')||'<section class="article-section"><p>Completa este capítulo desde el Editor Universal.</p></section>';
    }else holder.innerHTML=window.ARCHIVE_EDITORIAL.chapterSections(c,b);
    const saved=visibleChapterEdit(c.id);
    if(Array.isArray(saved?.paragraphs)){
      const existing=[...holder.querySelectorAll('.article-section')];
      existing.forEach((section,i)=>{
        const p=section.querySelector('p');
        if(p && typeof saved.paragraphs[i]==='string')p.textContent=saved.paragraphs[i];
      });
      saved.paragraphs.slice(existing.length).forEach((text,i)=>{
        if(!String(text||'').trim())return;
        const section=document.createElement('section');section.className='article-section article-section-extra';
        const heading=document.createElement('div');heading.className='article-section-heading';heading.innerHTML=`<span class="micro-label">DESARROLLO COMPLEMENTARIO</span><h3>Ampliación ${existing.length+i+1}</h3>`;
        const paragraph=document.createElement('p');paragraph.textContent=String(text);section.append(heading,paragraph);holder.append(section);
      });
    }
    holder.querySelectorAll('.article-section').forEach(section=>{
      if(!section.querySelector('p')?.textContent.trim())section.remove();
    });
    holder.querySelectorAll('.article-section').forEach((section,index)=>{
      const slot=document.createElement('div');slot.className='article-inline-assets';
      slot.dataset.assetTarget=`chapter:${c.id}`;slot.dataset.assetPosition=String(index+1);
      slot.dataset.cloudMediaTarget=c.id;slot.dataset.cloudMediaPosition=String(index+1);
      section.append(slot);
    });
    return holder.innerHTML;
  }
  function customSectionsHtml(bookId,chapterId=null){
    const isAdmin=!!window.ArchiveCloud?.isAdmin?.();
    const items=store.customSections.filter(x=>!x.isDeleted&&(x.isPublished!==false||isAdmin)&&x.bookId===bookId&&(chapterId?x.chapterId===chapterId:!x.chapterId));
    if(!items.length)return '';
    return items.sort((a,b)=>(a.position||0)-(b.position||0)).map(item=>{
      const paragraphs=String(item.content||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
      const actions=window.ArchiveCloud?.isAdmin?.()?`<div class="custom-section-actions"><button class="btn" data-section-edit="${esc(item.id)}">Editar apartado</button><button class="btn danger" data-section-archive="${esc(item.id)}">Archivar</button></div>`:'';
      return `<section class="article-section custom-editorial-section"><div class="article-section-heading"><span class="micro-label">APARTADO ADICIONAL · ${esc(item.status||'Pendiente')}</span><h3>${esc(item.title)}</h3></div>${paragraphs.map(text=>`<p>${esc(text)}</p>`).join('')}<div class="custom-section-meta">APARTADO INCORPORADO POR EL EDITOR · ${item.updatedAt?new Date(item.updatedAt).toLocaleDateString('es-CO'):''}</div>${actions}</section>`;
    }).join('');
  }
  function openChapterEditor(id){
    if(!isAdminSession()){toast('Edición reservada al administrador','Inicia sesión con una cuenta autorizada.');return;}
    const c=D.docs.find(x=>x.id===id), b=D.books.find(x=>x.chapters.some(y=>y.id===id));
    if(!c||!b){toast('Capítulo no localizado');return;}
    if(c.__customRecordId){window.ArchiveUniversal?.selectRecordInEditor?.(c.__customRecordId);navigate('universal-editor');return;}
    const holder=document.createElement('div');holder.innerHTML=window.ARCHIVE_EDITORIAL.chapterSections(c,b);
    const saved=store.contentEdits[c.id];
    const paragraphs=[...holder.querySelectorAll('.article-section')].map((section,i)=>{
      const original=section.querySelector('p')?.textContent||'';
      return Array.isArray(saved?.paragraphs)&&typeof saved.paragraphs[i]==='string'?saved.paragraphs[i]:original;
    });
    if(Array.isArray(saved?.paragraphs)&&saved.paragraphs.length>paragraphs.length)paragraphs.push(...saved.paragraphs.slice(paragraphs.length));
    const sectionNames=[...holder.querySelectorAll('.article-section-heading h3')].map(x=>x.textContent);
    const fields=paragraphs.map((value,i)=>`<div class="field chapter-edit-field"><label for="chapterEditParagraph${i}">PÁRRAFO ${String(i+1).padStart(2,'0')} · ${esc(sectionNames[i]||'Desarrollo')}</label><textarea id="chapterEditParagraph${i}" class="field-area" data-edit-paragraph="${i}" rows="4" spellcheck="true">${esc(value)}</textarea></div>`).join('');
    openModal('Modificar capítulo · '+c.title,`<form id="chapterContentForm" data-id="${esc(c.id)}">
      <div class="callout" style="margin-bottom:14px"><strong>Edición directa de la enciclopedia</strong><p>Modifica el título, el estado del canon y los párrafos. En «Texto continuo» se mostrarán como párrafos narrativos, sin numeración ni encabezados intermedios. Recomendación editorial: entre 15 y 20 párrafos completos, con vocabulario formal, técnico y elaborado. No añadas datos que no estén confirmados.</p></div>
      <div class="field"><label for="chapterEditTitle">TÍTULO DEL CAPÍTULO</label><input id="chapterEditTitle" class="field-input" maxlength="180" required value="${esc(c.title)}"></div>
      <div class="field" style="margin-top:10px"><label for="chapterEditStatus">ESTADO DEL CANON</label><select id="chapterEditStatus" class="field-input"><option ${c.status==='Confirmado'?'selected':''}>Confirmado</option><option ${c.status==='Pendiente'?'selected':''}>Pendiente</option><option ${c.status==='Interpretativo'?'selected':''}>Interpretativo</option><option ${c.status==='Propuesta'?'selected':''}>Propuesta</option><option ${c.status==='Histórico'?'selected':''}>Histórico</option><option ${c.status==='Descartado'?'selected':''}>Descartado</option></select></div><div class="field" style="margin-top:10px"><label class="ue-check-label"><input id="chapterEditPublished" type="checkbox" checked disabled> Esta versión se publicará automáticamente para todos los visitantes al guardar</label></div>
      <div class="chapter-edit-sections"><div class="section-heading"><div><h2>Contenido del capítulo</h2><p>Los 18 campos iniciales corresponden a la estructura editorial. Puedes añadir o retirar párrafos; no existe un límite rígido de extensión.</p></div><span class="micro-label">${paragraphs.length} CAMPOS</span></div><div id="chapterParagraphFields">${fields}</div><button class="btn" type="button" data-chapter-add-paragraph>＋ Añadir párrafo</button></div>
      <div class="modal-footer"><button class="btn" type="button" data-action="close-modal">Cancelar</button><button class="btn primary" type="submit">Guardar cambios del capítulo</button></div>
    </form>`,'EDICIÓN · '+b.name.toUpperCase());
  }
  function docRow(c,b){return `<div class="doc-row" role="button" tabindex="0" data-open-chapter="${c.id}"><div class="doc-icon">${String(c.number).padStart(2,'0')}</div><div class="doc-main"><strong>${esc(c.title)}</strong><small>LIBRO ${b.number} · ${esc(b.name)}</small></div>${statusPill(c.status)}</div>`;}

  function renderCore(){
    const groups=[
      {id:'knowledge',title:'01 · ENCICLOPEDIA Y DOCUMENTACIÓN',desc:'Contenido central, libros, capítulos y fuentes.',items:[
        ['Enciclopedia · 10 libros','directory','▤'],['Directorio general','directory','▦'],['Bibliografía y fuentes','bibliography','⌑'],['Biblioteca multimedia','multimedia','▧'],['Archivos clasificados','classified','▣']]},
      {id:'exploration',title:'02 · EXPLORACIÓN Y ATLAS',desc:'Herramientas para recorrer el universo documentado.',items:[
        ['Personajes y entidades','characters','◉'],['Habilidades y técnicas','abilities','⌁'],['Arsenal','arsenal','⚔'],['Centro general de Atlas','atlas-center','◎'],['Atlas cosmológico','cosmos','◉'],['Atlas universal','atlas-expanded','⌖'],['Atlas anatómico-energético 3D','body-atlas','⟐'],['Atlas estructural','atlas-studio','⌬'],['Civilizaciones y culturas','civilizations','▤'],['Museo virtual','museum','▧'],['Heráldica y emblemas','emblems','✧'],['Fragmento y Kinko','fragment','◇']]},
      {id:'analysis',title:'03 · ANÁLISIS E INVESTIGACIÓN',desc:'Sistemas de cálculo, comparación, simulación e investigación.',items:[
        ['Sistema energético','laboratory','⌬'],['Calculadora / laboratorio de energía','energy-studio','∿'],['Simuladores científicos','simulators','∿'],['Enfrentamientos','battles','⚔'],['Laboratorio de enfrentamientos','battle-studio','⌘'],['Comparador y exploración avanzada','advanced-workbench','⇄'],['Centro de investigación','research-center','⌬'],['Explorador integral','knowledge-hub','⌕'],['Búsqueda avanzada','advanced-search','⌕']]},
      {id:'relations',title:'04 · REDES, HISTORIA Y REGISTROS',desc:'Conexiones semánticas, evolución y seguimiento documental.',items:[
        ['Red de interconexiones','network','⌘'],['Cronología','timeline','◷'],['Genealogía y evolución','genealogy-studio','⌘'],['Organizaciones','organizations','▤'],['Relaciones semánticas y fuentes','relationship-ledger','⌘'],['Registros ampliados','custom-records','▦'],['Arquitectura de datos','data-architecture','▦'],['Progreso y descubrimientos y favoritos','progress','☆']]},
      {id:'management',title:'05 · ADMINISTRACIÓN Y CREACIÓN',desc:'Edición, gestión de recursos, respaldos y control.',items:[
        ['Editor de enciclopedia','editor','✎'],['Editor universal','universal-editor','▦'],['Gestor de archivos propios','assets','⇧'],['Versiones y respaldos','versions','↺'],['Administración y diagnóstico','admin-center','⌘'],['Guía del administrador','admin-guide','?'],['Terminal / Development Core','terminal','⌘'],['Laboratorio de sistemas','lot05-studio','⌬'],['AURION Studio','advanced-workbench','✧']]},
      {id:'assistance',title:'06 · ASISTENCIA Y CONFIGURACIÓN',desc:'Asistencia editorial, automatización y preferencias.',items:[
        ['Asistente editorial / IA','assistant','✧'],['Centro de protocolos','protocol-studio','⌘'],['Centro académico','academy-studio','▥'],['Manual y guía completa','manual','▥'],['Centro de publicación','publication-center','⇧'],['Centro bilingüe','bilingual-center','文'],['Estudio de sonido','sound-studio','♫'],['Configuración','settings','⚙']]}
    ];
    const total=groups.reduce((n,g)=>n+g.items.length,0);
    const cards=groups.map(g=>`<details class="core-branch" open data-core-branch="${g.id}"><summary><span class="core-branch-led"></span><span class="core-branch-title">${g.title}</span><span class="core-branch-count">${g.items.length} NODOS</span><span class="core-branch-chevron">⌄</span></summary><p class="core-branch-desc">${g.desc}</p><div class="core-node-grid">${g.items.map((it,i)=>`<button class="core-node" data-page="${it[1]}" title="Abrir ${it[0]}"><span class="core-node-port"></span><span class="core-node-icon">${it[2]}</span><span class="core-node-label">${it[0]}</span><span class="core-node-index">${String(i+1).padStart(2,'0')}</span><span class="core-node-link">↗</span></button>`).join('')}</div></details>`).join('');
    return `${pageTop('Núcleo Central AURION',`<button class="btn" data-page="directory">Directorio general ↗</button><button class="btn" data-page="settings">Ajustes del sistema</button>`)}
      <section class="aurion-core-console">
        <div class="core-console-grid" aria-hidden="true"></div><div class="core-console-scan" aria-hidden="true"></div>
        <div class="core-console-top"><span><i></i> CENTRAL PROCESSING UNIT · ONLINE</span><span>AURION / CORE 01</span></div>
        <div class="core-cpu-wrap"><div class="core-cpu-orbit core-orbit-a"></div><div class="core-cpu-orbit core-orbit-b"></div><div class="core-cpu"><div class="core-cpu-pins"></div><div class="core-cpu-inner"><span class="core-cpu-mark">◈</span><strong>AURION</strong><small>CENTRAL CORE</small><i class="core-cpu-light"></i></div></div></div>
        <div class="core-console-meta"><div><small>ARQUITECTURA</small><strong>RED FUNCIONAL INTEGRADA</strong></div><div><small>SUBSISTEMAS</small><strong>${groups.length} RAMAS ACTIVAS</strong></div><div><small>INTERFACES</small><strong>${total} NODOS DE ACCESO</strong></div><div><small>ESTADO</small><strong class="core-online">OPERATIVO</strong></div></div>
      </section>
      <div class="core-map-heading"><div><span class="eyebrow">MAPA GENERAL DEL SISTEMA</span><h2>Red de funciones</h2><p>La CPU central conecta cada módulo de AURION. Expande o contrae las ramas y selecciona cualquier nodo para abrir su herramienta.</p></div><div class="core-map-actions"><button class="btn" data-core-expand="all">Expandir todo</button><button class="btn" data-core-expand="none">Contraer todo</button></div></div>
      <div class="aurion-core-bus"><span class="core-bus-pulse"></span><span>BUS CENTRAL DE DATOS</span><span class="core-bus-pulse"></span></div>
      <section class="core-branches">${cards}</section>
      <div class="core-footer-note"><span class="core-footer-led"></span> NÚCLEO CENTRAL · MAPA DE NAVEGACIÓN FUNCIONAL · AURION</div>`;
  }

  function renderHome(){
    const recent=store.recent.length?store.recent.slice(0,4).map(r=>{const ch=D.docs.find(c=>c.id===r.id);const b=D.books.find(x=>x.chapters.some(c=>c.id===r.id));return ch&&b?docRow(ch,b):''}).join(''):`<div class="empty-state">Aún no hay documentos consultados. Abre un libro para comenzar a construir tu historial.</div>`;
    const first=D.docs.find(c=>c.status==='Confirmado');
    return `${pageTop('Centro de operaciones',`<button class="btn primary" data-page="core">◈ Abrir Núcleo Central</button><button class="btn" data-page="editor">✎ Modificar enciclopedia</button><button class="btn" data-action="open-terminal">Development Core</button><button class="btn" data-page="protocol">Iniciar exploración ↗</button>`)}
      <section class="hero hero-enriched" style="background-image:linear-gradient(90deg,rgba(5,7,11,.97) 0%,rgba(5,7,11,.87) 47%,rgba(5,7,11,.40) 100%),url('assets/images/user-art/portal-cosmico.webp')"><div class="hero-content"><span class="kicker">${D.meta.owner} · SISTEMA DOCUMENTAL · EDICIÓN 3.0.1</span><h1>EL CONOCIMIENTO<br><span>EN EQUILIBRIO.</span></h1><p>Una infraestructura documental de la Alianza dedicada a preservar, investigar y conectar cada registro conocido sobre Kyokkōshin, el Fragmento del Equilibrio y las estructuras de su universo.</p><div class="hero-actions"><button class="btn primary" data-open-book="book-1">Explorar enciclopedia ↗</button><button class="btn" data-page="network">Visualizar interconexiones</button><button class="btn" data-page="core">Núcleo Central ↗</button></div></div><div class="hero-visual"><div class="hero-ring"></div><div class="hero-core"></div></div></section>
      <div class="section-heading"><div><h2>Estado del archivo</h2><p>Indicadores documentales del archivo</p></div><span class="micro-label">ÍNDICE EN VIVO</span></div>
      <div class="stats-grid"><div class="stat-card"><label>LIBROS REGISTRADOS</label><strong>10</strong><small>Diez volúmenes temáticos</small></div><div class="stat-card"><label>CAPÍTULOS INDEXADOS</label><strong>100</strong><small>Diez capítulos por libro</small></div><div class="stat-card"><label>REGISTROS CONSULTADOS</label><strong>${store.progress.visited.length}</strong><small>En este dispositivo</small></div><div class="stat-card"><label>ESTADO DEL CANON</label><strong>${D.docs.filter(c=>c.status==='Confirmado').length}</strong><small>Capítulos con datos confirmados en el índice</small></div></div>
      <div class="section-heading"><div><h2>Los diez libros</h2><p>Índice principal de la enciclopedia</p></div><button class="btn ghost" data-action="all-books">Ver estructura completa ↗</button></div>
      <div class="book-grid">${D.books.filter(b=>!b.__archived).map(bookCard).join('')}</div>
      <div class="section-heading"><div><h2>Centro de actividad</h2><p>Continuidad de investigación y herramientas recientes</p></div></div>
      <div class="two-column"><section class="panel"><div class="panel-head"><h3>Documentos recientes</h3><small>ACTIVIDAD RECIENTE</small></div><div class="doc-list">${recent}</div></section><section class="panel"><div class="panel-head"><h3>Descubrimiento recomendado</h3><small>REGISTRO DESTACADO</small></div><div class="discovery-card"><label>ARCHIVO · LIBRO I</label><h4>El nacimiento del universo</h4><p>La documentación establece que el universo nació de una explosión de los poderes de los siete dioses, comparable en escala conceptual al Big Bang.</p><button class="btn" data-open-chapter="b1-c3">Consultar registro ↗</button></div><div class="quick-tools"><button class="quick-tool" data-page="characters"><span>◉</span><b>Personajes</b><small>Expedientes</small></button><button class="quick-tool" data-page="laboratory"><span>⌬</span><b>Laboratorio</b><small>Simulación</small></button><button class="quick-tool" data-page="atlas-center"><span>◎</span><b>Atlas científico</b><small>Todos los atlas</small></button><button class="quick-tool" data-page="timeline"><span>◷</span><b>Cronología</b><small>Historia</small></button><button class="quick-tool" data-page="multimedia"><span>▧</span><b>Galería</b><small>Retratos y arte</small></button><button class="quick-tool" data-page="assets"><span>⇧</span><b>Mis archivos</b><small>Importar recursos</small></button><button class="quick-tool" data-page="emblems"><span>✧</span><b>Emblemas</b><small>Identidad visual</small></button><button class="quick-tool" data-page="universal-editor"><span>▦</span><b>Editor universal</b><small>Editar todo</small></button><button class="quick-tool" data-page="assistant"><span>✧</span><b>Asistente IA</b><small>Revisión editorial</small></button><button class="quick-tool" data-page="research-center"><span>⌬</span><b>Investigación</b><small>Proyectos y fuentes</small></button><button class="quick-tool" data-page="civilizations"><span>▤</span><b>Civilizaciones</b><small>Cultura e historia</small></button><button class="quick-tool" data-page="simulators"><span>∿</span><b>Simuladores</b><small>Ciencia y cálculo</small></button><button class="quick-tool" data-page="museum"><span>▧</span><b>Museo virtual</b><small>Galería principal</small></button><button class="quick-tool" data-page="admin-center"><span>⌘</span><b>Administración</b><small>Estado y respaldos</small></button></div></section></div>`;
  }
  function renderBook(b){
    const visibleChapters=b.chapters.filter(c=>!c.__archived);
    const customEditorial=window.ArchiveUniversal?.renderBookEditorial?.(b.id);
    return `${pageTop(`Libro ${b.number}`,`<button class="btn" data-action="favorite-book" data-id="${b.id}">${store.favorites.includes(b.id)?'★ Guardado':'☆ Guardar libro'}</button>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn" data-ue-load="base:book:${b.id}" data-ue-type="book" data-ue-source="${b.id}">✎ Modificar datos del libro</button><button class="btn" data-ue-book-editorial="${b.id}">✎ Editar texto editorial</button><button class="btn" data-page="universal-editor" data-ue-type-open="chapter" data-ue-book-id="${b.id}">＋ Añadir capítulo</button>`:''}<button class="btn" data-action="export-book" data-id="${b.id}">Exportar MD</button><button class="btn" data-action="export-book-html" data-id="${b.id}">HTML</button><button class="btn" data-action="export-book-print" data-id="${b.id}">PDF / Imprimir</button>`)}
      <div class="panel" style="margin-bottom:14px"><div class="book-detail-head"><div class="book-number-large">${String(b.number).padStart(2,'0')}</div><div><span class="kicker">ENCICLOPEDIA · VOLUMEN ${b.number} / 10</span><h1>${esc(b.name)}</h1><p>${esc(b.subtitle)}. Este volumen forma parte de una estructura editorial de diez libros; sus artículos pueden enlazarse con registros de otros volúmenes sin duplicar su contenido.</p></div></div><div class="book-meta-strip"><span>${visibleChapters.length} CAPÍTULOS VISIBLES</span><span>${visibleChapters.filter(c=>c.status==='Confirmado').length} CON REGISTRO CANÓNICO</span><span>${visibleChapters.filter(c=>store.progress.visited.includes(c.id)).length} CONSULTADOS</span><span>ESTADO: EN DESARROLLO DOCUMENTAL</span></div><div class="book-progress"><i style="width:${visibleChapters.filter(c=>store.progress.visited.includes(c.id)).length*10}%"></i></div></div>
      <div class="section-heading"><div><h2>Índice del volumen</h2><p>Selecciona un capítulo para abrir su expediente</p></div><span class="micro-label">${String(b.number).padStart(2,'0')} / 100</span></div><div class="chapter-list">${visibleChapters.map(c=>`<button class="chapter-item" data-open-chapter="${c.id}"><span class="n">${String(c.number).padStart(2,'0')}</span><strong>${esc(c.title)}</strong>${statusPill(c.status)}</button>`).join('')}</div><div class="section-heading"><div><h2>Desarrollo editorial del volumen</h2><p>Contexto, criterios documentales y conexiones del libro</p></div><span class="micro-label">TEXTO EDITORIAL</span></div>${readingModeControls()}<article class="article-body book-editorial">${customEditorial||window.ARCHIVE_EDITORIAL.bookSections(b)}${customSectionsHtml(b.id)}</article>`;
  }
  function renderChapter(c,b){
    const rel=D.docs.filter(x=>x.id!==c.id && (x.tags.some(t=>c.tags.includes(t)) || x.title.toLowerCase().includes(c.title.split(' ')[0].toLowerCase()))).slice(0,8);
    const notes=store.notes[c.id]||'';
    const visibleEdit=visibleChapterEdit(c.id);
    const sections=chapterSectionsHtml(c,b);
    const chapterBackdrop={1:'assets/images/user-art/paisaje-montanas.webp',2:'assets/images/user-art/deidad-cosmica.webp',3:'assets/images/characters/03_Kinko_no_Saiyaku.webp',4:'assets/images/user-art/kyokkoshin-vagabundo.webp',5:'assets/energy.svg',6:'assets/images/user-art/portal-cosmico.webp',7:'assets/domain.svg',8:'assets/images/characters/02_Dream_Catcher.webp',9:'assets/cosmic-origin.svg',10:'assets/fragment.svg'}[b.number]||'assets/images/user-art/deidad-cosmica.webp';
    const readerNav=readerPagination(c);
        const chapterEditButton=c.__customRecordId?`<button class="btn primary" data-ue-load="${esc(c.__customRecordId)}" data-ue-type="chapter">✎ Modificar capítulo</button>`:`<button class="btn primary" data-action="edit-chapter" data-id="${c.id}">✎ Modificar capítulo</button>`;
    return `${pageTop(`Libro ${b.number} / Capítulo ${c.number}`,`${window.ArchiveCloud?.isAdmin?.()?chapterEditButton:''}<button class="btn" data-action="favorite-chapter" data-id="${c.id}">${store.favorites.includes(c.id)?'★ Guardado':'☆ Favorito'}</button><button class="btn" data-action="mark-read" data-id="${c.id}">✓ Marcar consultado</button><button class="btn" data-action="export-chapter" data-id="${c.id}">Exportar MD</button><button class="btn" data-action="export-chapter-html" data-id="${c.id}">HTML</button><button class="btn" data-action="export-chapter-print" data-id="${c.id}">PDF / Imprimir</button>`)}
      ${readerNav}<div class="article-intro" style="background-image:linear-gradient(90deg,rgba(7,9,13,.96),rgba(7,9,13,.72)),url('${chapterBackdrop}')"><span class="kicker">LIBRO ${String(b.number).padStart(2,'0')} · CAPÍTULO ${String(c.number).padStart(2,'0')}</span><h1 class="page-title">${esc(c.title)}</h1><p class="page-description">${esc(b.name)} · ${esc(b.subtitle)}</p><div class="article-intro-meta"><span>EXPEDIENTE ${c.id.toUpperCase()}</span>${statusPill(c.status)}<span>${Math.max(18,visibleEdit?.paragraphs?.length||0)} BLOQUES DE DESARROLLO</span></div></div>
      <div class="article-layout"><article class="article-body"><div class="article-toolbar"><span class="micro-label">DOCUMENTO CENTRAL · ${esc(c.id.toUpperCase())}</span><div style="display:flex;gap:7px;flex-wrap:wrap">${window.ArchiveCloud?.isAdmin?.()?chapterEditButton:''}<button class="btn" data-page="assets" data-target="chapter:${c.id}">＋ Añadir mis archivos</button></div></div>${readingModeControls()}${sections}${customSectionsHtml(b.id,c.id)}
        <div class="note-box"><p><strong>Control de canon.</strong> Este capítulo figura como ${esc(c.status)}. Los datos no establecidos se mantienen marcados como PENDIENTE y no se completan con suposiciones.</p></div>
        <details class="compact-extra-block" ${store.settings.readingMode==='compact'?'':'open'}><summary><span class="compact-extra-kicker">CONSULTA</span><strong>Preguntas de investigación</strong><small>${c.questions.length} elementos</small></summary><div class="compact-extra-content"><ul>${c.questions.map(q=>`<li>${esc(q)}</li>`).join('')}</ul></div></details>
        <details class="compact-extra-block" ${store.settings.readingMode==='compact'?'':'open'}><summary><span class="compact-extra-kicker">CONEXIONES</span><strong>Relaciones documentales</strong><small>${rel.length} registros</small></summary><div class="compact-extra-content"><p>Estas referencias permiten ampliar el tema sin duplicar su entrada central. Selecciona cualquier registro para abrirlo directamente.</p><div class="doc-list">${rel.length?rel.map(x=>{const rb=D.books.find(z=>z.chapters.some(k=>k.id===x.id));return `<div class="doc-row" role="button" tabindex="0" data-open-chapter="${x.id}"><div class="doc-icon">↗</div><div class="doc-main"><strong>${esc(x.title)}</strong><small>LIBRO ${rb?.number||'—'} · ${esc(rb?.name||'Registro relacionado')}</small></div>${statusPill(x.status)}</div>`}).join(''):`<div class="empty-state">Las referencias específicas se incorporarán conforme se complete la documentación.</div>`}</div></div></details>
        <section class="custom-asset-section" data-asset-target="chapter:${c.id}" data-asset-position="end" data-cloud-media-target="${c.id}" data-cloud-media-position="end"><h2>Material complementario del investigador</h2><span class="pending-stamp">CARGANDO ARCHIVOS</span></section>
        <h2>Notas de investigación</h2><textarea class="field-area" id="chapterNotes" placeholder="Añade notas privadas para este registro…">${esc(notes)}</textarea><div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn primary" data-action="save-notes" data-id="${c.id}">Guardar notas localmente</button></div>
      </article><aside class="article-aside"><h4>ÍNDICE DEL EXPEDIENTE</h4><button data-scroll="#">↑ Inicio del artículo</button><button data-scroll=".article-section:nth-of-type(2)">Contexto</button><button data-scroll=".article-section:nth-of-type(8)">Funcionamiento</button><button data-scroll=".doc-list">Relaciones</button><button data-scroll="#chapterNotes">Notas</button><div style="height:10px"></div><h4>DOCUMENTACIÓN</h4><p style="font-size:8px;line-height:1.7;color:var(--muted)">Desarrollo editorial ampliado: 18 bloques sustanciales. Los datos no proporcionados conservan el sello PENDIENTE.</p></aside></div>${readerNav}`;
  }
  function renderCharacters(){return `${pageTop('Personajes y entidades',`${window.ArchiveCloud?.isAdmin?.()?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="character">＋ Nuevo personaje</button>`:''}<button class="btn" data-action="compare">Abrir comparador</button>`)}${banner('ARCHIVO DE IDENTIDADES','Personajes y entidades','Expedientes híbridos de biografía, capacidades, relaciones y evolución. Los campos sin desarrollo canónico se señalan como pendientes.')}
    <div class="filter-row"><input class="filter-input" id="characterFilter" placeholder="Filtrar por nombre, función o relación…"><select class="filter-select" id="characterStatus"><option value="all">Todos los estados</option><option>Confirmado</option><option>Pendiente</option></select></div><div class="character-grid" id="characterGrid">${D.characters.filter(c=>!c.__archived).map(characterCard).join('')}</div>`;}
  function characterCard(c){const rec=window.ArchiveUniversal?.listForType?.('character',false)?.find(r=>r.source_id===c.id||r.id===c.id);return `<article class="character-card" role="button" tabindex="0" data-character-card="${c.id}" data-search="${esc((c.name+' '+c.role+' '+c.description).toLowerCase())}"><div class="character-art character-art-image" style="--character-accent:${c.accent};background-image:linear-gradient(0deg,rgba(0,0,0,.48),rgba(0,0,0,.04)),url('${esc(c.image||c.portrait)}')"><span class="character-symbol">${esc(c.symbol)}</span></div><div class="character-info"><h3>${esc(c.name)}</h3><p>${esc(c.role)}</p><div class="tag-row">${statusPill(c.status)}<span class="tag">EXPEDIENTE</span></div>${rec&&window.ArchiveCloud?.isAdmin?.()?`<button class="btn" data-ue-load="${esc(rec.id)}" data-ue-type="character" data-ue-source="${esc(rec.source_id||'')}">Editar ficha ↗</button>`:''}</div></article>`;}
  function renderCharacter(c){const record=window.ArchiveUniversal?.listForType?.('character',false)?.find(r=>r.source_id===c.id||r.id===c.id);const editAction=record?(record.source_id?`<button class="btn" data-ue-load="${esc(record.id)}" data-ue-type="character" data-ue-source="${esc(record.source_id)}">✎ Editar ficha</button>`:`<button class="btn" data-ue-load="${esc(record.id)}" data-ue-type="character">✎ Editar ficha</button>`):'';return `${pageTop('Personajes / '+c.name,`<button class="btn" data-action="favorite-character" data-id="${c.id}">${store.favorites.includes(c.id)?'★ Guardado':'☆ Guardar'}</button>${window.ArchiveCloud?.isAdmin?.()?editAction+`<button class="btn" data-ue-character-editorial="${c.id}">✎ Editar biografía extensa</button>`:''}<button class="btn" data-action="compare">Comparar</button><button class="btn" data-page="assets" data-target="character:${c.id}">＋ Añadir / organizar archivos</button>`)}
    <div class="character-profile-hero" style="--character-accent:${c.accent};background-image:linear-gradient(90deg,rgba(5,7,10,.97) 0%,rgba(5,7,10,.78) 53%,rgba(5,7,10,.24) 100%),url('${esc(c.image||c.portrait)}')"><div class="character-profile-copy"><span class="kicker">EXPEDIENTE DE PERSONAJE · ${esc(c.id.toUpperCase())}</span><h1>${esc(c.name)}</h1><p>${esc(c.role)}</p><div class="tag-row">${statusPill(c.status)}<span class="tag">ALIANZA · IDENTIDAD</span></div></div></div>
    <div class="character-profile-grid"><section class="panel"><div class="panel-head"><h3>Datos principales</h3><small>IDENTIFICACIÓN</small></div><div class="detail-grid">${c.facts.map((f,i)=>`<div class="detail-cell"><label>DATO ${String(i+1).padStart(2,'0')}</label><b>${esc(f)}</b></div>`).join('')}</div></section><section class="panel"><div class="panel-head"><h3>Red de relaciones</h3><small>VÍNCULOS</small></div>${c.relations.length?c.relations.map(r=>`<div class="doc-row" role="button" tabindex="0" data-character-name="${esc(r)}"><div class="doc-icon">↔</div><div class="doc-main"><strong>${esc(r)}</strong><small>ABRIR EXPEDIENTE RELACIONADO</small></div></div>`).join(''):'<span class="pending-stamp">PENDIENTE</span><p>Relaciones por documentar.</p>'}<button class="btn" data-page="network">Abrir red de interconexiones ↗</button></section></div>
    <div class="section-heading"><div><h2>Desarrollo biográfico y documental</h2><p>Quince bloques de consulta con relaciones y límites del canon</p></div><span class="micro-label">15 PÁRRAFOS</span></div>${readingModeControls()}<article class="article-body character-editorial">${window.ArchiveUniversal?.renderCharacterEditorial?.(c.id)||window.ARCHIVE_EDITORIAL.characterSections(c)}</article>
    <section class="custom-asset-section" data-asset-target="character:${c.id}" data-cloud-media-character="${c.id}"><h2>Material complementario del investigador</h2><span class="pending-stamp">CARGANDO ARCHIVOS</span></section>`;}
  function renderAbilities(){return `${pageTop('Habilidades y técnicas',window.ArchiveCloud?.isAdmin?.()?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="ability">＋ Nueva habilidad / técnica</button>`:'')}${banner('SISTEMAS DE PODER','Catálogo de habilidades','Registro técnico de funcionamiento, clasificación, condiciones de uso y restricciones. La interfaz distingue el dato confirmado de la ficha aún incompleta.')}
    <div class="filter-row"><input class="filter-input" id="powerFilter" placeholder="Buscar habilidad…"><select class="filter-select" id="powerStatus"><option value="all">Todos los estados</option><option>Confirmado</option><option>Pendiente</option></select></div><div class="table-wrap"><table class="data-table"><thead><tr><th>HABILIDAD</th><th>CLASIFICACIÓN</th><th>DESCRIPCIÓN</th><th>ESTADO</th></tr></thead><tbody id="powerRows">${D.powers.filter(p=>!p.__archived).map((p,i)=>{const rec=window.ArchiveUniversal?.listForType?.('ability',false)?.find(r=>r.source_id===p.id||r.id===p.id);const edit=rec&&window.ArchiveCloud?.isAdmin?.()?(rec.source_id?`<button class="btn" data-ue-load="${esc(rec.id)}" data-ue-type="ability" data-ue-source="${esc(rec.source_id)}">Editar</button>`:`<button class="btn" data-ue-load="${esc(rec.id)}" data-ue-type="ability">Editar</button>`):'';return `<tr data-search="${esc((p.name+' '+p.type+' '+p.detail).toLowerCase())}"><td><button class="table-action" data-power="${i}">${esc(p.name)}</button>${edit}</td><td>${esc(p.type)}</td><td>${esc(p.detail)}</td><td>${statusPill(p.status)}</td></tr>`;}).join('')}</tbody></table></div>
    <div class="section-heading"><div><h2>Ficha técnica estándar</h2><p>Plantilla que se aplicará a cada habilidad</p></div></div><div class="detail-grid">${['Nombre y clasificación','Descripción y funcionamiento','Requisitos de activación','Limitaciones y costes','Relaciones con otras técnicas','Usuarios documentados'].map(x=>`<div class="detail-cell"><label>CAMPO DE EXPEDIENTE</label><b>${x}</b></div>`).join('')}</div>`;}
  function renderArsenal(){const weapons=window.ArchiveUniversal?.displayItems?.('weapon')||[];const admin=!!window.ArchiveCloud?.isAdmin?.();return `${pageTop('Arsenal',admin?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="weapon">＋ Añadir arma / expediente</button>`:'')}${banner('DEPÓSITO DE MATERIALIZACIÓN','Arsenal y armamento','Ocho piezas integran el repertorio documentado. Selecciona una ficha para consultar su información; amplía cada ilustración por separado para verla con mayor nitidez.')}
    <section class="arsenal-gallery-section"><div class="section-heading"><div><h2>Catálogo visual</h2><p>Modelos de referencia · acabado monocromático · detalles luminosos</p></div><span class="micro-label">08 ARMAS</span></div><div class="arsenal-gallery">${weapons.map((r,i)=>{const image=r.payload?.image||r.image||'';const title=r.title||r.name||'Arma sin título';const description=r.content||r.payload?.description||'Expediente estructural disponible. Los detalles no documentados permanecen pendientes.';const img=image?`<img src="${esc(image)}" alt="Diseño de ${esc(title)}" loading="lazy" data-image-title="${esc(title)}">`:`<div class="arsenal-art-placeholder"><span>✧</span><small>ILUSTRACIÓN PENDIENTE</small></div>`;return `<article class="arsenal-card"><div class="arsenal-card-art">${img}<span class="arsenal-card-index">${String(i+1).padStart(2,'0')} / ${String(weapons.length).padStart(2,'0')}</span>${image?`<button class="image-expand-button" type="button" data-image-expand aria-label="Ampliar imagen de ${esc(title)}">⤢ Ampliar</button>`:''}</div><div class="arsenal-card-info"><div class="arsenal-card-heading"><h3>${esc(title)}</h3><span>${esc(r.status||'Pendiente')}</span></div><p>${esc(description)}</p><div class="arsenal-card-actions"><button class="btn primary" type="button" data-weapon="${esc(r.source_id||title)}">Abrir ficha ↗</button>${admin?`<button class="btn" type="button" data-ue-load="${esc(r.id)}" data-ue-type="weapon" data-ue-source="${esc(r.source_id||'')}">Editar</button>`:''}</div></div></article>`;}).join('')}</div></section>
    <div class="note-box" style="margin-top:14px"><p>La espada es el arma favorita y versátil; la lanza tiene valor sentimental por Exotic Bat. Deadeye fue creado por Kinko porque Kyokkōshin no conocía su estructura. Las propiedades técnicas específicas de las demás piezas se completarán únicamente cuando estén establecidas.</p></div>`;}
  function renderBattles(){const items=window.ArchiveUniversal?.displayItems?.('battle')||[];return `${pageTop('Archivo de enfrentamientos',window.ArchiveCloud?.isAdmin?.()?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="battle">＋ Nuevo expediente</button>`:'')}${banner('ANÁLISIS DE CONFLICTOS','Archivo de acontecimientos','Expedientes analíticos para documentar contexto, participantes, cronología y consecuencias. Los campos no definidos permanecen pendientes.')}
    <div class="ue-module-record-grid">${items.map(r=>`<article class="panel ue-module-record"><span class="ue-type-tag">${esc(r.status||'Pendiente')}</span><h3>${esc(r.title)}</h3><p>${esc(r.content||r.payload?.description||'Expediente disponible para completar con información aprobada.')}</p>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn" data-ue-load="${esc(r.id)}" data-ue-type="battle" data-ue-source="${esc(r.source_id||'')}">Editar expediente ↗</button>`:''}</article>`).join('')}</div>
    <div class="section-heading"><div><h2>Plantilla de análisis</h2><p>Campos documentales para cada acontecimiento</p></div></div><div class="detail-grid">${['Participantes y contexto','Condiciones iniciales','Desarrollo cronológico','Fuentes y testimonios','Decisiones y consecuencias','Referencias relacionadas'].map((x,i)=>`<div class="detail-cell"><label>CAMPO ${String(i+1).padStart(2,'0')}</label><b>${x}</b></div>`).join('')}</div>`;}
  function renderCosmos(){return `${pageTop('Atlas cosmológico')}${banner('CARTOGRAFÍA DE LA EXISTENCIA','Atlas cosmológico','Representación esquemática e interactiva de las escalas del cosmos. Los nodos son accesos a expedientes; las órbitas son una visualización conceptual, no distancias físicas.')}
    <div class="atlas-view"><div class="atlas-orbit"></div><div class="atlas-orbit o2"></div><div class="atlas-orbit o3"></div><div class="atlas-center">✧</div><button class="atlas-point" style="--x:50%;--y:14%" data-atlas="Existencia">EXISTENCIA</button><button class="atlas-point" style="--x:17%;--y:50%" data-atlas="Universo">UNIVERSO</button><button class="atlas-point" style="--x:81%;--y:48%" data-atlas="Dimensiones">DIMENSIONES</button><button class="atlas-point" style="--x:29%;--y:82%" data-atlas="Estructuras">ESTRUCTURAS</button><button class="atlas-point" style="--x:72%;--y:82%" data-atlas="Entidades">ENTIDADES</button><button class="atlas-point" style="--x:50%;--y:94%" data-atlas="Fenómenos">FENÓMENOS</button></div>
    <div class="section-heading"><div><h2>Jerarquía universal</h2><p>Selecciona un nivel para abrir su registro</p></div><span class="micro-label">ATLAS / CONCEPTUAL VIEW</span></div><div class="detail-grid">${['Existencia','Universo','Dimensiones','Estructuras cosmológicas','Entidades','Fenómenos'].map((x,i)=>`<button class="detail-cell" data-atlas="${x}" style="text-align:left;cursor:pointer"><label>NIVEL ${String(i+1).padStart(2,'0')}</label><b>${x} ↗</b></button>`).join('')}</div><section class="panel" style="margin-top:16px"><div class="panel-head"><h3>Expedientes cosmológicos editables</h3>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="cosmology">＋ Añadir registro</button>`:''}</div><div class="ue-module-record-grid">${(window.ArchiveUniversal?.displayItems?.('cosmology')||[]).map(r=>`<article class="ue-module-record"><span class="ue-type-tag">${esc(r.status)}</span><h4>${esc(r.title)}</h4><p>${esc(r.content||r.payload?.description||'Sin descripción ampliada.')}</p>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn" data-ue-load="${esc(r.id)}" data-ue-type="cosmology" data-ue-source="${esc(r.source_id||'')}">Editar ficha ↗</button>`:''}</article>`).join('')}</div></section>`;}
  function renderLaboratory(){return `${pageTop('Laboratorio energético')}${banner('LABORATORIO DE LA ALIANZA','Laboratorio energético','Entorno experimental conceptual para observar combinaciones y parámetros de energía. Las simulaciones son visuales y educativas: no añaden hechos al canon.')}
    <div class="lab-grid"><div class="lab-board"><span class="lab-orbit-label" style="top:17%;left:14%">ENERGY FIELD / 01</span><span class="lab-orbit-label" style="bottom:16%;right:12%">EQUILIBRIUM CORE</span><div class="lab-core" id="labCore">均</div></div><div class="lab-form"><div class="panel-head"><h3>Parámetros de experimentación</h3><small>SIMULATION</small></div><div class="range-line"><label for="positiveEnergy">Energía positiva</label><b id="positiveValue">50%</b></div><input id="positiveEnergy" type="range" min="0" max="100" value="50" style="width:100%"><div class="range-line"><label for="negativeEnergy">Energía negativa</label><b id="negativeValue">50%</b></div><input id="negativeEnergy" type="range" min="0" max="100" value="50" style="width:100%"><div class="range-line"><label for="kineticEnergy">Componente cinético</label><b id="kineticValue">25%</b></div><input id="kineticEnergy" type="range" min="0" max="100" value="25" style="width:100%"><div class="note-box"><p id="labResult">Balance experimental: parámetros simétricos. El resultado es una visualización del laboratorio, no una medición canónica.</p></div><button class="btn" data-action="reset-lab">Restablecer parámetros</button></div></div>
    <div class="section-heading"><div><h2>Catálogo energético editable</h2><p>Registros documentales; las simulaciones inferiores no agregan hechos canónicos.</p></div>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="energy">＋ Añadir energía / fenómeno</button>`:''}</div><div class="ue-module-record-grid">${(window.ArchiveUniversal?.displayItems?.('energy')||[]).map(r=>`<article class="panel ue-module-record"><span class="ue-type-tag">${esc(r.status)}</span><h3>${esc(r.title)}</h3><p>${esc(r.content||r.payload?.description||'Expediente energético pendiente de completar.')}</p><small>Distribución corporal: ${esc(r.payload?.bodyDistribution||'PENDIENTE')}</small>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn" data-ue-load="${esc(r.id)}" data-ue-type="energy" data-ue-source="${esc(r.source_id||'')}">Editar ficha ↗</button>`:''}</article>`).join('')}</div>
    <div class="section-heading"><div><h2>Registro de combinaciones</h2><p>Espacio de experimentación de principios energéticos</p></div></div><div class="tool-grid"><div class="tool-card"><span class="tool-icon">◐</span><strong>Polaridades</strong><p>Comparación de energía positiva y negativa.</p><small>MODELO CONCEPTUAL</small></div><div class="tool-card"><span class="tool-icon">⌁</span><strong>Energía cinética</strong><p>Parámetro asociado al movimiento y la transferencia.</p><small>MODELO CONCEPTUAL</small></div><div class="tool-card"><span class="tool-icon">✧</span><strong>Convergencia</strong><p>Exploración de relaciones entre componentes energéticos.</p><small>MODELO CONCEPTUAL</small></div></div>`;}
  function renderFragment(){const items=window.ArchiveUniversal?.displayItems?.('fragment')||[];return `${pageTop('Fragmento y Kinko',window.ArchiveCloud?.isAdmin?.()?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="fragment">＋ Añadir expediente asociado</button>`:'')}${banner('SISTEMA CENTRAL','Fragmento del Equilibrio y Kinko','Expediente especializado del Fragmento, sus siete fuerzas originarias y la conciencia vinculada a Kinko. Los registros principales conservan su denominación y el contenido aprobado; cualquier ampliación se clasifica de forma independiente.')}
    <div class="ue-module-record-grid">${items.map(r=>`<article class="panel ue-module-record"><span class="ue-type-tag">${esc(r.status)}</span><h3>${esc(r.title)}</h3><p>${esc(r.content||r.payload?.description||'Expediente disponible para ampliar.')}</p>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn" data-ue-load="${esc(r.id)}" data-ue-type="fragment" data-ue-source="${esc(r.source_id||'')}">Editar ficha ↗</button>`:''}</article>`).join('')}</div>
    <div class="section-heading"><div><h2>Arquitectura documental</h2><p>Submódulos del sistema</p></div></div><div class="tool-grid"><button class="tool-card" data-open-chapter="b2-c2"><span class="tool-icon">✧</span><strong>Creación y origen</strong><p>Participación de los siete dioses en la constitución del Fragmento.</p></button><button class="tool-card" data-open-chapter="b2-c5"><span class="tool-icon">⌬</span><strong>Compatibilidad genética</strong><p>Rasgos hereditarios, manifestación y debilitamiento generacional.</p></button><button class="tool-card" data-open-chapter="b3-c6"><span class="tool-icon">↔</span><strong>Pacto y autonomía</strong><p>Vínculo entre Kinko y Kyokkōshin.</p></button></div>`;}
  function renderNetwork(){return `${pageTop('Red de interconexiones',`<button class="btn" data-action="reset-graph">Recentrar grafo</button><button class="btn" data-action="open-window" data-title="Leyenda del grafo">Abrir leyenda ↗</button>`)}${banner('KNOWLEDGE NETWORK','Red de interconexiones','Mapa explorable de relaciones entre libros, personajes y sistemas. Selecciona un nodo para abrir el registro correspondiente; arrastra para desplazar el mapa.')}
    <div class="graph-panel"><div class="graph-toolbar"><div class="graph-legend"><span><i></i> Libros</span><span><i style="background:#c9b47a"></i> Personajes</span><span><i style="background:#9abda9"></i> Sistemas</span></div><span class="graph-side">NODOS: 21 · RELACIONES DOCUMENTALES</span></div><canvas id="knowledgeGraph" aria-label="Grafo 3D de interconexiones: arrastra para rotar y usa la rueda para acercar o alejar"></canvas></div><div class="graph-access-list">${D.books.map(b=>`<button class="btn" data-open-book="${b.id}">L${b.number} · ${esc(b.name)}</button>`).join('')}</div>
    <div class="section-heading"><div><h2>Tipos de conexión</h2><p>La red clasifica el vínculo, no solo la proximidad visual</p></div></div><div class="detail-grid">${['Dependencia','Derivación','Evolución','Combinación','Personajes','Técnicas','Armas','Acontecimientos','Capítulos','Dimensiones','Entidades','Fenómenos'].map((x,i)=>`<div class="detail-cell"><label>RELACIÓN ${String(i+1).padStart(2,'0')}</label><b>${x}</b></div>`).join('')}</div>`;}
  function renderTimeline(){return `${pageTop('Cronología')}${banner('REGISTRO HISTÓRICO','Cronología general','Línea temporal independiente conectada con personajes, acontecimientos y libros. Las fechas no definidas se mantienen como periodos relativos.')}
    <div class="panel"><div class="panel-head"><h3>Secuencia de acontecimientos</h3>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="event">＋ Añadir acontecimiento</button>`:''}</div><div class="timeline">${D.timeline.filter(t=>!t.__archived).map((t,i)=>{const rec=window.ArchiveUniversal?.listForType?.('event',false)?.find(r=>r.source_id===t.id||r.id===t.id);return `<div class="timeline-item"><small>${esc(String(t.period||'Periodo no establecido').toUpperCase())}</small><h4>${esc(t.label)} ${statusPill(t.status)}</h4><p>${esc(t.note)}</p>${rec&&window.ArchiveCloud?.isAdmin?.()?`<button class="btn" data-ue-load="${esc(rec.id)}" data-ue-type="event" data-ue-source="${esc(rec.source_id||'')}">Editar acontecimiento ↗</button>`:''}</div>`;}).join('')}</div></div>
    <div class="note-box" style="margin-top:13px"><p>La cronología no fuerza fechas exactas donde el canon no las ha establecido. Las etapas se podrán ordenar con precisión al completar la historia.</p></div>`;}
  function renderOrganizations(){const items=window.ArchiveUniversal?.displayItems?.('organization')||[];return `${pageTop('Organizaciones',window.ArchiveCloud?.isAdmin?.()?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="organization">＋ Nueva organización / departamento</button>`:'')}${banner('ESTRUCTURA INSTITUCIONAL','Organizaciones y Alianza','La Alianza es la infraestructura documental que recopila, conserva, investiga y clasifica la información conocida sobre Kyokkōshin y su universo. Las unidades adicionales se distinguen como propuestas cuando corresponda.')}
    <div class="ue-module-record-grid">${items.map(r=>`<article class="panel ue-module-record"><span class="ue-type-tag">${esc(r.status)}</span><h3>${esc(r.title)}</h3><p>${esc(r.content||r.payload?.description||'Expediente institucional disponible para completar.')}</p>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn" data-ue-load="${esc(r.id)}" data-ue-type="organization" data-ue-source="${esc(r.source_id||'')}">Editar ficha ↗</button>`:''}</article>`).join('')}</div>`;}
  function renderClassified(){const items=window.ArchiveUniversal?.displayItems?.('classified')||[];return `${pageTop('Archivos clasificados',window.ArchiveCloud?.isAdmin?.()?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="classified">＋ Nuevo expediente clasificado</button>`:'')}${banner('ACCESO RESTRINGIDO · FICCIÓN','Expedientes clasificados','Interfaz narrativa de clasificación, sellos y descubrimientos progresivos. Las restricciones aquí representadas son ficticias y no sustituyen controles de seguridad reales.')}
    <div class="ue-module-record-grid">${items.map(r=>`<article class="panel ue-module-record"><span class="ue-type-tag">${esc(r.status)}</span><h3>${esc(r.title)}</h3><p>${esc(r.content||r.payload?.description||'Fragmento de informe pendiente de desarrollo.')}</p><small>${esc(r.payload?.classification||'CLASIFICACIÓN PENDIENTE')}</small>${window.ArchiveCloud?.isAdmin?.()?`<button class="btn" data-ue-load="${esc(r.id)}" data-ue-type="classified" data-ue-source="${esc(r.source_id||'')}">Editar expediente ↗</button>`:''}</article>`).join('')}</div>`;}
  const GALLERY_SECTION_BOOK_ID='__aurion_gallery_slots_v1__';
  function galleryRecord(key){return store.galleryRecords.find(x=>x.key===key)||null;}
  function galleryData(key){const record=galleryRecord(key);try{return JSON.parse(record?.content||'{}');}catch{return {};}}
  function galleryValues(key,title,description,imageUrl){
    const data=galleryData(key);
    return {title:data.title||title,description:data.description??description,imageUrl:data.imageUrl||imageUrl,hidden:!!data.hidden};
  }
  function galleryAdminActions(key,title,description){
    if(!isAdminSession())return '';
    return `<div class="gallery-admin-actions"><button type="button" class="btn" data-gallery-edit="${esc(key)}" data-gallery-title="${esc(title)}" data-gallery-description="${esc(description)}">Editar imagen</button><button type="button" class="btn danger" data-gallery-delete="${esc(key)}">Eliminar</button></div>`;
  }
  function galleryTrashMarkup(){
    if(!isAdminSession())return '';
    const removed=store.galleryRecords.filter(x=>galleryData(x.key).hidden);
    if(!removed.length)return '';
    return `<details class="gallery-trash"><summary>Imágenes eliminadas (${removed.length}) · Restaurar</summary><div class="gallery-trash-list">${removed.map(record=>{const data=galleryData(record.key);return `<div><span>${esc(data.title||record.title||record.key)}</span><button class="btn" type="button" data-gallery-restore="${esc(record.key)}">Restaurar</button></div>`;}).join('')}</div></details>`;
  }
  function createUuid(){return window.crypto?.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c==='x'?r:(r&3|8)).toString(16);});}
  async function saveGalleryRecord(key,data,isHidden=false){
    if(!isAdminSession()||!window.ArchiveCloud?.saveSection)throw new Error('Inicia sesión con la cuenta administradora y comprueba la conexión con Supabase.');
    const old=galleryRecord(key);
    const item={id:old?.id||createUuid(),key,bookId:GALLERY_SECTION_BOOK_ID,chapterId:key,title:`Galería: ${key}`,content:JSON.stringify({...data,key,hidden:!!isHidden}),status:'Confirmado',position:0,updatedAt:new Date().toISOString(),isDeleted:false,isPublished:true,syncState:'pending'};
    await window.ArchiveCloud.saveSection(item);
    item.syncState='synced';
    store.galleryRecords=store.galleryRecords.filter(x=>x.key!==key).concat(item);
    persist();
    return item;
  }
  function openGalleryEditor(key,title,description){
    const current=galleryValues(key,title,description,'');
    openModal('Editar imagen de galería',`<form id="galleryEditForm" data-gallery-key="${esc(key)}"><div class="field"><label for="galleryEditTitle">TÍTULO</label><input id="galleryEditTitle" class="field-input" maxlength="160" required value="${esc(current.title)}"></div><div class="field"><label for="galleryEditDescription">DESCRIPCIÓN</label><textarea id="galleryEditDescription" class="field-area" rows="3">${esc(current.description)}</textarea></div><div class="field"><label for="galleryEditFile">REEMPLAZAR IMAGEN</label><input id="galleryEditFile" class="field-input" type="file" accept="image/*"><small class="field-help">Deja el campo vacío si solo quieres cambiar el título o la descripción. Máximo 15 MB.</small></div><div class="modal-footer"><button class="btn" type="button" data-action="close-modal">Cancelar</button><button class="btn primary" type="submit">Guardar cambios</button></div></form>`,'GALERÍA · ADMINISTRACIÓN');
  }
  function openRemoteImageEditor(index){
    const item=store.remoteImages[index];if(!item)return;
    openModal('Editar imagen externa',`<form id="remoteImageEditForm" data-remote-index="${index}"><div class="field-grid"><div class="field"><label>TÍTULO</label><input class="field-input" name="title" maxlength="90" required value="${esc(item.title)}"></div><div class="field"><label>COLECCIÓN</label><select class="field-input" name="category">${['Cosmología','Equilibrio y dualidad','Fragmento y sigilos','Dimensiones y portales','Materia y energía','Texturas y fondos','Personajes y referencias'].map(x=>`<option ${x===item.category?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>URL DIRECTA DE LA IMAGEN</label><input class="field-input" name="url" type="url" required value="${esc(item.url)}"></div><div class="field"><label>PÁGINA DE ORIGEN</label><input class="field-input" name="source" type="url" required value="${esc(item.source)}"></div><div class="field"><label>AUTOR</label><input class="field-input" name="creator" required value="${esc(item.creator)}"></div><div class="field"><label>LICENCIA</label><input class="field-input" name="license" required value="${esc(item.license)}"></div></div><div class="modal-footer"><button class="btn" type="button" data-action="close-modal">Cancelar</button><button class="btn primary" type="submit">Guardar cambios</button></div></form>`,'GALERÍA EXTERNA');
  }

  function renderMultimedia(){
    const tiles=[
      ['Cosmogonía y origen','assets/cosmic-origin.svg','Composición abstracta del origen y la expansión de la existencia.'],
      ['Fragmento del Equilibrio','assets/fragment.svg','Visualización geométrica del núcleo y sus siete convergencias.'],
      ['Kinko · 均衡ノ災厄','assets/kinko.svg','Representación conceptual de la entidad autónoma.'],
      ['Reino Celestial del Crepúsculo y el Equilibrio','assets/domain.svg','Estructuras orbitales y arquitectura del dominio.'],
      ['Laboratorio energético','assets/energy.svg','Visualización conceptual de ondas y polaridades.'],
      ['Sigilo central de la Alianza','assets/sigil.svg','Marca institucional de navegación del Archivo.']
    ];
    const historical=[
      ['01-portal-engranajes-relampagos.webp','Portal cósmico de engranajes y relámpagos','Portales y arquitectura'],
      ['02-fracturas-galacticas.webp','Energía cósmica y fracturas galácticas','Energía y fenómenos'],
      ['03-orbes-runas-celestiales.webp','Collage cósmico de orbes y runas celestiales','Símbolos y sigilos'],
      ['04-figura-vortice-cosmico.webp','Figura en el vórtice cósmico','Figuras y composición'],
      ['05-portal-equinoccio.webp','Portal cósmico del equinoccio','Portales y arquitectura'],
      ['06-batalla-energetica-cosmos.webp','Batalla energética en el cosmos','Energía y fenómenos'],
      ['07-figura-portal-energetico.webp','Figura futurista en un portal energético','Figuras y composición'],
      ['08-sigilos-portales.webp','Collage cósmico de sigilos y portales','Símbolos y sigilos'],
      ['09-ritual-vacio-electrico.webp','Ritual cósmico en el vacío eléctrico','Energía y fenómenos'],
      ['10-vortice-anillos-engranajes.webp','Vórtice cósmico de anillos y engranajes','Portales y arquitectura'],
      ['11-templo-astral.webp','Templo astral del vórtice cósmico','Portales y arquitectura'],
      ['12-deidad-celestial-oro-luz.webp','Deidad celestial en oro y luz','Estudios de entidades divinas'],
      ['13-deidad-celestial-trono.webp','Deidad celestial en el trono divino','Estudios de entidades divinas'],
      ['14-deidad-celestial-sin-nombre.webp','Deidad celestial sin nombre','Estudios de entidades divinas'],
      ['15-deidad-reino-celestial.webp','Deidad sin nombre en el reino celestial','Estudios de entidades divinas']
    ];
    const remote=store.remoteImages||[];
    return `${pageTop('Biblioteca multimedia',`<button class="btn primary" data-page="assets">Organizar imágenes y carpetas ↗</button>`)}${banner('REPOSITORIO VISUAL','Biblioteca multimedia','Archivo visual ampliado: retratos individuales y grupales, símbolos, ilustraciones históricas, texturas cósmicas y una galería externa editable. Los recursos remotos se muestran desde su URL y no se copian al ZIP ni a IndexedDB.')}
      <div class="section-heading"><div><h2>Galería de los ocho personajes principales</h2><p>Retratos individuales actualizados, con nombres canónicos independientes de la imagen</p></div><span class="micro-label">8 IDENTIDADES</span></div>
      <div class="portrait-gallery">${D.characters.map((c,i)=>{const key=`portrait:${c.id}`,v=galleryValues(key,c.name,c.role,c.portrait||c.image);return v.hidden?'':`<article class="portrait-gallery-card"><button class="portrait-gallery-open" data-character-card="${esc(c.id)}" aria-label="Abrir expediente de ${esc(c.name)}"><div class="portrait-gallery-art"><img src="${esc(v.imageUrl)}" alt="Retrato de ${esc(v.title)}" loading="lazy"></div><div class="portrait-gallery-caption"><span class="micro-label">EXPEDIENTE ${String(i+1).padStart(2,'0')}</span><strong>${esc(v.title)}</strong><small>${esc(v.description)}</small></div></button>${galleryAdminActions(key,v.title,v.description)}</article>`;}).join('')}</div>
      <div class="section-heading"><div><h2>Arte del universo recuperado</h2><p>Once ilustraciones históricas rescatadas de archivos de conversaciones anteriores</p></div><span class="micro-label">15 ARCHIVOS · WEBP</span></div>
      <div class="archive-art-grid">${historical.map((x,i)=>{const key=`historical:${x[0]}`,fallback=`assets/images/archive-gallery/${x[0]}`,v=galleryValues(key,x[1],x[2],fallback);return v.hidden?'':`<article class="archive-art-item"><a class="archive-art-card" href="${esc(v.imageUrl)}" target="_blank" rel="noopener"><img src="${esc(v.imageUrl)}" alt="${esc(v.title)}" loading="lazy"><span class="archive-art-caption"><small>${String(i+1).padStart(2,'0')} · ${esc(v.description)}</small><strong>${esc(v.title)}</strong></span></a>${galleryAdminActions(key,v.title,v.description)}</article>`;}).join('')}</div>
      <div class="section-heading"><div><h2>Galería de símbolos y sigilos</h2><p>Marcas visuales de navegación y contraste editorial; los símbolos decorativos no añaden poderes al canon</p></div><span class="micro-label">ICONOGRAFÍA</span></div>
      <div class="symbol-gallery"><div class="symbol-card"><b>✧</b><strong>Fragmento</strong><small>Convergencia y núcleo</small></div><div class="symbol-card"><b>◈</b><strong>Equilibrio</strong><small>Relación de opuestos</small></div><div class="symbol-card"><b>∞</b><strong>Dimensiones</strong><small>Extensión cosmológica</small></div><div class="symbol-card"><b>◉</b><strong>Conciencia</strong><small>Identidad y memoria</small></div><div class="symbol-card"><b>⌬</b><strong>Energía</strong><small>Transformación y flujo</small></div><div class="symbol-card"><b>⟡</b><strong>Dominio</strong><small>Arquitectura espacial</small></div><div class="symbol-card"><b>⟠</b><strong>Alianza</strong><small>Registro institucional</small></div><div class="symbol-card"><b>☯</b><strong>Contraste</strong><small>Recurso gráfico, no término canónico</small></div></div>
      <div class="section-heading"><div><h2>Matriz de los siete principios</h2><p>Tabla de consulta rápida para comparar concepto, código cromático y función cosmológica</p></div><span class="micro-label">REFERENCIA CANÓNICA</span></div>
      <div class="table-wrap"><table class="data-table archive-reference-table"><thead><tr><th>PRINCIPIO</th><th>COLOR DE IDENTIFICACIÓN</th><th>REGISTRO</th><th>RELACIÓN CON EL ORIGEN</th></tr></thead><tbody>
      <tr><td>Espacio</td><td><i class="color-dot" style="--dot:#70a9ff"></i> Azul</td><td>Fuerza primordial</td><td>Participó en la convergencia creadora</td></tr>
      <tr><td>Tiempo</td><td><i class="color-dot" style="--dot:#f1f4ff"></i> Blanco</td><td>Fuerza primordial</td><td>Participó en la convergencia creadora</td></tr>
      <tr><td>Justicia</td><td><i class="color-dot" style="--dot:#f4d35e"></i> Amarillo</td><td>Fuerza primordial</td><td>Participó en la convergencia creadora</td></tr>
      <tr><td>Caos</td><td><i class="color-dot" style="--dot:#e15b64"></i> Rojo</td><td>Fuerza primordial</td><td>Participó en la convergencia creadora</td></tr>
      <tr><td>Vida</td><td><i class="color-dot" style="--dot:#73c78e"></i> Verde</td><td>Fuerza primordial</td><td>Participó en la convergencia creadora</td></tr>
      <tr><td>Muerte</td><td><i class="color-dot" style="--dot:#9aa0a8"></i> Gris</td><td>Fuerza primordial</td><td>Participó en la convergencia creadora</td></tr>
      <tr><td>Conocimiento</td><td><i class="color-dot" style="--dot:#e89a52"></i> Naranja</td><td>Fuerza primordial</td><td>Participó en la convergencia creadora</td></tr>
      </tbody></table></div>
      <div class="section-heading"><div><h2>Parámetros del Reino Celestial del Crepúsculo y el Equilibrio</h2><p>Ficha tabular de las propiedades ya establecidas</p></div><span class="micro-label">DOMINIO</span></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>PARÁMETRO</th><th>VALOR VIGENTE</th><th>NOTA DOCUMENTAL</th></tr></thead><tbody><tr><td>Denominación</td><td>Reino Celestial del Crepúsculo y el Equilibrio</td><td>Nombre actual del dominio</td></tr><tr><td>Tipo</td><td>Abierto</td><td>No utiliza una barrera convencional</td></tr><tr><td>Extensión</td><td>271 m</td><td>Los 250 m se conservan solo en documentos antiguos</td></tr><tr><td>Duración</td><td>3:14</td><td>Tiempo registrado del dominio</td></tr><tr><td>Estructura principal</td><td>3 anillos · 12 luces por anillo</td><td>Alrededor de una estrella central de 8 puntas</td></tr><tr><td>Recitos</td><td>Hasta 3 simultáneos</td><td>La cifra de 10 corresponde a una previsión de desarrollo</td></tr><tr><td>Amplificación</td><td>1,5×</td><td>La potencia triple de un dossier anterior no está vigente</td></tr><tr><td>Influencia</td><td>Fortalece aliados y debilita enemigos</td><td>Dentro de las condiciones del dominio</td></tr></tbody></table></div>
      <div class="section-heading"><div><h2>Fragmento del Equilibrio y Kinko</h2><p>Comparación de dos entidades relacionadas, pero no equivalentes</p></div><span class="micro-label">SISTEMA CENTRAL</span></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>ASPECTO</th><th>FRAGMENTO DEL EQUILIBRIO</th><th>KINKO · 均衡ノ災厄</th></tr></thead><tbody><tr><td>Origen</td><td>Creado por la convergencia de los siete dioses</td><td>Creado junto al Fragmento como administrador y protector</td></tr><tr><td>Naturaleza</td><td>Convergencia autónoma de poderes y genes divinos; no es un octavo dios</td><td>Entidad consciente, autónoma y con voluntad propia</td></tr><tr><td>Conciencia</td><td>No posee conciencia personal independiente; conserva y transmite memorias, pensamientos y voces</td><td>Posee conciencia, intereses y capacidad de decisión</td></tr><tr><td>Vínculo con Kyokkōshin</td><td>Integrado como rasgo genético en el portador compatible</td><td>Pacto de convivencia y restricción dentro del cuerpo compartido</td></tr><tr><td>Función registrada</td><td>Preservar el equilibrio entre fuerzas contrapuestas</td><td>Administrar, proteger y almacenar técnicas copiadas</td></tr><tr><td>Restricción clave</td><td>No puede ser robado como un objeto; perderlo elimina poderes dependientes</td><td>Su forma de gusano cósmico conserva poder, pero limita su libertad de manifestación</td></tr></tbody></table></div>
      <div class="section-heading"><div><h2>Taxonomía de energías</h2><p>Resumen de las cuatro categorías energéticas documentadas</p></div><span class="micro-label">SISTEMA ENERGÉTICO</span></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>ENERGÍA</th><th>FUNCIÓN RESUMIDA</th><th>RELACIÓN / USO</th></tr></thead><tbody><tr><td>Positiva</td><td>Capacidad curativa y ofensiva contra aberraciones</td><td>Regeneración, recuperación y combate contra aberraciones</td></tr><tr><td>Negativa</td><td>Forma de energía común</td><td>Base frecuente dentro del sistema energético</td></tr><tr><td>Cinética</td><td>Acumula impactos y movimiento</td><td>Se relaciona con fuerza y transferencia de movimiento</td></tr><tr><td>Potencial</td><td>Concentra energía en un punto</td><td>Permite destrucción sin contacto directo</td></tr></tbody></table></div>
      <div class="section-heading"><div><h2>Ilustraciones vectoriales del Archivo</h2><p>Recursos gráficos ligeros y escalables</p></div><span class="micro-label">SVG</span></div>
      <div class="media-grid">${tiles.map((x,i)=>{const key=`vector:${i}`,v=galleryValues(key,x[0],x[2],x[1]);return v.hidden?'':`<article class="media-admin-card"><button class="media-card" data-media="${esc(v.title)}"><div class="media-preview"><img src="${esc(v.imageUrl)}" alt="Ilustración: ${esc(v.title)}" loading="lazy"></div><div class="media-meta"><span class="micro-label">RECURSO ${String(i+1).padStart(2,'0')}</span><strong>${esc(v.title)}</strong><small>${esc(v.description)}</small></div></button>${galleryAdminActions(key,v.title,v.description)}</article>`;}).join('')}</div>
      <div class="section-heading"><div><h2>Galería externa · imágenes con licencia abierta</h2><p>Añade enlaces a imágenes alojadas en Internet. La web carga la imagen desde su servidor original, sin guardarla dentro del proyecto</p></div><span class="micro-label">${remote.length} ENLACES GUARDADOS</span></div>
      <section class="panel remote-gallery-panel"><form id="remoteImageForm" class="remote-image-form"><div class="field-grid"><div class="field"><label for="remoteImageTitle">TÍTULO DE LA IMAGEN</label><input id="remoteImageTitle" class="field-input" maxlength="90" required placeholder="Nebulosa, textura de mármol…"></div><div class="field"><label for="remoteImageCategory">COLECCIÓN</label><select id="remoteImageCategory" class="field-input"><option>Cosmología</option><option>Equilibrio y dualidad</option><option>Fragmento y sigilos</option><option>Dimensiones y portales</option><option>Materia y energía</option><option>Texturas y fondos</option><option>Personajes y referencias</option></select></div><div class="field"><label for="remoteImageUrl">URL DIRECTA DE LA IMAGEN (HTTPS)</label><input id="remoteImageUrl" class="field-input" type="url" required placeholder="https://…/imagen.jpg"></div><div class="field"><label for="remoteImageSource">PÁGINA DE ORIGEN / LICENCIA</label><input id="remoteImageSource" class="field-input" type="url" required placeholder="https://commons.wikimedia.org/…"></div><div class="field"><label for="remoteImageCreator">AUTOR / FOTÓGRAFO</label><input id="remoteImageCreator" class="field-input" required placeholder="Nombre del autor o institución"></div><div class="field"><label for="remoteImageLicense">LICENCIA EXACTA</label><input id="remoteImageLicense" class="field-input" required placeholder="CC0, CC BY 4.0, dominio público…"></div></div><div class="remote-image-foot"><small>Comprueba la licencia en la página de origen antes de usar la imagen. Se admiten enlaces HTTPS; los enlaces a páginas web que no sean archivos de imagen pueden no mostrar vista previa.</small><button class="btn primary" type="submit">＋ Añadir imagen remota</button></div></form></section>
      <div class="archive-art-grid remote-art-grid" id="remoteImageGrid">${remote.length?remote.map((x,i)=>`<article class="archive-art-item remote-art-card"><a class="archive-art-card" href="${esc(x.source)}" target="_blank" rel="noopener"><img src="${esc(x.url)}" alt="${esc(x.title)}" loading="lazy"><span class="archive-art-caption"><small>${esc(x.category)} · ${esc(x.license)}</small><strong>${esc(x.title)}</strong><small>${esc(x.creator)}</small></span></a>${isAdminSession()?`<div class="gallery-admin-actions"><button class="btn" type="button" data-remote-edit="${i}">Editar</button><button class="btn danger" type="button" data-remote-delete="${i}">Eliminar</button></div>`:''}</article>`).join(''):'<div class="empty-state">Todavía no hay imágenes externas añadidas. La galería está preparada para crecer sin almacenar los archivos en el ZIP.</div>'}</div>
      <div class="section-heading"><div><h2>Fuentes documentales recuperadas</h2><p>Documentos de la saga localizados en la biblioteca y preservados dentro del ZIP</p></div><span class="micro-label">4 DOCUMENTOS + ÍNDICE</span></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>DOCUMENTO</th><th>FORMATO</th><th>FUNCIÓN</th><th>ACCESO</th></tr></thead><tbody><tr><td>Enciclopedia del Archivo del Equilibrio</td><td>PDF</td><td>Dossier narrativo histórico</td><td><a href="referencias/fuentes-canonicas/Enciclopedia_Kyokkoshin_Archivo_del_Equilibrio.pdf" target="_blank" rel="noopener">Abrir PDF ↗</a></td></tr><tr><td>Enciclopedia del Archivo del Equilibrio</td><td>DOCX</td><td>Versión editable del dossier</td><td><a href="referencias/fuentes-canonicas/Enciclopedia_Kyokkoshin_Archivo_del_Equilibrio.docx" download>Descargar DOCX ↓</a></td></tr><tr><td>Kyokkoshin Enciclopedia</td><td>PDF</td><td>Enciclopedia anterior con capítulos de historia, habilidades y arsenal</td><td><a href="referencias/fuentes-canonicas/Kyokkoshin%20Enciclopedia.pdf" target="_blank" rel="noopener">Abrir PDF ↗</a></td></tr><tr><td>Documento Maestro del Archivo</td><td>DOCX</td><td>Visión, requisitos y arquitectura de la web</td><td><a href="referencias/fuentes-canonicas/Kyokkoshin_Archivo_del_Equilibrio_Documento_Maestro.docx" download>Descargar DOCX ↓</a></td></tr><tr><td>Nota de continuidad</td><td>MD</td><td>Explica cómo leer fuentes históricas frente al canon vigente</td><td><a href="referencias/fuentes-canonicas/LEEME_CONTINUIDAD.md" target="_blank" rel="noopener">Abrir nota ↗</a></td></tr></tbody></table></div>
      <div class="section-heading"><div><h2>Biblioteca compartida</h2><p>Imágenes, diagramas, mapas y documentos publicados en Supabase para todos los visitantes</p></div><span class="micro-label">PUBLIC MEDIA REPOSITORY</span></div><div id="cloudMediaGallery" class="asset-grid"><div class="empty-state">Configura Supabase para cargar los recursos compartidos.</div></div><div class="section-heading"><div><h2>Mis recursos personales</h2><p>Archivos asociados a la biblioteca general en este navegador</p></div><button class="btn primary" data-page="assets">Abrir gestor de archivos ↗</button></div><div id="mediaLibraryAssets" data-asset-target="global"></div>
      <div class="section-heading"><div><h2>Reglas de procedencia y derechos</h2><p>Tabla editorial para no mezclar imágenes propias, externas y material de referencia</p></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>TIPO DE RECURSO</th><th>ALMACENAMIENTO</th><th>CRÉDITO / LICENCIA</th><th>PUBLICACIÓN</th></tr></thead><tbody><tr><td>Arte recuperado de chats</td><td>Incluido y optimizado en assets/</td><td>Se identifica como generado/aportado; no marcar como CC0</td><td>Incluido en este paquete</td></tr><tr><td>Retratos de personajes</td><td>Incluidos en assets/images/characters/</td><td>Conservar su procedencia de proyecto</td><td>Incluidos en este paquete</td></tr><tr><td>Imagen externa remota</td><td>URL en almacenamiento local; no se descarga</td><td>Autor, página fuente y licencia obligatorios</td><td>Requiere conexión a Internet y que el servidor permita mostrarla</td></tr><tr><td>Imagen descargada por el usuario</td><td>IndexedDB hasta exportarla</td><td>Registrar licencia antes de publicar</td><td>Descargar y copiar a assets/custom/</td></tr></tbody></table></div>${galleryTrashMarkup()}`;
  }
  function renderProgress(){const read=store.progress.visited.length;return `${pageTop('Progreso y descubrimientos',`<button class="btn" data-action="export-progress">Exportar progreso</button><button class="btn danger" data-action="reset-progress">Restablecer progreso</button>`)}${banner('CENTRO DE SEGUIMIENTO','Progreso de exploración','El progreso se almacena localmente en este dispositivo. No se transmite a un servidor ni se sincroniza automáticamente con otros dispositivos.')}
    <div class="stats-grid"><div class="stat-card"><label>CAPÍTULOS CONSULTADOS</label><strong>${read}/100</strong><small>Registros abiertos</small></div><div class="stat-card"><label>LIBROS EXPLORADOS</label><strong>${store.progress.visitedBooks.length}/10</strong><small>Volúmenes visitados</small></div><div class="stat-card"><label>FAVORITOS</label><strong>${store.favorites.length}</strong><small>Guardados localmente</small></div><div class="stat-card"><label>AVANCE GLOBAL</label><strong>${Math.round(read)}%</strong><small>Según capítulos consultados</small></div></div>
    <div class="section-heading"><div><h2>Actividad por volumen</h2><p>Porcentaje de capítulos consultados</p></div></div><div class="panel">${D.books.map(b=>{const count=b.chapters.filter(c=>store.progress.visited.includes(c.id)).length;return `<div style="margin:12px 0"><div class="range-line"><b>${String(b.number).padStart(2,'0')} · ${esc(b.name)}</b><span>${count}/10</span></div><div class="book-progress"><i style="width:${count*10}%"></i></div></div>`}).join('')}</div>
    <div class="section-heading"><div><h2>Favoritos</h2><p>Documentos y volúmenes guardados</p></div></div><div class="panel"><div class="doc-list">${store.favorites.length?store.favorites.map(id=>{const c=D.docs.find(x=>x.id===id);const b=D.books.find(x=>x.id===id);const p=D.characters.find(x=>x.id===id);const x=c||b||p;return x?`<div class="doc-row" data-favorite-open="${id}" tabindex="0" role="button"><div class="doc-icon">★</div><div class="doc-main"><strong>${esc(x.title||x.name)}</strong><small>FAVORITO</small></div><button class="btn" data-remove-favorite="${id}">Quitar</button></div>`:''}).join(''):'<div class="empty-state">Todavía no has guardado favoritos.</div>'}</div></div>`;}
  function renderAdvancedSearch(){return `${pageTop('Búsqueda avanzada')}${banner('INDEX / QUERY ENGINE','Búsqueda avanzada','Combina términos con filtros documentales para localizar libros, capítulos, personajes y herramientas. Los filtros se aplican al índice local.')}
    <div class="panel"><div class="filter-row"><input class="filter-input" id="advancedQuery" placeholder="Término, concepto o nombre…"><select class="filter-select" id="advancedType"><option value="all">Todos los tipos</option><option value="Libro">Libros</option><option value="Capítulo">Capítulos</option><option value="Personaje">Personajes</option><option value="Herramienta">Herramientas</option></select><select class="filter-select" id="advancedBook"><option value="all">Todos los libros</option>${D.books.map(b=>`<option value="${b.number}">Libro ${b.number}</option>`).join('')}</select><select class="filter-select" id="advancedStatus"><option value="all">Todos los estados</option><option>Confirmado</option><option>Pendiente</option><option>Interpretativo</option></select></div><div class="range-line"><span id="advancedCount">0 resultados</span><span class="micro-label">FILTROS ACTIVOS</span></div><div class="doc-list" id="advancedResults"></div></div>
    <div class="section-heading"><div><h2>Filtros documentales disponibles</h2><p>La ficha puede ampliarse con campos de fecha, importancia y procedencia cuando se incorporen al canon</p></div></div><div class="detail-grid">${['Categoría','Libro y capítulo','Personaje o entidad','Fecha / periodo','Importancia documental','Clasificación','Estado del canon','Relaciones'].map(x=>`<div class="detail-cell"><label>CAMPO DE BÚSQUEDA</label><b>${x}</b></div>`).join('')}</div>`;}
  function updateAdvancedResults(){
    if(page!=='advanced-search'||!$('#advancedResults'))return;
    const q=normalizeSearch($('#advancedQuery').value.trim()),type=$('#advancedType').value,book=$('#advancedBook').value,status=$('#advancedStatus').value;
    const results=INDEX.filter(item=>{
      if(type!=='all'&&item.type!==type)return false;
      if(q&&!normalizeSearch(item.title+' '+item.sub).includes(q))return false;
      if(item.type==='Capítulo'){
        const c=D.docs.find(x=>x.id===item.target.split(':')[1]);const b=D.books.find(x=>x.chapters.some(y=>y.id===c.id));if(book!=='all'&&String(b.number)!==book)return false;if(status!=='all'&&c.status!==status)return false;
      }else if(status!=='all'){
        if(item.type==='Personaje'){const c=D.characters.find(x=>x.id===item.target.split(':')[1]);if(c.status!==status)return false;}else return false;
      }else if(book!=='all'&&item.type!=='Capítulo')return false;
      return true;
    }).slice(0,80);
    $('#advancedCount').textContent=`${results.length} resultados`;
    $('#advancedResults').innerHTML=results.length?results.map(item=>`<div class="doc-row" role="button" tabindex="0" data-search-target="${esc(item.target)}"><div class="doc-icon">⌕</div><div class="doc-main"><strong>${esc(item.title)}</strong><small>${esc(item.type)} · ${esc(item.sub)}</small></div><span class="status-pill">ABRIR</span></div>`).join(''):`<div class="empty-state">No hay coincidencias para los filtros actuales.</div>`;
  }
    function renderBibliography(){
    const refs=window.ArchiveUniversal?.displayItems?.('bibliography')||[];
    const legacy=store.sources||[];
    const canEdit=window.ArchiveCloud?.isAdmin?.();
    return `${pageTop('Bibliografía y fuentes',`<button class="btn" data-action="export-sources">Exportar referencias</button>${canEdit?`<button class="btn primary" data-page="universal-editor" data-ue-type-open="bibliography">＋ Nueva referencia</button>`:''}`)}${banner('PROVENANCE / SOURCE REGISTER','Bibliografía y procedencia','Registro compartido de fuentes, licencias y trazabilidad documental. Cada referencia puede incorporar campos adicionales, procedencia, relaciones y estado de verificación.')}
    <section class="panel"><div class="panel-head"><h3>Registro de referencias</h3><small>${refs.length+legacy.length} FUENTES INDEXADAS</small></div><div class="ue-module-record-grid">
    ${refs.map(r=>`<article class="ue-module-record"><span class="ue-type-tag">${esc(r.status)}</span><h3>${esc(r.title)}</h3><p>${esc(r.content||r.payload?.description||'Sin notas.')}</p><small>${esc(r.payload?.author||r.payload?.creator||'Procedencia no especificada')} · ${esc(r.payload?.kind||r.payload?.type||'Documento')}</small>${r.payload?.url&&/^https?:\/\//i.test(r.payload.url)?`<a href="${esc(r.payload.url)}" target="_blank" rel="noopener noreferrer">Abrir fuente ↗</a>`:''}${canEdit?`<button class="btn" data-ue-load="${esc(r.id)}" data-ue-type="bibliography" data-ue-source="${esc(r.source_id||'')}">Editar referencia ↗</button>`:''}</article>`).join('')}
    ${legacy.map((r,i)=>`<article class="ue-module-record legacy-source"><span class="ue-type-tag">REFERENCIA AÑADIDA</span><h3>${esc(r.title||'Referencia sin título')}</h3><p>${esc(r.note||'Sin notas.')}</p><small>${esc(r.creator||'Procedencia no especificada')} · ${esc(r.kind||'Documento')}</small>${r.url&&/^https?:\/\//i.test(r.url)?`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Abrir fuente ↗</a>`:''}${canEdit?`<button class="btn primary" data-migrate-source="${i}">Convertir en referencia editable ↗</button>`:`<small>Para convertirla a referencia compartida, inicia sesión como administradora.</small>`}</article>`).join('')}
    ${!refs.length&&!legacy.length?'<div class="empty-state">No hay referencias registradas. Puedes crear una desde el Editor Universal.</div>':''}</div></section>
    <div class="note-box" style="margin-top:14px"><p>Las referencias nuevas se guardan como registros universales y pueden editarse, versionarse, archivarse y restaurarse. Las referencias antiguas locales se conservan hasta que se conviertan expresamente. No se generan autores ni enlaces ficticios.</p></div>`;
  }

  function renderTerminal(){
    if(!isAdminSession())return `${pageTop('DEVELOPMENT CORE')}${banner('ACCESO DE PROPIETARIO','Centro de desarrollo protegido','Las herramientas que preparan cambios técnicos están reservadas a la cuenta propietaria. La consulta pública de la enciclopedia no requiere iniciar sesión.')}<section class="panel ue-owner-lock"><span class="ue-lock-symbol">⌑</span><h2>Herramientas técnicas privadas</h2><p>Inicia sesión con la única cuenta propietaria desde Configuración para abrir DEVELOPMENT CORE.</p><button class="btn primary" data-page="settings">Abrir acceso del propietario ↗</button></section>`;
    return window.ArchiveDevCore?.render?.()||`${pageTop('DEVELOPMENT CORE')}<div class="empty-state">El módulo de desarrollo no se pudo cargar. Recarga el sitio y revisa development-core.js.</div>`;
  }

  function directoryAction(title,description,route,symbol='↗'){
    return `<button class="aurion-directory-link" type="button" data-page="${esc(route)}"><span class="aurion-directory-symbol">${esc(symbol)}</span><span><b>${esc(title)}</b><small>${esc(description)}</small></span><i>→</i></button>`;
  }
  function renderDirectory(){
    const groups=[
      ['Investigación y expedientes',[
        ['Personajes y entidades','Retratos, biografías, relaciones y expedientes.','characters','◉'],
        ['Habilidades y técnicas','Catálogo de poderes, técnicas y condiciones.','abilities','⌁'],
        ['Arsenal','Armas, herramientas y equipo.','arsenal','⚔'],
        ['Enfrentamientos','Conflictos, resultados y expedientes de combate.','battles','⌘'],
        ['Fragmento y Kinko','Origen y funcionamiento del núcleo central.','fragment','✧'],
        ['Centro unificado de Atlas','Acceso único a cosmología, cartografía, anatomía y exploración 3D.','atlas-center','◎'],
        ['Laboratorio energético','Modelos y experimentos energéticos.','laboratory','⌬'],
        ['Heráldica y emblemas','Símbolos y marcas institucionales.','emblems','✧']
      ]],
      ['Mapas, historia y relaciones',[
        ['Red de interconexiones','Relaciones entre personajes, libros y conceptos.','network','⌘'],
        ['Cronología','Acontecimientos y periodos documentados.','timeline','◷'],
        ['Organizaciones','Instituciones, áreas y estructuras.','organizations','▤'],
        ['Archivos clasificados','Expedientes narrativos restringidos.','classified','▣'],
        ['Búsqueda avanzada','Filtra registros por tipo, libro y estado.','advanced-search','⌕'],
        ['Bibliografía y fuentes','Fuentes, procedencia y referencias.','bibliography','▤']
      ]],
      ['Centros y laboratorios',[
        ['Centro de investigación','Herramientas de consulta e investigación.','research-center','⌬'],
        ['Civilizaciones y culturas','Expedientes culturales y civilizatorios.','civilizations','▤'],
        ['Simuladores científicos','Modelos y experimentos interactivos.','simulators','∿'],
        ['Museo virtual','Colecciones y piezas del Archivo.','museum','▧'],
        ['Academia del Archivo','Material de formación y estudio.','academy-studio','▥'],
        ['Energy Protocol','Pruebas de exploración y conocimiento.','protocol-studio','⟁']
      ]],
      ['Biblioteca y creación',[
        ['Biblioteca multimedia','Galerías públicas, arte e imágenes compartidas.','multimedia','▧'],
        ['Mis archivos y recursos','Sube, etiqueta y organiza tus archivos.','assets','⇧'],
        ['Estudio sonoro','Música ambiental y efectos.','sound-studio','♫'],
        ['Centro de publicación','Herramientas de distribución editorial.','publication-center','⇧'],
        ['Traducciones editoriales','Espacio de traducciones opcionales.','bilingual-center','文']
      ]],
      ['Administración y herramientas',[
        ['Modificar enciclopedia','Edita capítulos y sincroniza cambios.','editor','✎'],
        ['Editor universal','Administra registros y colecciones.','universal-editor','▦'],
        ['Registros ampliados','Fichas personalizadas.','custom-records','▤'],
        ['AURION Studio','Herramientas avanzadas de trabajo.','advanced-workbench','✧'],
        ['Development Core','Diagnóstico y herramientas técnicas.','terminal','⌘'],
        ['Versiones y respaldo','Crea y restaura copias de seguridad.','versions','↺'],
        ['Configuración','Preferencias y acceso del propietario.','settings','⚙'],
        ['Guía del administrador','Explicación de botones, rutas y sincronización.','admin-guide','?']
      ]]
    ];
    const groupMarkup=groups.map(([title,items])=>`<section class="aurion-directory-group"><header><span class="micro-label">SECCIÓN DEL ARCHIVO</span><h2>${esc(title)}</h2></header><div class="aurion-directory-links">${items.map(x=>directoryAction(...x)).join('')}</div></section>`).join('');
    const bookMarkup=D.books.filter(b=>!b.__archived).map(b=>`<details class="aurion-directory-book"><summary><span class="directory-book-number">${String(b.number).padStart(2,'0')}</span><span><b>Libro ${String(b.number).padStart(2,'0')} · ${esc(b.name)}</b><small>${esc(b.subtitle||'')}</small></span><em>${b.chapters.filter(c=>!c.__archived).length} capítulos</em></summary><div class="aurion-directory-chapters">${b.chapters.filter(c=>!c.__archived).map(c=>`<button type="button" data-open-chapter="${esc(c.id)}"><small>CAPÍTULO ${String(c.number).padStart(2,'0')}</small><b>${esc(c.title)}</b><i>↗</i></button>`).join('')}</div></details>`).join('');
    const characterMarkup=D.characters.map(c=>`<button class="aurion-directory-character" type="button" data-character-card="${esc(c.id)}"><img src="${esc(c.portrait||c.image)}" alt="" loading="lazy"><span><b>${esc(c.name)}</b><small>${esc(c.role||'Expediente')}</small></span><i>↗</i></button>`).join('');
    return `${pageTop('Directorio general')}${banner('MAPA DE NAVEGACIÓN','Directorio del Archivo','Toda AURION organizada por áreas. Abre un bloque, selecciona un libro o capítulo y llegarás directamente al expediente exacto.')}<div class="aurion-directory-intro"><div><b>Acceso directo a todo el Archivo</b><p>Este directorio reúne las rutas principales en un solo lugar. El botón «Directorio» también estará disponible en la cabecera de las demás páginas.</p></div><button class="btn primary" data-page="admin-guide">Abrir guía del administrador ↗</button></div>
      <section class="aurion-directory-group"><header><span class="micro-label">10 VOLÚMENES · 100 CAPÍTULOS</span><h2>Enciclopedia central</h2><p>Abre cualquiera de los diez libros y despliega su lista de capítulos para ir directamente a la página que buscas.</p></header><div class="aurion-directory-books">${bookMarkup}</div></section>
      <section class="aurion-directory-group"><header><span class="micro-label">EXPEDIENTES PERSONALES</span><h2>Personajes y entidades</h2><p>Selecciona un personaje para abrir su ficha, biografía, relaciones y material asociado.</p></header><div class="aurion-directory-characters">${characterMarkup}</div></section>
      ${groupMarkup}
      <section class="aurion-directory-footer"><b>¿Te perdiste?</b><p>Usa «Directorio» en la parte superior de cualquier página para volver a este mapa, o «Inicio» para regresar al Centro de operaciones.</p><button class="btn" data-page="home">⌂ Volver al inicio</button></section>`;
  }
  function renderAdminGuide(){
    const admin=isAdminSession();
    const direct=(label,route,desc)=>`<button class="aurion-guide-action" type="button" data-page="${esc(route)}"><b>${esc(label)}</b><small>${esc(desc)}</small><i>↗</i></button>`;
    return `${pageTop('Guía del administrador')}${banner('MANUAL OPERATIVO · V3.0.1','Guía del administrador','Una ruta clara para navegar, editar, organizar archivos y publicar. Sigue los pasos en orden y utiliza los accesos directos para no perderte.')}
      <div class="aurion-guide-status ${admin?'is-ready':'is-locked'}"><span>${admin?'●':'○'}</span><div><b>${admin?'Sesión administradora detectada':'Acceso administrativo no iniciado'}</b><small>${admin?'Puedes utilizar las funciones protegidas de edición y publicación.':'Puedes consultar esta guía. Para publicar o editar, entra en Modificar enciclopedia e inicia sesión con la cuenta propietaria.'}</small></div>${direct(admin?'Abrir administración':'Iniciar sesión','editor','Conexión, acceso de propietario y sincronización.')}</div>
      <section class="aurion-guide-section"><span class="micro-label">01 · NAVEGACIÓN</span><h2>Cómo moverte sin perderte</h2><div class="aurion-guide-grid">
        <article><b>Logotipo AURION</b><p>Regresa al Centro de operaciones desde cualquier sección.</p></article>
        <article><b>Buscador global</b><p>Busca por nombre en el contenido documental. Usa Ctrl + K para enfocarlo.</p></article>
        <article><b>Barra lateral</b><p>Abre los grupos de navegación. Los títulos se pueden expandir y contraer. El botón ☰ permite ocultar o recuperar el índice.</p></article>
        <article><b>Directorio</b><p>Abre el mapa de todas las secciones. En cada página aparece el botón «Directorio» en la cabecera.</p></article>
        <article><b>Barra de tareas</b><p>Ofrece accesos rápidos a Inicio, Personajes, Habilidades, Arsenal, Atlas, Red, Mis archivos, Progreso y Ajustes.</p></article>
        <article><b>Panel contextual</b><p>Las pestañas Referencias, Relaciones y Datos muestran información relacionada con la página actual.</p></article>
      </div></section>
      <section class="aurion-guide-section"><span class="micro-label">02 · ENCICLOPEDIA</span><h2>Editar un libro o capítulo</h2><ol><li>Entra en <b>Modificar enciclopedia</b>.</li><li>En «Editar un libro o capítulo», abre el selector «Seleccionar capítulo».</li><li>Elige el capítulo exacto y pulsa <b>Editar capítulo seleccionado</b>.</li><li>Modifica el título, estado y párrafos; guarda desde el editor.</li><li>Usa «Directorio» para volver al índice o los botones de navegación entre capítulos para continuar.</li></ol>${direct('Modificar enciclopedia','editor','Selector de capítulos, editor y sincronización.')}${direct('Editor universal','universal-editor','Expedientes, campos, relaciones y colecciones personalizadas.')}</section>
      <section class="aurion-guide-section"><span class="micro-label">03 · IMÁGENES Y CARPETAS</span><h2>Subir y organizar recursos</h2><ol><li>Abre <b>Mis archivos y recursos</b>.</li><li>Pulsa «Selecciona o arrastra tus recursos» y elige uno o varios archivos.</li><li>Completa título, tipo, destino y posición. En <b>Asociar a</b> eliges Biblioteca general, Personaje o Capítulo.</li><li>En <b>Carpeta independiente</b> selecciona una carpeta ya creada. La carpeta no cambia el personaje o capítulo asociado.</li><li>Marca «Quiero compartir estos recursos con los visitantes» para autorizar la publicación.</li><li>Pulsa «Guardar en mi biblioteca». Si tu sesión administradora está activa, intentará publicar el archivo también; si no, quedará local.</li><li>En «Carpetas independientes», crea «Ilustraciones», «Retratos», «Concept art» u otras. Abre una carpeta, crea subcarpetas, renombra, mueve recursos o elimina carpetas.</li></ol><div class="aurion-guide-note"><b>Importante:</b> eliminar una carpeta no elimina sus imágenes. AURION mueve los archivos y subcarpetas a la carpeta superior antes de retirar la carpeta.</div>${direct('Abrir gestor de archivos','assets','Subida de imágenes, carpeta independiente, filtros y respaldo multimedia.')}${direct('Biblioteca multimedia','multimedia','Galería pública y recursos compartidos.')}</section>
      <section class="aurion-guide-section"><span class="micro-label">04 · SUPABASE</span><h2>Conectar y sincronizar</h2><div class="aurion-guide-step-list"><article><b>Guardar conexión</b><p>Guarda la URL del proyecto y la clave pública anon/publishable. Nunca uses la service_role en el navegador.</p></article><article><b>Iniciar sesión de administrador</b><p>Introduce el correo y contraseña de la cuenta propietaria. El estado debe indicar «CONECTADA · ADMINISTRADOR».</p></article><article><b>Sincronizar cambios locales</b><p>Publica capítulos, apartados, fichas universales, carpetas y archivos multimedia autorizados. Las carpetas se envían antes que los recursos que las utilizan.</p></article><article><b>Actualizar desde la nube</b><p>Vuelve a consultar el contenido remoto. Este botón descarga/actualiza; no sube archivos pendientes.</p></article><article><b>Cerrar sesión</b><p>Termina la sesión de administración en ese navegador. Los visitantes pueden seguir leyendo los recursos publicados.</p></article></div>${direct('Abrir panel de Supabase','editor','Guarda conexión, inicia sesión, sincroniza o consulta la nube.')}</section>
      <section class="aurion-guide-section"><span class="micro-label">05 · RESPALDO Y CONTROL</span><h2>Proteger el trabajo</h2><ul><li><b>Exportar mis cambios:</b> descarga las ediciones de contenido.</li><li><b>Crear respaldo JSON:</b> guarda los datos editoriales compatibles; los binarios multimedia se respaldan por separado.</li><li><b>Exportar biblioteca multimedia:</b> crea un ZIP con imágenes, archivos y carpetas.</li><li><b>Restaurar biblioteca multimedia:</b> recupera recursos y estructura de carpetas desde ese ZIP.</li><li><b>Versiones y respaldo:</b> gestiona copias y restauraciones. Antes de restaurar, crea una copia reciente.</li></ul>${direct('Versiones y respaldo','versions','Copia y recuperación de la información.')}${direct('Configuración','settings','Preferencias, sesión y ajustes locales.')}</section>
      <section class="aurion-guide-section"><span class="micro-label">06 · RUTAS RÁPIDAS</span><h2>Atajos para las tareas habituales</h2><div class="aurion-guide-grid">${direct('Ir a un capítulo','directory','Directorio → Enciclopedia central → abre un libro → selecciona el capítulo.')}${direct('Abrir un personaje','characters','Personajes y entidades → selecciona una ficha.')}${direct('Añadir una imagen','assets','Mis archivos → seleccionar archivo → guardar.')}${direct('Crear carpeta','assets','Mis archivos → Carpetas independientes → Crear carpeta.')}${direct('Publicar cambios','editor','Modificar enciclopedia → Sincronizar cambios locales.')}${direct('Ver contenido público','multimedia','Biblioteca multimedia → Biblioteca compartida.')}</div></section>
      <section class="aurion-guide-footer"><b>Regla de seguridad</b><p>La galería pública utiliza el bucket <code>archive-media</code>. No subas contraseñas, documentos privados ni información sensible. Los recursos marcados para compartir pueden ser visibles para cualquier visitante.</p><button class="btn primary" data-page="directory">▦ Abrir directorio general</button></section>`;
  }

  function renderManual(){
    const directory=[
      ['Centro de operaciones','home','Inicio, estado del archivo, diez libros, actividad reciente y accesos rápidos.'],
      ['Personajes y entidades','characters','Catálogo de expedientes. Abre una ficha para consultar datos, biografía, relaciones y recursos asociados; el comparador admite hasta cuatro personajes.'],
      ['Habilidades y técnicas','abilities','Catálogo técnico con búsqueda y filtros por nombre o estado. Selecciona una habilidad para abrir su ficha.'],
      ['Arsenal','arsenal','Catálogo de armas. Selecciona una entrada para consultar su ficha y los campos documentales disponibles.'],
      ['Enfrentamientos','battles','Archivo de conflictos y plantilla para crear nuevos expedientes como borradores locales.'],
      ['Centro unificado de Atlas','atlas-center','Acceso único a cosmología, cartografía universal, anatomía científica y exploración espacial 3D. Cada módulo tiene una función distinta.'],
      ['Laboratorio energético','laboratory','Panel didáctico con controles de energía positiva, negativa y cinética. Los expedientes adicionales se administran desde el Editor Universal.'],
      ['Heráldica y emblemas','emblems','Biblioteca de emblemas y símbolos. Los registros se editan desde el estudio del Editor Universal y pueden aplicarse a la interfaz local.'],
      ['Editor universal','universal-editor','Crea y modifica libros, capítulos, personajes, habilidades, armas, organizaciones, eventos, cosmología, energías, culturas, lenguas, regiones, emblemas y colecciones personalizadas. Los campos JSON admiten datos adicionales.'],
      ['Registros ampliados','custom-records','Consulta fichas personalizadas creadas por el administrador, agrupadas por tipo y estado.'],
      ['Fragmento y Kinko','fragment','Expediente del sistema central, su origen, estructura y relación con Kinko.'],
      ['Red de interconexiones','network','Grafo Canvas con nodos de libros, personajes y sistemas. Arrastra para desplazarlo, usa la rueda para cambiar zoom y el botón de recentrado para volver al punto inicial.'],
      ['Cronología','timeline','Consulta los acontecimientos ordenados temporalmente. Las fechas que no están definidas se mantienen como periodos relativos.'],
      ['Organizaciones','organizations','Vista institucional de la Alianza y sus áreas de documentación. Abre una tarjeta para consultar su descripción.'],
      ['Archivos clasificados','classified','Expedientes con niveles de clasificación narrativos. Los bloqueos son parte de la ficción y no son seguridad real.'],
      ['EQUILIBRIUM: ENERGY PROTOCOL','protocol','Secuencia inicial de cuatro pruebas. Lee la pregunta, selecciona una respuesta y comprueba el resultado para registrar descubrimientos.'],
      ['Biblioteca multimedia','multimedia','Galería grupal de personajes, quince ilustraciones históricas, símbolos, tablas de consulta y galería externa por URL con autoría y licencia.'],
      ['Mis archivos y recursos','assets','Importa, filtra, previsualiza, asigna, descarga o elimina tus archivos personales. Admite imágenes, audio, vídeo y documentos compatibles.'],
      ['Progreso y descubrimientos','progress','Consulta capítulos visitados, favoritos, pruebas y descubrimientos. Puedes exportar el progreso o restablecerlo.'],
      ['Búsqueda avanzada','advanced-search','Busca en el índice y combina filtros de tipo documental, libro y estado. Selecciona un resultado para abrirlo.'],
      ['Bibliografía y fuentes','bibliography','Registra título, autor/procedencia, tipo, URL, nota y licencia. Las referencias universales se sincronizan; las antiguas locales pueden convertirse desde esta sección.'],
      ['DEVELOPMENT CORE','terminal','Estación de desarrollo con comandos internos permitidos, editor HTML/CSS/JavaScript/JSON/SQL/Python, vista previa aislada, biblioteca de scripts, respaldo y exportación de parches. No ejecuta comandos del sistema operativo ni modifica GitHub Pages automáticamente.'],
      ['Manual de usuario','manual','Esta guía incluye el mapa del sitio, los pasos principales y los límites conocidos. La guía técnica unificada V2.5 reúne Editor Universal y DEVELOPMENT CORE en GUIA_EDITOR_UNIVERSAL.md.'],
      ['Modificar enciclopedia','editor','Edita capítulos, crea apartados adicionales, configura la sincronización Supabase y ejecuta controles estructurales. Sin nube, los cambios se conservan localmente.'],
      ['Versiones y respaldo','versions','Exporta o restaura datos de trabajo, guarda el escritorio y exporta documentos en Markdown, HTML o PDF. Los archivos binarios se respaldan por separado.'],
      ['Configuración','settings','Ajusta tema, densidad, brillo, movimiento, rendimiento, audio y volúmenes. La interfaz de AURION está disponible en español. Las barras también se pueden ocultar directamente con sus botones.']
    ];
    const groups=[
      ['1. Cómo empezar','Entra por Centro de operaciones. Puedes abrir un libro desde la portada, desde el índice lateral o desde la cuadrícula de diez libros. Dentro del libro, selecciona cualquiera de sus capítulos. Para volver al inicio, pulsa el emblema/nombre del Archivo en la cabecera o Inicio en la barra de tareas.'],
      ['2. Cómo moverte por la interfaz','La barra superior contiene el acceso al inicio, la búsqueda global, el modo de investigación, guardar escritorio, el panel contextual, audio, configuración y perfil local. La barra lateral contiene los libros, capítulos y módulos, y dispone de su propio desplazamiento cuando el índice es largo. La barra de tareas inferior y la barra de estado permanecen visibles mientras se desplaza el contenido central. La cabecera contextual de cada página acompaña el desplazamiento para conservar la ubicación y sus acciones principales. Una línea superior indica cuánto has avanzado dentro del contenido y el botón flotante «↑» permite regresar al comienzo sin recorrer manualmente toda la página. El panel derecho tiene las pestañas Referencias, Relaciones y Datos.'],
      ['3. Cómo leer y guardar una ficha','En libros y capítulos puedes marcar capítulos como consultados, guardar favoritos, exportar capítulos a Markdown y escribir notas privadas. En personajes puedes guardar favoritos, abrir relaciones, comparar expedientes y asociar archivos. Las notas, favoritos, historial y progreso se conservan en el almacenamiento del navegador.'],
      ['4. Cómo usar tus propios archivos','Abre Mis archivos y recursos. Selecciona uno o varios archivos o arrástralos al recuadro de carga. Completa título/colección, tipo, destino, autoría, licencia y descripción. Para insertar una imagen o diagrama después de un párrafo, asocia el recurso a un capítulo y elige la posición en el campo Posición en el capítulo. Pulsa Guardar recursos localmente. Si la sesión administradora de Supabase está activa, el archivo intentará publicarse también; si no, quedará en IndexedDB. En la Biblioteca multimedia hay una galería personal y otra compartida. Pulsa las imágenes para ampliarlas y usa el control de pantalla completa.'],
      ['5. Qué significa guardado local','Los ajustes, progreso, favoritos, historial, notas y preferencias personales permanecen en el almacenamiento local. Los capítulos, apartados, fichas universales, relaciones estructuradas y recursos compartidos pueden sincronizarse con Supabase cuando la migración universal esté instalada, la conexión configurada y la sesión autorizada activa. Los binarios locales se guardan en IndexedDB hasta que se publican en Storage. No borres los datos del sitio sin crear primero un respaldo.'],
      ['6. Cómo hacer una copia de seguridad','En Versiones y respaldo, pulsa Crear respaldo JSON. Ese archivo contiene preferencias, progreso, favoritos, historial, borradores, fuentes, enlaces de imágenes externas, notas, ediciones de capítulos y apartados adicionales, pero no incluye los archivos binarios importados. Para conservar esos archivos, abre Mis archivos y recursos y crea un respaldo multimedia ZIP; las tarjetas permiten descargar recursos individualmente. Los recursos ya compartidos residen por separado en Storage de Supabase.'],
      ['7. Cómo sincronizar con Supabase','En un proyecto nuevo ejecuta una vez supabase/schema.sql y después una vez supabase/migration_universal_editor.sql. Crea el usuario en Authentication → Users y añade su UUID a public.archive_admins. En cada dispositivo configura la misma Project URL y clave pública anon/publishable; inicia sesión como administrador solo en los dispositivos desde los que editarás. Los capítulos se guardan en archive_content_edits, los apartados en archive_sections, los registros del Editor Universal en archive_records y los binarios en Storage. Realtime avisa de cambios; Actualizar desde la nube permite volver a consultar el estado remoto. Los visitantes anónimos solo leen registros publicados.'],
      ['8. Para qué sirve el Editor Universal','Abre Modificar enciclopedia y pulsa Editor Universal. Selecciona una colección para editar registros existentes o crear uno nuevo. La lista incluye libros, capítulos, personajes, biografías, habilidades, armas, organizaciones, acontecimientos, cosmología, energías, culturas, lenguas, modelos anatómicos, regiones, emblemas, bibliografía, documentos, patrimonio, tecnología y muchas otras categorías. También puedes elegir Colección personalizada para crear un tipo de ficha que no exista en la lista. Los campos principales contienen título, estado, etiquetas, visibilidad y texto libre; el editor visual de propiedades y el bloque JSON permiten añadir campos, números, listas, relaciones, fuentes y metadatos. Puedes archivar, restaurar, comparar y recuperar versiones anteriores. Los cambios locales se sincronizan con Supabase con sesión administradora y la migración universal instalada. Los capítulos conservan su editor específico de párrafos; consulta GUIA_EDITOR_UNIVERSAL.md para los procedimientos completos de edición y desarrollo.'],
      ['9. Ventanas y centro de investigación','Algunas herramientas abren ventanas flotantes. Puedes moverlas desde su cabecera, cambiar su tamaño y usar los controles para minimizar, maximizar o cerrar. Usa Guardar escritorio en la cabecera o Versiones y respaldo para guardar la distribución; Restaurar escritorio recupera sus posiciones. El modo de investigación amplía el espacio de trabajo; pulsa Esc o el icono correspondiente para salir.'],
      ['10. Audio','El audio empieza desactivado. Activa el icono musical o los controles de Configuración. Audio de interfaz controla efectos; Música ambiental controla la pista de fondo. Ajusta volumen general, sonidos de interacción y música por separado. El navegador necesita una interacción del usuario para permitir la reproducción. En Mis archivos, asigna una pista como música o un audio como efecto desde la tarjeta del archivo.'],
      ['11. Búsqueda y DEVELOPMENT CORE','Pulsa Ctrl + K para enfocar la búsqueda global. DEVELOPMENT CORE integra una terminal de comandos internos autorizados, editor de código y vista previa aislada. Escribe help en su terminal para consultar comandos como status, validate, backup, cloud, books, chapters, modules, search, open y go. El código HTML/CSS/JavaScript solo se ejecuta dentro de un iframe sandbox con CSP restrictiva; JSON se valida; SQL se revisa y descarga, pero no se ejecuta; Python se edita y descarga, pero requiere un intérprete externo. Los parches se exportan para revisión y despliegue manual; la página estática no puede sobrescribir sus propios archivos de GitHub.'],
      ['12. Límites que deben conocerse','El Atlas Anatómico-Energético de esta revisión utiliza una silueta 2D esquemática; todavía no es un editor anatómico 3D completo. El Laboratorio mantiene su simulación didáctica y no calcula fenómenos físicos reales. El editor de emblemas genera símbolos vectoriales básicos a partir de sus campos; todavía no sustituye a un software gráfico por capas. La sincronización universal necesita migration_universal_editor.sql y debe probarse en el proyecto real. Las preferencias personales y los archivos binarios locales requieren respaldos separados. Las relaciones energéticas no se infieren automáticamente.'],
      ['13. Cómo ampliar el canon sin perder trazabilidad','Utiliza el Editor Universal para personajes, habilidades, armas, organizaciones, acontecimientos, cosmología, energías, culturas, idiomas, modelos anatómicos, regiones, emblemas, objetos, lugares e informes. Selecciona Confirmado solo cuando el propietario haya aprobado el dato; para propuestas utiliza Propuesta o Pendiente. Los campos adicionales se guardan en JSON y admiten cualquier estructura válida. No atribuyas relaciones anatómicas o energéticas sin fuentes o una decisión canónica explícita. El contenido creado queda vinculado a su estado y puede publicarse o mantenerse privado.'],
      ['14. Cómo organizar información en tablas','Usa tablas cuando necesites comparar atributos, revisar parámetros o consultar muchos datos con rapidez. Mantén una fila por elemento y una columna por atributo; por ejemplo, concepto, color, función, usuario, requisitos, límites, coste, estado del canon y fuente. Para datos extensos, la tabla debe ser una síntesis y el capítulo debe conservar la explicación completa. No rellenes celdas con suposiciones: escribe Pendiente cuando el dato no esté definido.'],
      ['15. Cómo usar la galería de símbolos y las imágenes','En Biblioteca multimedia encontrarás los ocho retratos individuales del elenco en una galería conjunta, quince ilustraciones recuperadas de conversaciones anteriores, sigilos vectoriales y una tabla cromática de los siete principios. Pulsa una ilustración para abrir el archivo a tamaño completo. Las imágenes históricas son referencias visuales y no sustituyen diseños canónicos aprobados.'],
      ['16. Cómo añadir imágenes externas sin aumentar el ZIP','En Biblioteca multimedia, completa el formulario Galería externa con una URL HTTPS directa de la imagen, la página de origen, el autor y la licencia exacta. Se guarda únicamente la ficha y el enlace en el almacenamiento local del navegador; la imagen se carga desde el servidor externo cuando hay Internet. No se incrusta ni se descarga en el ZIP. El servidor puede bloquear la vista previa o retirar el archivo, por lo que conviene conservar la página de origen.'],
      ['17. Qué licencias puedes utilizar','Prioriza dominio público, CC0, CC BY y CC BY-SA. Con CC BY debes acreditar al autor; con CC BY-SA debes respetar la misma licencia al compartir adaptaciones. Comprueba siempre las condiciones de cada archivo: una página de búsqueda no equivale a una licencia, y no marques una imagen como libre solo porque se pueda ver o descargar. Evita material con derechos reservados o con restricciones incompatibles con el uso previsto.'],
      ['18. Qué se conserva de las imágenes anteriores','Los archivos visuales recuperados se incluyen en assets/images/archive-gallery/ en WebP optimizado; los PNG originales se conservan en referencias/imagenes-originales/. Los retratos actuales permanecen en assets/images/characters/ y el arte principal en assets/images/user-art/. Los documentos narrativos históricos se guardan en referencias/fuentes-canonicas/ para mantener trazabilidad.']
    ];
    return `${pageTop('Manual de usuario',`<button class="btn" data-action="toggle-sidebar">Mostrar / ocultar índice</button><button class="btn" data-page="versions">Copias de seguridad ↗</button>`)}${banner('GUÍA GENERAL · CENTRO DE AYUDA','Manual de usuario y mapa del Archivo','Guía práctica para entender la navegación, localizar cada opción, incorporar tus recursos y proteger tus datos. Los enlaces de este mapa abren directamente los módulos correspondientes.')}
      <section class="panel manual-start-panel"><div><span class="kicker">RECOMENDACIÓN</span><h2>Empieza por aquí</h2><p>Usa el índice lateral para explorar los diez libros. Utiliza la barra de tareas para saltar a tus módulos frecuentes y vuelve a esta guía cuando no sepas dónde está una herramienta. No necesitas activar todas las opciones para navegar.</p></div><div class="manual-start-actions"><button class="btn primary" data-open-book="book-1">Abrir Libro I ↗</button><button class="btn" data-page="assets">Añadir mis archivos ↗</button><button class="btn" data-page="versions">Crear respaldo ↗</button></div></section>
      <div class="section-heading"><div><h2>Mapa completo del sitio</h2><p>Todos los módulos que aparecen en el menú lateral, agrupados por función</p></div><span class="micro-label">NAVEGACIÓN DIRECTA</span></div>
      <div class="manual-directory">${directory.map((x,i)=>`<button class="manual-directory-item" data-page="${x[1]}"><span class="manual-directory-number">${String(i+1).padStart(2,'0')}</span><span><strong>${x[0]}</strong><small>${x[2]}</small></span><b>↗</b></button>`).join('')}</div>
      <div class="section-heading"><div><h2>Enciclopedia: los diez libros</h2><p>Abre un volumen para ver sus capítulos o entra directamente en un capítulo</p></div><span class="micro-label">10 VOLÚMENES · 100 CAPÍTULOS</span></div>
      <div class="manual-books">${D.books.map(b=>`<details class="manual-book"><summary><span class="manual-directory-number">LIBRO ${String(b.number).padStart(2,'0')}</span><strong>${esc(b.name)}</strong><small>${esc(b.subtitle)}</small><b>10 CAPÍTULOS ＋</b></summary><div class="manual-book-body"><button class="btn" data-open-book="${b.id}">Abrir portada del libro ↗</button><div class="manual-chapters">${b.chapters.map(c=>`<button class="manual-chapter-link" data-open-chapter="${c.id}"><span>${String(c.number).padStart(2,'0')}</span>${esc(c.title)}<b>↗</b></button>`).join('')}</div></div></details>`).join('')}</div>
      <div class="section-heading"><div><h2>Guía de uso paso a paso</h2><p>Abre cada apartado para ver cómo funciona cada parte de la página</p></div></div>
      <div class="manual-accordion">${groups.map((x,i)=>`<details class="manual-detail" ${i===0||i===3||i===4?'open':''}><summary><span>${String(i+1).padStart(2,'0')}</span>${x[0]}<b>＋</b></summary><div class="manual-detail-content"><p>${x[1]}</p>${i===3?'<button class="btn" data-page="assets">Ir a Mis archivos y recursos ↗</button>':''}${i===5?'<button class="btn" data-page="versions">Ir a Versiones y respaldo ↗</button>':''}${i===7?'<button class="btn" data-page="editor">Abrir Editor y validación ↗</button>':''}</div></details>`).join('')}</div>
      <div class="section-heading"><div><h2>Herramientas especializadas</h2><p>Guías rápidas para el Atlas, la heráldica y el Editor Universal</p></div><a class="btn" href="GUIA_EDITOR_UNIVERSAL.md" target="_blank" rel="noopener">Abrir guía ampliada ↗</a></div>
      <div class="manual-accordion"><details class="manual-detail"><summary><span>19</span>Atlas Anatómico-Energético<b>＋</b></summary><div class="manual-detail-content"><p>Selecciona una región en la silueta o en el índice lateral para consultar su expediente. Las zonas sin documentación aparecen como pendientes. Añade regiones y datos desde el Editor Universal, categoría Regiones anatómicas. Las capas energéticas deben definirse de manera explícita; no se asignan energías a una parte del cuerpo por inferencia.</p><button class="btn" data-page="atlas-center">Abrir Centro de Atlas ↗</button></div></details><details class="manual-detail"><summary><span>20</span>Heráldica y Emblemas<b>＋</b></summary><div class="manual-detail-content"><p>Abre la biblioteca para ver emblemas compartidos. Utiliza Crear emblema para iniciar una ficha del tipo Emblemas y símbolos en el Editor Universal. El símbolo, geometría, color y significado se almacenan en los campos estructurados. Aplicar a interfaz cambia el emblema de este navegador; publicar la ficha permite que otros dispositivos consulten el registro compartido.</p><button class="btn" data-page="emblems">Abrir biblioteca de emblemas ↗</button></div></details><details class="manual-detail"><summary><span>21</span>Resolución de conflictos y versiones<b>＋</b></summary><div class="manual-detail-content"><p>Si un registro se modifica simultáneamente en dos dispositivos, el explorador puede mostrar un conflicto. Compara la versión local y la de la nube y elige cuál conservar. El historial local y las revisiones remotas permiten restaurar versiones anteriores cuando la migración universal está instalada.</p><button class="btn" data-page="universal-editor">Abrir Editor Universal ↗</button></div></details><details class="manual-detail"><summary><span>22</span>DEVELOPMENT CORE · Terminal y editor de código<b>＋</b></summary><div class="manual-detail-content"><p>Abre el módulo DEVELOPMENT CORE desde el menú lateral. La terminal acepta únicamente comandos internos de una lista permitida: escribe <b>help</b> para verlos. El editor permite trabajar con HTML, CSS, JavaScript, JSON, SQL y Python. HTML/CSS/JavaScript se ejecutan solamente en una vista previa aislada con CSP restrictiva; JSON se valida, SQL se revisa y descarga sin ejecutarlo contra Supabase, y Python se edita y descarga pero requiere un intérprete externo. Guarda los fragmentos en IndexedDB, sincronízalos de forma privada con Supabase cuando tengas sesión administradora y exporta espacios o parches JSON para revisarlos antes del despliegue. El CSS temporal afecta solo a esta pestaña y puede retirarse o desaparecer al recargar. Esta terminal no ejecuta PowerShell, Bash, CMD ni comandos del sistema operativo.</p><button class="btn primary" data-page="terminal">Abrir DEVELOPMENT CORE ↗</button><a class="btn" href="GUIA_AURION.md" target="_blank" rel="noopener">Guía avanzada ↗</a></div></details></div>
      <div class="section-heading"><div><h2>Atajos de teclado</h2><p>Acceso directo a herramientas frecuentes</p></div></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>ATAJO</th><th>ACCIÓN</th></tr></thead><tbody><tr><td>Ctrl + K</td><td>Enfocar búsqueda global</td></tr><tr><td>Ctrl + /</td><td>Abrir DEVELOPMENT CORE y enfocar la terminal</td></tr><tr><td>Ctrl + S</td><td>Guardar fragmento en el Editor de Código cuando el área de código está enfocada</td></tr><tr><td>Ctrl + B</td><td>Mostrar u ocultar el índice lateral</td></tr><tr><td>Ctrl + \</td><td>Mostrar u ocultar panel contextual</td></tr><tr><td>Esc</td><td>Cerrar un modal o salir de pantalla completa</td></tr><tr><td>Alt + ←</td><td>Volver al registro anterior</td></tr></tbody></table></div>
      <div class="note-box manual-warning"><p><b>Consejo importante:</b> antes de borrar los datos del navegador, cambiar de equipo o reinstalar el navegador, exporta el respaldo JSON y descarga por separado tus archivos personales desde Mis archivos y recursos.</p></div>`;
  }
  function chapterConflictPanel(){
    const entries=Object.entries(store.cloudConflicts||{});
    if(!entries.length)return '';
    return `<section class="panel ue-chapter-conflicts"><div class="panel-head"><h3>Conflictos de capítulos</h3><small>${entries.length} CONFLICTOS</small></div><p class="page-description">Un capítulo cambió en este dispositivo y también en la nube. Compara los textos y elige qué versión conservar.</p>${entries.map(([id,c])=>{const chapter=D.docs.find(x=>x.id===id);return `<article class="ue-chapter-conflict"><h4>${esc(chapter?.title||id)}</h4><div class="ue-conflict-compare"><div><b>VERSIÓN EN ESTE DISPOSITIVO</b><small>${esc((c.local?.paragraphs||[]).join(' ').slice(0,650))}</small></div><div><b>VERSIÓN EN LA NUBE</b><small>${esc((c.remote?.paragraphs||[]).join(' ').slice(0,650))}</small></div></div><div class="ue-form-actions"><button class="btn" data-chapter-conflict="${esc(id)}" data-choice="local">Conservar mi versión</button><button class="btn primary" data-chapter-conflict="${esc(id)}" data-choice="remote">Usar versión de la nube</button></div></article>`;}).join('')}</section>`;
  }
  async function resolveChapterConflict(id,choice){
    const conflict=store.cloudConflicts[id];if(!conflict)return;
    const chosen=choice==='remote'?conflict.remote:conflict.local;
    const next={...chosen,updatedAt:new Date().toISOString(),syncState:choice==='remote'?'synced':'pending'};
    store.contentEdits[id]=next;delete store.cloudConflicts[id];
    const chapter=D.docs.find(x=>x.id===id);if(chapter){chapter.title=next.title||chapter.title;chapter.status=next.status||chapter.status;}
    persist();
    if(choice==='local'&&window.ArchiveCloud?.isAdmin?.()){
      try{await window.ArchiveCloud.saveContentEdit(id,next);next.syncState='synced';persist();}
      catch(err){toast('La versión local sigue pendiente',err.message);}
    }
    INDEX=searchIndex();buildNavigation();renderPage();updateRightPanel();
  }
  function cloudStatusLabel(){const info=window.ArchiveCloud?.connectionInfo?.()||{state:window.ArchiveCloud?.isConfigured?.()?'configured':'not-configured'};if(window.ArchiveCloud?.isAdmin?.())return 'CONECTADA · ADMINISTRADOR';if(info.state==='connected')return 'CONECTADA · LECTURA PÚBLICA';if(info.state==='checking')return 'VERIFICANDO CONEXIÓN…';if(info.state==='error')return 'ERROR DE CONEXIÓN';if(info.state==='configured')return 'CONFIGURADA · SIN VERIFICAR';return 'NO CONFIGURADA';}
  function renderCloudAdminPanel(){return `    <section class="panel cloud-admin-panel"><div class="panel-head"><h3>Sincronización compartida · Supabase</h3><small id="cloudConnectionStatus">${cloudStatusLabel()}</small></div><p class="page-description">Conecta el proyecto para sincronizar capítulos, apartados y fichas universales entre dispositivos. Los cambios editoriales guardados con tu cuenta propietaria pueden publicarse automáticamente; los archivos multimedia solo se comparten si autorizas cada recurso expresamente.</p><form id="cloudConfigForm" class="field-grid"><div class="field"><label for="cloudProjectUrl">URL DEL PROYECTO SUPABASE</label><input id="cloudProjectUrl" class="field-input" type="url" placeholder="https://tu-proyecto.supabase.co" value="${esc(window.ArchiveCloud?.getConfig?.().url||'')}"></div><div class="field"><label for="cloudAnonKey">ANON / PUBLISHABLE KEY</label><input id="cloudAnonKey" class="field-input" type="password" autocomplete="off" placeholder="Clave pública del proyecto" value="${esc(window.ArchiveCloud?.getConfig?.().anonKey||'')}"></div><div class="modal-footer" style="grid-column:1/-1"><button class="btn primary" type="submit">Guardar conexión</button><span class="micro-label">NO PEGUES AQUÍ LA SERVICE_ROLE KEY</span></div></form><div class="divider" style="margin:16px 0;border-top:1px solid var(--line)"></div><form id="cloudLoginForm" class="field-grid"><div class="field"><label for="cloudAdminEmail">CORREO DE ADMINISTRADOR</label><input id="cloudAdminEmail" class="field-input" type="email" autocomplete="username" placeholder="Tu correo de acceso"></div><div class="field"><label for="cloudAdminPassword">CONTRASEÑA</label><input id="cloudAdminPassword" class="field-input" type="password" autocomplete="current-password" placeholder="Contraseña de Supabase"></div><div class="modal-footer" style="grid-column:1/-1"><button class="btn primary" type="submit">Iniciar sesión de administrador</button><button class="btn" type="button" data-action="cloud-logout">Cerrar sesión</button><button class="btn" type="button" data-action="cloud-pull">Actualizar desde la nube</button><button class="btn" type="button" data-action="cloud-publish">Sincronizar cambios locales</button></div></form><p id="cloudAdminStatus" class="micro-label">${window.ArchiveCloud?.isAdmin?.()?'Sesión administradora activa: puedes editar y publicar capítulos, apartados, fichas universales y recursos.':'La sincronización requiere configurar Supabase y autorizar tu usuario como administrador.'}</p><div class="callout"><strong>Configuración inicial necesaria</strong><p>Ejecuta <code>schema.sql</code>, <code>migration_universal_editor.sql</code> y <code>migration_single_owner_public_read.sql</code> y, para las carpetas compartidas, <code>migration_v25_media_folders.sql</code>. Después autoriza únicamente el UUID de tu cuenta propietaria y configura aquí la URL y la clave pública. Sigue <code>SUPABASE_SETUP.md</code>.</p></div></section>`; }
  function renderEditor(){if(!isAdminSession())return `${pageTop('Modificar enciclopedia')}${banner('CONFIGURACIÓN INICIAL','Conectar el Archivo','Configura Supabase e inicia sesión con tu cuenta propietaria. Las herramientas de edición permanecerán protegidas hasta validar tu acceso.')}${renderCloudAdminPanel()}`;return `${pageTop('Modificar enciclopedia',`<button class="btn primary" data-page="universal-editor">▦ Abrir editor universal</button><button class="btn" data-action="export-content-edits">Exportar mis cambios</button><button class="btn" data-action="validate">Validar estructura</button><button class="btn" data-action="export-drafts">Exportar borradores</button>`)}${banner('ADMINISTRACIÓN EDITORIAL','Modificar enciclopedia','Edita capítulos, clasifica el canon, añade apartados y publica cambios compartidos al conectar Supabase. Sin nube, el editor conserva el guardado local y sus respaldos.')}${chapterConflictPanel()}
    <section class="panel encyclopedia-edit-launcher"><div class="panel-head"><h3>Editar un libro o capítulo</h3><small>ACCESO DIRECTO</small></div><p class="page-description">Selecciona un capítulo para abrir su editor. También encontrarás el botón «Modificar capítulo» dentro de cada expediente.</p><form id="chapterQuickEditForm" class="chapter-quick-edit"><div class="field"><label for="editorChapterSelect">SELECCIONAR CAPÍTULO</label><select id="editorChapterSelect" class="field-input" required><option value="">Elige un capítulo de la enciclopedia…</option>${D.books.map(b=>`<optgroup label="LIBRO ${String(b.number).padStart(2,'0')} · ${esc(b.name)}">${b.chapters.map(c=>`<option value="${c.id}">Capítulo ${String(c.number).padStart(2,'0')} · ${esc(c.title)}</option>`).join('')}</optgroup>`).join('')}</select></div><button class="btn primary" type="submit">✎ Editar capítulo seleccionado</button></form><div class="callout" style="margin-top:12px"><strong>Cómo se guardan tus cambios</strong><p>Con Supabase configurado, las ediciones hechas con tu cuenta propietaria se sincronizan y publican para todos los visitantes sin iniciar sesión. Usa también «Exportar mis cambios» o «Crear respaldo JSON» para conservar una copia independiente.</p></div></section>
    <div class="two-column"><section class="panel"><div class="panel-head"><h3>Nuevo documento</h3><small>BORRADOR EDITORIAL</small></div><form id="draftForm"><div class="field"><label for="draftTitle">TÍTULO</label><input id="draftTitle" class="field-input" required maxlength="100" placeholder="Nombre del documento"></div><div class="field" style="margin-top:10px"><label for="draftCategory">CATEGORÍA</label><select id="draftCategory" class="field-input">${D.categories.map(x=>`<option>${esc(x)}</option>`).join('')}</select></div><div class="field" style="margin-top:10px"><label for="draftStatus">ESTADO DEL CANON</label><select id="draftStatus" class="field-input"><option>Pendiente</option><option>Confirmado</option><option>Interpretativo</option><option>Propuesta</option><option>Histórico</option><option>Descartado</option></select></div><div class="field" style="margin-top:10px"><label for="draftContent">CONTENIDO / NOTAS</label><textarea id="draftContent" class="field-area" required minlength="10" placeholder="Documentación y referencias de este borrador…"></textarea></div><div class="modal-footer"><button class="btn primary" type="submit">Guardar borrador local</button></div></form></section><section class="panel"><div class="panel-head"><h3>Control de integridad</h3><small>STRUCTURAL CHECK</small></div><div id="validationResults"><div class="callout">Ejecuta el validador para comprobar el índice, capítulos vacíos, identificadores y duplicados de títulos.</div></div></section></div>
    ${renderCloudAdminPanel()}
    <section class="panel custom-section-admin"><div class="panel-head"><h3>Añadir apartados nuevos</h3><small>EXTENSIÓN EDITORIAL</small></div><p class="page-description">Crea apartados adicionales dentro de un libro o capítulo sin alterar los cien capítulos existentes.</p><form id="newSectionForm"><input type="hidden" id="customSectionId"><div class="field-grid"><div class="field"><label for="customSectionBook">LIBRO</label><select id="customSectionBook" class="field-input" required>${D.books.map(b=>`<option value="${b.id}">${String(b.number).padStart(2,'0')} · ${esc(b.name)}</option>`).join('')}</select></div><div class="field"><label for="customSectionChapter">UBICACIÓN</label><select id="customSectionChapter" class="field-input"><option value="">Apartado general del libro</option>${D.books.map(b=>`<optgroup label="${esc(b.name)}">${b.chapters.map(c=>`<option value="${c.id}">${String(c.number).padStart(2,'0')} · ${esc(c.title)}</option>`).join('')}</optgroup>`).join('')}</select></div><div class="field"><label for="customSectionTitle">TÍTULO DEL APARTADO</label><input id="customSectionTitle" class="field-input" maxlength="160" required placeholder="Ej. Observaciones complementarias"></div><div class="field"><label for="customSectionStatus">ESTADO DEL CANON</label><select id="customSectionStatus" class="field-input"><option>Pendiente</option><option>Confirmado</option><option>Interpretativo</option><option>Propuesta</option><option>Histórico</option><option>Descartado</option></select></div><div class="field" style="grid-column:1/-1"><label for="customSectionContent">CONTENIDO</label><textarea id="customSectionContent" class="field-area" rows="8" required placeholder="Redacta los párrafos. Separa cada uno con una línea en blanco."></textarea></div><div class="field" style="grid-column:1/-1"><label class="ue-check-label"><input id="customSectionPublished" type="checkbox" checked disabled> Publicar automáticamente para visitantes al guardar</label></div></div><div class="modal-footer"><button class="btn primary" type="submit">＋ Crear apartado</button></div></form><div class="doc-list" id="customSectionList">${store.customSections.length?store.customSections.map(x=>`<div class="doc-row ${x.isDeleted?'is-archived':''}"><div class="doc-icon">${x.isDeleted?'↺':'＋'}</div><div class="doc-main"><strong>${esc(x.title)}</strong><small>${esc(x.bookId)} · ${esc(x.chapterId||'Apartado general')} · ${esc(x.status)} · ${x.isDeleted?'PAPELERA':(x.syncState==='synced'?'NUBE':'PENDIENTE DE PUBLICACIÓN')}</small></div>${x.isDeleted?`<button class="btn" data-section-restore="${esc(x.id)}">Restaurar</button>`:`<button class="btn" data-section-edit="${esc(x.id)}">Editar</button><button class="btn danger" data-section-archive="${esc(x.id)}">Archivar</button>`}${x.remoteConflict?`<div class="ue-conflict-box"><strong>Conflicto de apartado</strong><p>El apartado también cambió en la nube. Compara y elige qué versión conservar.</p><div class="ue-conflict-compare"><div><b>LOCAL</b><small>${esc(String(x.content||'').slice(0,260))}</small></div><div><b>NUBE</b><small>${esc(String(x.remoteConflict.content||'').slice(0,260))}</small></div></div><button class="btn" data-section-conflict="${esc(x.id)}" data-choice="local">Conservar local</button><button class="btn primary" data-section-conflict="${esc(x.id)}" data-choice="remote">Usar nube</button></div>`:''}</div>`).join(''):'<div class="empty-state">Todavía no hay apartados adicionales.</div>'}</div></section>
    <div class="section-heading"><div><h2>Borradores guardados</h2><p>Persisten en el almacenamiento local de este navegador</p></div></div><div class="panel"><div class="doc-list">${store.drafts.length?store.drafts.map((x,i)=>`<div class="doc-row"><div class="doc-icon">✎</div><div class="doc-main"><strong>${esc(x.title)}</strong><small>${esc(x.category)} · ${esc(x.status)} · ${new Date(x.date).toLocaleDateString()}</small></div><button class="btn" data-draft-view="${i}">Abrir</button><button class="btn danger" data-draft-delete="${i}">Eliminar</button></div>`).join(''):'<div class="empty-state">No hay borradores guardados.</div>'}</div></div>`;}
  async function updateStorageHealth(){
    const node=$('#storageHealth');if(!node)return;
    if(!navigator.storage?.estimate){node.innerHTML='<p>Este navegador no ofrece una estimación de cuota. Los datos locales siguen disponibles, pero no se puede mostrar el espacio usado.</p>';return;}
    node.innerHTML='<div class="storage-health-loading">Actualizando información…</div>';
    try{
      const persistencePromise=typeof navigator.storage.persisted==='function'?navigator.storage.persisted().catch(()=>false):Promise.resolve(false);
      const [estimate,persistent]=await Promise.all([navigator.storage.estimate(),persistencePromise]);
      const used=Number(estimate.usage)||0,quota=Number(estimate.quota)||0,ratio=quota?Math.min(100,used/quota*100):0;
      const fmt=value=>value>=1024**3?`${(value/1024**3).toFixed(2)} GB`:value>=1024**2?`${(value/1024**2).toFixed(1)} MB`:`${(value/1024).toFixed(0)} KB`;
      let keys=0;try{keys=localStorage.length;}catch{}
      node.innerHTML=`<div class="storage-health-top"><div><small>ESPACIO ESTIMADO EN USO</small><strong>${fmt(used)}</strong></div><div><small>CUOTA ESTIMADA</small><strong>${quota?fmt(quota):'No disponible'}</strong></div><div><small>CLAVES LOCALES</small><strong>${keys}</strong></div></div><div class="storage-health-track" role="img" aria-label="Uso estimado del almacenamiento: ${Math.round(ratio)} por ciento"><i style="width:${ratio}%"></i></div><div class="storage-health-foot"><span>${Math.round(ratio)}% de la cuota informada</span><span>Persistencia ${persistent?'confirmada por el navegador':'no confirmada'}</span></div><p class="field-help">La estimación incluye almacenamiento del sitio gestionado por el navegador y puede variar. No equivale a un respaldo. Los binarios y la nube se administran por separado.</p>`;
    }catch(error){node.innerHTML=`<p>No se pudo consultar el almacenamiento: ${esc(error.message||'Error del navegador')}.</p>`;}
  }
  function renderVersions(){return `${pageTop('Versiones y respaldo',`<button class="btn" data-action="backup">Crear respaldo JSON</button><button class="btn" data-action="restore">Restaurar respaldo</button><button class="btn" data-page="assets">Respaldo multimedia ↗</button>`)}${banner('EDICIÓN VIGENTE · 3.0.1','Control de versiones y recuperación','Esta es la edición activa de AURION. Las mejoras anteriores están integradas en una sola aplicación; los documentos históricos se conservan en la carpeta de antecedentes, no como opciones duplicadas en el menú.')}
    <section class="panel"><div class="panel-head"><h3>Evolución integrada del Archivo</h3><small>UNA SOLA EDICIÓN ACTIVA</small></div><div class="timeline"><div class="timeline-item"><small>BASE DOCUMENTAL</small><h4>Enciclopedia y universo narrativo</h4><p>Índice de diez libros y cien capítulos, expedientes de personajes, habilidades, arsenal, cronología, cosmología y recursos visuales.</p></div><div class="timeline-item"><small>HERRAMIENTAS DE INVESTIGACIÓN</small><h4>Centros, atlas y laboratorios</h4><p>Investigación, atlas, civilizaciones, simuladores, museo, biblioteca multimedia, relaciones semánticas, genealogía, edición y administración.</p></div><div class="timeline-item"><small>EDICIÓN ACTUAL · 3.0.1</small><h4>Calidad local, accesibilidad y recuperación ampliadas</h4><p>Perfiles de rendimiento, biblioteca multimedia local-first, respaldo JSON ampliado, respaldo ZIP de archivos binarios, recuperación validada y caché PWA actualizada.</p></div></div></section>
    <div class="section-heading"><div><h2>Estado del almacenamiento</h2><p>Consulta el espacio que el navegador asigna a AURION en este dispositivo</p></div><button class="btn" data-action="refresh-storage">Actualizar estado</button></div><section class="panel storage-health" id="storageHealth" aria-live="polite"><div class="storage-health-loading">Consultando la cuota local del navegador…</div></section><div class="section-heading"><div><h2>Herramientas de respaldo</h2><p>Exporta e importa tus datos de trabajo</p></div></div><div class="tool-grid"><button class="tool-card" data-action="backup"><span class="tool-icon">⇩</span><strong>Exportar respaldo</strong><p>Descarga un archivo JSON con los datos y preferencias compatibles con este respaldo.</p></button><button class="tool-card" data-action="restore"><span class="tool-icon">⇧</span><strong>Importar respaldo</strong><p>Recupera un archivo JSON exportado previamente. Se valida su estructura antes de aplicarlo; crea otra copia antes de restaurar.</p></button><button class="tool-card" data-action="export-all-md"><span class="tool-icon">▤</span><strong>Exportar índice Markdown</strong><p>Descarga un documento con los diez libros y cien capítulos.</p></button><button class="tool-card" data-action="export-html"><span class="tool-icon">⌘</span><strong>Exportar como HTML</strong><p>Genera una copia legible del registro actual.</p></button><button class="tool-card" data-action="export-pdf"><span class="tool-icon">▧</span><strong>Exportar como PDF</strong><p>Abre el diálogo de impresión para guardar el documento en PDF.</p></button><button class="tool-card" data-action="save-workspace"><span class="tool-icon">▣</span><strong>Guardar escritorio</strong><p>Guarda las posiciones de ventanas flotantes en esta sesión local.</p></button><button class="tool-card" data-action="restore-workspace"><span class="tool-icon">↺</span><strong>Restaurar escritorio</strong><p>Recupera la distribución de ventanas guardada.</p></button></div><div class="callout"><strong>Importante</strong><p>El respaldo JSON de esta página no sustituye una copia externa de archivos multimedia en IndexedDB ni una copia de la base de datos de Supabase. Conserva por separado tus recursos y realiza pruebas de restauración antes de eliminar datos.</p></div>`;}
  function renderSettings(){return `${pageTop('Configuración',`<button class="btn" data-action="reset-settings">Restablecer ajustes</button>`)}${banner('PREFERENCIAS DEL ARCHIVO','Configuración del entorno','Personaliza la apariencia, el sonido, el rendimiento y la distribución. Las preferencias se guardan en este dispositivo.')}
    <div class="settings-grid"><section class="setting-group"><h3>◆ Apariencia y tema</h3><div class="setting-row"><div><label>Tema de interfaz</label><small>Oscuro, claro, invertido o alto contraste</small></div><select class="filter-select" id="themeSetting"><option value="dark" ${store.settings.theme==='dark'?'selected':''}>Oscuro</option><option value="light" ${store.settings.theme==='light'?'selected':''}>Claro</option><option value="invert" ${store.settings.theme==='invert'?'selected':''}>Monocromático invertido</option><option value="contrast" ${store.settings.theme==='contrast'?'selected':''}>Alto contraste</option></select></div><div class="setting-row"><div><label>Densidad de interfaz</label><small>Compacta o cómoda</small></div><select class="filter-select" id="densitySetting"><option value="compact" ${store.settings.density==='compact'?'selected':''}>Compacta</option><option value="comfortable" ${store.settings.density==='comfortable'?'selected':''}>Cómoda</option></select></div><div class="setting-row"><div><label>Brillo general</label><small>Ajuste visual de la aplicación</small></div><b id="brightnessValue">${store.settings.brightness}%</b></div><input id="brightnessSetting" type="range" min="65" max="120" value="${store.settings.brightness}" style="width:100%"></section>
    <section class="setting-group"><h3>◈ Movimiento y rendimiento</h3><div class="setting-row"><div><label>Intensidad de animación</label><small>Completa o reducida</small></div><select class="filter-select" id="motionSetting"><option value="full" ${store.settings.motion==='full'?'selected':''}>Cinemática</option><option value="reduced" ${store.settings.motion==='reduced'?'selected':''}>Movimiento reducido</option></select></div><div class="setting-row"><div><label>Perfil de rendimiento</label><small>Optimiza efectos y carga visual</small></div><select class="filter-select" id="performanceSetting"><option value="performance" ${store.settings.performance==='performance'?'selected':''}>Rendimiento</option><option value="balanced" ${store.settings.performance==='balanced'?'selected':''}>Equilibrado</option><option value="cinematic" ${store.settings.performance==='cinematic'?'selected':''}>Cinemático</option></select></div></section>
    <section class="setting-group"><h3>♫ Sistema de audio</h3><div class="setting-row"><div><label>Audio de interfaz</label><small>Actualmente ${store.settings.sound?'activado':'desactivado'}</small></div><button class="toggle ${store.settings.sound?'on':''}" data-setting-toggle="sound" aria-label="Activar audio"></button></div><div class="setting-row"><div><label>Música ambiental</label><small>Paisaje sonoro relajante y capas ambientales</small></div><button class="toggle ${store.settings.ambient?'on':''}" data-setting-toggle="ambient" aria-label="Activar música ambiental"></button></div><div class="range-line"><label>Volumen general</label><b id="masterVal">${Math.round(store.settings.master*100)}%</b></div><input id="masterVolume" type="range" min="0" max="100" value="${store.settings.master*100}" style="width:100%"><div class="range-line"><label>Sonidos de interacción</label><b id="uiVal">${Math.round(store.settings.uiVolume*100)}%</b></div><input id="uiVolume" type="range" min="0" max="100" value="${store.settings.uiVolume*100}" style="width:100%"><div class="range-line"><label>Música de fondo</label><b id="musicVal">${Math.round(store.settings.musicVolume*100)}%</b></div><input id="musicVolume" type="range" min="0" max="100" value="${store.settings.musicVolume*100}" style="width:100%"><div style="display:flex;gap:7px;margin-top:12px"><button class="btn" data-action="test-sound">Probar sonido</button><button class="btn" data-action="test-ambient">Previsualizar música</button><button class="btn" data-page="assets">Elegir mis audios ↗</button></div><div class="sound-meter" style="margin-top:12px"><i id="soundMeter"></i></div><p style="font-size:8px;color:var(--muted);line-height:1.6">El audio inicia apagado. La mezcla utiliza más presencia musical y efectos de interfaz con barridos de frecuencia y transitorios mecánicos. Puedes subir pistas y sonidos propios desde Mis archivos y asignarlos por categoría.</p></section>
    <section class="setting-group"><h3>▣ Navegación y accesibilidad</h3><div class="setting-row"><div><label>Panel contextual</label><small>Mostrar panel de referencias a la derecha</small></div><button class="toggle ${store.settings.right?'on':''}" data-setting-toggle="right" aria-label="Alternar panel contextual" aria-pressed="${!!store.settings.right}" title="Alternar panel contextual"></button></div><div class="setting-row"><div><label>Barra lateral</label><small>Ocultar o mostrar el índice principal</small></div><button class="toggle ${!store.settings.sidebar?'on':''}" data-setting-toggle="sidebar" aria-label="Alternar barra lateral" aria-pressed="${!store.settings.sidebar}" title="Alternar barra lateral"></button></div><div class="setting-row"><div><label>Movimiento reducido</label><small>Respeta la preferencia de accesibilidad</small></div><button class="toggle ${store.settings.motion==='reduced'?'on':''}" data-setting-toggle="reducedMotion" aria-label="Alternar movimiento reducido" aria-pressed="${store.settings.motion==='reduced'}" title="Alternar movimiento reducido"></button></div><div class="setting-row"><div><label>Controles táctiles</label><small>La interfaz adapta navegación en móviles</small></div><span class="connection-status"><i></i> AUTOMÁTICO</span></div></section></div>`;}

  function renderAssets(){
    const preferred=localStorage.getItem('archive-upload-target')||'global';
    return `${pageTop('Mis archivos y recursos',`<button class="btn" data-page="multimedia">Abrir biblioteca multimedia</button>`)}${banner('BIBLIOTECA PERSONAL','Mis archivos y recursos','Añade imágenes, diagramas, mapas, audios, vídeos y documentos sin configurar servicios externos. Se guardan primero en este dispositivo; compartirlos en la nube será opcional cuando conectes Supabase.')}
    <div class="asset-upload-layout"><section class="panel asset-upload-panel"><div class="panel-head"><h3>Incorporar archivos propios</h3><small>BIBLIOTECA PERSONAL</small></div><form id="assetUploadForm"><div class="asset-dropzone"><div class="drop-symbol">⇧</div><strong>Selecciona o arrastra tus recursos</strong><p>Imágenes · Audio · Vídeo · PDF · Markdown · Texto · JSON · ZIP</p><input id="assetFiles" type="file" multiple accept="image/*,audio/*,video/*,.pdf,.md,.txt,.json,.doc,.docx,.xls,.xlsx,.csv,.zip,.webp,.svg"></div><div class="field-grid"><div class="field"><label for="assetTitle">TÍTULO / COLECCIÓN</label><input class="field-input" id="assetTitle" maxlength="100" placeholder="Ej. Retrato alternativo de Kyokkōshin"></div><div class="field"><label for="assetCategory">TIPO DE RECURSO</label><select class="field-input" id="assetCategory"><option>Ilustración</option><option>Retrato</option><option>Banner</option><option>Diagrama</option><option>Mapa</option><option>Esquema</option><option>Textura / fondo</option><option>Música ambiental</option><option>Efecto de clic</option><option>Confirmación</option><option>Error</option><option>Notificación</option><option>Efecto de sonido</option><option>Vídeo</option><option>Documento</option><option>Referencia</option><option>Otro</option></select></div><div class="field"><label for="assetTarget">ASOCIAR A</label><select class="field-input" id="assetTarget"><option value="global" ${preferred==='global'?'selected':''}>Biblioteca general</option>${D.characters.map(c=>`<option value="character:${c.id}" ${preferred===`character:${c.id}`?'selected':''}>Personaje · ${esc(c.name)}</option>`).join('')}${D.docs.map(c=>`<option value="chapter:${c.id}" ${preferred===`chapter:${c.id}`?'selected':''}>Capítulo · ${esc(c.title)}</option>`).join('')}</select></div><div class="field"><label for="assetPosition">POSICIÓN EN EL CAPÍTULO</label><select class="field-input" id="assetPosition"><option value="end">Al final del capítulo / biblioteca</option>${Array.from({length:18},(_,i)=>`<option value="${i+1}">Después del párrafo ${i+1}</option>`).join('')}</select></div><div class="field"><label for="assetCreator">AUTOR / PROCEDENCIA</label><input class="field-input" id="assetCreator" placeholder="Tu autoría o procedencia"></div><div class="field"><label for="assetLicense">LICENCIA / USO</label><input class="field-input" id="assetLicense" placeholder="Propio, uso privado, licencia…"></div><div class="field" style="grid-column:1/-1"><label for="assetNote">DESCRIPCIÓN</label><input class="field-input" id="assetNote" placeholder="Contexto, versión o notas"></div><div class="field" style="grid-column:1/-1"><p class="field-help">BIBLIOTECA PERSONAL · Los archivos se conservan en este navegador. No necesitas iniciar sesión ni conectar Supabase para crear tu biblioteca personal.</p><label class="asset-share-optin"><input id="assetShareWithVisitors" type="checkbox"> <span><b>Quiero compartir estos recursos con los visitantes</b><small>Desactivado por defecto. Solo se publicará si marcas esta casilla y luego tienes Supabase configurado con la cuenta propietaria.</small></span></label></div></div><div class="modal-footer"><span class="micro-label" id="assetSelectionCount">0 ARCHIVOS SELECCIONADOS</span><button type="submit" class="btn primary">Guardar en mi biblioteca</button></div></form></section><section class="panel"><div class="panel-head"><h3>Importante: cómo usar tus archivos</h3><small>GESTIÓN DE ARCHIVOS</small></div><div class="asset-instructions"><p><b>1.</b> Selecciona uno o varios archivos desde tu ordenador.</p><p><b>2.</b> Decide si pertenecen a un personaje, un capítulo o a la biblioteca general.</p><p><b>3.</b> Los archivos se guardan localmente en este dispositivo. Esta función no necesita Supabase ni una cuenta.</p><p><b>4.</b> Cuando conectes Supabase y verifiques tu sesión de propietario, podrás sincronizar los recursos seleccionados para compartirlos con los visitantes.</p><p><b>5.</b> Puedes colocarlos en la biblioteca general o después de un párrafo concreto de un capítulo. Las imágenes tendrán una vista previa suavemente desenfocada y un botón para ampliarlas con nitidez.</p><p><b>6.</b> Conserva los créditos y permisos de uso. El bucket multimedia usa URLs públicas: no subas allí archivos sensibles o que requieran confidencialidad.</p><div class="note-box"><p>Los recursos permanecen locales hasta que marques expresamente «Quiero compartir estos recursos con los visitantes». Después de configurar Supabase y verificar tu sesión propietaria, usa «Sincronizar cambios locales» para publicar solo los archivos autorizados.</p></div></div></section></div>
    <section class="panel asset-media-backup"><div class="panel-head"><h3>Respaldo de archivos multimedia</h3><small>INCLUYE ARCHIVOS BINARIOS</small></div><p class="page-description">Este respaldo ZIP incluye las imágenes, audios, vídeos y documentos guardados en IndexedDB, junto con sus etiquetas y ubicaciones. Se crea aparte del respaldo JSON general.</p><div class="asset-backup-actions"><button class="btn primary" type="button" data-asset-action="export-media-backup">⇩ Exportar biblioteca multimedia</button><button class="btn" type="button" data-asset-action="import-media-backup">⇧ Restaurar biblioteca multimedia</button><input id="assetMediaBackupFile" type="file" accept=".zip,application/zip" hidden></div><small class="field-help">Límite actual: 150 MB de archivos por exportación y 200 MB por archivo ZIP al restaurar. La restauración combina por identificador: actualiza coincidencias y conserva recursos que no están en el respaldo.</small></section>
    <div class="section-heading"><div><h2>Biblioteca personal</h2><p>Recursos guardados, filtrables y descargables</p></div><span class="micro-label" id="assetLibraryCount">CONSULTANDO INDEXEDDB…</span></div><div class="filter-row"><input class="filter-input" id="assetSearch" placeholder="Filtrar por nombre, procedencia o descripción…"><select class="filter-select" id="assetTypeFilter"><option value="all">Todos los tipos</option><option value="image">Imágenes</option><option value="audio">Audio</option><option value="video">Vídeo</option><option value="document">Documentos</option></select><select class="filter-select" id="assetTargetFilter"><option value="all">Todas las ubicaciones</option><option value="global" ${preferred==='global'?'selected':''}>Biblioteca general</option>${D.characters.map(c=>`<option value="character:${c.id}" ${preferred===`character:${c.id}`?'selected':''}>${esc(c.name)}</option>`).join('')}${D.books.map(b=>`<optgroup label="${esc(b.name)}">${b.chapters.map(c=>`<option value="chapter:${c.id}" ${preferred===`chapter:${c.id}`?'selected':''}>${String(c.number).padStart(2,'0')} · ${esc(c.title)}</option>`).join('')}</optgroup>`).join('')}</select></div><div class="asset-grid" id="assetLibraryGrid"><div class="empty-state">Cargando archivos personales…</div></div>`;
  }

  function pageHistoryControls(){
    const prev=historyIndex>0, next=historyIndex>=0&&historyIndex<store.history.length-1;
    const label=page.startsWith('chapter:')?'LECTURA':page.startsWith('book:')?'VOLUMEN':page.startsWith('character:')?'EXPEDIENTE':String(page).replaceAll('-',' ').toUpperCase();
    return `<nav class="page-history-nav" aria-label="Navegación de páginas"><button class="page-history-btn" data-action="history-back" ${prev?'':'disabled'} title="Volver a la página anterior (Alt + ←)"><span aria-hidden="true">←</span><span><small>ANTERIOR</small><b>Volver</b></span></button><div class="page-history-current"><small>UBICACIÓN ACTUAL</small><strong>${esc(label)}</strong><span>${historyIndex+1} / ${store.history.length}</span></div><button class="page-history-btn next" data-action="history-forward" ${next?'':'disabled'} title="Avanzar a la página siguiente (Alt + →)"><span><small>SIGUIENTE</small><b>Avanzar</b></span><span aria-hidden="true">→</span></button></nav>`;
  }
  function readerPagination(c){
    const chapters=D.docs.filter(x=>!x.__archived);
    const index=chapters.findIndex(x=>x.id===c.id), previous=index>0?chapters[index-1]:null, following=index>=0&&index<chapters.length-1?chapters[index+1]:null;
    const button=(chapter,kind)=>chapter?`<button class="reader-page-link ${kind}" data-open-chapter="${chapter.id}"><small>${kind==='previous'?'← CAPÍTULO ANTERIOR':'CAPÍTULO SIGUIENTE →'}</small><strong>${esc(chapter.title)}</strong></button>`:`<button class="reader-page-link ${kind}" disabled><small>FIN DEL ARCHIVO</small><strong>No hay más capítulos</strong></button>`;
    return `<nav class="reader-pagination" aria-label="Navegar entre capítulos">${button(previous,'previous')}<div class="reader-page-count"><strong>${String(index+1).padStart(2,'0')} / ${chapters.length}</strong><small>ORDEN GENERAL DEL ARCHIVO</small></div>${button(following,'next')}</nav>`;
  }
  // LEGACY-COMPAT: BIBLIOTECA PERSONAL · LOCAL FIRST (referencia de migración; ya no se muestra como etiqueta).
  function cleanLocalBadges(root=document){
    const selectors='small,span,label,strong,b,summary,em,.micro-label,.ue-type-tag,.status-pill';
    root.querySelectorAll(selectors).forEach(node=>{
      const original=(node.textContent||'').trim();
      if(!/\bLOCAL\b/i.test(original))return;
      const cleaned=original.replace(/\s*[·|/]\s*LOCAL\b/gi,' ').replace(/\bLOCAL\s*[·|/]\s*/gi,' ').replace(/\bLOCAL\b/gi,'').replace(/\s+/g,' ').replace(/^[-·|/ ]+|[-·|/ ]+$/g,'').trim();
      if(cleaned)node.textContent=cleaned;else node.remove();
    });
  }

  function renderPage(){
    let html='';
    if(page==='core') html=renderCore();
    else if(page==='home') html=renderHome();
    else if(page==='directory') html=renderDirectory();
    else if(page==='admin-guide') html=renderAdminGuide();
    else if(page.startsWith('book:')&&activeBook) html=renderBook(activeBook);
    else if(page.startsWith('chapter:')&&activeChapter&&activeBook) html=renderChapter(activeChapter,activeBook);
    else if(page==='characters') html=renderCharacters();
    else if(page.startsWith('character:')&&activeCharacter) html=renderCharacter(activeCharacter);
    else if(page==='abilities') html=renderAbilities();
    else if(page==='arsenal') html=renderArsenal();
    else if(page==='battles') html=renderBattles();
    else if(page==='cosmos') html=renderCosmos();
    else if(page==='laboratory') html=renderLaboratory();
    else if(page==='body-atlas') html=window.ArchiveUniversal?.renderBodyAtlas?.()||banner('ATLAS ANATÓMICO','Atlas no disponible','Recarga el sitio para cargar el módulo.');
    else if(page==='emblems') html=window.ArchiveUniversal?.renderEmblems?.()||banner('HERÁLDICA','Módulo no disponible','Recarga el sitio para cargar el módulo.');
    else if(page==='fragment') html=renderFragment();
    else if(page==='atlas-center') html=window.AurionAtlasCenter?.render?.()||banner('CENTRO DE ATLAS','Módulo no disponible','Recarga AURION para cargar el índice unificado.');
    else if(page==='network') html=renderNetwork();
    else if(page==='timeline') html=renderTimeline();
    else if(page==='organizations') html=renderOrganizations();
    else if(page==='classified') html=renderClassified();
    else if(page==='multimedia') html=renderMultimedia();
    else if(page==='assets') html=renderAssets();
    else if(page==='progress') html=renderProgress();
    else if(page==='advanced-search'){html=renderAdvancedSearch();}
    else if(page==='bibliography') html=renderBibliography();
    else if(page==='terminal') html=renderTerminal();
    else if(page==='lot05-studio') html=window.AurionLot05?.render?.()||banner('LABORATORIO DE SISTEMAS','Módulo no disponible','Recarga AURION para cargar los instrumentos del Lote 05.');
    else if(['atlas-studio','energy-studio','battle-studio'].includes(page)) html=window.AurionLot06?.render?.(page)||banner('EXPLORACIÓN AVANZADA','Módulo no disponible','Recarga AURION para cargar los instrumentos del Lote 06.');
    else if(['genealogy-studio','protocol-studio','academy-studio'].includes(page)) html=window.AurionLot07?.render?.(page)||banner('CONOCIMIENTO Y FORMACIÓN','Módulo no disponible','Recarga AURION para cargar los instrumentos del Lote 07.');
    else if(['sound-studio','bilingual-center','publication-center'].includes(page)) html=window.AurionLot08?.render?.(page)||banner('CREACIÓN Y DISTRIBUCIÓN','Módulo no disponible','Recarga AURION para cargar los instrumentos del Lote 08.');
    else if(page==='manual') html=renderManual();
    else if(page==='editor') html=renderEditor();
    else if(page==='universal-editor') html=window.ArchiveUniversal?.renderEditor?.()||banner('EDITOR UNIVERSAL','Editor no disponible','Recarga el sitio para cargar el módulo.');
    else if(page==='custom-records') html=window.ArchiveUniversal?.renderCustomRecordsPage?.()||banner('REGISTROS AMPLIADOS','Archivo ampliado','Recarga el sitio para cargar el módulo.');
    else if(page==='versions') html=renderVersions();
    else if(page==='assistant') html=window.ArchiveEditorialAssistant?.render?.()||banner('ASISTENTE EDITORIAL','Módulo no disponible','Recarga la aplicación para cargar el prototipo.');
    else if(['research-center','atlas-expanded','civilizations','simulators','museum','admin-center','knowledge-hub','relationship-ledger','data-architecture','advanced-workbench'].includes(page)) html=window.ArchiveV2Modules?.render?.(page)||banner('MÓDULO DEL ARCHIVO','Módulo no disponible','Recarga el Archivo para cargar este módulo.');
    else if(page==='settings') html=renderSettings();
    else html=renderHome();
    $('#pageContainer').innerHTML=html;
    $('#pageContainer').insertAdjacentHTML('afterbegin',pageHistoryControls());
    if(page==='editor')refreshCloudUi();
    if(page==='universal-editor')window.ArchiveUniversal?.afterEditorRender?.();
    if(page==='assistant')window.ArchiveEditorialAssistant?.afterRender?.();
    if(['research-center','atlas-expanded','civilizations','simulators','museum','admin-center','knowledge-hub','relationship-ledger','data-architecture','advanced-workbench'].includes(page))window.ArchiveV2Modules?.afterRender?.(page);
    window.ArchiveUniversal?.appendModuleRecords?.(page,$('#pageContainer'));
    window.ARCHIVE_EDITORIAL?.appendModuleSections?.(page,$('#pageContainer'));
    if(window.ArchiveAssets?.afterRender) window.ArchiveAssets.afterRender(page, activeChapter?.id||activeCharacter?.id||null);
    applyCompactEditorialBlocks($('#pageContainer'));
    if(window.ArchiveCloud?.renderPageMedia) window.ArchiveCloud.renderPageMedia(page,activeChapter?.id||null,activeCharacter?.id||null).catch(()=>{});
    if(page==='advanced-search')updateAdvancedResults();
    if(page==='terminal')window.ArchiveDevCore?.afterRender?.(page).catch(err=>console.error('Development Core:',err));
    if(page==='lot05-studio')window.AurionLot05?.afterRender?.(page);
    if(['atlas-studio','energy-studio','battle-studio'].includes(page))window.AurionLot06?.afterRender?.(page);
    if(['genealogy-studio','protocol-studio','academy-studio'].includes(page))window.AurionLot07?.afterRender?.(page);
    if(['sound-studio','bilingual-center','publication-center'].includes(page))window.AurionLot08?.afterRender?.(page);
    if(page==='network') requestAnimationFrame(initGraph);
    if(page==='terminal') $('#terminalOutput')?.scrollTo(0,$('#terminalOutput').scrollHeight);
    if(page==='versions') updateStorageHealth();
    cleanLocalBadges(document);
  }
  function updateRightPanel(){
    const node=$('#rightPanelContent'); if(!node)return;
    if(rightTab==='references'){
      let arr=[];
      if(activeChapter){const b=activeBook;arr=[`Libro ${b.number} · ${b.name}`,`Capítulo ${activeChapter.number} · ${activeChapter.title}`,`Estado de canon · ${activeChapter.status}`,`ID interno · ${activeChapter.id}`];}
      else if(activeCharacter) arr=[`Personaje · ${activeCharacter.name}`,`Función · ${activeCharacter.role}`,`Estado · ${activeCharacter.status}`];
      else arr=['Documento maestro · Versión 3.0.1','10 libros · 100 capítulos','Plataforma · GitHub Pages + Supabase opcional','Estado · Edición local / sincronización compartida configurada por el propietario'];
      node.innerHTML=`<div class="right-card"><h4>Registro activo</h4><ul>${arr.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="right-card"><h4>Referencias recomendadas</h4><p>Los enlaces internos conectan libros, capítulos, personajes y herramientas. Las fuentes externas deberán añadirse en el módulo de bibliografía con su procedencia y licencia.</p><button class="btn" data-page="editor">Abrir editor y referencias ↗</button></div><div class="right-card"><h4>Estado editorial</h4><p>El índice conserva los diez volúmenes y cien capítulos. Los registros pendientes no se presentan como hechos confirmados.</p></div>`;
    } else if(rightTab==='relations'){
      const links=activeCharacter?activeCharacter.relations:activeChapter?D.docs.filter(x=>x.id!==activeChapter.id&&x.tags.some(t=>activeChapter.tags.includes(t))).slice(0,6).map(x=>x.title):['Cosmología','Fragmento','Kinko','Kyokkōshin','Sistema de poder'];
      node.innerHTML=`<div class="right-card"><h4>Conexiones detectadas</h4>${links.length?links.map(x=>`<div class="doc-row" style="padding:7px 0"><div class="doc-icon">↔</div><div class="doc-main"><strong>${esc(x)}</strong><small>RELACIÓN INDEXADA</small></div></div>`).join(''):'<p>Sin relaciones registradas.</p>'}</div><div class="right-card"><button class="btn" data-page="network">Abrir grafo completo ↗</button></div>`;
    } else {
      node.innerHTML=`<div class="right-card"><h4>Índice del archivo</h4><div class="detail-cell"><label>LIBROS</label><b>10</b></div><div class="detail-cell" style="margin-top:7px"><label>CAPÍTULOS</label><b>100</b></div><div class="detail-cell" style="margin-top:7px"><label>CONSULTADOS</label><b>${store.progress.visited.length}</b></div><div class="detail-cell" style="margin-top:7px"><label>FAVORITOS</label><b>${store.favorites.length}</b></div></div><div class="right-card"><h4>Clasificación del canon</h4><p><span style="color:var(--green)">● Confirmado:</span> ${D.docs.filter(c=>c.status==='Confirmado').length} registros con información canónica inicial.</p><p><span style="color:var(--gold)">● Pendiente:</span> ${D.docs.filter(c=>c.status==='Pendiente').length} registros estructurados para desarrollo posterior.</p></div>`;
    }
  }
  function initGraph(){
    const canvas=$('#knowledgeGraph'); if(!canvas)return;
    const ctx=canvas.getContext('2d'); if(!ctx)return;
    const W=canvas.clientWidth,H=canvas.clientHeight,dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const nodes=[];
    const nodeIndex=new Map();
    D.books.forEach((b,i)=>{const a=(i/10)*Math.PI*2-Math.PI/2;nodeIndex.set(String(b.id),nodes.length);nodes.push({id:b.id,label:`L${b.number} · ${b.name.split(' ')[0]}`,x:Math.cos(a)*255,y:Math.sin(a)*150,z:Math.sin(a*2)*105,type:'book'});});
    D.characters.forEach((c,i)=>{const a=(i/Math.max(1,D.characters.length))*Math.PI*2-Math.PI/2;nodeIndex.set(String(c.id),nodes.length);nodeIndex.set(`character:${c.id}`,nodes.length);nodes.push({id:`character:${c.id}`,label:c.name.length>17?c.name.slice(0,15)+'…':c.name,x:Math.cos(a)*125,y:Math.sin(a)*100,z:Math.cos(a*2)*115,type:'character'});});
    const fragmentIndex=nodes.length;nodes.push({id:'fragment',label:'Fragmento',x:0,y:-24,z:24,type:'system'});
    const systemIndex=nodes.length;nodes.push({id:'network',label:'Sistemas de poder',x:34,y:53,z:-35,type:'system'});
    const relationEdges=[];
    (window.ArchiveKnowledge?.getRelations?.()||[]).forEach((r,i)=>{
      for(const entityId of [String(r.from),String(r.to)]){
        if(!nodeIndex.has(entityId)){
          const index=nodes.length,angle=(index/Math.max(1,20+i))*Math.PI*2;
          nodeIndex.set(entityId,index);nodes.push({id:`local:${entityId}`,label:`${entityId.slice(0,12)}…`,x:Math.cos(angle)*330,y:Math.sin(angle)*205,z:Math.sin(angle*2)*90,type:'local'});
        }
      }
      const a=nodeIndex.get(String(r.from)),b=nodeIndex.get(String(r.to));if(a!==undefined&&b!==undefined)relationEdges.push([a,b]);
    });
    graphState.nodes=nodes;
    const links=[];D.books.forEach((b,i)=>{links.push([i,fragmentIndex],[i,(i+1)%10]);});D.characters.forEach((c,i)=>links.push([10+i,fragmentIndex]));links.push([systemIndex,fragmentIndex],[10,systemIndex],[11,systemIndex],[13,systemIndex],[0,systemIndex],[1,systemIndex],[4,fragmentIndex],...relationEdges);
    let rotY=.34,rotX=-.18,zoom=1,drag=null,moved=false;
    const project=n=>{
      const cy=Math.cos(rotY),sy=Math.sin(rotY),cx=Math.cos(rotX),sx=Math.sin(rotX);
      const x=n.x*cy-n.z*sy,z1=n.x*sy+n.z*cy,y=n.y*cx-z1*sx,z=y*sx+z1*cx;
      const scale=(470/(470+z))*zoom;
      return {x:W/2+x*scale,y:H/2+y*scale,z,scale};
    };
    const draw=()=>{
      ctx.clearRect(0,0,W,H);
      const projected=nodes.map(n=>project(n));
      const color=getComputedStyle(document.body).getPropertyValue('--line2').trim()||'rgba(210,220,235,.2)';
      links.forEach(([a,b])=>{const p=projected[a],q=projected[b];if(!p||!q)return;const depth=Math.max(0,Math.min(1,(p.z+q.z+320)/640));ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=color;ctx.globalAlpha=.16+depth*.46;ctx.lineWidth=.55+depth*.55;ctx.stroke();});
      const order=nodes.map((n,i)=>({n,p:projected[i]})).sort((a,b)=>a.p.z-b.p.z);
      order.forEach(({n,p})=>{const base=n.type==='book'?'#bac6d7':n.type==='character'?'#c9b47a':'#9abda9';const r=(n.type==='system'?7:5)*p.scale;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle=base;ctx.globalAlpha=.48+Math.max(0,Math.min(1,(p.z+220)/440))*.5;ctx.shadowColor=base;ctx.shadowBlur=n.type==='system'?13:5;ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1;ctx.font=`${Math.max(7,8.5*p.scale)}px "DM Mono", monospace`;ctx.textAlign='center';ctx.fillStyle=getComputedStyle(document.body).getPropertyValue('--soft');ctx.globalAlpha=.48+Math.max(0,Math.min(1,(p.z+220)/440))*.5;ctx.fillText(n.label,p.x,p.y+13*p.scale);ctx.globalAlpha=1;});
      graphState.positions=projected;
    };
    draw();
    canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,rx:rotX,ry:rotY};moved=false;canvas.setPointerCapture(e.pointerId);};
    canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;if(moved){rotY=drag.ry+dx*.005;rotX=Math.max(-1.15,Math.min(1.15,drag.rx+dy*.004));draw();}};
    canvas.onpointerup=()=>{drag=null;setTimeout(()=>{moved=false;},40);};
    canvas.onpointercancel=()=>{drag=null;moved=false;};
    canvas.onclick=e=>{if(moved)return;const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let nearest=null,dist=25;graphState.positions.forEach((p,i)=>{const d=Math.hypot(p.x-x,p.y-y);if(d<dist){dist=d;nearest=nodes[i];}});if(nearest){if(nearest.id.startsWith('book-'))navigate(`book:${nearest.id}`);else if(nearest.id.startsWith('character:'))navigate(nearest.id);else if(nearest.id==='fragment')navigate('fragment');else if(nearest.type==='local')navigate('relationship-ledger');else navigate('abilities');}};
    canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.62,Math.min(1.65,zoom+(e.deltaY<0?.08:-.08)));draw();};
  }
  function searchIndex(){
    const items=[];
    D.books.filter(b=>!b.__archived).forEach(b=>{items.push({type:'Libro',title:b.name,sub:`Libro ${b.number} · ${b.subtitle}`,target:`book:${b.id}`});b.chapters.filter(c=>!c.__archived).forEach(c=>items.push({type:'Capítulo',title:c.title,sub:`Libro ${b.number} · ${b.name}`,target:`chapter:${c.id}`}));});
    D.characters.filter(c=>!c.__archived).forEach(c=>items.push({type:'Personaje',title:c.name,sub:c.role,target:`character:${c.id}`}));
    (window.ArchiveUniversal?.allRecords?.()||[]).filter(r=>!r.is_deleted&&r.is_published).forEach(r=>items.push({type:'Registro '+(r.record_type||'personalizado'),title:r.title,sub:r.content||r.status||'Registro del Archivo',target:`universal-editor`}));
    [['Habilidades y técnicas','abilities'],['Arsenal','arsenal'],['Enfrentamientos','battles'],['Atlas cosmológico','cosmos'],['Laboratorio energético','laboratory'],['Fragmento y Kinko','fragment'],['Red de interconexiones','network'],['Cronología','timeline'],['Organizaciones','organizations'],['Archivos clasificados','classified'],['Energy Protocol','protocol-studio'],['Biblioteca multimedia','multimedia'],['Mis archivos y recursos','assets'],['Progreso','progress'],['Búsqueda avanzada','advanced-search'],['Bibliografía y fuentes','bibliography'],['DEVELOPMENT CORE','terminal'],['Editor','editor'],['Versiones','versions'],['Centro de investigación','research-center'],['Atlas universal','atlas-expanded'],['Civilizaciones','civilizations'],['Simuladores','simulators'],['Museo virtual','museum'],['Administración','admin-center'],['Explorador integral','knowledge-hub'],['Relaciones y procedencia','relationship-ledger'],['Arquitectura de datos','data-architecture'],['Academia del Archivo','academy-studio'],['AURION Studio','advanced-workbench'],['Configuración','settings']].forEach(([title,target])=>items.push({type:'Herramienta',title,sub:'Módulo del Archivo',target}));
    (window.ArchiveKnowledge?.buildIndex?.()||[]).forEach(r=>items.push({type:r.type,title:r.title,sub:[r.source,r.status,r.description].filter(Boolean).join(' · '),target:r.target||'knowledge-hub'}));
    return items;
  }
  let INDEX=searchIndex();
  function normalizeSearch(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
  function doSearch(q){const input=normalizeSearch(q.trim());if(!input){$('#searchResults').hidden=true;return;}const results=INDEX.filter(x=>normalizeSearch(x.title+' '+x.sub+' '+x.type).includes(input)).slice(0,12);currentSearchItems=results;const box=$('#searchResults');box.innerHTML=results.length?results.map((r,i)=>`<button class="search-result" data-search-index="${i}"><span class="doc-icon">⌕</span><span><b>${esc(r.title)}</b><small>${esc(r.type)} · ${esc(r.sub)}</small></span></button>`).join(''):`<div class="empty-state">No se encontraron coincidencias.</div>`;box.hidden=false;}
  function openModal(title,body,eyebrow='ARCHIVO'){ $('#modalTitle').textContent=title;$('#modalEyebrow').textContent=eyebrow;$('#modalBody').innerHTML=body;$('#modalBackdrop').hidden=false;sound('open'); }
  function closeModal(){ $('#modalBackdrop').hidden=true;sound('close'); }
  function toggleFavorite(id){store.favorites=store.favorites.includes(id)?store.favorites.filter(x=>x!==id):[...store.favorites,id];persist();toast(store.favorites.includes(id)?'Añadido a favoritos':'Eliminado de favoritos','Guardado localmente');renderPage();updateRightPanel();}
  function exportFile(name,content,type='text/plain;charset=utf-8'){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),800);toast('Exportación preparada',name);}
  function htmlToMarkdown(html){
    const parsed=new DOMParser().parseFromString(`<main>${html}</main>`,'text/html');
    const walk=node=>{
      if(node.nodeType===Node.TEXT_NODE)return node.nodeValue.replace(/\s+/g,' ');
      if(node.nodeType!==Node.ELEMENT_NODE)return [...node.childNodes].map(walk).join('');
      const tag=node.tagName.toLowerCase(),inner=[...node.childNodes].map(walk).join('').trim();
      if(!inner)return '';
      if(/^h[1-6]$/.test(tag))return `${'#'.repeat(Number(tag[1]))} ${inner}\n\n`;
      if(tag==='p'||tag==='div'||tag==='section')return `${inner}\n\n`;
      if(tag==='li')return `- ${inner}\n`;
      if(tag==='strong'||tag==='b')return `**${inner}**`;
      if(tag==='em'||tag==='i')return `*${inner}*`;
      if(tag==='blockquote')return inner.split('\n').map(x=>x?`> ${x}`:x).join('\n')+'\n\n';
      if(tag==='br')return '\n';
      if(tag==='ul'||tag==='ol')return inner+'\n';
      return inner;
    };
    return walk(parsed.querySelector('main')).replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
  }
  function chapterMarkdown(c,b){
    const body=htmlToMarkdown(chapterSectionsHtml(c,b));
    return `# ${c.title}\n\n**AURION — ARCHIVO DEL EQUILIBRIO · V3.0.1**\n\n- Libro: ${b.number} · ${b.name}\n- Capítulo: ${c.number}\n- Identificador: ${c.id}\n- Estado del canon: ${c.status}\n\n${body}\n\n## Preguntas de investigación\n\n${(c.questions||[]).map(x=>'- '+x).join('\n')}\n`;
  }
  function bookMarkdown(b){
    const editorial=window.ArchiveUniversal?.renderBookEditorial?.(b.id)||window.ARCHIVE_EDITORIAL.bookSections(b);
    const chapters=b.chapters.filter(c=>!c.__archived).map(c=>chapterMarkdown(c,b)).join('\n\n---\n\n');
    return `# LIBRO ${b.number} — ${b.name}\n\n${b.subtitle}\n\n## Presentación editorial\n\n${htmlToMarkdown(editorial)}\n\n---\n\n${chapters}\n`;
  }
  function exportBook(b,format='md'){
    const markdown=bookMarkdown(b),base=`Kyokkoshin-Libro-${b.number}`;
    if(format==='txt')exportFile(`${base}.txt`,markdown.replace(/^#{1,6} /gm,'').replace(/\*\*/g,'').replace(/\*/g,''),'text/plain;charset=utf-8');
    else if(format==='html')exportHtmlDocument(base,markdown);
    else if(format==='print')printDocument(`Libro ${b.number} — ${b.name}`,markdown);
    else exportFile(`${base}.md`,markdown,'text/markdown;charset=utf-8');
  }
  function exportHtmlDocument(filename,markdown){
    const html=markdown.split(/\n{2,}/).map(block=>{const lines=block.split('\n');if(/^#{1,6} /.test(lines[0])){const m=lines[0].match(/^(#{1,6})\s+(.*)$/);return `<h${m[1].length}>${escapeHTML(m[2])}</h${m[1].length}>`;}if(lines.every(x=>/^[-*] /.test(x)))return `<ul>${lines.map(x=>`<li>${escapeHTML(x.replace(/^[-*] /,''))}</li>`).join('')}</ul>`;return `<p>${lines.map(escapeHTML).join('<br>')}</p>`;}).join('\n');
    const doc=`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHTML(filename)}</title><style>body{max-width:850px;margin:48px auto;padding:0 24px;font:16px/1.75 Georgia,serif;color:#20242a}h1,h2,h3{font-family:Arial,sans-serif;line-height:1.2;margin-top:2em}h1{font-size:2em}p,li{white-space:normal}li{margin:.35em 0}@media print{body{margin:18mm auto;max-width:none}h1,h2,h3{break-after:avoid}}</style></head><body><header><p>AURION — ARCHIVO DEL EQUILIBRIO · V3.0.1</p></header>${html}</body></html>`;
    exportFile(`${filename}.html`,doc,'text/html;charset=utf-8');
  }
  function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function printDocument(title,markdown){const w=window.open('','_blank');if(!w){toast('Ventana bloqueada','Permite ventanas emergentes para generar la vista de impresión.');return;}w.opener=null;const html=markdown.split(/\n{2,}/).map(block=>{const lines=block.split('\n');if(/^#{1,6} /.test(lines[0])){const m=lines[0].match(/^(#{1,6})\s+(.*)$/);return `<h${m[1].length}>${escapeHTML(m[2])}</h${m[1].length}>`;}if(lines.every(x=>/^[-*] /.test(x)))return `<ul>${lines.map(x=>`<li>${escapeHTML(x.replace(/^[-*] /,''))}</li>`).join('')}</ul>`;return `<p>${lines.map(escapeHTML).join('<br>')}</p>`;}).join('');w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${escapeHTML(title)}</title><style>body{max-width:850px;margin:40px auto;padding:0 24px;color:#111;font:12pt/1.7 Georgia,serif}h1,h2,h3{font-family:Arial,sans-serif;break-after:avoid}h1{font-size:24pt}h2{font-size:18pt;margin-top:24pt}@page{margin:20mm}</style></head><body>${html}<script>window.addEventListener('load',()=>setTimeout(()=>window.print(),300))<\/script></body></html>`);w.document.close();}
  function exportAllMarkdown(){exportFile('Kyokkoshin-indice-general.md',`# AURION — ARCHIVO DEL EQUILIBRIO\n\n${D.books.map(b=>`## LIBRO ${b.number} — ${b.name}\n\n${b.chapters.map(c=>`${c.number}. ${c.title} [${c.status}]`).join('\n')}`).join('\n\n')}`,'text/markdown;charset=utf-8');}
  function makeBackup(){
    const backup={format:'kyokkoshin-archive-backup',version:'2.5V',date:new Date().toISOString(),settings:store.settings,progress:store.progress,favorites:store.favorites,recent:store.recent,drafts:store.drafts,sources:store.sources,remoteImages:store.remoteImages,notes:store.notes,workspace:store.workspace,history:store.history,contentEdits:store.contentEdits,cloudConflicts:store.cloudConflicts,customSections:store.customSections,galleryRecords:store.galleryRecords,universalRecords:window.ArchiveUniversal?.allRecords?.()||[],universalRevisions:safeJSON('archive-universal-revisions-v1',[]),v2Workspace:safeJSON('archive-v2-workspace-v1',null),knowledgeWorkspace:safeJSON('archive-knowledge-workspace-v2',null),editorialAssistantDrafts:safeJSON('kyokkoshin-editorial-assistant-drafts-v1',[]),localWorkspaces:collectLocalWorkspaceData(),binaryAssetsNote:'Este JSON incluye preferencias, borradores y espacios locales compatibles (incluidos módulos 06–08). Los binarios de IndexedDB y los datos de Supabase deben respaldarse por separado.'};
    exportFile(`AURION-respaldo-v2.5-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(backup,null,2),'application/json');
  }
  function validateArchive(){const ids=D.docs.map(c=>c.id),titles=D.docs.map(c=>c.title.toLowerCase()),dupes=titles.filter((x,i)=>titles.indexOf(x)!==i);const problems=[];if(D.books.length!==10)problems.push(`Se esperaban 10 libros; se encontraron ${D.books.length}.`);if(D.docs.length!==100)problems.push(`Se esperaban 100 capítulos; se encontraron ${D.docs.length}.`);if(ids.length!==new Set(ids).size)problems.push('Hay identificadores de capítulo duplicados.');if(dupes.length)problems.push(`Títulos duplicados: ${dupes.join(', ')}`);D.books.forEach(b=>{if(b.chapters.length!==10)problems.push(`${b.name}: tiene ${b.chapters.length} capítulos.`);b.chapters.forEach(c=>{if(!c.title||!c.brief)problems.push(`${c.id}: contenido estructural vacío.`);});});return problems;}
  async function ensureAudio(){
    if(audioContext)return audioContext;
    const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx){toast('Audio no disponible','Este navegador no ofrece Web Audio API');return null;}
    audioContext=new Ctx();masterGain=audioContext.createGain();masterGain.gain.value=store.settings.master;const limiter=audioContext.createDynamicsCompressor();limiter.threshold.value=-18;limiter.knee.value=14;limiter.ratio.value=3.5;limiter.attack.value=.004;limiter.release.value=.24;masterGain.connect(limiter);limiter.connect(audioContext.destination);await audioContext.resume();return audioContext;
  }
  function sound(type='click'){
    if(!store.settings.sound)return;
    if(window.ArchiveAssets?.playInteractionSound?.(type))return;
    if(!audioContext||!masterGain)return;
    const now=audioContext.currentTime,vol=Math.max(0,Math.min(1,store.settings.uiVolume))*0.76;
    const tones={click:[720,1040,.09],open:[360,760,.24],close:[640,290,.19],page:[240,510,.34],success:[520,780,.31],error:[180,118,.28],key:[440,620,.055],tab:[560,880,.12],notification:[660,990,.25],minimize:[520,260,.16],maximize:[320,640,.2],hover:[880,1160,.045]};
    const [f1,f2,dur]=tones[type]||tones.click;
    const bus=audioContext.createGain();bus.gain.setValueAtTime(.0001,now);bus.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),now+.012);bus.gain.exponentialRampToValueAtTime(.0001,now+dur);bus.connect(masterGain);
    const filter=audioContext.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(type==='page'?1250:2100,now);filter.frequency.exponentialRampToValueAtTime(type==='page'?520:850,now+dur);filter.connect(bus);
    [f1,f2].forEach((freq,i)=>{const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type=i?'triangle':'sine';osc.frequency.setValueAtTime(freq,now);osc.frequency.exponentialRampToValueAtTime(freq*(type==='page'?1.35:.82),now+dur*.72);gain.gain.value=i?.2:.78;osc.connect(gain);gain.connect(filter);osc.start(now);osc.stop(now+dur+.025);});
    // A very short filtered noise transient gives each interface action a tactile, mechanical edge.
    const length=Math.ceil(audioContext.sampleRate*.055),buffer=audioContext.createBuffer(1,length,audioContext.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/length,2);
    const noise=audioContext.createBufferSource(),ng=audioContext.createGain(),nf=audioContext.createBiquadFilter();noise.buffer=buffer;nf.type='bandpass';nf.frequency.value=type==='page'?680:1450;nf.Q.value=1.15;ng.gain.value=vol*.15;noise.connect(nf);nf.connect(ng);ng.connect(masterGain);noise.start(now);noise.stop(now+.06);
  }
  function startAmbient(){
    if(!audioContext||!masterGain||ambientNodes.length)return;
    const now=audioContext.currentTime,bus=audioContext.createGain();bus.gain.setValueAtTime(0,now);bus.gain.linearRampToValueAtTime(store.settings.musicVolume*.68,now+4.5);bus.connect(masterGain);
    const filter=audioContext.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1250;filter.Q.value=.32;filter.connect(bus);
    const pad=[55,82.41,110,164.81,220].map((f,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain();o.type=i===4?'triangle':'sine';o.frequency.value=f;o.detune.value=i%2?3:-2;g.gain.value=[.12,.075,.06,.028,.012][i];o.connect(g);g.connect(filter);o.start();return o;});
    const lfo=audioContext.createOscillator(),lg=audioContext.createGain();lfo.frequency.value=.035;lg.gain.value=220;lfo.connect(lg);lg.connect(filter.frequency);lfo.start();
    const shimmer=audioContext.createOscillator(),sg=audioContext.createGain(),sf=audioContext.createBiquadFilter();shimmer.type='sine';shimmer.frequency.value=392;sf.type='lowpass';sf.frequency.value=720;sg.gain.value=.012;shimmer.connect(sf);sf.connect(sg);sg.connect(bus);shimmer.start();
    const noiseBuffer=audioContext.createBuffer(1,audioContext.sampleRate*3,audioContext.sampleRate),nd=noiseBuffer.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    const noise=audioContext.createBufferSource(),ng=audioContext.createGain(),nf=audioContext.createBiquadFilter();noise.buffer=noiseBuffer;noise.loop=true;nf.type='lowpass';nf.frequency.value=260;ng.gain.value=.005;noise.connect(nf);nf.connect(ng);ng.connect(bus);noise.start();
    ambientNodes=[bus,filter,...pad,lfo,lg,shimmer,sg,sf,noise,ng,nf];
    const notes=[261.63,329.63,392,493.88,392,329.63,293.66,349.23,440,523.25,440,349.23];let step=0;
    ambientTimer=setInterval(()=>{
      if(!audioContext||!ambientNodes.length)return;
      const t=audioContext.currentTime,o=audioContext.createOscillator(),g=audioContext.createGain(),f=audioContext.createBiquadFilter();o.type='sine';o.frequency.value=notes[step++%notes.length];f.type='lowpass';f.frequency.value=1150;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.018*store.settings.musicVolume,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+2.2);o.connect(f);f.connect(g);g.connect(bus);o.start(t);o.stop(t+2.25);
    },2300);
  }
  function stopAmbient(){
    if(ambientTimer){clearInterval(ambientTimer);ambientTimer=null;}
    if(!ambientNodes.length)return;
    const bus=ambientNodes.find(n=>n instanceof GainNode);try{if(bus){bus.gain.cancelScheduledValues(audioContext.currentTime);bus.gain.setTargetAtTime(0,audioContext.currentTime,.32);}}catch{}
    setTimeout(()=>{ambientNodes.forEach(n=>{try{if(n instanceof OscillatorNode||n instanceof AudioBufferSourceNode)n.stop();n.disconnect?.();}catch{}});ambientNodes=[];},1200);
  }
  window.ArchiveAudioControl={stopProceduralAmbient:stopAmbient};
  async function toggleSound(){store.settings.sound=!store.settings.sound;persist();applySettings();if(store.settings.sound){await ensureAudio();sound('success');if(store.settings.ambient){const custom=await window.ArchiveAssets?.startCustomAmbient?.();if(!custom)startAmbient();}toast('Audio de interfaz activado','Ajusta los niveles desde Configuración');}else{stopAmbient();window.ArchiveAssets?.stopCustomAmbient?.();toast('Audio desactivado');}if(page==='settings')renderPage();}
  async function toggleAmbient(){store.settings.ambient=!store.settings.ambient;if(store.settings.ambient){store.settings.sound=true;await ensureAudio();const custom=await window.ArchiveAssets?.startCustomAmbient?.();if(!custom)startAmbient();toast('Música ambiental activada','Paisaje sonoro relajante');}else{stopAmbient();window.ArchiveAssets?.stopCustomAmbient?.();toast('Música ambiental detenida');}persist();applySettings();if(page==='settings')renderPage();}
  function createWindow(title,content){
    const layer=$('#windowLayer'),el=document.createElement('section');el.className='floating-window';el.style.left=(18+(layer.children.length*27)%180)+'px';el.style.top=(16+(layer.children.length*22)%120)+'px';el.style.zIndex=String(510+layer.children.length);el.innerHTML=`<header><span>${esc(title.toUpperCase())}</span><div class="window-controls"><button data-window-act="minimize" title="Minimizar">—</button><button data-window-act="maximize" title="Maximizar">□</button><button data-window-act="close" title="Cerrar">×</button></div></header><div class="window-content">${content}</div>`;layer.append(el);
    const head=$('header',el);let drag=null;head.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=el.getBoundingClientRect();drag={x:e.clientX-r.left,y:e.clientY-r.top};head.setPointerCapture(e.pointerId);});head.addEventListener('pointermove',e=>{if(!drag||el.classList.contains('maximized'))return;const layerRect=layer.getBoundingClientRect();el.style.left=Math.max(0,Math.min(layerRect.width-el.offsetWidth,e.clientX-layerRect.left-drag.x))+'px';el.style.top=Math.max(0,Math.min(layerRect.height-40,e.clientY-layerRect.top-drag.y))+'px';});head.addEventListener('pointerup',()=>drag=null);sound('open');
  }
  async function toggleResearchMode(){
    if(document.fullscreenElement){try{await document.exitFullscreen();}catch{}document.body.classList.remove('research-mode');return;}
    try{await document.documentElement.requestFullscreen();document.body.classList.add('research-mode');toast('Centro de investigación activado','Pulsa Esc o el icono ⛶ para salir');}
    catch{document.body.classList.toggle('research-mode');toast('Modo de investigación','Se activó el diseño expandido sin pantalla completa');}
  }
  function saveWorkspace(){
    store.workspace=$$('.floating-window').map((w)=>({title:$('header span',w)?.textContent||'VENTANA',left:w.style.left,top:w.style.top,width:w.style.width,height:w.style.height,minimized:w.classList.contains('minimized'),maximized:w.classList.contains('maximized')}));
    persist();toast('Escritorio guardado',`${store.workspace.length} ventanas registradas`);
  }
  function restoreWorkspace(){
    if(!store.workspace.length){toast('No hay un escritorio guardado');return;}
    $('#windowLayer').innerHTML='';store.workspace.forEach((item)=>{createWindow(item.title,'<p>Ventana restaurada desde la distribución local guardada.</p><p>El contenido puede volver a abrirse desde el índice de la enciclopedia.</p>');const w=$('#windowLayer').lastElementChild;if(item.left)w.style.left=item.left;if(item.top)w.style.top=item.top;if(item.width)w.style.width=item.width;if(item.height)w.style.height=item.height;if(item.minimized)w.classList.add('minimized');if(item.maximized)w.classList.add('maximized');});toast('Escritorio restaurado',`${store.workspace.length} ventanas recuperadas`);
  }
  function runTerminal(cmd){if(window.ArchiveDevCore?.runCommand)return window.ArchiveDevCore.runCommand(cmd);toast('Development Core no disponible','Recarga la aplicación para cargar el módulo.');}
  function openCompare(){openModal('Comparador de personajes',`<p class="page-description" style="margin-bottom:14px">Compara entre dos y cuatro registros de personajes. Solo se comparan campos que estén documentados; no se inventan puntuaciones ni atributos.</p><div class="modal-grid">${[1,2,3,4].map(i=>`<div class="field"><label>PERSONAJE ${i}</label><select class="field-input compare-select" data-index="${i}"><option value="">— Seleccionar —</option>${D.characters.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>`).join('')}</div><div class="modal-footer"><button class="btn primary" data-action="do-compare">Comparar expedientes</button></div><div id="compareResult" style="margin-top:14px"></div>`,'ANÁLISIS COMPARATIVO');}
  function doCompare(){const ids=$$('.compare-select').map(x=>x.value).filter(Boolean).slice(0,4);if(ids.length<2){toast('Selecciona al menos dos personajes');return;}const chars=ids.map(id=>D.characters.find(c=>c.id===id));$('#compareResult').innerHTML=`<div class="table-wrap"><table class="data-table"><thead><tr><th>PARÁMETRO</th>${chars.map(c=>`<th>${esc(c.name)}</th>`).join('')}</tr></thead><tbody><tr><td>Función</td>${chars.map(c=>`<td>${esc(c.role)}</td>`).join('')}</tr><tr><td>Estado de canon</td>${chars.map(c=>`<td>${esc(c.status)}</td>`).join('')}</tr><tr><td>Datos documentados</td>${chars.map(c=>`<td>${c.facts.length}</td>`).join('')}</tr><tr><td>Relaciones</td>${chars.map(c=>`<td>${c.relations.length}</td>`).join('')}</tr></tbody></table></div><p class="page-description" style="margin-top:8px">No se generan puntuaciones de poder. La comparación utiliza únicamente campos documentados.</p>`;}

  function refreshCloudUi(){const status=$('#cloudConnectionStatus'),admin=$('#cloudAdminStatus'),info=window.ArchiveCloud?.connectionInfo?.()||{state:window.ArchiveCloud?.isConfigured?.()?'configured':'not-configured'};if(status){if(window.ArchiveCloud?.isAdmin?.())status.textContent='CONECTADA · ADMINISTRADOR';else if(info.state==='connected')status.textContent='CONECTADA · LECTURA PÚBLICA';else if(info.state==='checking')status.textContent='VERIFICANDO CONEXIÓN…';else if(info.state==='error')status.textContent='ERROR DE CONEXIÓN';else if(info.state==='configured')status.textContent='CONFIGURADA · SIN VERIFICAR';else status.textContent='NO CONFIGURADA';}if(admin){if(window.ArchiveCloud?.isAdmin?.())admin.textContent='Sesión administradora activa: puedes editar y publicar capítulos, apartados, fichas universales y recursos.';else if(info.state==='error')admin.textContent=`No se pudo verificar la conexión: ${info.error||'Comprueba URL, clave y políticas.'}`;else admin.textContent='Sin sesión administradora. El contenido compartido se puede consultar; solo un usuario autorizado puede publicar.';}}
  let universalCloudSyncRunning=false;
  async function syncCloudPublic(){
    if(!window.ArchiveCloud?.isConfigured?.()||universalCloudSyncRunning)return;
    universalCloudSyncRunning=true;
    try{
      const [edits,sections]=await Promise.all([window.ArchiveCloud.fetchContentEdits(),window.ArchiveCloud.fetchSections()]);
      edits.forEach(row=>{const cloudEdit={title:row.title,status:row.status,paragraphs:row.paragraphs||[],isPublished:row.is_published!==false,updatedAt:row.updated_at||new Date().toISOString(),syncState:'synced'};const local=store.contentEdits[row.chapter_id];if(local?.syncState==='pending'&&Date.parse(cloudEdit.updatedAt)>Date.parse(local.updatedAt||0)){store.cloudConflicts[row.chapter_id]={local:JSON.parse(JSON.stringify(local)),remote:cloudEdit,detectedAt:new Date().toISOString()};}else if(!local||Date.parse(cloudEdit.updatedAt)>=Date.parse(local.updatedAt||0)){store.contentEdits[row.chapter_id]=cloudEdit;const chapter=D.docs.find(x=>x.id===row.chapter_id);if(chapter){chapter.title=cloudEdit.title||chapter.title;chapter.status=cloudEdit.status||chapter.status;}}});
      const galleryRows=sections.filter(row=>row.book_id===GALLERY_SECTION_BOOK_ID);
      const remoteGallery=galleryRows.map(row=>({id:row.id,key:String(row.chapter_id||''),title:row.title,content:row.content,status:row.status,position:row.position,updatedAt:row.updated_at,isPublished:row.is_published!==false,isDeleted:!!row.is_deleted,syncState:'synced'}));
      const galleryKeys=new Set(remoteGallery.map(row=>row.key));
      const pendingGallery=store.galleryRecords.filter(row=>row.syncState==='pending'&&!galleryKeys.has(row.key));
      store.galleryRecords=[...remoteGallery,...pendingGallery];
      const editorialSections=sections.filter(row=>row.book_id!==GALLERY_SECTION_BOOK_ID);
      const remoteSectionIds=new Set(editorialSections.map(row=>String(row.id)));
      // La caché de un visitante no debe mantener un apartado que ya fue retirado
      // de la publicación en otro dispositivo. Se conservan borradores locales pendientes.
      const retainedSections=store.customSections.filter(item=>isAdminSession()||item.syncState!=='synced'||remoteSectionIds.has(String(item.id)));
      const byId=new Map(retainedSections.map(x=>[x.id,x]));
      editorialSections.forEach(row=>{const item={id:row.id,bookId:row.book_id,chapterId:row.chapter_id,title:row.title,status:row.status,content:row.content,position:row.position,updatedAt:row.updated_at,isPublished:row.is_published!==false,isDeleted:!!row.is_deleted,syncState:'synced'};const old=byId.get(item.id);const remoteTime=Date.parse(item.updatedAt||0)||0;const localTime=Date.parse(old?.updatedAt||0)||0;if(old?.syncState==='pending'&&remoteTime>localTime&&(old.title!==item.title||old.content!==item.content||old.status!==item.status||old.isDeleted!==item.isDeleted)){old.remoteConflict=item;byId.set(item.id,old);}else if(!old||remoteTime>=localTime)byId.set(item.id,item);});
      store.customSections=[...byId.values()];
      let recordsReady=false;
      try{const rows=await window.ArchiveCloud.fetchRecords();window.ArchiveUniversal?.mergeRemoteRows?.(rows);recordsReady=true;}
      catch(err){console.warn('Los registros universales no se pudieron descargar. Comprueba migration_universal_editor.sql:',err);if(!window.__archiveUniversalMigrationNotice){window.__archiveUniversalMigrationNotice=true;toast('Falta la migración del editor universal','Ejecuta supabase/migration_universal_editor.sql una vez en SQL Editor.');}}
      try{await window.ArchiveKnowledge?.refreshRemote?.({refresh:false});}catch(err){console.warn('Las fuentes y relaciones V2 no se pudieron actualizar. Comprueba migration_v2_complete_ledger.sql:',err);}
      if(recordsReady&&!window.__archiveRealtimeSubscribed&&window.ArchiveCloud.subscribeRecords){try{window.__archiveRealtimeSubscribed=await window.ArchiveCloud.subscribeRecords();}catch(err){console.warn('Realtime no disponible; la actualización manual sigue funcionando.',err);}}
      window.ArchiveUniversal?.applyOverrides?.();
      // Las ediciones editoriales de capítulos se aplican después de reconstruir el índice base
      // para que la descarga de registros universales no restaure títulos/estados anteriores.
      applyChapterEditsForCurrentViewer();
      persist();INDEX=searchIndex();buildNavigation();renderPage();updateRightPanel();refreshCloudUi();
    }catch(err){toast('No se pudo actualizar desde la nube',err.message);}
    finally{universalCloudSyncRunning=false;}
  }
  async function publishLocalToCloud(){if(!window.ArchiveCloud?.isAdmin?.()){toast('Se requiere la cuenta administradora','Inicia sesión y verifica tu UUID en Supabase.');return;}try{const edits=Object.entries(store.contentEdits).filter(([id,edit])=>edit?.syncState!=='synced'&&!store.cloudConflicts[id]);let chapterCount=0;for(const [id,edit] of edits){await window.ArchiveCloud.saveContentEdit(id,edit);store.contentEdits[id]={...edit,syncState:'synced'};chapterCount++;}persist();let sectionCount=0;for(const item of store.customSections){if(item.remoteConflict||item.syncState==='synced')continue;if(item.syncState==='pending'||!item.syncState){await window.ArchiveCloud.saveSection(item);item.syncState='synced';sectionCount++;}}persist();const universalCount=await window.ArchiveUniversal?.publishPending?.()||0;const knowledgeSync=await window.ArchiveKnowledge?.publishPending?.().catch(err=>({published:0,failed:1,failures:[{message:err.message}]}))||{published:0,failed:0};const mediaCount=await window.ArchiveAssets?.publishLocalToCloud?.();toast('Sincronización completada',`${chapterCount} capítulos · ${sectionCount} apartados · ${universalCount} registros universales · ${knowledgeSync.published} fuentes/relaciones/expedientes V2 · ${mediaCount||0} recursos${knowledgeSync.failed?` · ${knowledgeSync.failed} pendientes` : ''}.`);await syncCloudPublic();}catch(err){toast('Publicación incompleta',err.message||'Comprueba permisos, migración universal y configuración.');}}
  function handleAction(action,el){
    const id=el.dataset.id;
    if(['cloud-logout','cloud-pull','cloud-publish'].includes(action)){if(action==='cloud-logout')window.ArchiveCloud?.signOut?.().then(()=>{refreshCloudUi();toast('Sesión cerrada');});if(action==='cloud-pull')syncCloudPublic();if(action==='cloud-publish')publishLocalToCloud();return;}
    const actionsWithOwnSound=new Set(['home','settings','open-terminal','profile','all-books','open-window','toggle-sound','test-sound','test-ambient','validate','close-modal','compare','do-compare']);
    if(!actionsWithOwnSound.has(action))sound('click');
    switch(action){
      case 'home':navigate('home');break;
      case 'history-back':navigateHistory(-1);break;
      case 'history-forward':navigateHistory(1);break;
      case 'refresh-storage':updateStorageHealth();break;
      case 'edit-chapter':openChapterEditor(id);break;
      case 'export-content-edits':makeBackup();break;
      case 'set-reading-mode':{
        const requested=el.dataset.mode;
        store.settings.readingMode=['compact','structured','continuous'].includes(requested)?requested:'compact';
        persist();applySettings();renderPage();
        toast('Presentación actualizada',store.settings.readingMode==='compact'?'Bloques compactos':store.settings.readingMode==='continuous'?'Texto continuo':'Apartados abiertos');
        break;
      }
      case 'editorial-open-all':
        $$('#pageContainer details.compact-editorial-block, #pageContainer details.compact-extra-block').forEach(block=>{block.open=true;});
        break;
      case 'editorial-close-all':
        $$('#pageContainer details.compact-editorial-block, #pageContainer details.compact-extra-block').forEach(block=>{block.open=false;});
        break;
      case 'research-mode':toggleResearchMode();break;
      case 'save-workspace':saveWorkspace();break;
      case 'restore-workspace':restoreWorkspace();break;
      case 'toggle-sidebar':if(window.innerWidth<760){document.body.classList.toggle('mobile-nav-open');}else{store.settings.sidebar=!store.settings.sidebar;persist();applySettings();}updateBarControls();break;
      case 'toggle-right':if(window.innerWidth<=1050){const open=!document.body.classList.contains('mobile-right-open');document.body.classList.toggle('mobile-right-open',open);store.settings.right=open;}else{store.settings.right=!store.settings.right;}persist();applySettings();if(window.innerWidth<=1050)document.body.classList.toggle('mobile-right-open',store.settings.right);updateBarControls();break;
      case 'toggle-topbar':store.settings.topbar=store.settings.topbar===false;persist();applySettings();break;
      case 'toggle-taskbar':store.settings.taskbar=store.settings.taskbar===false;persist();applySettings();break;
      case 'toggle-statusbar':store.settings.statusbar=store.settings.statusbar===false;persist();applySettings();break;
      case 'focus-search':$('#globalSearch')?.focus();$('#globalSearch')?.select();break;
      case 'toggle-sound':toggleSound();break;
      case 'settings':navigate('settings');break;
      case 'profile':openModal('Perfil local',`<div class="detail-grid"><div class="detail-cell"><label>IDENTIDAD</label><b>Investigador local</b></div><div class="detail-cell"><label>SESIÓN</label><b>Solo este dispositivo</b></div><div class="detail-cell"><label>DOCUMENTOS VISITADOS</label><b>${store.progress.visited.length}</b></div><div class="detail-cell"><label>FAVORITOS</label><b>${store.favorites.length}</b></div></div><p class="page-description" style="margin-top:12px">La identidad de consulta es local. La administración central utiliza una única cuenta propietaria de Supabase; los visitantes no necesitan iniciar sesión.</p>`,'USUARIO');break;
      case 'collapse-books':$$('.book-nav-item').forEach(x=>x.classList.toggle('expanded'));break;
      case 'all-books':openModal('Índice general de los diez libros',`<div class="doc-list">${D.books.map(b=>`<div class="doc-row" data-open-book="${b.id}"><div class="doc-icon">${String(b.number).padStart(2,'0')}</div><div class="doc-main"><strong>${esc(b.name)}</strong><small>${esc(b.subtitle)}</small></div><span class="status-pill">10 CAPÍTULOS</span></div>`).join('')}</div>`,'ENCICLOPEDIA');break;
      case 'open-terminal':navigate('terminal');break;
      case 'favorite-book':case 'favorite-chapter':case 'favorite-character':toggleFavorite(id);break;
      case 'export-book':case 'export-book-txt':case 'export-book-html':case 'export-book-print':{const b=D.books.find(x=>x.id===id);if(b)exportBook(b,action==='export-book-txt'?'txt':action==='export-book-html'?'html':action==='export-book-print'?'print':'md');break;}
      case 'export-chapter':case 'export-chapter-html':case 'export-chapter-print':case 'export-chapter-txt':{const c=D.docs.find(x=>x.id===id),b=D.books.find(x=>x.chapters.some(z=>z.id===id));if(c&&b){const md=chapterMarkdown(c,b);if(action==='export-chapter-html')exportHtmlDocument(c.id,md);else if(action==='export-chapter-print')printDocument(c.title,md);else if(action==='export-chapter-txt')exportFile(`${c.id}.txt`,md.replace(/^#{1,6} /gm,'').replace(/\*\*/g,''),'text/plain;charset=utf-8');else exportFile(`${c.id}.md`,md,'text/markdown;charset=utf-8');}break;}
      case 'mark-read':if(!store.progress.visited.includes(id))store.progress.visited.push(id);persist();toast('Capítulo marcado como consultado');renderPage();updateRightPanel();break;
      case 'save-notes':store.notes[id]=$('#chapterNotes')?.value||'';persist();toast('Notas guardadas','Solo en este dispositivo');break;
      case 'open-window':createWindow(el.dataset.title||'Documento',`<p>Ventana de trabajo del Archivo del Equilibrio.</p><p>Desde aquí puedes mantener el registro a la vista mientras continúas explorando otras secciones.</p><button class="btn" data-page="network">Abrir red de interconexiones ↗</button>`);break;
      case 'compare':openCompare();break;
      case 'test-sound':(async()=>{store.settings.sound=true;await ensureAudio();persist();sound('success');setTimeout(()=>sound('page'),220);if(page==='settings')renderPage();})();break;
      case 'test-ambient':(async()=>{store.settings.sound=true;store.settings.ambient=true;await ensureAudio();const custom=await window.ArchiveAssets?.startCustomAmbient?.();if(!custom)startAmbient();persist();sound('open');toast('Previsualización activa','Puedes detenerla con Música ambiental');if(page==='settings')renderPage();})();break;
      case 'reset-settings':store.settings={theme:'dark',density:'compact',motion:'full',performance:'balanced',sidebar:false,right:true,topbar:true,taskbar:true,statusbar:true,sound:false,ambient:false,master:.92,uiVolume:.94,musicVolume:.82,brightness:100,language:'es'};persist();applySettings();renderPage();toast('Preferencias restablecidas');break;
      case 'reset-lab':['positiveEnergy','negativeEnergy','kineticEnergy'].forEach((x,i)=>{const el=$('#'+x);if(el)el.value=[50,50,25][i];el?.dispatchEvent(new Event('input'));});break;
      case 'export-progress':exportFile('kyokkoshin-progreso.json',JSON.stringify(store.progress,null,2),'application/json');break;
      case 'backup':makeBackup();break;
      case 'restore':$('#restoreFile')?.click();break;
      case 'export-all-md':exportAllMarkdown();break;
      case 'export-sources':exportFile('kyokkoshin-referencias.json',JSON.stringify(store.sources,null,2),'application/json');break;
      case 'export-pdf':window.print();break;
      case 'export-html':{const content=$('#pageContainer').innerHTML;const html=`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AURION — Exportación</title><style>body{font:14px/1.7 system-ui,sans-serif;max-width:1000px;margin:40px auto;padding:0 24px;color:#20242b}h1,h2,h3{font-family:system-ui}p{color:#515b68}.panel,.article-body,.page-banner{border:1px solid #d4d9e0;border-radius:10px;padding:16px;margin:12px 0}.status-pill{font-size:11px;color:#555;border:1px solid #ddd;padding:3px 6px}</style></head><body><h1>AURION — ARCHIVO DEL EQUILIBRIO</h1>${content}</body></html>`;exportFile('kyokkoshin-exportacion.html',html,'text/html;charset=utf-8');break;}
      case 'do-compare':doCompare();break;
      case 'close-modal':closeModal();break;
    }
  }
  document.addEventListener('click', async e=>{
    const galleryEdit=e.target.closest('[data-gallery-edit]');
    if(galleryEdit){if(!isAdminSession()){toast('Acceso reservado','Inicia sesión como administradora para editar la galería.');return;}openGalleryEditor(galleryEdit.dataset.galleryEdit,galleryEdit.dataset.galleryTitle||'',galleryEdit.dataset.galleryDescription||'');return;}
    const galleryDelete=e.target.closest('[data-gallery-delete]');
    if(galleryDelete){if(!isAdminSession()){toast('Acceso reservado','Inicia sesión como administradora para eliminar imágenes.');return;}const key=galleryDelete.dataset.galleryDelete;if(!confirm('¿Quitar esta imagen de la galería? Podrás restaurarla desde la papelera.'))return;try{const data=galleryData(key);await saveGalleryRecord(key,data,true);renderPage();toast('Imagen retirada','Puedes restaurarla desde Imágenes eliminadas.');}catch(err){toast('No se pudo eliminar la imagen',err.message);}return;}
    const galleryRestore=e.target.closest('[data-gallery-restore]');
    if(galleryRestore){if(!isAdminSession()){toast('Acceso reservado','Inicia sesión como administradora para restaurar imágenes.');return;}try{const key=galleryRestore.dataset.galleryRestore;await saveGalleryRecord(key,galleryData(key),false);renderPage();toast('Imagen restaurada','Volvió a la galería.');}catch(err){toast('No se pudo restaurar la imagen',err.message);}return;}
    const remoteEdit=e.target.closest('[data-remote-edit]');
    if(remoteEdit){if(!isAdminSession()){toast('Acceso reservado','Inicia sesión como administradora para editar imágenes externas.');return;}openRemoteImageEditor(Number(remoteEdit.dataset.remoteEdit));return;}
    const addChapterParagraph=e.target.closest('[data-chapter-add-paragraph]');
    if(addChapterParagraph){const host=$('#chapterParagraphFields');if(host){const index=host.querySelectorAll('[data-edit-paragraph]').length;const field=document.createElement('div');field.className='field chapter-edit-field';field.innerHTML=`<label for="chapterEditParagraph${index}">PÁRRAFO ${String(index+1).padStart(2,'0')} · DESARROLLO COMPLEMENTARIO</label><textarea id="chapterEditParagraph${index}" class="field-area" data-edit-paragraph="${index}" rows="4" spellcheck="true"></textarea>`;host.append(field);field.querySelector('textarea')?.focus();}return;}
    const sectionEdit=e.target.closest('[data-section-edit]');
    if(sectionEdit){if(!isAdminSession()){toast('Acceso reservado','Solo la cuenta propietaria puede modificar la enciclopedia.');return;}const item=store.customSections.find(x=>x.id===sectionEdit.dataset.sectionEdit);if(!item)return;$('#customSectionId').value=item.id;$('#customSectionBook').value=item.bookId;$('#customSectionChapter').value=item.chapterId||'';$('#customSectionTitle').value=item.title;$('#customSectionStatus').value=item.status;$('#customSectionContent').value=item.content;$('#customSectionPublished').checked=item.isPublished===true;$('#newSectionForm button[type=submit]').textContent='Guardar cambios del apartado';$('#customSectionTitle').focus();toast('Editando apartado',item.title);return;}
    const sectionConflict=e.target.closest('[data-section-conflict]');if(sectionConflict){if(!isAdminSession()){toast('Acceso reservado','Solo la cuenta propietaria puede resolver cambios.');return;}const item=store.customSections.find(x=>x.id===sectionConflict.dataset.sectionConflict);if(!item?.remoteConflict)return;const choice=sectionConflict.dataset.choice;if(choice==='remote'){const remote=item.remoteConflict;Object.assign(item,remote);delete item.remoteConflict;}else{delete item.remoteConflict;item.updatedAt=new Date().toISOString();item.syncState='pending';}persist();if(choice==='local'&&window.ArchiveCloud?.isAdmin?.())try{await window.ArchiveCloud.saveSection(item);item.syncState='synced';persist();}catch(err){toast('Se conservó la versión local',err.message);}renderPage();toast('Conflicto resuelto',choice==='remote'?'Se conservó la versión de la nube.':'Se conservará la versión local.');return;}
    const sectionArchive=e.target.closest('[data-section-archive]');
    if(sectionArchive){if(!isAdminSession()){toast('Acceso reservado','Solo la cuenta propietaria puede archivar apartados.');return;}const item=store.customSections.find(x=>x.id===sectionArchive.dataset.sectionArchive);if(!item)return;if(!confirm(`¿Enviar «${item.title}» a la papelera?`))return;item.previousIsPublished=item.isPublished===true;item.isDeleted=true;item.isPublished=false;item.updatedAt=new Date().toISOString();item.syncState='pending';persist();if(window.ArchiveCloud?.isAdmin?.())try{await window.ArchiveCloud.saveSection(item);item.syncState='synced';persist();}catch(err){toast('Archivado localmente',err.message);}renderPage();toast('Apartado archivado','Puedes restaurarlo desde la papelera.');return;}
    const sectionRestore=e.target.closest('[data-section-restore]');
    if(sectionRestore){if(!isAdminSession()){toast('Acceso reservado','Solo la cuenta propietaria puede restaurar apartados.');return;}const item=store.customSections.find(x=>x.id===sectionRestore.dataset.sectionRestore);if(!item)return;item.isDeleted=false;item.isPublished=true;delete item.previousIsPublished;item.updatedAt=new Date().toISOString();item.syncState='pending';persist();if(window.ArchiveCloud?.isAdmin?.())try{await window.ArchiveCloud.saveSection(item);item.syncState='synced';persist();}catch(err){toast('Restaurado localmente',err.message);}renderPage();toast('Apartado restaurado','Se ha recuperado de la papelera.');return;}
    const action=e.target.closest('[data-action]');
    if(action){handleAction(action.dataset.action,action);return;}
    const winAction=e.target.closest('[data-window-act]');
    if(winAction){const win=winAction.closest('.floating-window'),act=winAction.dataset.windowAct;if(act==='close')win.remove();if(act==='minimize')win.classList.toggle('minimized');if(act==='maximize')win.classList.toggle('maximized');sound(act==='close'?'close':act==='minimize'?'minimize':act==='maximize'?'maximize':'click');return;}
    const searchHit=e.target.closest('[data-search-index]');if(searchHit){const item=currentSearchItems[Number(searchHit.dataset.searchIndex)];$('#searchResults').hidden=true;$('#globalSearch').value='';if(item)navigate(item.target);return;}
    const chapter=e.target.closest('[data-open-chapter],[data-chapter]');if(chapter){navigate(`chapter:${chapter.dataset.openChapter||chapter.dataset.chapter}`);return;}
    const book=e.target.closest('[data-open-book],[data-book]');if(book){const id=book.dataset.openBook||book.dataset.book;if(book.dataset.book){const parent=$(`[data-book-item="${id}"]`);parent?.classList.toggle('expanded');}navigate(`book:${id}`);return;}
    const char=e.target.closest('[data-character-card]');if(char){navigate(`character:${char.dataset.characterCard}`);return;}
    const charName=e.target.closest('[data-character-name]');if(charName){const n=charName.dataset.characterName.toLowerCase();const c=D.characters.find(x=>x.name.toLowerCase().includes(n)||n.includes(x.name.toLowerCase()));if(c)navigate(`character:${c.id}`);else toast('Expediente no localizado',charName.dataset.characterName);return;}
    const pageButton=e.target.closest('[data-page]');if(pageButton){if(pageButton.dataset.page==='assets'&&pageButton.dataset.target)localStorage.setItem('archive-upload-target',pageButton.dataset.target);navigate(pageButton.dataset.page);return;}
    const atlas=e.target.closest('[data-atlas]');if(atlas){sound('open');openModal(atlas.dataset.atlas,`<p class="page-description">Registro de nivel cosmológico: <strong>${esc(atlas.dataset.atlas)}</strong>.</p><p style="font-size:10px;line-height:1.8;color:var(--soft)">Este nivel forma parte de la jerarquía universal del Archivo. Su ficha detallada se ampliará con definiciones, relaciones, ilustraciones científicas y referencias del canon.</p><div class="note-box"><p>La posición y las órbitas del atlas son esquemáticas; no representan escalas físicas confirmadas.</p></div>`,'ATLAS COSMOLÓGICO');return;}
    const weapon=e.target.closest('[data-weapon]');if(weapon){sound('open');const key=weapon.dataset.weapon;const rows=window.ArchiveUniversal?.displayItems?.('weapon')||[];const record=rows.find(r=>String(r.source_id||r.title||r.name)===String(key)||String(r.title||r.name)===String(key));const payload=record?.payload||{};const title=record?.title||record?.name||key;const image=payload.image||record?.image||'';const field=(label,value)=>`<div class="detail-cell"><label>${label}</label><b>${esc(value||'PENDIENTE DE DOCUMENTACIÓN')}</b></div>`;const format=value=>Array.isArray(value)?value.join(' · '):typeof value==='object'&&value!==null?JSON.stringify(value):String(value||'');const visual=image?`<figure class="weapon-modal-art"><img src="${esc(image)}" alt="Diseño de ${esc(title)}" data-image-title="${esc(title)}"><button class="image-expand-button" type="button" data-image-expand aria-label="Ampliar imagen de ${esc(title)}">⤢ Ampliar imagen</button></figure>`:'';const intro=record?.content||payload.description||'La ficha conserva los datos confirmados y señala como pendientes los detalles todavía no establecidos.';openModal(title,`${visual}<p class="page-description">${esc(intro)}</p><div class="detail-grid">${field('HISTORIA / PROCEDENCIA',payload.history)}${field('DISEÑO',payload.design||'Ilustración de referencia disponible')}${field('FUNCIONAMIENTO',payload.function)}${field('CAPACIDADES',format(payload.capabilities))}${field('LIMITACIONES',format(payload.limitations))}${field('USUARIO / RELACIÓN',payload.user)}</div><p class="field-help">Los campos sin documentación permanecen pendientes; la ilustración representa el diseño visual de referencia y no añade propiedades canónicas por sí sola.</p>`,'ARSENAL · FICHA TÉCNICA');return;}
    const power=e.target.closest('[data-power]');if(power){sound('open');const p=D.powers[Number(power.dataset.power)];openModal(p.name,`<p style="font-size:10px;line-height:1.8;color:var(--soft)">${esc(p.detail)}</p><div class="detail-grid"><div class="detail-cell"><label>CLASIFICACIÓN</label><b>${esc(p.type)}</b></div><div class="detail-cell"><label>ESTADO</label><b>${esc(p.status)}</b></div><div class="detail-cell"><label>REQUISITOS</label><b>Pendiente de documentación completa</b></div><div class="detail-cell"><label>LIMITACIONES</label><b>Registrar cuando estén confirmadas</b></div></div>`,'FICHA TÉCNICA');return;}
    const battle=e.target.closest('[data-battle]');if(battle){sound('open');if(battle.dataset.battle==='new'){openModal('Nuevo expediente de enfrentamiento',`<form id="battleDraftForm"><div class="field"><label>TÍTULO</label><input id="battleTitle" class="field-input" required></div><div class="field" style="margin-top:9px"><label>PARTICIPANTES Y CONTEXTO</label><textarea id="battleBody" class="field-area" required></textarea></div><button class="btn primary" style="margin-top:12px" type="submit">Guardar borrador local</button></form>`,'EDITOR DE COMBATE');}else{openModal('Kyokkōshin vs. Oblivion',`<p style="font-size:10px;line-height:1.8;color:var(--soft)">Conflicto central en la trayectoria de Kyokkōshin. El registro previo establece que el enfrentamiento tuvo consecuencias irreversibles y que Oblivion forma parte del desenlace.</p><div class="detail-grid"><div class="detail-cell"><label>PARTICIPANTES</label><b>Kyokkōshin · Oblivion</b></div><div class="detail-cell"><label>ESTADO</label><b>Expediente principal en desarrollo</b></div></div><p class="page-description" style="margin-top:12px">La reconstrucción completa debe integrar fases, técnicas, condiciones, estrategias y consecuencias, respetando las respuestas canónicas.</p><button class="btn" data-open-chapter="b4-c9">Consultar capítulo relacionado ↗</button>`,'EXPEDIENTE DE COMBATE');}return;}
    const department=e.target.closest('[data-department]');if(department){sound('open');openModal(department.dataset.department,`<p style="font-size:10px;line-height:1.8;color:var(--soft)">Área propuesta para organizar la documentación institucional de la Alianza. Su denominación funcional es una clasificación editorial de la web; no presupone un departamento narrativo confirmado.</p><div class="note-box"><p>Los responsables, jerarquías, objetivos y miembros se incorporarán únicamente cuando estén definidos en el canon.</p></div>`,'SISTEMA INSTITUCIONAL');return;}
    const classified=e.target.closest('[data-classified]');if(classified){sound('open');const data=[['AE-001','Origen del Fragmento','Alfa'],['AE-014','Anomalías dimensionales','Beta'],['AE-027','Registro de Oblivion','Sigma'],['AE-039','Protocolo SINGULARIDAD','Omega'],['AE-052','Expedientes de Kinko','Alfa'],['AE-061','Reconstrucción del desenlace','Sigma']][Number(classified.dataset.classified)];openModal(data[0]+' · '+data[1],`<div class="callout"><strong>CLASIFICACIÓN NARRATIVA: ${data[2]}</strong><p>Este sello forma parte de la interfaz ficticia de la Alianza y no constituye una medida real de seguridad.</p></div><p style="font-size:10px;line-height:1.8;color:var(--soft);margin-top:14px">El cuerpo del expediente todavía no está completo. El índice reserva este espacio para integrar documentos, reconstrucciones y referencias verificables.</p>`,'ARCHIVO RESTRINGIDO');return;}
    const media=e.target.closest('[data-media]');if(media){sound('open');openModal(media.dataset.media,`<p style="font-size:10px;line-height:1.8;color:var(--soft)">Espacio de biblioteca preparado para incorporar recursos visuales y multimedia.</p><div class="note-box"><p>Al añadir material, incluye autor, procedencia, licencia y créditos. Esta versión no incorpora ilustraciones externas sin procedencia validada.</p></div>`,'BIBLIOTECA MULTIMEDIA');return;}
    const fav=e.target.closest('[data-favorite-open]');if(fav){const id=fav.dataset.favoriteOpen;if(id.startsWith('book-'))navigate(`book:${id}`);else if(id.startsWith('b'))navigate(`chapter:${id}`);else if(D.characters.some(x=>x.id===id))navigate(`character:${id}`);return;}
    const chapterConflict=e.target.closest('[data-chapter-conflict]');if(chapterConflict){resolveChapterConflict(chapterConflict.dataset.chapterConflict,chapterConflict.dataset.choice);return;}
    const searchTarget=e.target.closest('[data-search-target]');if(searchTarget){navigate(searchTarget.dataset.searchTarget);return;}
    const remoteDelete=e.target.closest('[data-remote-delete]');if(remoteDelete){if(!isAdminSession()){toast('Acceso reservado','Inicia sesión como administradora para eliminar imágenes externas.');return;}const index=Number(remoteDelete.dataset.remoteDelete);if(Number.isInteger(index)&&index>=0){const item=store.remoteImages[index];if(!confirm(`¿Quitar «${item?.title||'esta imagen'}» de la galería de este dispositivo? No se borrará el archivo de su sitio de origen.`))return;store.remoteImages.splice(index,1);persist();renderPage();toast('Enlace retirado de la galería');}return;}
    const sourceDelete=e.target.closest('[data-source-delete]');if(sourceDelete){if(!isAdminSession()){toast('Acceso reservado','Solo la cuenta propietaria puede modificar referencias.');return;}store.sources.splice(Number(sourceDelete.dataset.sourceDelete),1);persist();renderPage();toast('Referencia eliminada');return;}
    const migrateSource=e.target.closest('[data-migrate-source]');if(migrateSource){if(!isAdminSession()){toast('Acceso reservado','Solo la cuenta propietaria puede migrar referencias.');return;}const i=Number(migrateSource.dataset.migrateSource),old=store.sources[i];if(old){try{await window.ArchiveUniversal?.createRecord?.('bibliography',{title:old.title,content:old.note||'',status:'Pendiente',is_published:false,payload:{author:old.creator||'',creator:old.creator||'',kind:old.kind||'Documento',url:old.url||'',license:old.license||'',date:old.date||new Date().toISOString()}});store.sources.splice(i,1);persist();renderPage();toast('Referencia migrada','Ahora es editable y puede sincronizarse con Supabase.');}catch(err){toast('No se pudo migrar',err.message);}}return;}
    const remove=e.target.closest('[data-remove-favorite]');if(remove){store.favorites=store.favorites.filter(x=>x!==remove.dataset.removeFavorite);persist();renderPage();toast('Favorito eliminado');return;}
    const draft=e.target.closest('[data-draft-view]');if(draft){sound('open');const d=store.drafts[Number(draft.dataset.draftView)];if(d)openModal(d.title,`<p class="page-description">${esc(d.category)} · ${esc(d.status)}</p><p style="white-space:pre-wrap;font-size:10px;line-height:1.8;color:var(--soft)">${esc(d.content)}</p>`,'BORRADOR');return;}
    const draftDel=e.target.closest('[data-draft-delete]');if(draftDel){store.drafts.splice(Number(draftDel.dataset.draftDelete),1);persist();renderPage();toast('Borrador eliminado');return;}
    const toggle=e.target.closest('[data-setting-toggle]');if(toggle){const key=toggle.dataset.settingToggle;if(key==='sound')await toggleSound();else if(key==='ambient')await toggleAmbient();else if(key==='right'){store.settings.right=!store.settings.right;persist();applySettings();renderPage();updateBarControls();}else if(key==='sidebar'){store.settings.sidebar=!store.settings.sidebar;persist();applySettings();renderPage();updateBarControls();}else if(key==='reducedMotion'){store.settings.motion=store.settings.motion==='reduced'?'full':'reduced';persist();applySettings();renderPage();}return;}
    const scroll=e.target.closest('[data-scroll]');if(scroll){const target=scroll.dataset.scroll;if(target==='#')$('#mainContent').scrollTo({top:0,behavior:'smooth'});else $(target)?.scrollIntoView({behavior:'smooth',block:'start'});return;}
    if(!e.target.closest('#globalSearch')&&!e.target.closest('#searchResults'))$('#searchResults').hidden=true;
  });

  document.addEventListener('input',e=>{
    const t=e.target;
    if(t.id==='globalSearch')doSearch(t.value);
    if(t.id==='advancedQuery')updateAdvancedResults();
    if(t.id==='characterFilter'||t.id==='characterStatus'){const q=$('#characterFilter')?.value.toLowerCase()||'',s=$('#characterStatus')?.value||'all';$$('[data-character-card]').forEach(card=>{const ok=card.dataset.search.includes(q)&& (s==='all'||card.querySelector('.status-pill')?.textContent===s);card.style.display=ok?'':'none';});}
    if(t.id==='powerFilter'||t.id==='powerStatus'){const q=$('#powerFilter')?.value.toLowerCase()||'',s=$('#powerStatus')?.value||'all';$$('#powerRows tr').forEach(row=>{const ok=row.dataset.search.includes(q)&&(s==='all'||row.textContent.includes(s));row.style.display=ok?'':'none';});}
    if(['positiveEnergy','negativeEnergy','kineticEnergy'].includes(t.id)){
      const p=Number($('#positiveEnergy').value),n=Number($('#negativeEnergy').value),k=Number($('#kineticEnergy').value);$('#positiveValue').textContent=p+'%';$('#negativeValue').textContent=n+'%';$('#kineticValue').textContent=k+'%';const delta=Math.abs(p-n);$('#labResult').textContent=delta<8?'Balance experimental: parámetros simétricos. El resultado es una visualización, no una medición canónica.':`Balance experimental: diferencia de polaridad de ${delta} puntos. El parámetro cinético está en ${k}%.`;$('#labCore').style.transform=`rotate(${(p-n)*.25}deg) scale(${1+k/250})`;$('#labCore').style.boxShadow=`0 0 ${22+k/2}px rgba(195,214,238,${.08+k/500})`;
    }
    if(t.id==='brightnessSetting'){store.settings.brightness=Number(t.value);$('#brightnessValue').textContent=t.value+'%';applySettings();persist();}
    if(t.id==='masterVolume'||t.id==='uiVolume'||t.id==='musicVolume'){
      const key={masterVolume:'master',uiVolume:'uiVolume',musicVolume:'musicVolume'}[t.id];store.settings[key]=Number(t.value)/100;const label={masterVolume:'masterVal',uiVolume:'uiVal',musicVolume:'musicVal'}[t.id];$('#'+label).textContent=t.value+'%';if(masterGain&&key==='master')masterGain.gain.setTargetAtTime(store.settings.master,audioContext.currentTime,.05);if(key==='musicVolume'&&ambientNodes.length){const g=ambientNodes.find(n=>n instanceof GainNode);if(g)g.gain.setTargetAtTime(store.settings.musicVolume*.68,audioContext.currentTime,.25);}if(key==='musicVolume'||key==='master')window.ArchiveAssets?.setMusicVolume?.(store.settings.musicVolume);persist();
    }
  });
  document.addEventListener('change',e=>{
    const t=e.target;
    const map={themeSetting:'theme',densitySetting:'density',motionSetting:'motion',performanceSetting:'performance'};
    if(map[t.id]){store.settings[map[t.id]]=t.value;persist();applySettings();toast('Preferencia actualizada',t.value);renderPage();}
    if(['advancedType','advancedBook','advancedStatus'].includes(t.id))updateAdvancedResults();
  });
  document.addEventListener('submit',async e=>{
    if(e.target.id==='galleryEditForm'){
      e.preventDefault();if(!isAdminSession()){toast('Acceso reservado','Inicia sesión como administradora para guardar la galería.');return;}
      const form=e.target,key=form.dataset.galleryKey,old=galleryData(key),title=$('#galleryEditTitle',form).value.trim(),description=$('#galleryEditDescription',form).value.trim(),file=$('#galleryEditFile',form)?.files?.[0];
      if(!title){toast('Falta el título','Escribe un título para la imagen.');return;}
      if(file&&(!file.type.startsWith('image/')||file.size>15*1024*1024)){toast('Imagen no válida','Usa una imagen de máximo 15 MB.');return;}
      let uploaded=null;
      try{
        if(file){uploaded=await window.ArchiveCloud.uploadMedia(file,{title,category:'Galería AURION',description:`AURION_GALLERY_SLOT:${key}`,creator:'Archivo del Equilibrio',license:'Recurso gestionado por la administración',target:'global'});}
        const next={...old,title,description,imageUrl:uploaded?.public_url||old.imageUrl||'',replacementId:uploaded?.id||old.replacementId||'',hidden:false};
        await saveGalleryRecord(key,next,false);
        if(uploaded&&old.replacementId&&old.replacementId!==uploaded.id){try{await window.ArchiveCloud.archiveMedia(old.replacementId);}catch(archiveError){console.warn('La imagen anterior no se pudo archivar; la nueva ya está publicada.',archiveError);}}
        closeModal();renderPage();toast('Imagen actualizada','Los cambios se guardaron para los visitantes.');
      }catch(err){if(uploaded)try{await window.ArchiveCloud.archiveMedia(uploaded.id);}catch(cleanupError){console.warn('No se pudo retirar la carga incompleta.',cleanupError);}toast('No se pudo actualizar la imagen',err.message||'Comprueba la conexión con Supabase.');}
      return;
    }
    if(e.target.id==='remoteImageEditForm'){
      e.preventDefault();if(!isAdminSession()){toast('Acceso reservado','Inicia sesión como administradora para editar imágenes externas.');return;}
      const form=e.target,index=Number(form.dataset.remoteIndex),item=store.remoteImages[index];if(!item)return;
      const f=new FormData(form),url=String(f.get('url')||'').trim(),source=String(f.get('source')||'').trim();
      try{const u=new URL(url),p=new URL(source);if(u.protocol!=='https:'||p.protocol!=='https:')throw new Error();}catch{toast('Enlace no válido','Usa direcciones HTTPS para la imagen y su página de origen.');return;}
      store.remoteImages[index]={...item,title:String(f.get('title')||'').trim(),category:String(f.get('category')||''),url,source,creator:String(f.get('creator')||'').trim(),license:String(f.get('license')||'').trim()};persist();closeModal();renderPage();toast('Imagen externa actualizada','Se guardaron sus datos y enlaces.');return;
    }
    if(e.target.id==='chapterQuickEditForm'){e.preventDefault();const id=$('#editorChapterSelect')?.value;if(id)openChapterEditor(id);else toast('Selecciona un capítulo');return;}
    if(e.target.id==='chapterContentForm'){e.preventDefault();if(!isAdminSession()){toast('Sesión administrativa requerida','Vuelve a iniciar sesión antes de guardar el capítulo.');return;}const id=e.target.dataset.id,c=D.docs.find(x=>x.id===id);if(!c)return;const title=$('#chapterEditTitle').value.trim();if(!title){toast('El título no puede quedar vacío');return;}const paragraphs=$$('#chapterContentForm [data-edit-paragraph]').map(x=>x.value.trim());const status=$('#chapterEditStatus').value;const edit={title,status,paragraphs,isPublished:true,updatedAt:new Date().toISOString(),syncState:'pending'};store.contentEdits[id]=edit;delete store.cloudConflicts[id];c.title=title;c.status=status;persist();INDEX=searchIndex();buildNavigation();closeModal();renderPage();updateRightPanel();toast('Capítulo actualizado','Guardado localmente');if(window.ArchiveCloud?.isAdmin?.())window.ArchiveCloud.saveContentEdit(id,edit).then(()=>{store.contentEdits[id]={...edit,syncState:'synced'};persist();toast('Capítulo sincronizado','La versión quedó publicada para visitantes sin necesidad de iniciar sesión.');}).catch(err=>toast('No se pudo sincronizar',err.message));return;}
    if(e.target.id==='terminalForm'){e.preventDefault();const input=$('#terminalInput'),cmd=input.value;input.value='';runTerminal(cmd);return;}
    if(e.target.id==='remoteImageForm'){e.preventDefault();const title=$('#remoteImageTitle').value.trim(),url=$('#remoteImageUrl').value.trim(),source=$('#remoteImageSource').value.trim(),creator=$('#remoteImageCreator').value.trim(),license=$('#remoteImageLicense').value.trim();let parsed,sourceParsed;try{parsed=new URL(url);sourceParsed=new URL(source);if(parsed.protocol!=='https:'||sourceParsed.protocol!=='https:')throw new Error();}catch{toast('Enlace no válido','Usa una URL HTTPS directa para la imagen y otra HTTPS para la página de origen.');return;}store.remoteImages.unshift({title,url,source,creator,license,category:$('#remoteImageCategory').value,date:new Date().toISOString()});persist();renderPage();toast('Imagen externa añadida','Solo se guardó el enlace y su ficha de procedencia.');return;}
    if(e.target.id==='sourceForm'){e.preventDefault();if(!isAdminSession()){toast('Acceso reservado','Solo la cuenta propietaria puede añadir referencias compartidas.');return;}const url=$('#sourceUrl').value.trim();if(url){try{const parsed=new URL(url);if(!['http:','https:'].includes(parsed.protocol))throw new Error();}catch{toast('URL no válida','Usa una dirección http o https.');return;}}const item={title:$('#sourceTitle').value.trim(),creator:$('#sourceCreator').value.trim()||'Procedencia no especificada',kind:$('#sourceKind').value,url,note:$('#sourceNote').value.trim(),date:new Date().toISOString()};try{await window.ArchiveUniversal?.createRecord?.('bibliography',{title:item.title,content:item.note,status:'Pendiente',is_published:false,payload:{author:item.creator,creator:item.creator,kind:item.kind,url:item.url,year:'',publisher:'',license:'',date:item.date}});renderPage();toast('Referencia incorporada','Guardada en el registro universal; se sincroniza si tu sesión administradora está activa.');}catch(err){toast('No se pudo guardar la referencia',err.message);}return;}
    if(e.target.id==='cloudConfigForm'){e.preventDefault();try{await window.ArchiveCloud.configure({url:$('#cloudProjectUrl').value.trim(),anonKey:$('#cloudAnonKey').value.trim()});const ok=await window.ArchiveCloud.initialize();refreshCloudUi();toast(ok?'Conexión Supabase guardada':'No se pudo conectar','Comprueba la URL, la clave pública y tu conexión.');if(ok)await syncCloudPublic();}catch(err){refreshCloudUi();toast('Error de conexión',err.message);}return;}
    if(e.target.id==='cloudLoginForm'){e.preventDefault();try{await window.ArchiveCloud.signIn($('#cloudAdminEmail').value.trim(),$('#cloudAdminPassword').value);$('#cloudAdminPassword').value='';refreshCloudUi();toast('Sesión iniciada','Cuenta administradora verificada.');await syncCloudPublic();}catch(err){toast('No se pudo iniciar sesión',err.message);}return;}
    if(e.target.id==='newSectionForm'){e.preventDefault();if(!isAdminSession()){toast('Acceso reservado','Solo la cuenta propietaria puede modificar la enciclopedia.');return;}const chapterId=$('#customSectionChapter').value||null,bookId=chapterId?D.books.find(b=>b.chapters.some(c=>c.id===chapterId))?.id:$('#customSectionBook').value;const existingId=$('#customSectionId').value;const old=existingId?store.customSections.find(x=>x.id===existingId):null;const item={...(old||{}),id:existingId||window.crypto?.randomUUID?.()||`section-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,bookId,chapterId,title:$('#customSectionTitle').value.trim(),status:$('#customSectionStatus').value,content:$('#customSectionContent').value.trim(),position:old?.position??store.customSections.filter(x=>x.bookId===bookId&&x.chapterId===chapterId&&!x.isDeleted).length,updatedAt:new Date().toISOString(),isDeleted:false,isPublished:true,syncState:'pending'};if(old)Object.assign(old,item);else store.customSections.push(item);persist();renderPage();toast(old?'Apartado actualizado':'Apartado creado','Guardado en este dispositivo');if(window.ArchiveCloud?.isAdmin?.())window.ArchiveCloud.saveSection(item).then(()=>{item.syncState='synced';persist();toast('Apartado sincronizado','El apartado ya está publicado para visitantes sin necesidad de iniciar sesión.');}).catch(err=>toast('No se pudo publicar',err.message));return;}
    if(e.target.id==='draftForm'){e.preventDefault();const item={title:$('#draftTitle').value.trim(),category:$('#draftCategory').value,status:$('#draftStatus').value,content:$('#draftContent').value.trim(),date:new Date().toISOString()};store.drafts.unshift(item);persist();renderPage();toast('Borrador guardado','Almacenamiento local');return;}
    if(e.target.id==='battleDraftForm'){e.preventDefault();store.drafts.unshift({title:$('#battleTitle').value.trim(),category:'Enfrentamientos',status:'Pendiente',content:$('#battleBody').value.trim(),date:new Date().toISOString()});persist();closeModal();toast('Expediente guardado como borrador');return;}
  });
  document.getElementById('restoreFile').addEventListener('change',async e=>{
    const file=e.target.files?.[0];if(!file)return;
    try{
      if(file.size>100*1024*1024)throw new Error('El respaldo supera el límite de 100 MB para esta importación.');
      if(!window.confirm('Restaurar este respaldo reemplazará las preferencias, borradores y datos locales incluidos. ¿Has guardado una copia del estado actual y deseas continuar?'))return;
      const data=JSON.parse(await file.text());if(!isRecord(data)||data.format!=='kyokkoshin-archive-backup')throw new Error('Formato no reconocido. Selecciona un respaldo JSON exportado desde AURION.');
      // Valida la forma de cada grupo antes de modificar el estado activo.
      const arrayKeys=['favorites','recent','drafts','sources','remoteImages','workspace','history','customSections','galleryRecords'];
      const objectKeys=['progress','notes','contentEdits','cloudConflicts'];
      if(data.settings!==undefined&&!isRecord(data.settings))throw new Error('El grupo de preferencias del respaldo no tiene un formato válido.');
      for(const key of arrayKeys)if(data[key]!==undefined&&!Array.isArray(data[key]))throw new Error(`El grupo «${key}» no tiene un formato válido.`);
      for(const key of objectKeys)if(data[key]!==undefined&&!isRecord(data[key]))throw new Error(`El grupo «${key}» no tiene un formato válido.`);
      if(data.universalRecords!==undefined&&!Array.isArray(data.universalRecords))throw new Error('El índice de registros universales no es válido.');
      if(data.localWorkspaces!==undefined&&!isRecord(data.localWorkspaces))throw new Error('Los espacios de trabajo locales no tienen un formato válido.');
      if(data.settings!==undefined)store.settings={...DEFAULT_SETTINGS,...data.settings};
      ['progress','notes','contentEdits','cloudConflicts'].forEach(k=>{if(data[k]!==undefined)store[k]=data[k];});
      ['favorites','recent','drafts','sources','remoteImages','workspace','history','customSections','galleryRecords'].forEach(k=>{if(data[k]!==undefined)store[k]=data[k];});
      if(Array.isArray(data.universalRecords)){localStorage.setItem('archive-universal-records-v1',JSON.stringify(data.universalRecords));window.ArchiveUniversal?.mergeRemoteRows?.(data.universalRecords);}
      if(Array.isArray(data.universalRevisions))localStorage.setItem('archive-universal-revisions-v1',JSON.stringify(data.universalRevisions));
      if(data.v2Workspace&&typeof data.v2Workspace==='object')localStorage.setItem('archive-v2-workspace-v1',JSON.stringify(data.v2Workspace));
      if(data.knowledgeWorkspace&&typeof data.knowledgeWorkspace==='object')localStorage.setItem('archive-knowledge-workspace-v2',JSON.stringify(data.knowledgeWorkspace));
      if(Array.isArray(data.editorialAssistantDrafts))localStorage.setItem('kyokkoshin-editorial-assistant-drafts-v1',JSON.stringify(data.editorialAssistantDrafts));
      const workspaceCount=restoreLocalWorkspaceData(data.localWorkspaces);
      persist();applyChapterEditsForCurrentViewer();INDEX=searchIndex();buildNavigation();applySettings();renderPage();updateRightPanel();
      toast('Respaldo restaurado',`${workspaceCount} espacios de trabajo adicionales recuperados. AURION se reiniciará para recargar todos los módulos.`);
      setTimeout(()=>location.reload(),900);
    }catch(err){toast('No se pudo restaurar el archivo',err.message||'Comprueba el archivo y el espacio disponible.');}
    finally{e.target.value='';}
  });
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#globalSearch').focus();$('#globalSearch').select();}
    if((e.ctrlKey||e.metaKey)&&e.key==='/'){e.preventDefault();navigate('terminal');setTimeout(()=>$('#devCommandInput')?.focus(),100);}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='b'){e.preventDefault();handleAction('toggle-sidebar',{dataset:{}});}
    if((e.ctrlKey||e.metaKey)&&e.key==='\\'){e.preventDefault();handleAction('toggle-right',{dataset:{}});}
    if(e.key==='Escape'){if(!$('#modalBackdrop').hidden)closeModal();$('#searchResults').hidden=true;document.body.classList.remove('mobile-nav-open','mobile-right-open');if(window.innerWidth<=1050){store.settings.right=false;persist();applySettings();updateBarControls();}}
    if((e.key==='Enter'||e.key===' ') && e.target.closest('[data-open-chapter],[data-character-card],[data-character-name],[data-favorite-open],[data-search-target]')){e.preventDefault();e.target.closest('[data-open-chapter],[data-character-card],[data-character-name],[data-favorite-open],[data-search-target]').click();}
    if(e.altKey&&e.key==='ArrowLeft'&&!e.target.closest('input,textarea,[contenteditable="true"]')){e.preventDefault();navigateHistory(-1);}
    if(e.altKey&&e.key==='ArrowRight'&&!e.target.closest('input,textarea,[contenteditable="true"]')){e.preventDefault();navigateHistory(1);}
  });
  document.addEventListener('click',e=>{if(!store.settings.sound)return;const target=e.target.closest('button,a,input,select,textarea,[role="button"],.doc-row,.character-card');if(!target)return;if(target.matches('[data-page],[data-open-book],[data-book],[data-open-chapter],[data-chapter],[data-character-card],[data-character-name],[data-search-index],[data-search-target],[data-action],[data-right-tab],[data-window-act],[data-atlas],[data-weapon],[data-power],[data-battle],[data-department],[data-classified],[data-media],[data-draft-view]'))return;sound('click');});
  document.addEventListener('fullscreenchange',()=>document.body.classList.toggle('research-mode',!!document.fullscreenElement));
  $('#rightPanel').addEventListener('click',e=>{const tab=e.target.closest('[data-right-tab]');if(!tab)return;rightTab=tab.dataset.rightTab;$$('.right-tab').forEach(x=>x.classList.toggle('active',x===tab));updateRightPanel();sound('tab');});
  $('#modalBackdrop').addEventListener('click',e=>{if(e.target===$('#modalBackdrop'))closeModal();});
  $('#globalSearch').addEventListener('focus',()=>{if($('#globalSearch').value)doSearch($('#globalSearch').value);});
  $('#globalSearch').addEventListener('keydown',e=>{if(e.key==='Enter'&&currentSearchItems.length){navigate(currentSearchItems[0].target);$('#searchResults').hidden=true;}});
  window.addEventListener('resize',()=>{if(page==='network')initGraph();updateScrollIndicator();});

  // La navegación principal permanece visible mientras el contenido central se desplaza.
  const mainScrollRegion=$('#mainContent');
  const scrollProgressFill=$('#scrollProgressFill');
  const scrollToTopButton=$('#scrollToTop');
  function updateScrollIndicator(){
    if(!mainScrollRegion)return;
    const maxScroll=Math.max(0,mainScrollRegion.scrollHeight-mainScrollRegion.clientHeight);
    const progress=maxScroll>0?(mainScrollRegion.scrollTop/maxScroll)*100:0;
    if(scrollProgressFill)scrollProgressFill.style.width=`${Math.min(100,Math.max(0,progress))}%`;
    if(scrollToTopButton)scrollToTopButton.classList.toggle('is-visible',mainScrollRegion.scrollTop>260);
  }
  mainScrollRegion?.addEventListener('scroll',updateScrollIndicator,{passive:true});
  scrollToTopButton?.addEventListener('click',()=>{
    mainScrollRegion?.scrollTo({top:0,behavior:store.settings.motion==='reduced'||store.settings.performance==='performance'?'auto':'smooth'});
  });
  updateScrollIndicator();

  window.ArchiveApp={syncCloudPublic,publishLocalToCloud,refreshCloudUi,openChapterEditor,makeBackup,validateArchive,getSearchIndex:()=>{INDEX=searchIndex();return INDEX.slice();},refreshSearchIndex:()=>{INDEX=searchIndex();return INDEX.length;},refreshCurrent:()=>{applyChapterEditsForCurrentViewer();INDEX=searchIndex();buildNavigation();renderPage();updateRightPanel();updateTaskbar();},navigate,navigateHistory,notify:toast};
  window.addEventListener('online',()=>{if(window.ArchiveCloud?.isAdmin?.())publishLocalToCloud().catch(err=>console.warn('Quedan cambios editoriales o recursos pendientes:',err));});

  document.addEventListener('click',e=>{
    const control=e.target.closest('[data-core-expand]');
    if(!control)return;
    const open=control.dataset.coreExpand==='all';
    document.querySelectorAll('#pageContainer .core-branch').forEach(branch=>{branch.open=open;});
  });

  function init(){
    if(!store.history.length||store.history.at(-1)?.page!=='home'){store.history.push({page:'home',at:new Date().toISOString()});if(store.history.length>60)store.history=store.history.slice(-60);}
    historyIndex=store.history.length-1;
    buildNavigation();groupSidebarNavigation();applySettings();renderPage();updateRightPanel();updateTaskbar();
    const boot=$('#bootScreen'),shell=$('#appShell'),bar=$('#bootProgress'),status=$('#bootStatus');
    const messages=['CARGANDO ÍNDICE DOCUMENTAL…','VERIFICANDO 10 VOLÚMENES…','PREPARANDO SISTEMAS DE INVESTIGACIÓN…','ARCHIVO DISPONIBLE.'];let i=0;const timer=setInterval(()=>{i++;bar.style.width=Math.min(100,i*25)+'%';status.textContent=messages[Math.min(i-1,messages.length-1)];if(i>=4)clearInterval(timer);},230);
    const enter=()=>{boot.style.opacity='0';boot.style.transition='opacity .5s';setTimeout(()=>{boot.hidden=true;shell.hidden=false;},480);};$('#enterArchive').addEventListener('click',enter);setTimeout(()=>{if(!boot.hidden)enter();},2200);
    setInterval(()=>{$('#clock').textContent=new Date().toLocaleTimeString('es-CO',{hour12:false});},1000);
    refreshCloudUi();if(window.ArchiveCloud)window.ArchiveCloud.initialize().then(ok=>{refreshCloudUi();if(ok)syncCloudPublic();}).catch(()=>refreshCloudUi());
    if('serviceWorker' in navigator && location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js?v=20261130-atlas-real3d-r3',{updateViaCache:'none'}).then(reg=>reg.update().catch(()=>{})).catch(()=>{});}
  }
  init();
})();
