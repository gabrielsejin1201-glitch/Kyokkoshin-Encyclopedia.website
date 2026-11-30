/* AURION V2.5V · Supabase bridge. Uses only the public anon/publishable key in the browser. */
(() => {
  'use strict';
  const CONFIG_KEY='kyok-supabase-config-v1';
  let client=null, currentSession=null, admin=false, adminChecked=false, clientSignature='', recordsChannel=null, connectionState='not-configured', connectionError='', sdkPromise=null, mediaFoldersCache=[];
  const readConfig=()=>{try{return JSON.parse(localStorage.getItem(CONFIG_KEY)||'{}')}catch{return {}}};
  const isPrivateKey=key=>{const value=String(key||'').trim();if(/^sb_secret_/i.test(value))return true;try{const part=value.split('.')[1];if(part){const normalized=part.replace(/-/g,'+').replace(/_/g,'/');const payload=JSON.parse(atob(normalized.padEnd(Math.ceil(normalized.length/4)*4,'=')));return payload?.role==='service_role';}}catch{}return false;};
  const validConfig=c=>!!(c?.url&&c?.anonKey&&/^https:\/\//i.test(c.url)&&!isPrivateKey(c.anonKey));
  function loadSupabaseSdk(){
    if(window.supabase?.createClient)return Promise.resolve(window.supabase);
    if(sdkPromise)return sdkPromise;
    sdkPromise=new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';script.async=true;script.crossOrigin='anonymous';
      const timeout=setTimeout(()=>{script.remove();sdkPromise=null;reject(new Error('No se pudo descargar el cliente de Supabase. AURION seguirá funcionando en modo local.'))},15000);
      script.onload=()=>{clearTimeout(timeout);if(window.supabase?.createClient)resolve(window.supabase);else{sdkPromise=null;reject(new Error('El cliente de Supabase se cargó sin exponer createClient.'));}};
      script.onerror=()=>{clearTimeout(timeout);sdkPromise=null;reject(new Error('No se pudo cargar el cliente de Supabase. Comprueba la conexión a Internet.'));};
      document.head.appendChild(script);
    });
    return sdkPromise;
  }
  function getConfig(){return readConfig();}
  function isConfigured(){return validConfig(readConfig());}
  function isConnected(){return connectionState==='connected';}
  function connectionInfo(){return {state:connectionState,error:connectionError,configured:isConfigured(),connected:isConnected()};}
  async function ensureClient(force=false){
    const config=readConfig();if(!validConfig(config)){connectionState='not-configured';connectionError='';return null;}
    if(!window.supabase?.createClient){try{await loadSupabaseSdk();}catch(error){connectionState='error';connectionError=error?.message||'No se cargó el cliente de Supabase.';throw error;}}
    const signature=config.url+'|'+config.anonKey;
    if(!client||force||signature!==clientSignature){
      client=window.supabase.createClient(config.url,config.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      clientSignature=signature;admin=false;adminChecked=false;
      client.auth.onAuthStateChange((_event,session)=>{currentSession=session;admin=false;adminChecked=false;if(!session){setTimeout(()=>{window.ArchiveUniversal?.applyOverrides?.();window.ArchiveApp?.refreshCurrent?.();},0);}});
    }
    try{const {data,error}=await client.auth.getSession();if(error)throw error;currentSession=data.session||null;connectionError='';if(connectionState!=='checking')connectionState='connected';}
    catch(error){connectionState='error';connectionError=error?.message||'No fue posible contactar con Supabase.';throw error;}
    if(currentSession&&!adminChecked)await checkAdmin();
    return client;
  }
  async function checkAdmin(){
    admin=false;adminChecked=true;if(!client||!currentSession?.user?.id)return false;
    const {data,error}=await client.from('archive_admins').select('user_id').eq('user_id',currentSession.user.id).maybeSingle();
    if(error){admin=false;return false;}admin=!!data;return admin;
  }
  async function configure(config){
    const normalized={url:String(config.url||'').replace(/\/$/,''),anonKey:String(config.anonKey||'').trim()};
    if(isPrivateKey(normalized.anonKey))throw new Error('La clave introducida parece ser service_role o una clave secreta. No puede guardarse en el navegador. Usa únicamente la clave pública anon/publishable.');
    if(!validConfig(normalized))throw new Error('Introduce una URL HTTPS válida y la clave pública anon/publishable del proyecto.');
    localStorage.setItem(CONFIG_KEY,JSON.stringify(normalized));client=null;currentSession=null;admin=false;adminChecked=false;connectionState='configured';connectionError='';
  }
  async function initialize(){if(!isConfigured()){connectionState='not-configured';connectionError='';return false;}connectionState='checking';connectionError='';try{await ensureClient(true);await Promise.all([fetchContentEdits(),fetchSections(),fetchMedia()]);connectionState='connected';return true;}catch(error){connectionState='error';connectionError=error?.message||'No fue posible completar la comprobación de Supabase.';throw error;}}
  async function getSessionInfo(){const c=await ensureClient();if(!c)return {configured:false,authenticated:false,admin:false};const {data,error}=await c.auth.getSession();if(error)throw error;currentSession=data.session||null;if(currentSession&&!adminChecked)await checkAdmin();return {configured:true,authenticated:!!currentSession,admin:isAdmin(),userId:currentSession?.user?.id||null,email:currentSession?.user?.email||null};}
  async function signIn(email,password){const c=await ensureClient();if(!c)throw new Error('Configura primero la URL y la clave pública de Supabase.');const {data,error}=await c.auth.signInWithPassword({email,password});if(error)throw error;currentSession=data.session;await checkAdmin();if(!admin){await c.auth.signOut();currentSession=null;throw new Error('La cuenta inició sesión, pero todavía no figura en archive_admins. Completa el paso de autorización del archivo SUPABASE_SETUP.md.');}return data;}
  async function signOut(){if(!client)return;const {error}=await client.auth.signOut();if(error)throw error;currentSession=null;admin=false;adminChecked=true;window.ArchiveUniversal?.applyOverrides?.();window.ArchiveApp?.refreshCurrent?.();} 
  function isAdmin(){return !!admin&&!!currentSession;}
  async function requireAdmin(){const c=await ensureClient();if(!c)throw new Error('Supabase no está configurado.');if(!isAdmin())throw new Error('Inicia sesión con la cuenta autorizada como administradora.');return c;}
  async function fetchContentEdits(){const c=await ensureClient();if(!c)return [];const {data,error}=await c.from('archive_content_edits').select('chapter_id,title,status,paragraphs,updated_at,is_published').order('updated_at',{ascending:false});if(error)throw error;return data||[];}
  async function saveContentEdit(chapterId,edit){const c=await requireAdmin();const row={chapter_id:chapterId,title:edit.title,status:edit.status,paragraphs:edit.paragraphs||[],is_published:true,updated_at:new Date().toISOString(),updated_by:currentSession.user.id};const {error}=await c.from('archive_content_edits').upsert(row,{onConflict:'chapter_id'});if(error)throw error;return true;}
  async function fetchSections(){const c=await ensureClient();if(!c)return [];const {data,error}=await c.from('archive_sections').select('id,book_id,chapter_id,title,content,status,position,updated_at,is_published,is_deleted').order('position',{ascending:true});if(error)throw error;return data||[];}
  async function saveSection(item){const c=await requireAdmin();const row={id:item.id,book_id:item.bookId,chapter_id:item.chapterId||null,title:item.title,content:item.content,status:item.status,position:item.position||0,is_published:true,is_deleted:!!item.isDeleted,updated_at:new Date().toISOString(),updated_by:currentSession.user.id};if(item.createdBy)row.created_by=item.createdBy;const {error}=await c.from('archive_sections').upsert(row,{onConflict:'id'});if(error)throw error;return true;}
  async function deleteSection(id){const c=await requireAdmin();const {error}=await c.from('archive_sections').update({is_deleted:true,is_published:false,updated_at:new Date().toISOString()}).eq('id',id);if(error)throw error;return true;}
  async function fetchMedia(){
    const c=await ensureClient();if(!c)return [];
    const withFolders='id,title,category,description,file_name,mime_type,storage_path,public_url,creator,license,target_type,target_id,chapter_id,book_id,paragraph_index,folder_id,created_at,updated_at,is_published,is_deleted';
    const legacy='id,title,category,description,file_name,mime_type,storage_path,public_url,creator,license,target_type,target_id,chapter_id,book_id,paragraph_index,created_at,updated_at,is_published,is_deleted';
    let result=await c.from('archive_media').select(withFolders).order('created_at',{ascending:false});
    if(result.error&&/folder_id|column .* does not exist|schema cache/i.test(String(result.error.message||'')))result=await c.from('archive_media').select(legacy).order('created_at',{ascending:false});
    if(result.error)throw result.error;return (result.data||[]).map(x=>({...x,folder_id:x.folder_id||null}));
  }
  async function fetchMediaFolders(){const c=await ensureClient();if(!c)return [];const {data,error}=await c.from('archive_media_folders').select('id,name,description,parent_id,is_deleted,created_at,updated_at').order('name',{ascending:true});if(error)throw error;mediaFoldersCache=data||[];return mediaFoldersCache;}
  function mediaFolderPath(id){
    const parts=[],seen=new Set();let current=mediaFoldersCache.find(f=>f.id===id);
    while(current&&!seen.has(current.id)){seen.add(current.id);parts.unshift(current.name);current=mediaFoldersCache.find(f=>f.id===current.parent_id);}
    return parts.join(' / ')||'Carpeta compartida';
  }
  async function saveMediaFolder(folder={}){const c=await requireAdmin();const name=String(folder.name||'').trim().replace(/\s+/g,' ');if(!name||name.length>70)throw new Error('El nombre de la carpeta debe tener entre 1 y 70 caracteres.');const row={id:String(folder.id||''),name,description:String(folder.description||''),parent_id:folder.parentId||null,is_deleted:false,updated_at:new Date().toISOString(),created_by:currentSession.user.id,updated_by:currentSession.user.id};if(!row.id)throw new Error('La carpeta no tiene identificador.');const {error}=await c.from('archive_media_folders').upsert(row,{onConflict:'id'});if(error)throw error;return row;}
  async function archiveMediaFolder(id){const c=await requireAdmin();const {error}=await c.from('archive_media_folders').update({is_deleted:true,updated_at:new Date().toISOString(),updated_by:currentSession.user.id}).eq('id',id);if(error)throw error;mediaFoldersCache=mediaFoldersCache.filter(x=>x.id!==id);return true;}
  async function restoreMediaFolder(id){const c=await requireAdmin();const {error}=await c.from('archive_media_folders').update({is_deleted:false,updated_at:new Date().toISOString(),updated_by:currentSession.user.id}).eq('id',id);if(error)throw error;return true;}
  async function updateMedia(id,patch={}){const c=await requireAdmin();const allowed={title:String(patch.title||'').trim(),category:String(patch.category||'Recurso'),description:String(patch.description||''),creator:String(patch.creator||''),license:String(patch.license||''),is_published:true,updated_at:new Date().toISOString(),updated_by:currentSession.user.id};if(Object.prototype.hasOwnProperty.call(patch,'folderId'))allowed.folder_id=patch.folderId||null;if(!allowed.title)throw new Error('El título del recurso no puede quedar vacío.');let result=await c.from('archive_media').update(allowed).eq('id',id);if(result.error&&Object.prototype.hasOwnProperty.call(allowed,'folder_id')&&/folder_id|column .* does not exist|schema cache/i.test(String(result.error.message||''))){delete allowed.folder_id;if(patch.folderId)throw new Error('Ejecuta supabase/migration_v25_media_folders.sql para guardar carpetas compartidas.');result=await c.from('archive_media').update(allowed).eq('id',id);}if(result.error)throw result.error;return true;}
  async function replaceMediaFile(id,file){
    const c=await requireAdmin();
    if(!file?.type?.startsWith('image/'))throw new Error('Selecciona un archivo de imagen válido.');
    if(file.size>15*1024*1024)throw new Error('La imagen supera el límite de 15 MB.');
    const {data:old,error:readError}=await c.from('archive_media').select('storage_path').eq('id',id).single();if(readError)throw readError;
    const safeName=String(file.name||'imagen').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9._-]+/g,'-').slice(-100);
    const path=`${currentSession.user.id}/${Date.now()}-${Math.random().toString(36).slice(2,8)}-${safeName}`;
    const {error:uploadError}=await c.storage.from('archive-media').upload(path,file,{contentType:file.type,upsert:false,cacheControl:'3600'});if(uploadError)throw uploadError;
    const {data:publicData}=c.storage.from('archive-media').getPublicUrl(path);
    const {error:updateError}=await c.from('archive_media').update({storage_path:path,public_url:publicData.publicUrl,file_name:file.name,mime_type:file.type,updated_at:new Date().toISOString(),updated_by:currentSession.user.id}).eq('id',id);
    if(updateError){await c.storage.from('archive-media').remove([path]);throw updateError;}
    if(old?.storage_path){const {error:removeError}=await c.storage.from('archive-media').remove([old.storage_path]);if(removeError)console.warn('La imagen anterior no se pudo retirar del almacenamiento.',removeError);}
    return {public_url:publicData.publicUrl,storage_path:path};
  }
  async function archiveMedia(id){const c=await requireAdmin();const {error}=await c.from('archive_media').update({is_deleted:true,is_published:false,updated_at:new Date().toISOString(),updated_by:currentSession.user.id}).eq('id',id);if(error)throw error;return true;}
  async function restoreMedia(id){const c=await requireAdmin();const {error}=await c.from('archive_media').update({is_deleted:false,is_published:true,updated_at:new Date().toISOString(),updated_by:currentSession.user.id}).eq('id',id);if(error)throw error;return true;}
  async function fetchRecords(){const c=await ensureClient();if(!c)return [];const {data,error}=await c.from('archive_records').select('*').order('updated_at',{ascending:false});if(error)throw error;return data||[];}
  async function saveRecord(record){const c=await requireAdmin();const row={id:String(record.id),record_type:String(record.record_type),source_id:record.source_id||null,title:String(record.title||'Registro sin título'),content:String(record.content||''),status:String(record.status||'Pendiente'),is_published:record.record_type==='development_snippet'?false:true,is_deleted:!!record.is_deleted,position:Number(record.position)||0,tags:Array.isArray(record.tags)?record.tags:[],payload:record.payload&&typeof record.payload==='object'?record.payload:{},updated_at:new Date().toISOString(),updated_by:currentSession.user.id};const {error}=await c.from('archive_records').upsert(row,{onConflict:'id'});if(error)throw error;return true;}
  async function invokeEditorialAssistant(payload){const c=await requireAdmin();const {data,error}=await c.functions.invoke('editorial-assistant',{body:payload});if(error)throw error;return data;}
  async function fetchRecordRevisions(recordId){const c=await requireAdmin();let q=c.from('archive_record_revisions').select('id,record_id,operation,changed_at,changed_by,record_snapshot').order('changed_at',{ascending:false});if(recordId)q=q.eq('record_id',recordId);const {data,error}=await q.limit(250);if(error)throw error;return data||[];}
  async function fetchV2Relations(){const c=await ensureClient();if(!c)return [];const {data,error}=await c.from('archive_relations_v2').select('*').order('updated_at',{ascending:false});if(error)throw error;return data||[];}
  async function saveV2Relation(item){const c=await requireAdmin();const row={id:String(item.id),source_record_id:String(item.from),target_record_id:String(item.to),relation_type:String(item.kind||'relación'),status:String(item.status||'Pendiente'),provenance:String(item.source||''),evidence:String(item.evidence||''),is_published:item.is_published!==false,is_deleted:!!item.is_deleted,updated_at:new Date().toISOString(),updated_by:currentSession.user.id};const {error}=await c.from('archive_relations_v2').upsert(row,{onConflict:'id'});if(error)throw error;return row;}
  async function archiveV2Relation(id){const c=await requireAdmin();const {error}=await c.from('archive_relations_v2').update({is_deleted:true,is_published:false,updated_at:new Date().toISOString(),updated_by:currentSession.user.id}).eq('id',id);if(error)throw error;return true;}
  async function restoreV2Relation(id){const c=await requireAdmin();const {error}=await c.from('archive_relations_v2').update({is_deleted:false,is_published:true,updated_at:new Date().toISOString(),updated_by:currentSession.user.id}).eq('id',id);if(error)throw error;return true;}
  async function fetchV2Sources(){const c=await ensureClient();if(!c)return [];const {data,error}=await c.from('archive_sources_v2').select('*').order('updated_at',{ascending:false});if(error)throw error;return data||[];}
  async function saveV2Source(item){const c=await requireAdmin();const row={id:String(item.id),title:String(item.title||'Fuente sin título'),source_type:String(item.kind||'Documento interno'),url:String(item.url||''),citation:String(item.citation||''),notes:String(item.notes||''),license:String(item.license||''),provenance:String(item.provenance||'Biblioteca de fuentes del Archivo'),status:String(item.status||'Pendiente'),is_published:item.is_published!==false,is_deleted:!!item.is_deleted,updated_at:new Date().toISOString(),updated_by:currentSession.user.id};const {error}=await c.from('archive_sources_v2').upsert(row,{onConflict:'id'});if(error)throw error;return row;}
  async function archiveV2Source(id){const c=await requireAdmin();const {error}=await c.from('archive_sources_v2').update({is_deleted:true,is_published:false,updated_at:new Date().toISOString(),updated_by:currentSession.user.id}).eq('id',id);if(error)throw error;return true;}
  async function restoreV2Source(id){const c=await requireAdmin();const {error}=await c.from('archive_sources_v2').update({is_deleted:false,is_published:true,updated_at:new Date().toISOString(),updated_by:currentSession.user.id}).eq('id',id);if(error)throw error;return true;}
  async function saveV2Snapshot(label,snapshot){const c=await requireAdmin();const {data,error}=await c.from('archive_revision_snapshots_v2').insert({workspace:'archive-knowledge-v2',label:String(label||'Snapshot'),snapshot,created_by:currentSession.user.id}).select().single();if(error)throw error;return data;}
  async function fetchV2Snapshots(){const c=await requireAdmin();const {data,error}=await c.from('archive_revision_snapshots_v2').select('*').order('created_at',{ascending:false}).limit(100);if(error)throw error;return data||[];}
  async function subscribeRecords(){const c=await ensureClient();if(!c)return false;if(recordsChannel){try{await c.removeChannel(recordsChannel);}catch{}}recordsChannel=c.channel('archive-content-live');['archive_records','archive_content_edits','archive_sections','archive_media','archive_relations_v2','archive_sources_v2'].forEach(table=>recordsChannel.on('postgres_changes',{event:'*',schema:'public',table},()=>{window.dispatchEvent(new CustomEvent('archive:records-changed',{detail:{refresh:true,table}}));}));recordsChannel.subscribe();return true;}
  async function uploadMedia(file,meta={}){
    const c=await requireAdmin();const safeName=String(file.name||'archivo').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9._-]+/g,'-').slice(-100);const path=`${currentSession.user.id}/${Date.now()}-${Math.random().toString(36).slice(2,8)}-${safeName}`;
    const {error:uploadError}=await c.storage.from('archive-media').upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false,cacheControl:'3600'});if(uploadError)throw uploadError;
    const {data:publicData}=c.storage.from('archive-media').getPublicUrl(path);
    const target=String(meta.target||'global');
    const targetType=target.startsWith('chapter:')?'chapter':target.startsWith('character:')?'character':'global';
    const targetId=targetType==='global'?null:target.slice(target.indexOf(':')+1);
    const chapterId=targetType==='chapter'?targetId:null;
    const bookId=chapterId?chapterId.match(/^b(\d+)-c/)?.[1]?`book-${chapterId.match(/^b(\d+)-c/)[1]}`:null:(meta.bookId||null);
    const row={title:meta.title||file.name,category:meta.category||'Recurso',description:meta.description||'',file_name:file.name,mime_type:file.type||'application/octet-stream',storage_path:path,public_url:publicData.publicUrl,creator:meta.creator||'',license:meta.license||'',target_type:targetType,target_id:targetId,chapter_id:chapterId,book_id:bookId,paragraph_index:meta.position==='end'?0:Number(meta.position)||0,is_published:true,is_deleted:false,updated_at:new Date().toISOString(),created_by:currentSession.user.id};
    if(meta.folderId)row.folder_id=meta.folderId;
    const {data,error}=await c.from('archive_media').insert(row).select().single();if(error){await c.storage.from('archive-media').remove([path]);throw error;}return data;
  }
  function mediaMarkup(item){
    const title=escapeHtml(item.title||item.file_name||'Recurso'),description=escapeHtml(item.description||''),url=escapeAttr(item.public_url||''),type=String(item.mime_type||''),admin=isAdmin();
    const folderName=item.folder_id?mediaFolderPath(item.folder_id):'Sin carpeta';
    const folderEditor=mediaFoldersCache.filter(f=>!f.is_deleted).sort((a,b)=>a.name.localeCompare(b.name,'es')).map(f=>`<option value="${escapeAttr(f.id)}" ${item.folder_id===f.id?'selected':''}>${escapeHtml(mediaFolderPath(f.id))}</option>`).join('');
    const editor=admin?`<details class="cloud-media-edit"><summary>Editar metadatos</summary><form data-cloud-media-edit="${escapeAttr(item.id)}"><label>Título<input class="field-input" name="title" maxlength=180 required value="${title}"></label><label>Categoría<input class="field-input" name="category" value="${escapeHtml(item.category||'Recurso')}"></label><label>Descripción<textarea class="field-area" name="description" rows=2>${description}</textarea></label><label>Carpeta independiente<select class="field-input" name="folderId"><option value="">Sin carpeta</option>${folderEditor}</select></label><label>Autor / procedencia<input class="field-input" name="creator" value="${escapeHtml(item.creator||'')}"></label><label>Licencia<input class="field-input" name="license" value="${escapeHtml(item.license||'')}"></label>${type.startsWith('image/')?'<label>Reemplazar imagen<input class="field-input" name="replacementFile" type="file" accept="image/*"></label>':''}<p class="field-help">Los metadatos, la carpeta y el reemplazo de imagen se publican para todos los visitantes.</p><button class="btn primary" type="submit">Guardar cambios</button></form></details>`:'';
    const state=item.is_deleted?'<span class="ue-type-tag">EN PAPELERA</span>':'';
    const actions=admin?(item.is_deleted?`<button class="btn" data-cloud-media-restore="${escapeAttr(item.id)}">Restaurar recurso</button>`:`<button class="btn danger" data-cloud-media-archive="${escapeAttr(item.id)}">Archivar recurso</button>`):'';
    const footer=`<figcaption class="asset-card-info">${state}<h3>${title}</h3><p>${description}</p><small>${escapeHtml(item.category||'Recurso')} · ${escapeHtml(item.creator||'')} · ${escapeHtml(item.license||'')}</small><small class="asset-folder-label">📁 ${escapeHtml(folderName)}</small>${editor}<div class="cloud-media-actions">${actions}</div></figcaption>`;
    if(type.startsWith('image/'))return `<figure class="cloud-media-card ${item.is_deleted?'is-archived':''}"><img src="${url}" alt="${title}" data-expand-image data-image-title="${title}" loading="lazy">${footer}</figure>`;
    if(type.startsWith('audio/'))return `<article class="cloud-media-card ${item.is_deleted?'is-archived':''}"><div class="asset-card-info">${state}<h3>${title}</h3><audio controls preload="none" src="${url}" style="width:100%"></audio><p>${description}</p>${editor}${actions}</div></article>`;
    if(type.startsWith('video/'))return `<article class="cloud-media-card ${item.is_deleted?'is-archived':''}"><video controls preload="metadata" src="${url}" style="width:100%;max-height:220px"></video><div class="asset-card-info">${state}<h3>${title}</h3><p>${description}</p>${editor}${actions}</div></article>`;
    return `<article class="cloud-media-card ${item.is_deleted?'is-archived':''}"><div class="asset-card-info">${state}<h3>${title}</h3><p>${description}</p><a class="btn" href="${url}" target="_blank" rel="noopener">Abrir / descargar</a>${editor}${actions}</div></article>`;
  }
  const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const escapeAttr=escapeHtml;
  async function renderPageMedia(page,chapterId,characterId){
    if(!isConfigured())return;
    const media=await fetchMedia();
    try{await fetchMediaFolders();}catch(folderError){mediaFoldersCache=[];console.warn('AURION: no se pudieron cargar las carpetas multimedia. Ejecuta la migración de carpetas.',folderError);}
    const publicItems=media.filter(x=>!x.is_deleted&&x.is_published!==false);
    const visibleItems=isAdmin()?media:publicItems;
    const withFolder=item=>({...item,folder_name:item.folder_id?mediaFolderPath(item.folder_id):'Sin carpeta'});
    const gallery=document.querySelector('#cloudMediaGallery');
    if(page==='multimedia'&&gallery){
      const items=(isAdmin()?media:publicItems).filter(x=>x.category!=='Galería AURION'&&!String(x.description||'').startsWith('AURION_GALLERY_SLOT:')).map(withFolder);
      if(!items.length)gallery.innerHTML='<div class="empty-state">Todavía no hay archivos compartidos.</div>';
      else {
        const groups=new Map();
        for(const item of items){const key=item.folder_id||'__none__';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);}
        const ordered=[...groups.entries()].sort((a,b)=>{
          const an=a[0]==='__none__'?'Sin carpeta':mediaFolderPath(a[0]);
          const bn=b[0]==='__none__'?'Sin carpeta':mediaFolderPath(b[0]);
          return an.localeCompare(bn,'es');
        });
        gallery.innerHTML=ordered.map(([id,rows])=>{
          const title=id==='__none__'?'Sin carpeta':mediaFolderPath(id);
          return `<section class="cloud-media-folder-group"><div class="cloud-media-folder-heading"><span>▰</span><div><h3>${escapeHtml(title)}</h3><small>${rows.length} recurso(s)</small></div></div><div class="asset-grid">${rows.map(mediaMarkup).join('')}</div></section>`;
        }).join('');
      }
    }
    if(page.startsWith('chapter:')&&chapterId){
      document.querySelectorAll(`[data-cloud-media-target="${CSS.escape(chapterId)}"]`).forEach(slot=>{
        const pos=slot.dataset.cloudMediaPosition||'end';
        const items=visibleItems.filter(x=>!x.is_deleted&&(x.target_type==='chapter'?x.target_id===chapterId:x.chapter_id===chapterId)&&String(x.paragraph_index||0)===(pos==='end'?'0':pos)).map(withFolder);
        if(items.length)slot.insertAdjacentHTML('beforeend',items.map(mediaMarkup).join(''));
      });
    }
    if(page.startsWith('character:')&&characterId){
      document.querySelectorAll(`[data-cloud-media-character="${CSS.escape(characterId)}"]`).forEach(slot=>{
        const items=visibleItems.filter(x=>!x.is_deleted&&x.target_type==='character'&&x.target_id===characterId).map(withFolder);
        if(items.length)slot.insertAdjacentHTML('beforeend',items.map(mediaMarkup).join(''));
      });
    }
  }
  document.addEventListener('submit',async e=>{
    const form=e.target.closest('[data-cloud-media-edit]');if(!form)return;e.preventDefault();
    try{await updateMedia(form.dataset.cloudMediaEdit,{title:form.elements.title.value,category:form.elements.category.value,description:form.elements.description.value,creator:form.elements.creator.value,license:form.elements.license.value,folderId:form.elements.folderId?.value||null});const replacement=form.elements.replacementFile?.files?.[0];if(replacement)await replaceMediaFile(form.dataset.cloudMediaEdit,replacement);window.ArchiveApp?.notify?.('Recurso actualizado','Los metadatos y el archivo se sincronizaron con Supabase.');await window.ArchiveApp?.syncCloudPublic?.();}
    catch(err){window.ArchiveApp?.notify?.('No se pudo actualizar el recurso',err.message);}
  });
  document.addEventListener('click',async e=>{
    const archive=e.target.closest('[data-cloud-media-archive]');const restore=e.target.closest('[data-cloud-media-restore]');if(!archive&&!restore)return;
    const button=archive||restore;const id=button.dataset.cloudMediaArchive||button.dataset.cloudMediaRestore;
    if(archive&&!confirm('¿Archivar este recurso compartido? Podrás restaurarlo después.'))return;
    try{if(archive)await archiveMedia(id);else await restoreMedia(id);window.ArchiveApp?.notify?.(archive?'Recurso archivado':'Recurso restaurado','El archivo permanece en el almacenamiento y puede recuperarse.');await window.ArchiveApp?.syncCloudPublic?.();}
    catch(err){window.ArchiveApp?.notify?.('No se pudo cambiar el recurso',err.message);}
  });
  window.ArchiveCloud={getConfig,isConfigured,isConnected,connectionInfo,isAdmin,configure,initialize,getSessionInfo,signIn,signOut,fetchContentEdits,saveContentEdit,fetchSections,saveSection,deleteSection,fetchMedia,fetchMediaFolders,saveMediaFolder,archiveMediaFolder,restoreMediaFolder,uploadMedia,updateMedia,replaceMediaFile,archiveMedia,restoreMedia,fetchRecords,saveRecord,fetchRecordRevisions,fetchV2Relations,saveV2Relation,archiveV2Relation,restoreV2Relation,fetchV2Sources,saveV2Source,archiveV2Source,restoreV2Source,saveV2Snapshot,fetchV2Snapshots,subscribeRecords,renderPageMedia,invokeEditorialAssistant};
})();
