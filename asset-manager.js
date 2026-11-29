/* Gestor de archivos personales. Los binarios permanecen en IndexedDB del navegador. */
(() => {
  'use strict';
  const D=window.ARCHIVE_DATA;
  const DB_NAME='kyokkoshin-archive-assets';
  const DB_VERSION=1;
  let dbPromise=null, customAmbient=null, customAmbientUrl=null;
  const objectUrls=new Map(), customEffects=new Map();
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function toast(msg,sub=''){if(window.__archiveToast){window.__archiveToast(msg,sub);return;}const region=$('#toastRegion');if(!region)return;const node=document.createElement('div');node.className='toast';node.textContent=msg+(sub?' · '+sub:'');region.append(node);setTimeout(()=>node.remove(),3200);}
  function openDB(){
    if(dbPromise)return dbPromise;
    dbPromise=new Promise((resolve,reject)=>{
      if(!('indexedDB'in window)){reject(new Error('IndexedDB no está disponible en este navegador.'));return;}
      const req=indexedDB.open(DB_NAME,DB_VERSION);
      req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('assets')){const st=db.createObjectStore('assets',{keyPath:'id'});st.createIndex('target','target',{unique:false});st.createIndex('created','created',{unique:false});st.createIndex('type','type',{unique:false});}};
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error('No se pudo abrir la biblioteca local.'));
    });return dbPromise;
  }
  async function allAssets(){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readonly'),req=tx.objectStore('assets').getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);});}
  async function addAsset(record){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readwrite');tx.objectStore('assets').add(record);tx.oncomplete=()=>resolve(record);tx.onerror=()=>reject(tx.error||new Error('No se pudo guardar el archivo.'));});}
  async function deleteAsset(id){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readwrite');tx.objectStore('assets').delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
  async function updateAsset(record){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readwrite');tx.objectStore('assets').put(record);tx.oncomplete=()=>resolve(record);tx.onerror=()=>reject(tx.error||new Error('No se pudo actualizar el recurso.'));});}

  const MEDIA_BACKUP_LIMIT=150*1024*1024;
  const MEDIA_BACKUP_FORMAT='aurion-media-library-backup';
  function downloadBlob(blob,filename){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2500);}
  function safeAssetName(name){return String(name||'recurso').normalize('NFKC').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').replace(/\s+/g,'_').slice(0,120)||'recurso';}
  async function exportMediaBackup(){
    if(!window.AurionMediaBackup?.createZip)throw new Error('No se cargó el módulo de respaldo multimedia. Recarga AURION.');
    const rows=await allAssets();if(!rows.length)throw new Error('La biblioteca multimedia está vacía.');
    const total=rows.reduce((n,x)=>n+Number(x.blob?.size||0),0);
    if(total>MEDIA_BACKUP_LIMIT)throw new Error(`La biblioteca ocupa ${prettySize(total)}. El respaldo integrado admite hasta ${prettySize(MEDIA_BACKUP_LIMIT)} por operación; descarga los recursos grandes por separado.`);
    const entries=[],manifest={format:MEDIA_BACKUP_FORMAT,version:1,createdAt:new Date().toISOString(),app:'AURION',assets:[]};
    for(let i=0;i<rows.length;i++){
      const record=rows[i];if(!(record.blob instanceof Blob))continue;
      const path=`files/${String(i+1).padStart(5,'0')}_${safeAssetName(record.name)}`;
      const meta={id:String(record.id),name:String(record.name||'recurso'),title:String(record.title||record.name||'Recurso'),type:String(record.type||'application/octet-stream'),group:String(record.group||fileGroup(record.type||'')),size:Number(record.blob.size),category:String(record.category||''),target:String(record.target||'global'),position:String(record.position||'end'),creator:String(record.creator||''),license:String(record.license||''),note:String(record.note||''),created:String(record.created||new Date().toISOString()),isPublished:record.isPublished===true,shareRequested:record.shareRequested===true,path};
      manifest.assets.push(meta);entries.push({name:path,blob:record.blob});
    }
    if(!manifest.assets.length)throw new Error('No se encontraron archivos binarios válidos para respaldar.');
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
    if(!manifest||manifest.format!==MEDIA_BACKUP_FORMAT||manifest.version!==1||!Array.isArray(manifest.assets))throw new Error('El formato del respaldo multimedia no es compatible.');
    if(manifest.assets.length>10000)throw new Error('El respaldo contiene demasiados recursos.');
    const total=manifest.assets.reduce((n,x)=>n+Number(x?.size||0),0);
    if(total>MEDIA_BACKUP_LIMIT)throw new Error(`El respaldo supera el límite de ${prettySize(MEDIA_BACKUP_LIMIT)} por operación.`);
    const records=[];
    for(const meta of manifest.assets){
      if(!meta||typeof meta.id!=='string'||typeof meta.name!=='string'||typeof meta.path!=='string'||!meta.path.startsWith('files/'))throw new Error('El manifiesto contiene un recurso con metadatos inválidos.');
      const entry=files.get(meta.path);if(!entry)throw new Error(`Falta el archivo binario ${meta.name} dentro del ZIP.`);
      if(entry.blob.size!==Number(meta.size))throw new Error(`El tamaño de ${meta.name} no coincide con su manifiesto.`);
      records.push({id:meta.id,name:meta.name,title:meta.title||meta.name,type:meta.type||'application/octet-stream',group:meta.group||fileGroup(meta.type||''),size:entry.blob.size,category:meta.category||'Otro',target:meta.target||'global',position:meta.position||'end',creator:meta.creator||'',license:meta.license||'',note:meta.note||'',created:meta.created||new Date().toISOString(),isPublished:meta.isPublished===true,shareRequested:meta.shareRequested===true,syncState:'local-only',blob:entry.blob});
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
    return `<article class="asset-card ${compact?'asset-card-compact':''}" data-asset-card="${record.id}"><div class="asset-card-media">${media}</div><div class="asset-card-info"><span class="micro-label">${esc(record.category||type)} · ${prettySize(record.size)}</span><h3>${esc(record.title||record.name)}</h3><p>${esc(record.note||record.name)}</p><small>${esc(targetLabel(record.target))} · ${new Date(record.created).toLocaleDateString('es-CO')}</small><small class="asset-sync-state ${record.cloudId||record.syncState==='synced'?'is-synced':'is-local'}">${record.cloudId||record.syncState==='synced'?'SINCRONIZADO EN LA NUBE':'GUARDADO EN ESTE DISPOSITIVO'}</small>${record.creator?`<small>AUTOR / PROCEDENCIA: ${esc(record.creator)}</small>`:''}${record.license?`<small>USO: ${esc(record.license)}</small>`:''}<div class="asset-card-actions"><button class="btn" data-asset-download="${record.id}">Descargar</button>${type==='audio'?`<button class="btn" data-use-background="${record.id}">Usar como música</button><button class="btn" data-use-effect="${record.id}">Usar como efecto</button>`:''}${!record.cloudId?`<button class="btn" data-asset-share="${record.id}">${record.shareRequested?'Cancelar publicación':'Marcar para compartir'}</button>`:''}<button class="btn danger" data-asset-delete="${record.id}">Eliminar</button></div></div></article>`;
  }
  async function renderTarget(target, node, position='end'){
    try{
      const list=(await allAssets()).filter(a=>a.target===target&&String(a.position||'end')===String(position));
      if(!list.length){if(node.classList.contains('article-inline-assets')){node.innerHTML='';return;}node.innerHTML=`<div class="empty-state asset-empty">Todavía no has asociado archivos a esta sección. <button class="btn" data-page="assets">Añadir recursos propios ↗</button></div>`;return;}
      node.innerHTML=`<div class="asset-inline-grid">${list.map(a=>card(a,true)).join('')}</div>`;
    }catch(e){node.innerHTML=`<div class="pending-stamp">GESTOR LOCAL NO DISPONIBLE</div><p>${esc(e.message)}</p>`;}
  }
  async function renderLibrary(){
    const grid=$('#assetLibraryGrid');if(!grid)return;
    try{
      const list=await allAssets();revokeUnused();
      const q=($('#assetSearch')?.value||'').toLowerCase(),type=$('#assetTypeFilter')?.value||'all',target=$('#assetTargetFilter')?.value||'all';
      const items=list.filter(a=>(type==='all'||fileGroup(a.type)===type)&&(target==='all'||a.target===target)&&(`${a.title} ${a.name} ${a.creator} ${a.note} ${a.category}`).toLowerCase().includes(q));
      $('#assetLibraryCount').textContent=`${items.length} / ${list.length} RECURSOS`;
      grid.innerHTML=items.length?items.sort((a,b)=>String(b.created).localeCompare(String(a.created))).map(a=>card(a)).join(''):`<div class="empty-state">${list.length?'No hay archivos que coincidan con los filtros.':'Tu biblioteca personal está vacía. Selecciona archivos en el panel superior para empezar a crear tu propio repositorio visual y documental.'}</div>`;
    }catch(e){grid.innerHTML=`<div class="callout"><b>Biblioteca no disponible.</b><p>${esc(e.message)}</p></div>`;}
  }
  async function afterRender(page){
    revokeUnused();
    const slots=$$('[data-asset-target]');
    for(const node of slots){if(node.id==='mediaLibraryAssets'||node.id==='assetLibraryGrid')continue;await renderTarget(node.dataset.assetTarget,node,node.dataset.assetPosition||'end');}
    if(page==='assets')await renderLibrary();
    if(page==='multimedia')await renderTarget('global',$('#mediaLibraryAssets')||document.createElement('div'));
  }
  function selectionSummary(){const f=$('#assetFiles');const count=f?.files?.length||0;const n=$('#assetSelectionCount');if(n)n.textContent=`${count} ARCHIVO${count===1?'':'S'} SELECCIONADO${count===1?'':'S'}`;}
  document.addEventListener('dragover',e=>{const zone=e.target.closest('.asset-dropzone');if(zone){e.preventDefault();zone.classList.add('dragging');}});
  document.addEventListener('dragleave',e=>{const zone=e.target.closest('.asset-dropzone');if(zone&&!zone.contains(e.relatedTarget))zone.classList.remove('dragging');});
  document.addEventListener('drop',e=>{const zone=e.target.closest('.asset-dropzone');if(!zone)return;e.preventDefault();zone.classList.remove('dragging');const input=$('#assetFiles');if(input&&e.dataTransfer?.files?.length){input.files=e.dataTransfer.files;selectionSummary();}});
  document.addEventListener('change',async e=>{
    if(e.target.id==='assetFiles')selectionSummary();
    if(['assetSearch','assetTypeFilter','assetTargetFilter'].includes(e.target.id))renderLibrary();
    if(e.target.id==='assetMediaBackupFile'&&e.target.files?.[0]){
      const file=e.target.files[0];
      try{
        if(!confirm(`Se incorporarán los recursos del respaldo «${file.name}». Los archivos con el mismo ID se actualizarán y los demás se conservarán. ¿Continuar?`))return;
        const result=await importMediaBackup(file);toast('Biblioteca multimedia restaurada',`${result.count} recursos · ${prettySize(result.bytes)}. Se guardaron localmente.`);
      }catch(err){toast('No se pudo restaurar el respaldo multimedia',err.message||'Comprueba el ZIP.');}
      finally{e.target.value='';}
    }
  });
  document.addEventListener('input',e=>{if(e.target.id==='assetSearch')renderLibrary();});
  document.addEventListener('submit',async e=>{
    if(e.target.id!=='assetUploadForm')return;
    e.preventDefault();const files=[...($('#assetFiles')?.files||[])];if(!files.length){toast('Selecciona al menos un archivo');return;}
    const category=$('#assetCategory').value,target=$('#assetTarget').value,position=target.startsWith('chapter:')?($('#assetPosition')?.value||'end'):'end',creator=$('#assetCreator').value.trim(),license=$('#assetLicense').value.trim(),note=$('#assetNote').value.trim(),title=$('#assetTitle').value.trim(),shareRequested=$('#assetShareWithVisitors')?.checked===true,isPublished=shareRequested;
    const submit=e.target.querySelector('[type="submit"]');if(submit){submit.disabled=true;submit.textContent='Guardando…';}
    try{
      const estimate=await navigator.storage?.estimate?.();
      if(estimate?.quota&&estimate.usage+files.reduce((n,f)=>n+f.size,0)>estimate.quota*.92)throw new Error('El almacenamiento local se acerca a su límite. Elimina archivos que no uses o reduce su tamaño.');
      for(let i=0;i<files.length;i++){
        const file=files[i];
        const record={id:`asset-${Date.now()}-${Math.random().toString(36).slice(2,9)}`,name:file.name,title:title||file.name,type:file.type||'application/octet-stream',group:fileGroup(file.type||''),size:file.size,category,target,position,creator,license,note,created:new Date().toISOString(),blob:file,isPublished,shareRequested,syncState:'local-only'};
        await addAsset(record);
        if(shareRequested&&window.ArchiveCloud?.isAdmin?.()){
          try{const shared=await window.ArchiveCloud.uploadMedia(file,{target,position,title:title||file.name,category,description:note,creator,license,isPublished});record.cloudId=shared.id;record.syncState='synced';await updateAsset(record);}
          catch(uploadError){record.cloudError=uploadError.message||'No se pudo publicar';record.syncState='pending';await updateAsset(record);}
        }
      }
      e.target.reset();selectionSummary();const cloudCount=(await allAssets()).filter(a=>a.created>=new Date(Date.now()-120000).toISOString()&&a.cloudId).length;toast('Recursos incorporados',window.ArchiveCloud?.isAdmin?.()?`${files.length} guardados; ${cloudCount} compartidos en Supabase`:`${files.length} archivo(s) guardados localmente. Puedes compartirlos más adelante al conectar Supabase.`);await renderLibrary();if(window.ArchiveApp?.syncCloudPublic&&window.ArchiveCloud?.isConfigured?.())window.ArchiveCloud.renderPageMedia?.('multimedia',null).catch(()=>{});
    }catch(err){toast('No se pudieron guardar los recursos',err.message||'Error de almacenamiento');}
    finally{if(submit){submit.disabled=false;submit.textContent='Guardar en mi biblioteca';}}
  });
  async function publishLocalToCloud(){
    if(!window.ArchiveCloud?.isAdmin?.())throw new Error('Inicia sesión como administradora para compartir los recursos.');
    const list=await allAssets();let uploaded=0,failed=[];
    for(const record of list){if(record.cloudId||!record.blob||record.shareRequested!==true)continue;try{const shared=await window.ArchiveCloud.uploadMedia(record.blob,{target:record.target,position:record.position||'end',title:record.title||record.name,category:record.category,description:record.note,creator:record.creator,license:record.license,isPublished:record.isPublished===true});record.cloudId=shared.id;record.syncState='synced';delete record.cloudError;await updateAsset(record);uploaded++;}catch(err){record.cloudError=err.message||'Error de publicación';record.syncState='pending';await updateAsset(record);failed.push(record.name);}}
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
  window.ArchiveAssets={afterRender,refresh:renderLibrary,startCustomAmbient,stopCustomAmbient,setMusicVolume,playInteractionSound,loadCustomEffects,publishLocalToCloud,exportMediaBackup,importMediaBackup};
  loadCustomEffects().catch(()=>{});
})();
