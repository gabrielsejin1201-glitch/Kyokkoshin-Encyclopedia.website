/* Gestor de archivos personales. Los binarios permanecen en IndexedDB del navegador. */
(() => {
  'use strict';
  const D=window.ARCHIVE_DATA;
  const DB_NAME='kyokkoshin-archive-assets';
  const DB_VERSION=2;
  let dbPromise=null, customAmbient=null, customAmbientUrl=null;
  let activeFolderId=localStorage.getItem('aurion-media-active-folder')||'';
  let folderCache=[];
  const objectUrls=new Map(), customEffects=new Map();
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function toast(msg,sub=''){if(window.__archiveToast){window.__archiveToast(msg,sub);return;}const region=$('#toastRegion');if(!region)return;const node=document.createElement('div');node.className='toast';node.textContent=msg+(sub?' · '+sub:'');region.append(node);setTimeout(()=>node.remove(),3200);}
  function openDB(){
    if(dbPromise)return dbPromise;
    dbPromise=new Promise((resolve,reject)=>{
      if(!window.indexedDB){reject(new Error('El almacenamiento del navegador no está disponible.'));return;}
      let upgradeError=null,settled=false,req;
      try{req=window.indexedDB.open(DB_NAME,DB_VERSION);}
      catch(error){reject(error);return;}
      const ensureIndex=(store,name,keyPath)=>{
        // Los índices aceleran filtros, pero no son necesarios para conservar ni leer los archivos.
        // Si un navegador encuentra un índice incompatible, no debe abortar toda la migración.
        try{if(!store.indexNames.contains(name))store.createIndex(name,keyPath,{unique:false});}
        catch(error){console.warn(`AURION: se omitió el índice opcional ${name}.`,error);}
      };
      req.onupgradeneeded=event=>{
        const db=event.target.result,tx=event.target.transaction;
        try{
          const assets=db.objectStoreNames.contains('assets')?tx.objectStore('assets'):db.createObjectStore('assets',{keyPath:'id'});
          ensureIndex(assets,'target','target');
          ensureIndex(assets,'created','created');
          ensureIndex(assets,'type','type');
          ensureIndex(assets,'folderId','folderId');
          const folders=db.objectStoreNames.contains('folders')?tx.objectStore('folders'):db.createObjectStore('folders',{keyPath:'id'});
          ensureIndex(folders,'parentId','parentId');
          ensureIndex(folders,'name','name');
        }catch(error){
          upgradeError=error;
          try{tx?.abort();}catch{}
        }
      };
      req.onblocked=()=>{
        // La apertura puede completarse cuando se cierre una pestaña antigua de AURION.
        console.warn('AURION: la actualización de la biblioteca espera a que otra pestaña cierre su conexión.');
      };
      req.onerror=()=>{
        if(settled)return;settled=true;
        reject(upgradeError||req.error||new Error('No se pudo abrir la biblioteca multimedia.'));
      };
      req.onsuccess=()=>{
        const db=req.result;
        if(settled){db.close();return;}
        settled=true;
        db.onversionchange=()=>{db.close();dbPromise=null;};
        resolve(db);
      };
    }).catch(error=>{dbPromise=null;throw error;});
    return dbPromise;
  }
  function storageUnavailableMarkup(){
    return `<div class="empty-state asset-storage-warning"><b>La biblioteca multimedia no pudo abrirse.</b><span>Intenta cargarla de nuevo. Los archivos y carpetas guardados no se han eliminado.</span><button class="btn" type="button" data-asset-retry>Reintentar</button></div>`;
  }
  async function allAssets(){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readonly'),req=tx.objectStore('assets').getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);});}
  async function addAsset(record){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readwrite');tx.objectStore('assets').add(record);tx.oncomplete=()=>resolve(record);tx.onerror=()=>reject(tx.error||new Error('No se pudo guardar el archivo.'));});}
  async function deleteAsset(id){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readwrite');tx.objectStore('assets').delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
  async function updateAsset(record){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readwrite');tx.objectStore('assets').put(record);tx.oncomplete=()=>resolve(record);tx.onerror=()=>reject(tx.error||new Error('No se pudo actualizar el recurso.'));});}
  async function allFolders(){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('folders','readonly'),req=tx.objectStore('folders').getAll();req.onsuccess=()=>resolve((req.result||[]).filter(x=>!x.isDeleted));req.onerror=()=>reject(req.error);});}
  async function allFoldersRaw(){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('folders','readonly'),req=tx.objectStore('folders').getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);});}
  async function addFolder(folder){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('folders','readwrite');tx.objectStore('folders').add(folder);tx.oncomplete=()=>resolve(folder);tx.onerror=()=>reject(tx.error||new Error('No se pudo crear la carpeta.'));});}
  async function updateFolder(folder){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('folders','readwrite');tx.objectStore('folders').put(folder);tx.oncomplete=()=>resolve(folder);tx.onerror=()=>reject(tx.error||new Error('No se pudo actualizar la carpeta.'));});}
  async function writeFolderBatch(rows){if(!rows?.length)return 0;const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('folders','readwrite'),store=tx.objectStore('folders');tx.oncomplete=()=>resolve(rows.length);tx.onerror=()=>reject(tx.error||new Error('No se pudieron restaurar las carpetas.'));rows.forEach(x=>store.put(x));});}
  function makeId(prefix='folder'){return `${prefix}-${(window.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2,10)}`)}`;}
  function folderPath(folders,id){const names=[],seen=new Set();let current=folders.find(x=>x.id===id);while(current&&!seen.has(current.id)){seen.add(current.id);names.unshift(current.name);current=folders.find(x=>x.id===current.parentId);}return names.join(' / ');}
  function folderOptions(folders,selected='',includeNone=true){return `${includeNone?'<option value="">Sin carpeta</option>':''}${folders.slice().sort((a,b)=>folderPath(folders,a.id).localeCompare(folderPath(folders,b.id),'es')).map(f=>`<option value="${esc(f.id)}" ${selected===f.id?'selected':''}>${esc(folderPath(folders,f.id))}</option>`).join('')}`;}
  function syncFolderSelection(){const select=$('#assetFolder');if(select)select.value=activeFolderId||'';}

  const MEDIA_BACKUP_LIMIT=150*1024*1024;
  const MEDIA_BACKUP_FORMAT='aurion-media-library-backup';
  function downloadBlob(blob,filename){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2500);}
  function safeAssetName(name){return String(name||'recurso').normalize('NFKC').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').replace(/\s+/g,'_').slice(0,120)||'recurso';}
  async function exportMediaBackup(){
    if(!window.AurionMediaBackup?.createZip)throw new Error('No se cargó el módulo de respaldo multimedia. Recarga AURION.');
    const [rows,folders]=await Promise.all([allAssets(),allFolders()]);if(!rows.length&&!folders.length)throw new Error('La biblioteca multimedia está vacía.');
    const total=rows.reduce((n,x)=>n+Number(x.blob?.size||0),0);
    if(total>MEDIA_BACKUP_LIMIT)throw new Error(`La biblioteca ocupa ${prettySize(total)}. El respaldo integrado admite hasta ${prettySize(MEDIA_BACKUP_LIMIT)} por operación; descarga los recursos grandes por separado.`);
    const entries=[],manifest={format:MEDIA_BACKUP_FORMAT,version:2,createdAt:new Date().toISOString(),app:'AURION',folders:folders.map(f=>({id:f.id,name:f.name,parentId:f.parentId||null,description:f.description||'',created:f.created||new Date().toISOString(),isDeleted:!!f.isDeleted})),assets:[]};
    for(let i=0;i<rows.length;i++){
      const record=rows[i];if(!(record.blob instanceof Blob))continue;
      const path=`files/${String(i+1).padStart(5,'0')}_${safeAssetName(record.name)}`;
      const meta={id:String(record.id),name:String(record.name||'recurso'),title:String(record.title||record.name||'Recurso'),type:String(record.type||'application/octet-stream'),group:String(record.group||fileGroup(record.type||'')),size:Number(record.blob.size),category:String(record.category||''),target:String(record.target||'global'),position:String(record.position||'end'),folderId:String(record.folderId||''),creator:String(record.creator||''),license:String(record.license||''),note:String(record.note||''),created:String(record.created||new Date().toISOString()),isPublished:record.isPublished===true,shareRequested:record.shareRequested===true,path};
      manifest.assets.push(meta);entries.push({name:path,blob:record.blob});
    }
    if(!manifest.assets.length&&!manifest.folders.length)throw new Error('No se encontraron recursos ni carpetas para respaldar.');
    entries.unshift({name:'manifest.json',blob:new Blob([JSON.stringify(manifest,null,2)],{type:'application/json'})});
    const zip=await window.AurionMediaBackup.createZip(entries);
    downloadBlob(zip,`AURION-respaldo-multimedia-${new Date().toISOString().slice(0,10)}.zip`);
    return {count:manifest.assets.length,bytes:total};
  }
  async function writeAssetBatch(records){
    const db=await openDB();return new Promise((resolve,reject)=>{
      let settled=false;const tx=db.transaction('assets','readwrite');const store=tx.objectStore('assets');
      tx.oncomplete=()=>{settled=true;resolve(records.length);};
      tx.onerror=()=>{if(!settled)reject(tx.error||new Error('No se pudieron restaurar los archivos multimedia.'));};
      tx.onabort=()=>{if(!settled)reject(tx.error||new Error('La restauración se canceló; no se guardó el lote.'));};
      for(const record of records)store.put(record);
    });
  }
  async function importMediaBackup(file){
    if(!window.AurionMediaBackup?.readZip)throw new Error('No se cargó el módulo de respaldo multimedia. Recarga AURION.');
    if(!file||file.size>200*1024*1024)throw new Error('Selecciona un ZIP válido de hasta 200 MB.');
    const files=await window.AurionMediaBackup.readZip(file,{maxBytes:200*1024*1024});
    const manifestFile=files.get('manifest.json');if(!manifestFile)throw new Error('El ZIP no contiene el manifiesto de AURION.');
    const manifest=JSON.parse(await manifestFile.blob.text());
    if(!manifest||manifest.format!==MEDIA_BACKUP_FORMAT||![1,2].includes(manifest.version)||!Array.isArray(manifest.assets))throw new Error('El formato del respaldo multimedia no es compatible.');
    if(manifest.folders!==undefined&&!Array.isArray(manifest.folders))throw new Error('El listado de carpetas del respaldo no es válido.');
    if(Array.isArray(manifest.folders)&&manifest.folders.length>5000)throw new Error('El respaldo contiene demasiadas carpetas.');
    if(manifest.assets.length>10000)throw new Error('El respaldo contiene demasiados recursos.');
    const total=manifest.assets.reduce((n,x)=>n+Number(x?.size||0),0);
    if(total>MEDIA_BACKUP_LIMIT)throw new Error(`El respaldo supera el límite de ${prettySize(MEDIA_BACKUP_LIMIT)} por operación.`);
    const restoredFolders=(manifest.folders||[]).filter(f=>f&&typeof f.id==='string'&&typeof f.name==='string').map(f=>({id:f.id,name:f.name,parentId:f.parentId||null,description:f.description||'',created:f.created||new Date().toISOString(),updated:new Date().toISOString(),isDeleted:false,syncState:'local-only'}));
    const folderIds=new Set(restoredFolders.map(f=>f.id));
    if(restoredFolders.length)await writeFolderBatch(restoredFolders);
    const records=[];
    for(const meta of manifest.assets){
      if(!meta||typeof meta.id!=='string'||typeof meta.name!=='string'||typeof meta.path!=='string'||!meta.path.startsWith('files/'))throw new Error('El manifiesto contiene un recurso con metadatos inválidos.');
      const entry=files.get(meta.path);if(!entry)throw new Error(`Falta el archivo binario ${meta.name} dentro del ZIP.`);
      if(entry.blob.size!==Number(meta.size))throw new Error(`El tamaño de ${meta.name} no coincide con su manifiesto.`);
      records.push({id:meta.id,name:meta.name,title:meta.title||meta.name,type:meta.type||'application/octet-stream',group:meta.group||fileGroup(meta.type||''),size:entry.blob.size,category:meta.category||'Otro',target:meta.target||'global',position:meta.position||'end',folderId:folderIds.has(meta.folderId)?meta.folderId:'',creator:meta.creator||'',license:meta.license||'',note:meta.note||'',created:meta.created||new Date().toISOString(),isPublished:meta.isPublished===true,shareRequested:meta.shareRequested===true,syncState:'local-only',blob:entry.blob});
    }
    const count=await writeAssetBatch(records);await loadCustomEffects();await renderLibrary();
    return {count,bytes:total};
  }
  function fileGroup(type){if(type.startsWith('image/'))return'image';if(type.startsWith('audio/'))return'audio';if(type.startsWith('video/'))return'video';return'document';}
  function urlFor(record){if(objectUrls.has(record.id))return objectUrls.get(record.id);const url=URL.createObjectURL(record.blob);objectUrls.set(record.id,url);return url;}
  function revokeUnused(){for(const url of objectUrls.values())URL.revokeObjectURL(url);objectUrls.clear();}
  function prettySize(n){if(n<1024)return `${n} B`;if(n<1048576)return `${(n/1024).toFixed(1)} KB`;return `${(n/1048576).toFixed(2)} MB`;}
  function targetLabel(target){if(target==='global')return'Biblioteca general';if(target.startsWith('character:')){const id=target.slice(10);return D?.characters?.find(c=>c.id===id)?.name||id.replaceAll('-',' ');}if(target.startsWith('chapter:')){const id=target.slice(8);const c=D?.docs?.find(x=>x.id===id);return c?`Capítulo ${c.number} · ${c.title}`:`Capítulo ${id}`;}return target;}
  function card(record, compact=false){
    const url=urlFor(record),type=fileGroup(record.type);
    let media='';
    if(type==='image')media=`<img src="${url}" alt="${esc(record.title||record.name)}" loading="lazy">`;
    else if(type==='audio')media=`<div class="asset-audio-preview"><span>♫</span><audio controls preload="none" src="${url}"></audio></div>`;
    else if(type==='video')media=`<video controls preload="metadata" src="${url}"></video>`;
    else media=`<div class="asset-doc-preview"><span>${(record.name.split('.').pop()||'FILE').slice(0,5).toUpperCase()}</span><small>${esc(record.name)}</small></div>`;
    const folderName=record.folderId?folderPath(folderCache,record.folderId):'Sin carpeta';
    const moveSelect=`<label class="asset-folder-move"><span>CARPETA</span><select data-asset-move="${esc(record.id)}">${folderOptions(folderCache,record.folderId||'')}</select></label>`;
    return `<article class="asset-card ${compact?'asset-card-compact':''}" data-asset-card="${esc(record.id)}"><div class="asset-card-media">${media}</div><div class="asset-card-info"><span class="micro-label">${esc(record.category||type)} · ${prettySize(record.size)}</span><h3>${esc(record.title||record.name)}</h3><p>${esc(record.note||record.name)}</p><small>${esc(targetLabel(record.target))} · ${new Date(record.created).toLocaleDateString('es-CO')}</small><small class="asset-folder-label">📁 ${esc(folderName||'Carpeta no disponible')}</small><small class="asset-sync-state ${record.cloudId||record.syncState==='synced'?'is-synced':'is-local'}">${record.cloudId||record.syncState==='synced'?'SINCRONIZADO EN LA NUBE':'GUARDADO EN ESTE DISPOSITIVO'}</small>${record.creator?`<small>AUTOR / PROCEDENCIA: ${esc(record.creator)}</small>`:''}${record.license?`<small>USO: ${esc(record.license)}</small>`:''}<div class="asset-card-actions">${moveSelect}<button class="btn" data-asset-download="${esc(record.id)}">Descargar</button>${type==='audio'?`<button class="btn" data-use-background="${esc(record.id)}">Usar como música</button><button class="btn" data-use-effect="${esc(record.id)}">Usar como efecto</button>`:''}${!record.cloudId?`<button class="btn" data-asset-share="${esc(record.id)}">${record.shareRequested?'Cancelar publicación':'Marcar para compartir'}</button>`:''}<button class="btn danger" data-asset-delete="${esc(record.id)}">Eliminar</button></div></div></article>`;
  }
  async function renderTarget(target, node, position='end'){
    try{
      const list=(await allAssets()).filter(a=>a.target===target&&String(a.position||'end')===String(position));
      if(!list.length){if(node.classList.contains('article-inline-assets')){node.innerHTML='';return;}node.innerHTML=`<div class="empty-state asset-empty">Todavía no has asociado archivos a esta sección. <button class="btn" data-page="assets">Añadir recursos propios ↗</button></div>`;return;}
      node.innerHTML=`<div class="asset-inline-grid">${list.map(a=>card(a,true)).join('')}</div>`;
    }catch(e){console.warn('AURION: no se pudo consultar la biblioteca multimedia.',e);node.innerHTML=storageUnavailableMarkup();}
  }
  async function renderLibrary(){
    const grid=$('#assetLibraryGrid');if(!grid)return;
    try{
      const list=await allAssets();revokeUnused();
      const q=($('#assetSearch')?.value||'').toLowerCase(),type=$('#assetTypeFilter')?.value||'all',target=$('#assetTargetFilter')?.value||'all',folder=$('#assetFolderFilter')?.value||'';
      const items=list.filter(a=>(type==='all'||fileGroup(a.type)===type)&&(target==='all'||a.target===target)&&(folder==='__none__'?!a.folderId:(!folder||a.folderId===folder))&&(`${a.title} ${a.name} ${a.creator} ${a.note} ${a.category} ${folderPath(folderCache,a.folderId||'')}`).toLowerCase().includes(q));
      $('#assetLibraryCount').textContent=`${items.length} / ${list.length} RECURSOS`;
      grid.innerHTML=items.length?items.sort((a,b)=>String(b.created).localeCompare(String(a.created))).map(a=>card(a)).join(''):`<div class="empty-state">${list.length?'No hay archivos que coincidan con los filtros.':'Tu biblioteca personal está vacía. Selecciona archivos en el panel superior para empezar a crear tu propio repositorio visual y documental.'}</div>`;
    }catch(e){console.warn('AURION: no se pudo cargar la biblioteca multimedia.',e);grid.innerHTML=storageUnavailableMarkup();}
  }

  function folderMarkup(folder,folders,assets){
    const count=assets.filter(a=>a.folderId===folder.id).length,children=folders.filter(x=>x.parentId===folder.id).length;
    return `<article class="aurion-folder-item"><button type="button" class="aurion-folder-open" data-folder-open="${esc(folder.id)}" aria-label="Abrir carpeta ${esc(folder.name)}"><span class="folder-icon">▰</span><span class="folder-copy"><b>${esc(folder.name)}</b><small>${count} archivos · ${children} subcarpetas</small></span><span class="folder-arrow">›</span></button><div class="aurion-folder-actions"><button type="button" class="btn" data-folder-rename="${esc(folder.id)}">Renombrar</button><button type="button" class="btn danger" data-folder-delete="${esc(folder.id)}">Eliminar</button></div></article>`;
  }
  async function pullFoldersFromCloud(){
    if(!window.ArchiveCloud?.isAdmin?.()||!window.ArchiveCloud?.fetchMediaFolders)return 0;
    const remote=await window.ArchiveCloud.fetchMediaFolders();
    const local=await allFoldersRaw(),byId=new Map(local.map(f=>[f.id,f]));
    const remoteIds=new Set();let changed=0;
    for(const row of remote){
      const id=String(row.id||'');if(!id)continue;remoteIds.add(id);const current=byId.get(id);
      if(current&&['local-only','pending'].includes(current.syncState))continue;
      const merged={id,name:String(row.name||'Carpeta'),parentId:row.parent_id||null,description:String(row.description||''),created:row.created_at||current?.created||new Date().toISOString(),updated:row.updated_at||new Date().toISOString(),isDeleted:!!row.is_deleted,syncState:'synced'};
      await updateFolder(merged);changed++;
    }
    // Mantiene la copia local de carpetas eliminadas remotamente sin borrar registros.
    for(const current of local){
      if(current.syncState==='synced'&&!remoteIds.has(current.id)){current.isDeleted=true;current.updated=new Date().toISOString();await updateFolder(current);changed++;}
    }
    folderCache=await allFolders();return changed;
  }
  async function renderFolderManager(){
    const panel=$('#aurionFolderManager');if(!panel)return;
    try{
      if(window.ArchiveCloud?.isAdmin?.())await pullFoldersFromCloud();
      const [folders,assets]=await Promise.all([allFolders(),allAssets()]);
      folderCache=folders;
      if(activeFolderId&&!folders.some(f=>f.id===activeFolderId)){activeFolderId='';localStorage.removeItem('aurion-media-active-folder');}
      const current=folders.find(f=>f.id===activeFolderId)||null;
      const crumbs=[];
      let crumb=current,guard=new Set();
      while(crumb&&!guard.has(crumb.id)){guard.add(crumb.id);crumbs.unshift(crumb);crumb=folders.find(f=>f.id===crumb.parentId);}
      const breadcrumb=`<button class="aurion-crumb" type="button" data-folder-open="">Todas las carpetas</button>${crumbs.map((f,i)=>`<span> / </span><button class="aurion-crumb" type="button" data-folder-open="${esc(f.id)}" ${i===crumbs.length-1?'aria-current="page"':''}>${esc(f.name)}</button>`).join('')}`;
      const children=folders.filter(f=>(f.parentId||'')===activeFolderId).sort((a,b)=>a.name.localeCompare(b.name,'es'));
      const childMarkup=children.length?`<div class="aurion-folder-grid">${children.map(f=>folderMarkup(f,folders,assets)).join('')}</div>`:`<div class="empty-state aurion-folder-empty">${current?'Esta carpeta no tiene subcarpetas.':'Todavía no has creado carpetas. Crea una para empezar a ordenar tus recursos.'}</div>`;
      const up= current ? `<button class="btn" type="button" data-folder-open="${esc(current.parentId||'')}">↑ Carpeta superior</button>` : '';
      const count=assets.filter(a=>a.folderId===activeFolderId).length;
      panel.innerHTML=`<div class="panel-head"><div><h3>Carpetas independientes</h3><small>${folders.length} CARPETAS · ${count} ARCHIVOS EN ESTA UBICACIÓN</small></div><button class="btn" type="button" data-folder-open="">Ver todas</button></div>
        <p class="page-description">Organiza tus recursos sin cambiar su asociación con personajes o capítulos. Una imagen puede pertenecer a una carpeta y, al mismo tiempo, estar asociada a un personaje.</p>
        <div class="aurion-folder-breadcrumb">${breadcrumb}</div>
        <div class="aurion-folder-toolbar">${up}${current?`<button class="btn" type="button" data-folder-rename="${esc(current.id)}">Renombrar esta carpeta</button><button class="btn danger" type="button" data-folder-delete="${esc(current.id)}">Eliminar esta carpeta</button>`:''}</div>
        ${childMarkup}
        <form class="aurion-folder-create" id="aurionFolderCreateForm"><div class="field"><label for="aurionFolderName">NOMBRE DE LA NUEVA CARPETA</label><input id="aurionFolderName" maxlength="70" class="field-input" placeholder="Ej. Ilustraciones, Retratos, Concept art" required></div><div class="field"><label for="aurionFolderParent">UBICACIÓN</label><select id="aurionFolderParent" class="field-input"><option value="">Carpeta principal</option>${folderOptions(folders,activeFolderId,false)}</select></div><button class="btn primary" type="submit">＋ Crear carpeta</button></form>
        <small class="field-help">Las carpetas se guardan en este dispositivo y se sincronizan con Supabase al publicar. Las carpetas vacías se pueden eliminar; si contienen archivos o subcarpetas, AURION los mueve a la carpeta superior antes de eliminarlas.</small>`;
      const uploadFolder=$('#assetFolder');
      if(uploadFolder){uploadFolder.innerHTML=folderOptions(folders,activeFolderId||'',true);uploadFolder.value=activeFolderId||'';}
      const filter=$('#assetFolderFilter');
      if(filter){const previous=activeFolderId||(filter.value==='__none__'?'__none__':'');filter.innerHTML=`<option value="">Todas las carpetas</option><option value="__none__">Sin carpeta</option>${folderOptions(folders,'',false)}`;filter.value=(previous==='__none__'||folders.some(f=>f.id===previous))?previous:'';}
      const parentSelect=$('#aurionFolderParent');if(parentSelect)parentSelect.value=activeFolderId||'';
    }catch(err){panel.innerHTML=`<div class="callout"><b>No se pudo abrir el organizador de carpetas.</b><p>${esc(err.message||'Error de almacenamiento local.')}</p></div>`;}
  }
  async function mountFolderTools(){
    if(!$('#assetUploadForm'))return;
    let panel=$('#aurionFolderManager');
    if(!panel){
      panel=document.createElement('section');panel.id='aurionFolderManager';panel.className='panel aurion-folder-manager';
      const backup=$('.asset-media-backup'),heading=$('#assetLibraryGrid')?.closest('.section-heading');
      if(backup)backup.before(panel);else if(heading)heading.before(panel);else $('.asset-upload-layout')?.after(panel);
    }
    const grid=$('#assetUploadForm .field-grid');
    if(grid&&!$('#assetFolder')){
      const field=document.createElement('div');field.className='field aurion-upload-folder-field';
      field.innerHTML='<label for="assetFolder">CARPETA INDEPENDIENTE</label><select id="assetFolder" class="field-input"><option value="">Sin carpeta</option></select><small class="field-help">Organiza este recurso por separado de su personaje o capítulo asociado.</small>';
      const position=$('#assetPosition')?.closest('.field');
      if(position?.parentElement===grid)position.after(field);else grid.append(field);
    }
    const filters=$('.filter-row');
    if(filters&&!$('#assetFolderFilter')){
      const select=document.createElement('select');select.className='filter-select';select.id='assetFolderFilter';select.setAttribute('aria-label','Filtrar por carpeta');
      select.innerHTML='<option value="">Todas las carpetas</option><option value="__none__">Sin carpeta</option>';
      filters.append(select);
    }
    await renderFolderManager();
  }
  async function syncFoldersToCloud(){
    if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Inicia sesión como administradora para sincronizar las carpetas.');
    const db=await openDB(),tx=db.transaction('folders','readonly'),req=tx.objectStore('folders').getAll();
    const rows=await new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);});
    let count=0;
    for(const folder of rows){
      if(folder.isDeleted){if(folder.syncState==='synced')continue;await window.ArchiveCloud.archiveMediaFolder(folder.id);}
      else await window.ArchiveCloud.saveMediaFolder({id:folder.id,name:folder.name,description:folder.description||'',parentId:folder.parentId||null});
      folder.syncState='synced';folder.updated=new Date().toISOString();await updateFolder(folder);count++;
    }
    folderCache=(await allFolders());
    return count;
  }
  async function createFolderFromForm(form){
    const name=$('#aurionFolderName',form)?.value.trim().replace(/\s+/g,' ');
    const parentId=$('#aurionFolderParent',form)?.value||null;
    if(!name)throw new Error('Escribe un nombre para la carpeta.');
    if(name.length>70)throw new Error('El nombre debe tener 70 caracteres o menos.');
    if(folderCache.some(f=>(f.parentId||null)===parentId&&f.name.toLocaleLowerCase('es')===name.toLocaleLowerCase('es')))throw new Error('Ya existe una carpeta con ese nombre en esta ubicación.');
    const folder={id:makeId(),name,parentId,description:'',created:new Date().toISOString(),updated:new Date().toISOString(),isDeleted:false,syncState:'local-only'};
    await addFolder(folder);activeFolderId=folder.id;localStorage.setItem('aurion-media-active-folder',activeFolderId);
    if(window.ArchiveCloud?.isAdmin?.()){
      try{await window.ArchiveCloud.saveMediaFolder({id:folder.id,name:folder.name,description:'',parentId:folder.parentId});folder.syncState='synced';await updateFolder(folder);}
      catch(err){folder.syncError=err.message||'Sincronización pendiente';await updateFolder(folder);}
    }
    form.reset();await renderFolderManager();const folderFilter=$('#assetFolderFilter'),folderSelect=$('#assetFolder');if(folderFilter)folderFilter.value=activeFolderId;if(folderSelect)folderSelect.value=activeFolderId;await renderLibrary();
    toast('Carpeta creada',folder.syncState==='synced'?'Guardada en este dispositivo y Supabase.':'Guardada localmente; se enviará al sincronizar cambios.');
  }
  async function renameFolder(id){
    const folder=folderCache.find(f=>f.id===id);if(!folder)return;
    const name=prompt('Nuevo nombre de la carpeta:',folder.name);if(name===null)return;
    const clean=name.trim().replace(/\s+/g,' ');if(!clean||clean.length>70){toast('Nombre no válido','Usa entre 1 y 70 caracteres.');return;}
    if(folderCache.some(f=>f.id!==id&&(f.parentId||null)===(folder.parentId||null)&&f.name.toLocaleLowerCase('es')===clean.toLocaleLowerCase('es'))){toast('Ese nombre ya existe en esta ubicación.');return;}
    folder.name=clean;folder.updated=new Date().toISOString();folder.syncState='pending';await updateFolder(folder);
    if(window.ArchiveCloud?.isAdmin?.()){try{await window.ArchiveCloud.saveMediaFolder({id:folder.id,name:folder.name,description:folder.description||'',parentId:folder.parentId||null});folder.syncState='synced';await updateFolder(folder);}catch(err){folder.syncError=err.message;await updateFolder(folder);}}
    await renderFolderManager();await renderLibrary();toast('Carpeta renombrada',folder.syncState==='synced'?'Cambio sincronizado.':'El cambio local se enviará al sincronizar.');
  }
  async function removeFolder(id){
    const folder=folderCache.find(f=>f.id===id);if(!folder)return;
    const childFolders=folderCache.filter(f=>f.parentId===id);
    const assets=await allAssets(),linked=assets.filter(a=>a.folderId===id);
    const destination=folder.parentId||'';
    if((linked.some(a=>a.cloudId)||folder.syncState==='synced')&&!window.ArchiveCloud?.isAdmin?.()){toast('Se requiere la sesión administradora','La carpeta tiene contenido sincronizado.');return;}
    if(!confirm(`Se eliminará «${folder.name}». ${linked.length} archivo(s) y ${childFolders.length} subcarpeta(s) se moverán a la ubicación superior. Los archivos no se borrarán. ¿Continuar?`))return;
    for(const asset of linked){asset.folderId=destination;asset.folderSyncPending=!!asset.cloudId;await updateAsset(asset);}
    for(const child of childFolders){child.parentId=destination;child.syncState='pending';child.updated=new Date().toISOString();await updateFolder(child);}
    folder.isDeleted=true;folder.updated=new Date().toISOString();folder.syncState='pending';await updateFolder(folder);
    if(window.ArchiveCloud?.isAdmin?.()){
      for(const asset of linked){if(asset.cloudId){try{await window.ArchiveCloud.updateMedia(asset.cloudId,{folderId:asset.folderId||null});asset.folderSyncPending=false;await updateAsset(asset);}catch(err){asset.folderSyncPending=true;asset.cloudError=err.message;await updateAsset(asset);}}}
      for(const child of childFolders){try{await window.ArchiveCloud.saveMediaFolder({id:child.id,name:child.name,description:child.description||'',parentId:child.parentId||null});child.syncState='synced';await updateFolder(child);}catch{}}
      if(folder.syncState!=='synced'){try{await window.ArchiveCloud.archiveMediaFolder(folder.id);folder.syncState='synced';await updateFolder(folder);}catch(err){folder.syncError=err.message;await updateFolder(folder);}}
      else {try{await window.ArchiveCloud.archiveMediaFolder(folder.id);folder.syncState='synced';await updateFolder(folder);}catch(err){folder.syncError=err.message;await updateFolder(folder);}}
    }
    if(activeFolderId===id)activeFolderId=destination;
    localStorage.setItem('aurion-media-active-folder',activeFolderId);
    await renderFolderManager();await renderLibrary();toast('Carpeta eliminada','Los archivos se conservaron en la carpeta superior.');
  }
  async function moveAssetToFolder(id,folderId){
    const asset=(await allAssets()).find(a=>a.id===id);if(!asset)return;
    const valid=folderId===''||folderCache.some(f=>f.id===folderId);if(!valid){toast('La carpeta seleccionada ya no existe.');return;}
    asset.folderId=folderId;asset.folderSyncPending=!!asset.cloudId;await updateAsset(asset);
    if(asset.cloudId&&window.ArchiveCloud?.isAdmin?.()){
      try{await window.ArchiveCloud.updateMedia(asset.cloudId,{folderId:folderId||null});asset.folderSyncPending=false;await updateAsset(asset);}
      catch(err){asset.cloudError=err.message||'No se pudo sincronizar la carpeta';await updateAsset(asset);toast('Cambio guardado localmente', 'La carpeta se sincronizará más adelante.');}
    }
    await renderLibrary();await renderFolderManager();
    toast('Recurso reubicado',asset.folderSyncPending?'Cambio pendiente de sincronización.':'Carpeta actualizada.');
  }

  async function afterRender(page){
    revokeUnused();
    const slots=$$('[data-asset-target]');
    for(const node of slots){if(node.id==='mediaLibraryAssets'||node.id==='assetLibraryGrid')continue;await renderTarget(node.dataset.assetTarget,node,node.dataset.assetPosition||'end');}
    if(page==='assets'){await mountFolderTools();await renderFolderManager();await renderLibrary();}
    if(page==='multimedia')await renderTarget('global',$('#mediaLibraryAssets')||document.createElement('div'));
  }
  function selectionSummary(){const f=$('#assetFiles');const count=f?.files?.length||0;const n=$('#assetSelectionCount');if(n)n.textContent=`${count} ARCHIVO${count===1?'':'S'} SELECCIONADO${count===1?'':'S'}`;}
  document.addEventListener('dragover',e=>{const zone=e.target.closest('.asset-dropzone');if(zone){e.preventDefault();zone.classList.add('dragging');}});
  document.addEventListener('dragleave',e=>{const zone=e.target.closest('.asset-dropzone');if(zone&&!zone.contains(e.relatedTarget))zone.classList.remove('dragging');});
  document.addEventListener('drop',e=>{const zone=e.target.closest('.asset-dropzone');if(!zone)return;e.preventDefault();zone.classList.remove('dragging');const input=$('#assetFiles');if(input&&e.dataTransfer?.files?.length){input.files=e.dataTransfer.files;selectionSummary();}});
  document.addEventListener('change',async e=>{
    if(e.target.id==='assetFiles')selectionSummary();
    if(['assetSearch','assetTypeFilter','assetTargetFilter','assetFolderFilter'].includes(e.target.id)){
      if(e.target.id==='assetFolderFilter'){activeFolderId=e.target.value&&e.target.value!=='__none__'?e.target.value:'';localStorage.setItem('aurion-media-active-folder',activeFolderId);}
      renderFolderManager();renderLibrary();
    }
    if(e.target.matches('[data-asset-move]'))moveAssetToFolder(e.target.dataset.assetMove,e.target.value).catch(err=>toast('No se pudo mover el recurso',err.message||'Error.'));
    if(e.target.id==='assetMediaBackupFile'&&e.target.files?.[0]){
      const file=e.target.files[0];
      try{
        if(!confirm(`Se incorporarán los recursos del respaldo «${file.name}». Los archivos con el mismo ID se actualizarán y los demás se conservarán. ¿Continuar?`))return;
        const result=await importMediaBackup(file);toast('Biblioteca multimedia restaurada',`${result.count} recursos · ${prettySize(result.bytes)}. Se guardaron localmente.`);
      }catch(err){toast('No se pudo restaurar el respaldo multimedia',err.message||'Comprueba el ZIP.');}
      finally{e.target.value='';}
    }
  });
  document.addEventListener('click',async e=>{
    const retry=e.target.closest('[data-asset-retry]');if(!retry)return;
    const grid=retry.closest('#assetLibraryGrid'),targetNode=retry.closest('[data-asset-target]');
    retry.disabled=true;retry.textContent='Comprobando…';dbPromise=null;
    if(grid)await renderLibrary();
    else if(targetNode)await renderTarget(targetNode.dataset.assetTarget,targetNode,targetNode.dataset.assetPosition||'end');
    else{retry.disabled=false;retry.textContent='Reintentar';}
  });
  document.addEventListener('input',e=>{if(e.target.id==='assetSearch')renderLibrary();});
  document.addEventListener('submit',async e=>{
    if(e.target.id==='aurionFolderCreateForm'){e.preventDefault();try{await createFolderFromForm(e.target);}catch(err){toast('No se pudo crear la carpeta',err.message||'Error local.');}return;}
    if(e.target.id!=='assetUploadForm')return;
    e.preventDefault();const files=[...($('#assetFiles')?.files||[])];if(!files.length){toast('Selecciona al menos un archivo');return;}
    const category=$('#assetCategory').value,target=$('#assetTarget').value,position=target.startsWith('chapter:')?($('#assetPosition')?.value||'end'):'end',folderId=$('#assetFolder')?.value||'',creator=$('#assetCreator').value.trim(),license=$('#assetLicense').value.trim(),note=$('#assetNote').value.trim(),title=$('#assetTitle').value.trim(),shareRequested=$('#assetShareWithVisitors')?.checked===true,isPublished=shareRequested;
    const submit=e.target.querySelector('[type="submit"]');if(submit){submit.disabled=true;submit.textContent='Guardando…';}
    try{
      if(shareRequested&&window.ArchiveCloud?.isAdmin?.())await syncFoldersToCloud();
      const estimate=await navigator.storage?.estimate?.();
      if(estimate?.quota&&estimate.usage+files.reduce((n,f)=>n+f.size,0)>estimate.quota*.92)throw new Error('El almacenamiento local se acerca a su límite. Elimina archivos que no uses o reduce su tamaño.');
      for(let i=0;i<files.length;i++){
        const file=files[i];
        const record={id:`asset-${Date.now()}-${Math.random().toString(36).slice(2,9)}`,name:file.name,title:title||file.name,type:file.type||'application/octet-stream',group:fileGroup(file.type||''),size:file.size,category,target,position,folderId,creator,license,note,created:new Date().toISOString(),blob:file,isPublished,shareRequested,syncState:'local-only'};
        await addAsset(record);
        if(shareRequested&&window.ArchiveCloud?.isAdmin?.()){
          try{const shared=await window.ArchiveCloud.uploadMedia(file,{target,position,folderId:folderId||null,title:title||file.name,category,description:note,creator,license,isPublished});record.cloudId=shared.id;record.syncState='synced';await updateAsset(record);}
          catch(uploadError){record.cloudError=uploadError.message||'No se pudo publicar';record.syncState='pending';await updateAsset(record);}
        }
      }
      e.target.reset();selectionSummary();syncFolderSelection();const cloudCount=(await allAssets()).filter(a=>a.created>=new Date(Date.now()-120000).toISOString()&&a.cloudId).length;toast('Recursos incorporados',window.ArchiveCloud?.isAdmin?.()?`${files.length} guardados; ${cloudCount} compartidos en Supabase`:`${files.length} archivo(s) guardados localmente. Puedes compartirlos más adelante al conectar Supabase.`);await renderLibrary();if(window.ArchiveApp?.syncCloudPublic&&window.ArchiveCloud?.isConfigured?.())window.ArchiveCloud.renderPageMedia?.('multimedia',null).catch(()=>{});
    }catch(err){toast('No se pudieron guardar los recursos',err.message||'Error de almacenamiento');}
    finally{if(submit){submit.disabled=false;submit.textContent='Guardar en mi biblioteca';}}
  });
  async function publishLocalToCloud(){
    if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Inicia sesión como administradora para compartir los recursos.');
    await syncFoldersToCloud();
    const list=await allAssets();let uploaded=0,failed=[];
    for(const record of list){
      try{
        if(record.cloudId&&record.folderSyncPending){await window.ArchiveCloud.updateMedia(record.cloudId,{folderId:record.folderId||null});record.folderSyncPending=false;record.syncState='synced';await updateAsset(record);continue;}
        if(record.cloudId||!record.blob||record.shareRequested!==true)continue;
        const shared=await window.ArchiveCloud.uploadMedia(record.blob,{target:record.target,position:record.position||'end',folderId:record.folderId||null,title:record.title||record.name,category:record.category,description:record.note,creator:record.creator,license:record.license,isPublished:record.isPublished===true});
        record.cloudId=shared.id;record.syncState='synced';delete record.cloudError;await updateAsset(record);uploaded++;
      }catch(err){record.cloudError=err.message||'Error de publicación';record.syncState='pending';await updateAsset(record);failed.push(record.name);}
    }
    if(failed.length)toast('Algunos archivos no se publicaron',failed.slice(0,3).join(', '));return uploaded;
  }
  async function getAsset(id){return (await allAssets()).find(x=>x.id===id)||null;}
  async function startCustomAmbient(){
    const id=localStorage.getItem('archive-custom-ambient-id');if(!id)return false;
    window.ArchiveAudioControl?.stopProceduralAmbient?.();
    try{const record=await getAsset(id);if(!record||!record.type.startsWith('audio/'))return false;
      if(customAmbient){customAmbient.pause();customAmbient.src='';}if(customAmbientUrl){URL.revokeObjectURL(customAmbientUrl);customAmbientUrl=null;}
      const settings=JSON.parse(localStorage.getItem('archive-settings')||'{}');customAmbientUrl=URL.createObjectURL(record.blob);customAmbient=new Audio(customAmbientUrl);customAmbient.loop=true;customAmbient.volume=Math.max(0,Math.min(1,Number(settings.musicVolume??.55)*Number(settings.master??.86)));await customAmbient.play();return true;
    }catch(e){toast('No se pudo reproducir la pista propia',e.message||'Comprueba el formato del audio.');return false;}
  }
  function stopCustomAmbient(){if(customAmbient){customAmbient.pause();customAmbient.currentTime=0;customAmbient.src='';customAmbient=null;}if(customAmbientUrl){URL.revokeObjectURL(customAmbientUrl);customAmbientUrl=null;}}
  function setMusicVolume(v){if(customAmbient){const settings=JSON.parse(localStorage.getItem('archive-settings')||'{}');customAmbient.volume=Math.max(0,Math.min(1,Number(v||0)*Number(settings.master??.86)));}}
  async function selectEffect(id){
    const record=await getAsset(id);if(!record||!record.type.startsWith('audio/')){toast('El archivo seleccionado no es audio');return;}
    const category=record.category||'Efecto de sonido';
    const key=category==='Efecto de clic'?'click':category==='Transición de página'?'page':category==='Cierre de ventana'?'close':category==='Cambio de pestaña'?'tab':category==='Minimización de ventana'?'minimize':category==='Maximización de ventana'?'maximize':category==='Confirmación'?'success':category==='Error'?'error':category==='Notificación'?'notification':'open';
    localStorage.setItem(`archive-custom-sfx-${key}`,id);await loadCustomEffects();toast('Efecto personalizado asignado',category);
    if(window.ArchiveAssets?.playInteractionSound)window.ArchiveAssets.playInteractionSound(key==='notification'?'success':key);
  }
  async function loadCustomEffects(){
    for(const [k,v] of customEffects){try{URL.revokeObjectURL(v.url);}catch{}}
    customEffects.clear();
    for(const key of ['click','page','open','close','tab','minimize','maximize','success','error','notification']){
      const id=localStorage.getItem(`archive-custom-sfx-${key}`);if(!id)continue;
      const rec=await getAsset(id);if(rec?.type.startsWith('audio/'))customEffects.set(key,{url:URL.createObjectURL(rec.blob),volume:1});
    }
  }
  function playInteractionSound(type){
    let key=type==='key'?'click':type;
    const fallback=key==='close'?'open':['success','error'].includes(key)?'notification':null;
    const item=customEffects.get(key)||(fallback?customEffects.get(fallback):null);if(!item)return false;
    try{const audio=new Audio(item.url);const settings=JSON.parse(localStorage.getItem('archive-settings')||'{}');audio.volume=Math.max(0,Math.min(1,Number(settings.uiVolume??.84)*Number(settings.master??.86)));audio.play().catch(()=>{});return true;}catch{return false;}
  }
  document.addEventListener('click',async e=>{
    const folderOpen=e.target.closest('[data-folder-open]');
    if(folderOpen){activeFolderId=folderOpen.dataset.folderOpen||'';localStorage.setItem('aurion-media-active-folder',activeFolderId);await renderFolderManager();const filter=$('#assetFolderFilter'),upload=$('#assetFolder');if(filter)filter.value=activeFolderId;if(upload)upload.value=activeFolderId;await renderLibrary();return;}
    const folderRename=e.target.closest('[data-folder-rename]');
    if(folderRename){await renameFolder(folderRename.dataset.folderRename);return;}
    const folderDelete=e.target.closest('[data-folder-delete]');
    if(folderDelete){await removeFolder(folderDelete.dataset.folderDelete);return;}
    const exportBackup=e.target.closest('[data-asset-action="export-media-backup"]');
    if(exportBackup){const button=exportBackup;button.disabled=true;try{const result=await exportMediaBackup();toast('Respaldo multimedia creado',`${result.count} recursos · ${prettySize(result.bytes)} · formato ZIP`);}catch(err){toast('No se pudo crear el respaldo',err.message);}finally{button.disabled=false;}return;}
    const importBackup=e.target.closest('[data-asset-action="import-media-backup"]');
    if(importBackup){$('#assetMediaBackupFile')?.click();return;}
    const share=e.target.closest('[data-asset-share]');if(share){try{const record=await getAsset(share.dataset.assetShare);if(!record)return;record.shareRequested=record.shareRequested!==true;record.isPublished=record.shareRequested;if(!record.shareRequested&&!record.cloudId)record.syncState='local-only';await updateAsset(record);toast(record.shareRequested?'Recurso marcado para compartir':'Publicación desmarcada',record.shareRequested?'Se publicará únicamente cuando pulses Sincronizar cambios locales con tu cuenta propietaria.':'El archivo seguirá guardado solo en este dispositivo.');await renderLibrary();}catch(err){toast('No se pudo actualizar el permiso',err.message||'Inténtalo de nuevo.');}return;}
    const music=e.target.closest('[data-use-background]');if(music){const id=music.dataset.useBackground;localStorage.setItem('archive-custom-ambient-id',id);const settings=JSON.parse(localStorage.getItem('archive-settings')||'{}');if(settings.sound&&settings.ambient)await startCustomAmbient();toast('Pista seleccionada',settings.sound&&settings.ambient?'La música personalizada está reproduciéndose.':'Activa Música ambiental en Configuración para escucharla.');return;}
    const effect=e.target.closest('[data-use-effect]');if(effect){await selectEffect(effect.dataset.useEffect);return;}
    const del=e.target.closest('[data-asset-delete]');if(del){if(!confirm('¿Eliminar este archivo de la biblioteca local? Si fue publicado, también se archivará la ficha compartida cuando tengas sesión administradora.'))return;try{const asset=(await allAssets()).find(x=>String(x.id)===String(del.dataset.assetDelete));if(asset?.cloudId&&window.ArchiveCloud?.isAdmin?.())await window.ArchiveCloud.archiveMedia(asset.cloudId);await deleteAsset(del.dataset.assetDelete);revokeUnused();del.closest('[data-asset-card]')?.remove();toast('Archivo eliminado','La copia compartida se archivó si pertenecía a tu cuenta administradora.');if($('#assetLibraryGrid'))await renderLibrary();}catch(err){toast('No se pudo eliminar',err.message);}return;}
    const download=e.target.closest('[data-asset-download]');if(download){try{const a=(await allAssets()).find(x=>x.id===download.dataset.assetDownload);if(!a)return;const url=URL.createObjectURL(a.blob),link=document.createElement('a');link.href=url;link.download=a.name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('Descarga preparada',a.name);}catch(err){toast('No se pudo descargar',err.message);}return;}
  });
  window.ArchiveAssets={afterRender,refresh:renderLibrary,startCustomAmbient,stopCustomAmbient,setMusicVolume,playInteractionSound,loadCustomEffects,publishLocalToCloud,exportMediaBackup,importMediaBackup,syncFoldersToCloud,pullFoldersFromCloud,renderFolderManager};
  loadCustomEffects().catch(()=>{});
})();
