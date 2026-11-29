/*
 * DEVELOPMENT CORE — Kyokkōshin Archivo del Equilibrio
 * Terminal de lista blanca + editor de código + previsualización aislada.
 * No ejecuta comandos del sistema operativo ni código dentro de la aplicación principal.
 */
(() => {
  'use strict';

  const DB_NAME = 'kyokkoshin-development-core';
  const DB_VERSION = 1;
  const STORE_NAME = 'workspaces';
  const LOCAL_KEY = 'kyokkoshin-devcore-fallback-v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const now = () => new Date().toISOString();
  let dbPromise = null;
  let current = null;
  let snippets = [];
  let commandHistory = [];
  let commandIndex = -1;
  let outputLines = [];
  let saveTimer = null;
  let currentPreviewUrl = null;
  let cloudBusy = false;
  let workspaceLoaded = false;

  const DEFAULT_FILES = {
    html: `<main class="demo-card">\n  <span class="eyebrow">DEVELOPMENT CORE · PREVIEW</span>\n  <h1>Mi primera prueba</h1>\n  <p>Este espacio ejecuta una vista previa aislada. Cambia el HTML, CSS o JavaScript y pulsa «Ejecutar vista previa».</p>\n  <button id="demoAction">Probar interacción</button>\n  <output id="demoResult">Esperando interacción…</output>\n</main>`,
    css: `:root { color-scheme: dark; font-family: system-ui, sans-serif; }\nbody { min-height: 100vh; display: grid; place-items: center; margin: 0; padding: 24px; background: radial-gradient(circle at 70% 20%, #263142, #090c12 65%); color: #edf2f8; }\n.demo-card { max-width: 680px; padding: 32px; border: 1px solid #66738666; border-radius: 20px; background: #ffffff0a; box-shadow: 0 24px 80px #0009; }\n.eyebrow { color: #c9b78f; letter-spacing: .16em; font-size: 11px; }\nh1 { font-size: clamp(28px, 6vw, 48px); }\np { line-height: 1.8; color: #c0cad7; }\nbutton { border: 1px solid #d6c49d; border-radius: 9px; padding: 11px 16px; background: #d6c49d; color: #111722; cursor: pointer; }\noutput { display: block; margin-top: 16px; color: #d7cba9; }`,
    javascript: `document.querySelector('#demoAction')?.addEventListener('click', () => {\n  const output = document.querySelector('#demoResult');\n  if (output) output.textContent = '¡La vista previa interactiva funciona!';\n});`,
    json: `{"project":"Kyokkōshin","type":"development-snippet","status":"draft"}`,
    sql: `-- Revisión local únicamente. Este SQL NO se ejecuta desde el navegador.\nselect id, title, status\nfrom public.archive_records\nwhere is_deleted = false\norder by updated_at desc\nlimit 20;`,
    python: `# Archivo Python editable y descargable.\n# Python no se ejecuta dentro de esta web estática.\n\ndef describe_project(name: str) -> str:\n    return f"Archivo del Equilibrio: {name}"\n\nprint(describe_project("Kyokkōshin"))`
  };

  const TAB_INFO = {
    html: {label:'HTML', ext:'.html', mode:'text/html'},
    css: {label:'CSS', ext:'.css', mode:'text/css'},
    javascript: {label:'JavaScript', ext:'.js', mode:'text/javascript'},
    json: {label:'JSON', ext:'.json', mode:'application/json'},
    sql: {label:'SQL', ext:'.sql', mode:'application/sql'},
    python: {label:'Python', ext:'.py', mode:'text/x-python'}
  };

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('IndexedDB no está disponible en este navegador.'));
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) database.createObjectStore(STORE_NAME, {keyPath:'id'});
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('No se pudo abrir la biblioteca de desarrollo.'));
    });
    return dbPromise;
  }

  async function dbGetAll() {
    try {
      const database = await openDB();
      return await new Promise((resolve, reject) => {
        const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch { return []; }
    }
  }

  async function dbPut(item) {
    try {
      const database = await openDB();
      await new Promise((resolve, reject) => {
        const request = database.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).put(item);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      const all = await dbGetAll();
      const index = all.findIndex(row => row.id === item.id);
      if (index >= 0) all[index] = item; else all.unshift(item);
      localStorage.setItem(LOCAL_KEY, JSON.stringify(all.slice(0, 80)));
    }
  }

  async function dbDelete(id) {
    try {
      const database = await openDB();
      await new Promise((resolve, reject) => {
        const request = database.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch {
      const all = await dbGetAll();
      localStorage.setItem(LOCAL_KEY, JSON.stringify(all.filter(row => row.id !== id)));
    }
  }

  function makeId(prefix='dev') {
    return `${prefix}-${window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2,9)}`}`;
  }

  function notify(title, detail='') {
    if (window.ArchiveApp?.notify) window.ArchiveApp.notify(title, detail);
    else console.info(`[Development Core] ${title}`, detail);
  }

  function addOutput(text, kind='info') {
    const line = {text:String(text), kind, at:new Date().toLocaleTimeString('es-CO',{hour12:false})};
    outputLines.push(line);
    if (outputLines.length > 250) outputLines = outputLines.slice(-250);
    const output = $('#devTerminalOutput');
    if (output) {
      const row = document.createElement('div');
      row.className = `dev-terminal-line is-${kind}`;
      const time = document.createElement('time'); time.textContent = line.at;
      const body = document.createElement('span'); body.textContent = line.text;
      row.append(time, body); output.append(row); output.scrollTop = output.scrollHeight;
    }
  }

  function getRecords() {
    const data = window.ARCHIVE_DATA || {};
    const books = Array.isArray(data.books) ? data.books : [];
    const docs = Array.isArray(data.docs) ? data.docs : books.flatMap(book => book.chapters || []);
    return {books, docs, characters:Array.isArray(data.characters)?data.characters:[]};
  }

  function validateArchive() {
    const {books, docs, characters} = getRecords();
    const problems = [];
    if (books.length !== 10) problems.push(`Estructura: se esperaban 10 libros y hay ${books.length}.`);
    if (docs.length !== 100) problems.push(`Estructura: se esperaban 100 capítulos y hay ${docs.length}.`);
    const ids = docs.map(item=>item.id).filter(Boolean);
    if (ids.length !== new Set(ids).size) problems.push('Hay identificadores de capítulo duplicados.');
    books.forEach(book => {
      if ((book.chapters || []).length !== 10) problems.push(`${book.name || book.id}: no tiene diez capítulos.`);
      (book.chapters || []).forEach(chapter => { if (!chapter.title) problems.push(`${chapter.id || 'Capítulo sin ID'}: título vacío.`); });
    });
    if (!characters.length) problems.push('No se encontró el catálogo base de personajes.');
    return {books:books.length,chapters:docs.length,characters:characters.length,problems};
  }

  const MODULES = {
    home:'home', characters:'characters', abilities:'abilities', arsenal:'arsenal', battles:'battles', cosmos:'cosmos', laboratory:'laboratory',
    'body-atlas':'body-atlas', emblems:'emblems', fragment:'fragment', network:'network', timeline:'timeline', organizations:'organizations',
    classified:'classified', protocol:'protocol', multimedia:'multimedia', assets:'assets', progress:'progress', search:'advanced-search',
    bibliography:'bibliography', editor:'editor', 'universal-editor':'universal-editor', 'custom-records':'custom-records', versions:'versions',
    settings:'settings', manual:'manual', terminal:'terminal'
  };

  function runCommand(command) {
    const raw = String(command || '').trim();
    if (!raw) return;
    commandHistory.push(raw); commandIndex = commandHistory.length;
    addOutput(`archive@equilibrium:~$ ${raw}`, 'command');
    const lower = raw.toLowerCase();
    const {books,docs,characters} = getRecords();
    const app = window.ArchiveApp;
    const go = page => { if (app?.navigate) { app.navigate(page); addOutput(`Módulo abierto: ${page}`, 'success'); } else addOutput('La navegación todavía no está disponible.', 'error'); };

    if (lower === 'help' || lower === 'ayuda') {
      addOutput('Comandos permitidos: help, clear, status, validate, backup, cloud, books, chapters, characters, modules, snippets, save, preview, home, editor, manual, network, assets, settings, search <texto>, open <término>, book <1-10>, go <módulo>.', 'success');
      addOutput('Esta terminal no ejecuta órdenes del sistema operativo. Usa el Laboratorio de código para previsualizar HTML/CSS/JS en un entorno aislado.', 'notice'); return;
    }
    if (lower === 'clear' || lower === 'cls' || lower === 'limpiar') { outputLines = []; const out=$('#devTerminalOutput'); if(out)out.replaceChildren(); return; }
    if (lower === 'status' || lower === 'estado') {
      const info = window.ArchiveCloud?.connectionInfo?.() || {state:'not-configured'};
      addOutput(`Archivo: ${books.length} libros · ${docs.length} capítulos · ${characters.length} personajes base.`, 'success');
      addOutput(`Supabase: ${info.state}${info.error?` · ${info.error}`:''}. Sesión administradora: ${window.ArchiveCloud?.isAdmin?.()?'activa':'no activa'}.`, info.state==='connected'?'success':'notice'); return;
    }
    if (lower === 'validate' || lower === 'validar') {
      const result=validateArchive();
      addOutput(`Auditoría estructural: ${result.books} libros, ${result.chapters} capítulos, ${result.characters} personajes.`, 'success');
      result.problems.length ? result.problems.forEach(problem=>addOutput(problem,'error')) : addOutput('No se detectaron problemas en las comprobaciones estructurales básicas. No sustituye una auditoría completa.', 'success'); return;
    }
    if (lower === 'backup' || lower === 'respaldo') {
      if (app?.makeBackup) { app.makeBackup(); addOutput('Se solicitó un respaldo JSON desde el módulo de versiones.', 'success'); }
      else addOutput('No está disponible la función de respaldo en esta sesión.', 'error'); return;
    }
    if (lower === 'cloud' || lower === 'nube') {
      const info=window.ArchiveCloud?.connectionInfo?.()||{state:'not-configured'};
      addOutput(`Estado de Supabase: ${info.state}.`, info.state==='connected'?'success':'notice');
      if(info.error)addOutput(info.error,'error');
      addOutput(`Autorización de administrador: ${window.ArchiveCloud?.isAdmin?.()?'confirmada':'no confirmada'}.`,window.ArchiveCloud?.isAdmin?.()?'success':'notice'); return;
    }
    if (lower === 'books' || lower === 'libros') { books.forEach(book=>addOutput(`${String(book.number||'').padStart(2,'0')} · ${book.name||book.title||book.id}`)); return; }
    if (lower === 'chapters' || lower === 'capitulos' || lower === 'capítulos') { addOutput(`${docs.length} capítulos indexados en la estructura base.`,'success'); return; }
    if (lower === 'characters' || lower === 'personajes') { addOutput(`${characters.length} personajes base indexados.`,'success'); go('characters'); return; }
    if (lower === 'modules' || lower === 'modulos' || lower === 'módulos') { Object.keys(MODULES).forEach(name=>addOutput(name)); return; }
    if (lower === 'snippets' || lower === 'fragmentos') { addOutput(`Fragmentos locales cargados: ${snippets.length}. Usa el selector «Biblioteca de scripts» para abrir uno.`,'success'); return; }
    if (lower === 'save' || lower === 'guardar') { saveSnippet().catch(error=>addOutput(error.message,'error')); return; }
    if (lower === 'preview' || lower === 'previsualizar') { runPreview(); return; }
    if (lower === 'home' || lower === 'inicio') { go('home'); return; }
    if (lower === 'editor' || lower === 'editor universal') { go('universal-editor'); return; }
    if (lower === 'manual' || lower === 'ayuda manual') { go('manual'); return; }
    if (lower === 'network' || lower === 'red') { go('network'); return; }
    if (lower === 'assets' || lower === 'archivos') { go('assets'); return; }
    if (lower === 'settings' || lower === 'configuracion' || lower === 'configuración') { go('settings'); return; }
    if (lower.startsWith('book ') || lower.startsWith('libro ')) {
      const number=Number(raw.split(/\s+/)[1]); const book=books.find(item=>Number(item.number)===number);
      if(book)go(`book:${book.id}`); else addOutput('Indica un número de libro entre 1 y 10.','error'); return;
    }
    if (lower.startsWith('go ') || lower.startsWith('ir ')) {
      const term=lower.replace(/^(go|ir)\s+/,'').trim(); const page=MODULES[term];
      if(page)go(page); else addOutput('Módulo no reconocido. Escribe «modules» para ver la lista.', 'error'); return;
    }
    if (lower.startsWith('search ') || lower.startsWith('buscar ')) {
      const term=raw.replace(/^(search|buscar)\s+/i,'').trim().toLowerCase();
      const matches=[];
      books.forEach(book=>{if((book.name||'').toLowerCase().includes(term))matches.push({title:book.name,page:`book:${book.id}`});(book.chapters||[]).forEach(ch=>{if((ch.title||'').toLowerCase().includes(term))matches.push({title:ch.title,page:`chapter:${ch.id}`});});});
      characters.forEach(person=>{if((person.name||'').toLowerCase().includes(term))matches.push({title:person.name,page:`character:${person.id}`});});
      if(!matches.length)addOutput('No se encontraron coincidencias en libros, capítulos o personajes base.','notice');
      else matches.slice(0,12).forEach(match=>addOutput(`${match.title} · escribe open ${match.title}`,'success'));
      return;
    }
    if (lower.startsWith('open ') || lower.startsWith('abrir ')) {
      const term=raw.replace(/^(open|abrir)\s+/i,'').trim().toLowerCase();
      const book=books.find(item=>(item.name||'').toLowerCase().includes(term));
      const chapter=docs.find(item=>(item.title||'').toLowerCase().includes(term));
      const person=characters.find(item=>(item.name||'').toLowerCase().includes(term));
      if(book)go(`book:${book.id}`); else if(chapter)go(`chapter:${chapter.id}`); else if(person)go(`character:${person.id}`); else if(MODULES[term])go(MODULES[term]); else addOutput('No se encontró un registro o módulo con ese término.','error'); return;
    }
    if (MODULES[lower]) { go(MODULES[lower]); return; }
    addOutput('Comando no reconocido. Escribe «help» para consultar la lista blanca.', 'error');
  }

  function ensureState() {
    if (current) return current;
    current={id:null,title:'Nuevo espacio de código',filename:'custom-snippet.js',activeTab:'html',files:{...DEFAULT_FILES},createdAt:now(),updatedAt:now(),revisions:[],cloudState:'local'};
    return current;
  }

  function render() {
    ensureState();
    const tabs=Object.entries(TAB_INFO).map(([key,info])=>`<button type="button" class="dev-tab ${current.activeTab===key?'active':''}" data-dev-tab="${key}">${info.label}</button>`).join('');
    return `<div class="page-topline"><div class="breadcrumb">DESARROLLO / <span>DEVELOPMENT CORE</span></div><div class="page-actions"><button class="btn" data-page="universal-editor">Editor Universal ↗</button><button class="btn" data-page="manual">Manual ↗</button></div></div>
      <section class="dev-hero"><div><span class="kicker">ALLIANCE ARCHIVE · DEVELOPMENT ENVIRONMENT</span><h1>DEVELOPMENT <span>CORE</span></h1><p>Terminal de comandos permitidos, editor de código, laboratorio de vista previa, biblioteca de scripts y preparación de cambios. Los comandos y el código se ejecutan en entornos limitados; la web pública no se modifica automáticamente.</p></div><div class="dev-hero-mark">⌘</div></section>
      <div class="dev-status-grid"><article class="dev-status-card"><small>LIBROS / CAPÍTULOS</small><strong>${getRecords().books.length} / ${getRecords().docs.length}</strong><span>Estructura base</span></article><article class="dev-status-card"><small>SUPABASE</small><strong id="devCloudState">${window.ArchiveCloud?.connectionInfo?.().state==='connected'?'CONECTADA':'POR VERIFICAR'}</strong><span>Requiere conexión real</span></article><article class="dev-status-card"><small>SCRIPTS LOCALES</small><strong id="devSnippetCount">${snippets.length}</strong><span>IndexedDB del navegador</span></article><article class="dev-status-card"><small>ENTORNO</small><strong>LOCAL / SANDBOX</strong><span>Sin acceso al sistema operativo</span></article></div>
      <section class="panel dev-terminal-panel"><div class="panel-head"><div><h3>01 · Terminal de la Alianza</h3><small>LISTA BLANCA DE COMANDOS</small></div><div class="dev-panel-actions"><span class="dev-state-chip">● SESSION LOCAL</span><button class="btn" type="button" data-dev-action="clear-terminal">Limpiar</button></div></div><div class="dev-terminal-output" id="devTerminalOutput" aria-live="polite"><div class="dev-terminal-line is-success"><time>READY</time><span>DEVELOPMENT CORE inicializado. Escribe <b>help</b> para consultar los comandos permitidos.</span></div></div><form class="dev-terminal-form" id="devCommandForm"><label for="devCommandInput">archive@equilibrium:~$</label><input id="devCommandInput" autocomplete="off" spellcheck="false" placeholder="help · status · validate · backup"><button class="btn primary" type="submit">Ejecutar ↵</button></form></section>
      <div class="dev-workspace-grid"><section class="panel dev-code-panel"><div class="panel-head"><div><h3>02 · Editor de código</h3><small>HTML · CSS · JAVASCRIPT · JSON · SQL · PYTHON</small></div><span class="dev-local-tag">BORRADOR LOCAL</span></div><div class="dev-filebar"><label>Proyecto / fragmento<input class="field-input" id="devProjectTitle" maxlength="120" value="${escapeHTML(current.title)}"></label><label>Nombre de archivo destino<input class="field-input" id="devFilename" maxlength="120" value="${escapeHTML(current.filename)}" placeholder="custom-snippet.js"></label></div><div class="dev-tabs" role="tablist" aria-label="Lenguaje del editor">${tabs}</div><div class="dev-editor-wrap"><div class="dev-line-gutter" id="devLineGutter">1</div><textarea id="devCodeEditor" class="dev-code-editor" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Editor de código">${escapeHTML(current.files[current.activeTab]||'')}</textarea></div><div class="dev-editor-foot"><span id="devEditorMode">${TAB_INFO[current.activeTab].label} · borrador local</span><span id="devEditorSaveState">Cambios sin guardar</span></div><div class="dev-action-row"><button class="btn primary" type="button" data-dev-action="run">Ejecutar / revisar</button><button class="btn" type="button" data-dev-action="save-local">Guardar fragmento</button><button class="btn" type="button" data-dev-action="save-cloud">Guardar privado en nube</button><button class="btn" type="button" data-dev-action="load-snippets">Actualizar biblioteca</button><button class="btn" type="button" data-dev-action="download-file">Descargar archivo</button><button class="btn" type="button" data-dev-action="export-workspace">Exportar espacio</button><button class="btn" type="button" data-dev-action="import-workspace">Importar espacio</button><button class="btn" type="button" data-dev-action="stage-patch">Preparar parche</button><input type="file" id="devImportFile" accept="application/json,.json" hidden></div><div id="devValidationResult" class="dev-validation" aria-live="polite">Los archivos no se ejecutan en la página principal. El HTML/CSS/JS se previsualiza dentro de un iframe aislado.</div></section>
      <section class="panel dev-preview-panel"><div class="panel-head"><div><h3>03 · Vista previa aislada</h3><small>IFRAME SANDBOX · CSP RESTRICTIVA</small></div><button class="btn" type="button" data-dev-action="clear-preview">Reiniciar vista</button></div><div class="dev-preview-toolbar"><span id="devPreviewState">Esperando ejecución</span><button class="btn" type="button" data-dev-action="run">Actualizar vista previa</button></div><iframe id="devPreviewFrame" class="dev-preview-frame" title="Vista previa aislada del código" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe><p class="dev-safety-note">El código de vista previa no puede leer el DOM principal, las credenciales de Supabase, cookies, almacenamiento local ni realizar solicitudes de red. No se permite acceso al sistema operativo.</p><div class="dev-css-actions"><button class="btn" type="button" data-dev-action="apply-css-session">Aplicar CSS temporal a esta sesión</button><button class="btn" type="button" data-dev-action="remove-css-session">Retirar CSS temporal</button></div></section></div>
      <div class="dev-lower-grid"><section class="panel"><div class="panel-head"><div><h3>04 · Biblioteca de scripts</h3><small>LOCAL / PRIVADO EN SUPABASE</small></div><span class="dev-state-chip" id="devLibraryState">BIBLIOTECA LOCAL</span></div><div class="dev-library-tools"><input class="field-input" id="devSnippetSearch" placeholder="Buscar fragmentos guardados…"><button class="btn" type="button" data-dev-action="refresh-cloud">Consultar nube</button></div><div class="dev-snippet-list" id="devSnippetList"><div class="empty-state">Cargando fragmentos guardados…</div></div></section><section class="panel"><div class="panel-head"><div><h3>05 · Cambios y publicación</h3><small>PROPUESTAS / NO APLICADAS A PRODUCCIÓN</small></div></div><p class="page-description">Prepara cambios de código como parches descargables. La web no puede sobrescribir sus propios archivos en GitHub Pages desde el navegador. Revisa el parche, guarda una copia y despliega manualmente o mediante un flujo de GitHub Actions que configures por separado.</p><div class="dev-patch-form"><label>Ruta relativa del archivo<input class="field-input" id="devPatchPath" value="custom-snippets/${TAB_INFO[current.activeTab].label.toLowerCase()}${TAB_INFO[current.activeTab].ext}" placeholder="custom-snippets/mi-cambio.js"></label><button class="btn primary" type="button" data-dev-action="stage-patch">Preparar parche del archivo activo</button><button class="btn" type="button" data-dev-action="export-patch">Exportar paquete de cambios</button></div><div id="devPatchList" class="dev-patch-list"><div class="empty-state">Todavía no hay archivos en el conjunto de cambios.</div></div></section></div>
      <section class="panel dev-reference-panel"><div class="panel-head"><h3>06 · Límites y seguridad de ejecución</h3><small>LECTURA OBLIGATORIA</small></div><div class="dev-limits-grid"><article><b>Terminal</b><p>Solo interpreta comandos de una lista permitida para navegar, buscar, validar y generar respaldos del Archivo. No ejecuta PowerShell, Bash, CMD, Git ni procesos del ordenador.</p></article><article><b>HTML / CSS / JavaScript</b><p>Se ejecutan únicamente en la vista previa aislada, con un origen opaco y Content Security Policy que bloquea red, formularios, recursos remotos y acceso al proyecto principal.</p></article><article><b>JSON</b><p>Se valida sintácticamente y puede descargarse. No modifica registros hasta que uses el importador correspondiente del Editor Universal.</p></article><article><b>SQL</b><p>Se revisa y descarga como archivo .sql, pero no se ejecuta desde aquí. Las migraciones se revisan y ejecutan desde Supabase SQL Editor después de crear un respaldo.</p></article><article><b>Python</b><p>Puede editarse y descargarse como .py. No se ejecuta dentro de una página web estática sin un entorno Python independiente.</p></article><article><b>Aplicar a producción</b><p>Los parches se preparan y exportan; requieren revisión y despliegue controlado en GitHub. El botón de CSS temporal solo afecta esta sesión y se puede retirar.</p></article></div></section>`;
  }

  function updateEditorGutter() {
    const editor=$('#devCodeEditor'),gutter=$('#devLineGutter'); if(!editor||!gutter)return;
    const count=Math.max(1,editor.value.split('\n').length);
    gutter.textContent=Array.from({length:count},(_,i)=>i+1).join('\n');
    gutter.scrollTop=editor.scrollTop;
  }

  function syncEditorToState() {
    if(!current)return;
    const editor=$('#devCodeEditor'); if(editor)current.files[current.activeTab]=editor.value;
    const title=$('#devProjectTitle');if(title)current.title=title.value.trim()||'Nuevo espacio de código';
    const filename=$('#devFilename');if(filename)current.filename=filename.value.trim()||`custom-snippet${TAB_INFO[current.activeTab].ext}`;
    current.updatedAt=now();
    const state=$('#devEditorSaveState');if(state)state.textContent='Cambios locales pendientes de guardar';
    updateEditorGutter();
    clearTimeout(saveTimer);saveTimer=setTimeout(()=>saveWorkingCopy().catch(()=>{}),450);
  }

  async function saveWorkingCopy() {
    if(!current)return;
    const copy={...current,id:'workspace-current',kind:'workspace'};
    await dbPut(copy);
    const state=$('#devEditorSaveState');if(state)state.textContent='Borrador guardado localmente';
  }

  function switchTab(tab) {
    if(!TAB_INFO[tab])return;
    syncEditorToState();
    current.activeTab=tab;
    const editor=$('#devCodeEditor');if(editor)editor.value=current.files[tab]||'';
    document.querySelectorAll('[data-dev-tab]').forEach(button=>button.classList.toggle('active',button.dataset.devTab===tab));
    const mode=$('#devEditorMode');if(mode)mode.textContent=`${TAB_INFO[tab].label} · borrador local`;
    const path=$('#devPatchPath');if(path&&!path.dataset.userEdited)path.value=`custom-snippets/${tab}${TAB_INFO[tab].ext}`;
    updateEditorGutter();
  }

  function staticBraceCheck(source) {
    const stack=[]; let quote=null,escape=false,lineComment=false,blockComment=false;
    for(let i=0;i<source.length;i++){
      const ch=source[i],next=source[i+1];
      if(lineComment){if(ch==='\n')lineComment=false;continue;}
      if(blockComment){if(ch==='*'&&next==='/'){blockComment=false;i++;}continue;}
      if(quote){if(escape){escape=false;continue;}if(ch==='\\'){escape=true;continue;}if(ch===quote)quote=null;continue;}
      if(ch==='/'&&next==='/'){lineComment=true;i++;continue;}
      if(ch==='/'&&next==='*'){blockComment=true;i++;continue;}
      if(ch==='"'||ch==="'"||ch==='`'){quote=ch;continue;}
      if('({['.includes(ch))stack.push({ch,line:source.slice(0,i).split('\n').length});
      else if(')}]'.includes(ch)){const last=stack.pop();const expected={'(':')','{':'}','[':']'}[last?.ch];if(!last||expected!==ch)return {ok:false,message:`Cierre inesperado «${ch}» cerca de la línea ${source.slice(0,i).split('\n').length}.`};}
    }
    if(quote)return {ok:false,message:'Parece faltar el cierre de una cadena.'};
    if(blockComment)return {ok:false,message:'Parece faltar el cierre de un comentario de bloque.'};
    if(stack.length)return {ok:false,message:`Falta cerrar «${stack.at(-1).ch}» abierto cerca de la línea ${stack.at(-1).line}.`};
    return {ok:true,message:'Balance básico de delimitadores correcto. Esto no sustituye un linter ni un compilador.'};
  }

  function validateActive() {
    syncEditorToState();
    const tab=current.activeTab,source=current.files[tab]||'';
    let result;
    if(tab==='json'){
      try{JSON.parse(source);result={ok:true,message:'JSON válido sintácticamente.'};}
      catch(error){result={ok:false,message:`JSON inválido: ${error.message}`};}
    } else if(['javascript','css','html'].includes(tab)) result=staticBraceCheck(source);
    else if(tab==='sql') {
      const dangerous=(source.match(/\b(drop\s+database|drop\s+schema|truncate\s+table|delete\s+from|alter\s+system)\b/ig)||[]);
      result={ok:!dangerous.length,message:dangerous.length?`Revisión preventiva: se detectaron operaciones potencialmente destructivas (${dangerous.join(', ')}). No se ejecutará este SQL.`:'SQL guardado para revisión. No se ha conectado ni ejecutado contra Supabase; comprueba el alcance de cada sentencia.'};
    } else result={ok:true,message:'Archivo Python listo para guardar o descargar. El navegador no dispone de un intérprete Python en esta página.'};
    const box=$('#devValidationResult');if(box){box.className=`dev-validation ${result.ok?'is-ok':'is-error'}`;box.textContent=result.message;}
    addOutput(`${TAB_INFO[tab].label}: ${result.message}`,result.ok?'success':'error');
    return result;
  }

  function buildPreviewDocument() {
    const html=String(current.files.html||'').replace(/<script/gi,'&lt;script').replace(/<\/script/gi,'&lt;/script');
    const css=String(current.files.css||'').replace(/<\/style/gi,'<\\/style');
    const js=String(current.files.javascript||'').replace(/<\/script/gi,'<\\/script');
    const token=makeId('preview');
    const script=`\n<script>\n(() => { const token=${JSON.stringify(token)}; const send=(kind,values)=>{ try{ parent.postMessage({__archiveDevPreview:token,kind,values:values.map(v=>{try{return typeof v==='string'?v:JSON.stringify(v)}catch{return String(v)}})}, '*'); }catch{} }; const original={log:console.log.bind(console),warn:console.warn.bind(console),error:console.error.bind(console)}; ['log','warn','error'].forEach(kind=>{console[kind]=(...values)=>{original[kind](...values);send(kind,values)};}); window.addEventListener('error',e=>send('error',[e.message+' · línea '+(e.lineno||'?')])); window.addEventListener('unhandledrejection',e=>send('error',[String(e.reason||'Promesa rechazada')])); })();\n</script>\n<script>\n${js}\n</script>`;
    const csp=`default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; frame-src 'none'; child-src 'none'; worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'`;
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="no-referrer"><style>${css}</style></head><body>${html}${script}</body></html>`;
  }

  function runPreview() {
    syncEditorToState();
    if(!validateForPreview())return;
    const frame=$('#devPreviewFrame');if(!frame)return;
    const doc=buildPreviewDocument();
    frame.setAttribute('sandbox','allow-scripts');
    frame.srcdoc=doc;
    const status=$('#devPreviewState');if(status)status.textContent='Previsualización ejecutándose en aislamiento';
    addOutput('Vista previa actualizada en iframe sandbox con CSP restrictiva y sin acceso a red.', 'success');
  }

  function validateForPreview() {
    const check=staticBraceCheck(current.files.javascript||'');
    const box=$('#devValidationResult');
    if(!check.ok){if(box){box.className='dev-validation is-error';box.textContent=`No se ejecutó la vista previa: ${check.message}`;}addOutput(check.message,'error');return false;}
    return true;
  }

  function safeFileName(path) {
    const value=String(path||'').trim().replace(/\\/g,'/');
    if(!value||value.startsWith('/')||value.includes('..')||!/^[-a-zA-Z0-9_./ áéíóúÁÉÍÓÚñÑ]+\.(html|css|js|json|sql|py|md)$/i.test(value)) throw new Error('Ruta no válida. Usa una ruta relativa y una extensión .html, .css, .js, .json, .sql, .py o .md. No se permite «..» ni rutas absolutas.');
    return value;
  }

  function downloadBlob(filename, content, mime='application/octet-stream') {
    const url=URL.createObjectURL(new Blob([content],{type:mime}));
    const link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }

  function exportCurrentFile() {
    syncEditorToState();
    const tab=current.activeTab,info=TAB_INFO[tab];
    const fileName=(current.filename||`custom-snippet${info.ext}`).replace(/[^\w.\- áéíóúÁÉÍÓÚñÑ]/g,'_');
    downloadBlob(fileName,current.files[tab]||'',info.mode+';charset=utf-8');
    addOutput(`Archivo descargado: ${fileName}.`, 'success');
  }

  async function exportWorkspace() {
    syncEditorToState();
    const backup={format:'kyokkoshin-development-workspace',version:1,createdAt:now(),workspace:{...current,kind:'snippet'},snippets:snippets.map(item=>({id:item.id,title:item.title,filename:item.filename,activeTab:item.activeTab,files:item.files,updatedAt:item.updatedAt,cloudState:item.cloudState}))};
    downloadBlob(`kyokkoshin-development-workspace-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(backup,null,2),'application/json');
    addOutput('Espacio de desarrollo exportado. Incluye los archivos fuente y fragmentos locales listados.', 'success');
  }

  function preparePatch() {
    syncEditorToState();
    const path=safeFileName($('#devPatchPath')?.value||current.filename);
    const tab=current.activeTab;
    const patch={format:'kyokkoshin-development-patch',version:1,createdAt:now(),project:'Kyokkōshin — Archivo del Equilibrio',status:'PROPUESTA · REVISIÓN MANUAL REQUERIDA',files:[{path,language:tab,content:current.files[tab]||''}],instructions:['Revisa el contenido del parche antes de aplicarlo.','Crea un respaldo de la versión de producción.','Aplica el archivo manualmente en una copia local del repositorio.','Ejecuta las pruebas del proyecto.','Publica mediante el flujo controlado de GitHub Pages.'],limitations:['Este parche no modifica automáticamente archivos del repositorio ni GitHub Pages.','No contiene credenciales ni claves de Supabase.']};
    if(!current.stagedPatches)current.stagedPatches=[];
    const existing=current.stagedPatches.findIndex(item=>item.path===path);
    if(existing>=0)current.stagedPatches[existing]=patch.files[0];else current.stagedPatches.push(patch.files[0]);
    current.updatedAt=now();
    saveWorkingCopy().catch(()=>{});
    renderPatchList();
    addOutput(`Parche preparado: ${path}. Aún no se ha aplicado a producción.`, 'success');
    return patch;
  }

  function exportPatchBundle() {
    if(!current.stagedPatches?.length){addOutput('No hay archivos preparados. Usa «Preparar parche» primero.','notice');return;}
    const patch={format:'kyokkoshin-development-patch',version:1,createdAt:now(),project:current.title,files:current.stagedPatches,instructions:['Revisa los archivos y sus rutas.','Haz un respaldo del repositorio.','Aplica el contenido en una rama de pruebas.','Ejecuta las pruebas de aceptación.','Integra a producción solo después de revisar el resultado.'],limitations:['La aplicación web no puede sobrescribir por sí sola los archivos publicados en GitHub Pages.','Los cambios no se publican al exportar este archivo.','No incluir claves privadas, contraseñas ni tokens.']};
    downloadBlob(`kyokkoshin-parche-${new Date().toISOString().replace(/[:.]/g,'-')}.json`,JSON.stringify(patch,null,2),'application/json');
    addOutput(`Paquete de cambios exportado con ${patch.files.length} archivo(s).`, 'success');
  }

  function renderPatchList() {
    const node=$('#devPatchList');if(!node)return;
    const patches=current?.stagedPatches||[];
    node.innerHTML=patches.length?patches.map((item,index)=>`<div class="dev-patch-item"><div><b>${escapeHTML(item.path)}</b><small>${escapeHTML(item.language)} · ${item.content.length.toLocaleString('es-CO')} caracteres</small></div><button class="btn danger" type="button" data-dev-remove-patch="${index}">Quitar</button></div>`).join(''):'<div class="empty-state">Todavía no hay archivos en el conjunto de cambios.</div>';
  }

  async function saveSnippet() {
    syncEditorToState();
    if(!current.id)current.id=makeId('snippet');
    const old=snippets.find(item=>item.id===current.id);
    const snapshot=old?{savedAt:old.updatedAt,title:old.title,filename:old.filename,files:old.files}:null;
    current.kind='snippet';current.updatedAt=now();current.title=current.title||'Fragmento sin título';current.filename=current.filename||'custom-snippet.js';current.cloudState='local';
    current.revisions=Array.isArray(current.revisions)?current.revisions:[];
    if(snapshot)current.revisions.unshift(snapshot);
    current.revisions=current.revisions.slice(0,30);
    await dbPut({...current});
    const index=snippets.findIndex(item=>item.id===current.id);if(index>=0)snippets[index]={...current};else snippets.unshift({...current});
    renderSnippetList();
    const state=$('#devEditorSaveState');if(state)state.textContent='Fragmento guardado localmente';
    addOutput(`Fragmento guardado localmente: ${current.title}.`, 'success');
    return current;
  }

  async function saveCloudSnippet() {
    await saveSnippet();
    if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Inicia sesión como administrador antes de guardar el fragmento en Supabase.');
    const record={id:current.id,record_type:'development_snippet',source_id:null,title:current.title,content:`Fragmento de código · ${current.filename}`,status:'Pendiente',is_published:false,is_deleted:false,position:0,tags:['development-core',current.activeTab],payload:{schema:'development-snippet-v1',filename:current.filename,activeTab:current.activeTab,files:current.files,stagedPatches:current.stagedPatches||[],updatedAt:current.updatedAt}};
    await window.ArchiveCloud.saveRecord(record);
    current.cloudState='synced';await dbPut({...current});
    const index=snippets.findIndex(item=>item.id===current.id);if(index>=0)snippets[index]={...current};
    const state=$('#devLibraryState');if(state)state.textContent='SINCRONIZADO · PRIVADO';
    addOutput(`Fragmento privado sincronizado con Supabase: ${current.title}.`, 'success');
    return true;
  }

  async function loadSnippet(item) {
    current={...item,files:{...DEFAULT_FILES,...(item.files||{})},revisions:Array.isArray(item.revisions)?item.revisions:[],stagedPatches:Array.isArray(item.stagedPatches)?item.stagedPatches:[]};
    current.activeTab=TAB_INFO[current.activeTab]?current.activeTab:'html';
    const title=$('#devProjectTitle');if(title)title.value=current.title||'Fragmento';
    const filename=$('#devFilename');if(filename)filename.value=current.filename||'custom-snippet.js';
    const editor=$('#devCodeEditor');if(editor)editor.value=current.files[current.activeTab]||'';
    document.querySelectorAll('[data-dev-tab]').forEach(button=>button.classList.toggle('active',button.dataset.devTab===current.activeTab));
    const mode=$('#devEditorMode');if(mode)mode.textContent=`${TAB_INFO[current.activeTab].label} · borrador local`;
    updateEditorGutter();
    const state=$('#devEditorSaveState');if(state)state.textContent=current.cloudState==='synced'?'Fragmento recuperado de la nube':'Fragmento cargado';
    renderPatchList();
    addOutput(`Cargado: ${current.title}.`, 'success');
  }

  async function loadSnippets() {
    snippets=(await dbGetAll()).filter(item=>item.kind==='snippet');
    if(window.ArchiveCloud?.isAdmin?.()) {
      try {
        const remote=await window.ArchiveCloud.fetchRecords();
        remote.filter(row=>row.record_type==='development_snippet'&&!row.is_deleted).forEach(row=>{
          const payload=row.payload||{};
          const item={id:row.id,kind:'snippet',title:row.title,filename:payload.filename||'custom-snippet.js',activeTab:payload.activeTab||'javascript',files:payload.files||{},stagedPatches:payload.stagedPatches||[],updatedAt:row.updated_at||payload.updatedAt,cloudState:'synced',revisions:[]};
          const index=snippets.findIndex(existing=>existing.id===item.id);
          if(index>=0){if(Date.parse(item.updatedAt||0)>=Date.parse(snippets[index].updatedAt||0))snippets[index]={...snippets[index],...item};}
          else snippets.push(item);
        });
        $('#devLibraryState') && ($('#devLibraryState').textContent='SUPABASE · PRIVADO');
      } catch(error) {
        $('#devLibraryState') && ($('#devLibraryState').textContent='NUBE NO DISPONIBLE');
        addOutput(`No se pudieron consultar los fragmentos privados de Supabase: ${error.message}`, 'error');
      }
    } else if($('#devLibraryState')) $('#devLibraryState').textContent='BIBLIOTECA LOCAL';
    renderSnippetList();
    return snippets;
  }

  function renderSnippetList() {
    const node=$('#devSnippetList');if(!node)return;
    const q=($('#devSnippetSearch')?.value||'').trim().toLowerCase();
    const items=snippets.filter(item=>(item.title+' '+item.filename).toLowerCase().includes(q)).sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
    node.innerHTML=items.length?items.map(item=>`<article class="dev-snippet-item"><div><b>${escapeHTML(item.title)}</b><small>${escapeHTML(item.filename)} · ${item.cloudState==='synced'?'SUPABASE PRIVADO':'LOCAL'} · ${new Date(item.updatedAt||Date.now()).toLocaleString('es-CO')}</small></div><div class="dev-snippet-actions"><button class="btn" type="button" data-dev-load-snippet="${escapeHTML(item.id)}">Abrir</button><button class="btn danger" type="button" data-dev-delete-snippet="${escapeHTML(item.id)}">Eliminar local</button></div></article>`).join(''):'<div class="empty-state">No hay fragmentos guardados que coincidan con la búsqueda.</div>';
    const count=$('#devSnippetCount');if(count)count.textContent=String(items.length);
  }

  function applyCssToSession() {
    syncEditorToState();
    const styleId='archive-development-temporary-css';
    let style=document.getElementById(styleId);
    if(!style){style=document.createElement('style');style.id=styleId;style.dataset.developmentTemporary='true';document.head.append(style);}
    style.textContent=current.files.css||'';
    addOutput('CSS temporal aplicado a esta sesión del navegador. Usa «Retirar CSS temporal» para revertirlo.', 'success');
  }
  function removeSessionCss() { document.getElementById('archive-development-temporary-css')?.remove();addOutput('CSS temporal retirado de esta sesión.','success'); }

  function handleClick(event) {
    const tab=event.target.closest('[data-dev-tab]');if(tab){switchTab(tab.dataset.devTab);return;}
    const action=event.target.closest('[data-dev-action]')?.dataset.devAction;
    if(action){
      if(action==='clear-terminal'){outputLines=[];$('#devTerminalOutput')?.replaceChildren();return;}
      if(action==='run'){if(['html','css','javascript'].includes(current.activeTab))runPreview();else validateActive();return;}
      if(action==='save-local'){saveSnippet().catch(error=>addOutput(error.message,'error'));return;}
      if(action==='save-cloud'){saveCloudSnippet().catch(error=>notify('No se pudo guardar en Supabase',error.message));return;}
      if(action==='load-snippets'){loadSnippets().then(()=>addOutput('Biblioteca local actualizada.','success'));return;}
      if(action==='refresh-cloud'){loadSnippets();return;}
      if(action==='download-file'){exportCurrentFile();return;}
      if(action==='export-workspace'){exportWorkspace();return;}
      if(action==='import-workspace'){$('#devImportFile')?.click();return;}
      if(action==='stage-patch'){try{preparePatch();}catch(error){addOutput(error.message,'error');notify('No se pudo preparar el parche',error.message);}return;}
      if(action==='export-patch'){exportPatchBundle();return;}
      if(action==='apply-css-session'){if(confirm('El CSS se aplicará solo en esta pestaña y puede alterar la apariencia de controles. Podrás retirarlo con un botón. ¿Continuar?'))applyCssToSession();return;}
      if(action==='remove-css-session'){removeSessionCss();return;}
      if(action==='clear-preview'){const frame=$('#devPreviewFrame');if(frame)frame.srcdoc='<!doctype html><html><body style="background:#0b0e14;color:#ccd4df;font:14px system-ui;padding:24px">Vista previa reiniciada.</body></html>';$('#devPreviewState') && ($('#devPreviewState').textContent='Vista reiniciada');return;}
    }
    const load=event.target.closest('[data-dev-load-snippet]');if(load){const item=snippets.find(row=>row.id===load.dataset.devLoadSnippet);if(item)loadSnippet(item);return;}
    const del=event.target.closest('[data-dev-delete-snippet]');if(del){const id=del.dataset.devDeleteSnippet;if(!confirm('¿Eliminar este fragmento del almacenamiento local? La copia privada de Supabase no se elimina.'))return;dbDelete(id).then(()=>{snippets=snippets.filter(item=>item.id!==id);if(current?.id===id)current=null;renderSnippetList();notify('Fragmento local eliminado','La copia remota, si existe, permanece intacta.');});return;}
    const remove=event.target.closest('[data-dev-remove-patch]');if(remove){const index=Number(remove.dataset.devRemovePatch);current.stagedPatches.splice(index,1);saveWorkingCopy().catch(()=>{});renderPatchList();return;}
    const quick=event.target.closest('[data-dev-command]');if(quick){const input=$('#devCommandInput');if(input){input.value=quick.dataset.devCommand;runCommand(input.value);input.value='';}return;}
  }

  document.addEventListener('click',handleClick);
  document.addEventListener('input',event=>{
    if(event.target.id==='devCodeEditor')syncEditorToState();
    if(event.target.id==='devProjectTitle'||event.target.id==='devFilename')syncEditorToState();
    if(event.target.id==='devSnippetSearch')renderSnippetList();
    if(event.target.id==='devPatchPath')event.target.dataset.userEdited='true';
  });
  document.addEventListener('scroll',event=>{if(event.target?.id==='devCodeEditor')updateEditorGutter();},true);
  document.addEventListener('submit',event=>{
    if(event.target.id!=='devCommandForm')return;
    event.preventDefault();const input=$('#devCommandInput');const command=input?.value||'';if(input)input.value='';runCommand(command);
  });
  document.addEventListener('change',async event=>{
    if(event.target.id!=='devImportFile')return;
    const file=event.target.files?.[0];if(!file)return;
    try{
      if(file.size>8*1024*1024)throw new Error('El archivo supera el límite de importación de 8 MB.');
      const data=JSON.parse(await file.text());
      if(data.format!=='kyokkoshin-development-workspace'||!data.workspace?.files)throw new Error('El archivo no tiene un formato de espacio de desarrollo reconocido.');
      const files={...DEFAULT_FILES,...data.workspace.files};
      const item={...data.workspace,id:makeId('snippet'),kind:'snippet',files,createdAt:now(),updatedAt:now(),cloudState:'local'};
      await dbPut(item);snippets.unshift(item);
      for (const saved of (Array.isArray(data.snippets)?data.snippets:[])) {
        if(!saved || typeof saved.title!=='string' || !saved.files || typeof saved.files!=='object') continue;
        const copy={...saved,id:makeId('snippet'),kind:'snippet',files:{...DEFAULT_FILES,...saved.files},createdAt:now(),updatedAt:now(),cloudState:'local'};
        await dbPut(copy);snippets.push(copy);
      }
      await loadSnippet(item);renderSnippetList();notify('Espacio importado','Se guardó localmente. Puedes sincronizarlo en privado desde Supabase.');
    }catch(error){notify('No se pudo importar el espacio',error.message);}
    event.target.value='';
  });
  document.addEventListener('keydown',event=>{
    if(event.target?.id==='devCommandInput'&&event.key==='ArrowUp'){event.preventDefault();commandIndex=Math.max(0,commandIndex-1);event.target.value=commandHistory[commandIndex]||'';}
    if(event.target?.id==='devCommandInput'&&event.key==='ArrowDown'){event.preventDefault();commandIndex=Math.min(commandHistory.length,commandIndex+1);event.target.value=commandHistory[commandIndex]||'';}
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='s'&&$('#devCodeEditor')&&event.target.id==='devCodeEditor'){event.preventDefault();saveSnippet().catch(error=>notify('No se pudo guardar',error.message));}
  });

  window.addEventListener('message',event=>{
    const frame=$('#devPreviewFrame');if(!frame||event.source!==frame.contentWindow||!event.data?.__archiveDevPreview)return;
    const line=document.createElement('div');line.className=`dev-preview-log is-${event.data.kind==='error'?'error':event.data.kind==='warn'?'warn':'info'}`;line.textContent=`${event.data.kind}: ${(event.data.values||[]).join(' ')}`;
    let log=$('#devPreviewConsole');if(!log){log=document.createElement('div');log.id='devPreviewConsole';log.className='dev-preview-console';frame.insertAdjacentElement('afterend',log);}log.append(line);while(log.children.length>40)log.firstElementChild.remove();
  });

  async function afterRender(page) {
    if(page!=='terminal')return;
    if(!workspaceLoaded){
      const all=await dbGetAll();
      const saved=all.find(item=>item.kind==='workspace'&&item.id==='workspace-current')||all.filter(item=>item.kind==='snippet').sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')))[0]||null;
      if(saved)current={...saved,files:{...DEFAULT_FILES,...(saved.files||{})}};
      workspaceLoaded=true;
    }
    ensureState();
    const title=$('#devProjectTitle');if(title)title.value=current.title;
    const file=$('#devFilename');if(file)file.value=current.filename;
    const editor=$('#devCodeEditor');if(editor)editor.value=current.files[current.activeTab]||'';
    document.querySelectorAll('[data-dev-tab]').forEach(button=>button.classList.toggle('active',button.dataset.devTab===current.activeTab));
    updateEditorGutter();renderPatchList();
    const info=window.ArchiveCloud?.connectionInfo?.()||{state:'not-configured'};const cloud=$('#devCloudState');if(cloud)cloud.textContent=info.state==='connected'?(window.ArchiveCloud?.isAdmin?.()?'ADMINISTRADOR':'LECTURA PÚBLICA'):info.state.toUpperCase();
    await loadSnippets();
  }

  window.ArchiveDevCore={render,afterRender,runCommand,runPreview,saveSnippet,saveCloudSnippet,validateArchive,getState:()=>current?JSON.parse(JSON.stringify(current)):null};
})();
