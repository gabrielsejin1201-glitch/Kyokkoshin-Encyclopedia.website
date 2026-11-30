/* AURION Lote 08 · Estudio sonoro, traducciones editoriales opcionales y Centro de publicación.
   Los datos se guardan localmente. Las traducciones son una capa editorial independiente;
   no alteran libros/capítulos ni el canon. El centro de publicación prepara y audita, pero no despliega. */
(() => {
'use strict';
const root = typeof window !== 'undefined' ? window : globalThis;
const STORE = 'aurion.lote08.workspace.v1';
const APP_VERSION = '2.7.5';
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
const readStore = () => { try { return JSON.parse(root.localStorage?.getItem(STORE) || '{}') || {}; } catch { return {}; } };
const state = readStore();
state.sound ||= { preset:'equilibrium', volume:18, layers:{drone:true,pulse:true,shimmer:true}, saved:[] };
state.sound.layers ||= {drone:true,pulse:true,shimmer:true}; state.sound.saved ||= []; state.sound.volume ??= 18; state.sound.preset ||= 'equilibrium';
state.bilingual ||= { selected:'', translations:{}, glossary:[] }; state.bilingual.translations ||= {}; state.bilingual.glossary ||= [];
state.publication ||= { checks:{backup:false,rights:false,privacy:false,ownerReview:false}, releases:[], report:null };
state.publication.checks ||= {backup:false,rights:false,privacy:false,ownerReview:false}; state.publication.releases ||= [];
const save = () => { try { root.localStorage?.setItem(STORE, JSON.stringify(state)); } catch (e) { notify('No se pudo guardar', 'El almacenamiento local puede estar lleno o bloqueado.'); } };
function notify(title, detail='') { root.ArchiveApp?.notify?.(title, detail); }
function download(name, data, mime='application/json;charset=utf-8') {
  if (typeof document === 'undefined' || typeof Blob === 'undefined') return false;
  const blob = new Blob([data], {type:mime}), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1200); return true;
}
function chapters() {
  const d = root.ARCHIVE_DATA || {};
  if (Array.isArray(d.docs) && d.docs.length) return d.docs;
  return (d.books || []).flatMap(b => (b.chapters || []).map(c => ({...c, bookId:b.id, bookName:b.name})));
}
function getBook(chapter) {
  return (root.ARCHIVE_DATA?.books || []).find(b => (b.chapters || []).some(c => c.id === chapter.id)) || null;
}
function chapterSource(chapter) {
  const book = getBook(chapter);
  const saved = (() => { try { return JSON.parse(root.localStorage?.getItem('archive-content-edits') || '{}')?.[chapter.id]; } catch { return null; } })();
  if (saved && Array.isArray(saved.paragraphs) && saved.paragraphs.some(x => String(x||'').trim())) {
    return [chapter.title, ...saved.paragraphs.filter(x => String(x||'').trim())].join('\n\n');
  }
  try {
    const html = root.ARCHIVE_EDITORIAL?.chapterSections?.(chapter, book);
    if (html && typeof document !== 'undefined') { const box=document.createElement('div'); box.innerHTML=html; return `${chapter.title}\n\n${box.textContent || ''}`.trim(); }
  } catch {}
  return [chapter.title, chapter.brief, chapter.objective].filter(Boolean).join('\n\n');
}
function sourceHash(text) {
  let h = 2166136261;
  for (let i=0;i<String(text).length;i++) { h ^= String(text).charCodeAt(i); h = Math.imul(h,16777619); }
  return (h>>>0).toString(16).padStart(8,'0');
}
function validateTranslation(input) {
  const title = String(input?.titleEn || '').trim(), body = String(input?.bodyEn || '').trim();
  if (!input?.chapterId || !chapters().some(c => c.id === input.chapterId)) return {valid:false,error:'Selecciona un capítulo válido.'};
  if (!title) return {valid:false,error:'Añade el título en inglés.'};
  if (!body) return {valid:false,error:'El texto en inglés no puede quedar vacío.'};
  if (!['draft','review','approved'].includes(input.status || 'draft')) return {valid:false,error:'El estado editorial no es válido.'};
  return {valid:true,value:{chapterId:input.chapterId,titleEn:title,bodyEn:body,status:input.status||'draft',notes:String(input.notes||'').trim().slice(0,3000)}};
}
function translationCoverage() {
  const all=chapters(), entries=state.bilingual.translations||{};
  const count=status=>all.filter(c=>entries[c.id]?.status===status && entries[c.id]?.titleEn?.trim() && entries[c.id]?.bodyEn?.trim() && !translationIsStale(c.id)).length;
  return {total:all.length,draft:count('draft'),review:count('review'),approved:count('approved'),missing:all.length-count('draft')-count('review')-count('approved')};
}
function currentTranslation(chapterId) { return state.bilingual.translations?.[chapterId] || null; }
function translationIsStale(chapterId) {
  const item=currentTranslation(chapterId), chapter=chapters().find(c=>c.id===chapterId);
  return !!(item && chapter && item.sourceHash && item.sourceHash!==sourceHash(chapterSource(chapter)));
}
const AUDIO_PRESETS = {
  equilibrium:{name:'Equilibrio',description:'Capas suaves y estables, con un pulso lento.',tones:[55,82.4,110,164.8,220],filter:780,pulse:110,shimmer:392},
  nebula:{name:'Nebulosa',description:'Textura amplia y flotante con brillo discreto.',tones:[49,73.4,98,146.8,196],filter:980,pulse:146.8,shimmer:493.9},
  archive:{name:'Archivo',description:'Ambiente cálido y contenido para lectura.',tones:[65.4,98,130.8,196,261.6],filter:620,pulse:130.8,shimmer:329.6},
  eclipse:{name:'Eclipse',description:'Tonalidad profunda con movimiento pausado.',tones:[41.2,61.7,82.4,123.5,185],filter:540,pulse:92.5,shimmer:277.2}
};
let audioCtx=null, audioNodes=[], activeAudio=false, previewUrl=null;
function stopSoundscape() {
  activeAudio=false;
  if(audioNodes.length && audioCtx) {
    const now=audioCtx.currentTime;
    for(const node of audioNodes){ try { if(node.gain?.setTargetAtTime) node.gain.setTargetAtTime(0,now,.12); } catch{} }
    const nodes=audioNodes.slice(); audioNodes=[];
    setTimeout(()=>{nodes.forEach(n=>{try{if(typeof n.stop==='function')n.stop();n.disconnect?.();}catch{}});},520);
  }
  return true;
}
async function startSoundscape(presetId=state.sound.preset) {
  const preset=AUDIO_PRESETS[presetId]||AUDIO_PRESETS.equilibrium;
  const Ctx=root.AudioContext||root.webkitAudioContext;
  if(!Ctx) throw new Error('Este navegador no ofrece Web Audio API.');
  stopSoundscape();
  if(!audioCtx || audioCtx.state==='closed') audioCtx=new Ctx();
  await audioCtx.resume();
  const now=audioCtx.currentTime, master=audioCtx.createGain(), filter=audioCtx.createBiquadFilter();
  const volume=Math.max(0,Math.min(0.22,Number(state.sound.volume||0)/100*.22));
  master.gain.setValueAtTime(.0001,now); master.gain.linearRampToValueAtTime(volume,now+1.6);
  filter.type='lowpass'; filter.frequency.value=preset.filter; filter.Q.value=.45;
  filter.connect(master); master.connect(audioCtx.destination); audioNodes.push(master,filter);
  if(state.sound.layers.drone) preset.tones.forEach((freq,i)=>{
    const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
    osc.type=i===4?'triangle':'sine'; osc.frequency.value=freq; osc.detune.value=(i%2?2:-2);
    gain.gain.value=[.11,.085,.064,.038,.022][i]; osc.connect(gain); gain.connect(filter); osc.start(now); audioNodes.push(osc,gain);
  });
  if(state.sound.layers.pulse) {
    const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),lfo=audioCtx.createOscillator(),lfoGain=audioCtx.createGain();
    osc.type='sine';osc.frequency.value=preset.pulse;gain.gain.value=.018;
    lfo.frequency.value=.045;lfoGain.gain.value=.012;lfo.connect(lfoGain);lfoGain.connect(gain.gain);
    osc.connect(gain);gain.connect(filter);osc.start(now);lfo.start(now);audioNodes.push(osc,gain,lfo,lfoGain);
  }
  if(state.sound.layers.shimmer) {
    const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),shimmerFilter=audioCtx.createBiquadFilter();
    osc.type='sine';osc.frequency.value=preset.shimmer;shimmerFilter.type='lowpass';shimmerFilter.frequency.value=900;gain.gain.value=.008;
    osc.connect(shimmerFilter);shimmerFilter.connect(gain);gain.connect(master);osc.start(now);audioNodes.push(osc,shimmerFilter,gain);
  }
  state.sound.preset=presetId;save();activeAudio=true;return true;
}
function soundscapePresetList(){return Object.entries(AUDIO_PRESETS).map(([id,p])=>({id,...p}));}
function publicationAudit() {
  const doc=typeof document!=='undefined'?document:null, all=chapters(), d=root.ARCHIVE_DATA||{};
  const scripts=doc?[...doc.querySelectorAll('script[src]')].map(x=>x.getAttribute('src')):[];
  const styles=doc?[...doc.querySelectorAll('link[rel="stylesheet"]')].map(x=>x.getAttribute('href')):[];
  const hasNav=doc&&['sound-studio','bilingual-center','publication-center'].every(id=>!!doc.querySelector(`[data-page="${id}"]`));
  const manifest=!!doc?.querySelector('link[rel="manifest"]');
  const sw=!!root.navigator?.serviceWorker;
  const check=[
    {id:'books',label:'Estructura editorial: 10 libros',ok:(d.books||[]).length===10,detail:`${(d.books||[]).length}/10`},
    {id:'chapters',label:'Índice: 100 capítulos',ok:all.length===100,detail:`${all.length}/100`},
    {id:'nav',label:'Navegación de los tres módulos Lote 08',ok:!!hasNav,detail:hasNav?'Tres accesos presentes':'Falta revisar index.html'},
    {id:'module',label:'Módulo Lote 08 enlazado',ok:scripts.includes('aurion-lote08.js'),detail:scripts.includes('aurion-lote08.js')?'Script detectado':'Script no detectado'},
    {id:'styles',label:'Estilos Lote 08 enlazados',ok:styles.includes('aurion-lote08.css'),detail:styles.includes('aurion-lote08.css')?'CSS detectado':'CSS no detectado'},
    {id:'manifest',label:'Manifiesto PWA disponible',ok:manifest,detail:manifest?'Enlace manifest presente':'No se detectó manifest'},
    {id:'sw',label:'Service Worker preparado',ok:sw,detail:sw?'API disponible':'API no disponible en este contexto'},
    {id:'version',label:'Identidad de versión coherente',ok:!!doc?.title?.includes(APP_VERSION)&&!!doc?.querySelector('.brand-copy em')?.textContent.includes(APP_VERSION),detail:`Versión declarada ${APP_VERSION}`},
    {id:'ids',label:'Identificadores HTML sin duplicados',ok:!!doc&&(()=>{const ids=[...doc.querySelectorAll('[id]')].map(x=>x.id);return ids.length===new Set(ids).size;})(),detail:doc?`${doc.querySelectorAll('[id]').length} identificadores inspeccionados`:'Documento no disponible'},
    {id:'nav-unique',label:'Rutas únicas en la navegación lateral',ok:!!doc&&(()=>{const routes=[...doc.querySelectorAll('#sidebar .nav-link[data-page]')].map(x=>x.dataset.page);return routes.length===new Set(routes).size;})(),detail:doc?`${new Set([...doc.querySelectorAll('#sidebar .nav-link[data-page]')].map(x=>x.dataset.page)).size} rutas distintas`:'Documento no disponible'},
    {id:'images-alt',label:'Imágenes con atributo alternativo',ok:!!doc&&[...doc.querySelectorAll('img')].every(img=>img.hasAttribute('alt')),detail:doc?`${doc.querySelectorAll('img:not([alt])').length} imágenes sin atributo alt`:'Documento no disponible'},
  ];
  const protocol=root.location?.protocol||'file:';
  const hosted=protocol==='https:';
  const local=protocol==='http:' && /localhost|127\.0\.0\.1/.test(root.location?.hostname||'');
  const coverage=translationCoverage();
  return {generatedAt:new Date().toISOString(),checks:check,passed:check.filter(x=>x.ok).length,total:check.length,coverage,environment:{https:hosted,localhost:local,serviceWorkerControlled:!!root.navigator?.serviceWorker?.controller,origin:root.location?.origin||'no disponible'},limitations:['La auditoría local no comprueba los permisos reales de Supabase, GitHub Pages ni los dispositivos de los visitantes.','AURION no publica por sí solo: no contiene tokens de GitHub ni credenciales de despliegue.','La traducción depende de la redacción y aprobación del propietario; no se llama a una API de traducción.']};
}
function releaseReport() {
  const audit=publicationAudit(), p=state.publication;
  return {product:'AURION — Archivo del Equilibrio',version:APP_VERSION,lot:'08',generatedAt:new Date().toISOString(),audit,confirmations:p.checks,releases:p.releases};
}
function shell(kicker,title,description,content,actions='') {
  return `<div class="l8-page"><div class="page-topline"><div class="breadcrumb">AURION <span>/</span> ${esc(kicker)}</div><div class="page-actions">${actions}</div></div><header class="l8-hero"><span class="l8-kicker">${esc(kicker)}</span><h1>${title}</h1><p>${description}</p><div class="l8-orbit" aria-hidden="true"><i></i><b></b><em></em></div></header>${content}</div>`;
}
function renderSound() {
  const s=state.sound, presets=soundscapePresetList();
  return shell('SISTEMA DE AUDIO','Estudio sonoro','Diseña ambientes discretos para la lectura y la exploración. El audio procedural se genera en el navegador y permanece apagado hasta que pulses reproducir.',`
  <div class="l8-stats"><div><b>04</b><span>PAISAJES SONOROS</span></div><div><b>03</b><span>CAPAS MEZCLABLES</span></div><div><b>0</b><span>PISTAS EXTERNAS NECESARIAS</span></div></div>
  <div class="l8-two-col"><section class="l8-panel"><div class="l8-panel-head"><div><span class="l8-label">CONSTRUCTOR DE AMBIENTE</span><h2>Mezclador procedural</h2></div><span class="l8-live" id="l8AudioState">${activeAudio?'REPRODUCIENDO':'EN PAUSA'}</span></div>
  <div class="l8-preset-grid">${presets.map(p=>`<button class="l8-preset ${s.preset===p.id?'active':''}" data-l8-action="sound-preset" data-id="${p.id}"><span>◌</span><b>${esc(p.name)}</b><small>${esc(p.description)}</small></button>`).join('')}</div>
  <div class="l8-layer-list">${[['drone','Base armónica','Capas de tono sostenido'],['pulse','Pulso lento','Modulación suave de volumen'],['shimmer','Brillo superior','Capa aguda de baja intensidad']].map(([id,name,desc])=>`<label class="l8-layer"><span><b>${name}</b><small>${desc}</small></span><input type="checkbox" data-l8-layer="${id}" ${s.layers[id]?'checked':''}></label>`).join('')}</div>
  <label class="l8-slider-row"><span>Volumen del estudio</span><b id="l8VolumeValue">${s.volume}%</b><input type="range" id="l8SoundVolume" min="0" max="100" value="${s.volume}"></label>
  <div class="l8-action-row"><button class="l8-button primary" data-l8-action="sound-play">▶ Reproducir ambiente</button><button class="l8-button" data-l8-action="sound-stop">■ Detener</button><button class="l8-button" data-l8-action="sound-save">Guardar preset</button></div><p class="l8-note">El nivel máximo del generador está limitado para mantener una reproducción ambiental suave. El navegador puede exigir una interacción para iniciar el audio.</p></section>
  <section class="l8-panel"><div class="l8-panel-head"><div><span class="l8-label">BIBLIOTECA PERSONAL</span><h2>Presets guardados</h2></div></div>${s.saved.length?s.saved.map((p,i)=>`<article class="l8-saved-row"><span class="l8-saved-icon">♫</span><div><b>${esc(p.name)}</b><small>${esc(AUDIO_PRESETS[p.preset]?.name||'Ambiente')} · ${p.volume}%</small></div><button class="l8-icon-btn" data-l8-action="sound-load" data-index="${i}" title="Cargar">↗</button><button class="l8-icon-btn" data-l8-action="sound-delete" data-index="${i}" title="Eliminar">×</button></article>`).join(''):'<div class="l8-empty">Todavía no has guardado ningún preset.</div>'}
  <div class="l8-divider"></div><div class="l8-panel-head"><div><span class="l8-label">PISTA PROPIA</span><h2>Escucha de un archivo</h2></div></div><p class="l8-muted">Selecciona un audio local para previsualizarlo. No se sube ni se comparte; para conservarlo en AURION, impórtalo desde Mis archivos.</p><input class="l8-file" type="file" id="l8AudioFile" accept="audio/*"><audio id="l8AudioPreview" class="l8-audio-preview" controls ${previewUrl?'':'hidden'}></audio></section></div>
  <div class="l8-panel l8-bottom-panel"><div><span class="l8-label">INTEGRACIÓN</span><h2>Relación con el audio del Archivo</h2><p>Este estudio funciona de forma independiente de los sonidos de interfaz y de la música ambiental general que ya existen en Configuración. Así puedes probar una atmósfera sin activar los sonidos de navegación.</p></div><button class="l8-button" data-page="settings">Abrir configuración general ↗</button></div>`);
}
function renderBilingual() {
  const docs=chapters(), chosen=docs.find(c=>c.id===state.bilingual.selected)||docs[0], entry=chosen?currentTranslation(chosen.id):null;
  const cover=translationCoverage(), stale=chosen&&translationIsStale(chosen.id), book=getBook(chosen||{});
  const options=docs.map(c=>`<option value="${esc(c.id)}" ${chosen?.id===c.id?'selected':''}>${esc(c.id)} · ${esc(c.title)}</option>`).join('');
  const source=chosen?chapterSource(chosen):'';
  const status=entry?.status||'draft';
  return shell('TRADUCCIÓN EDITORIAL OPCIONAL','Traducciones editoriales','Este espacio solo sirve para redactar y revisar versiones en inglés de forma manual. No cambia el idioma de la interfaz ni traduce automáticamente los capítulos; puedes dejarlo sin usar si AURION se consultará en español.',`
  <div class="l8-stats"><div><b>${cover.approved}</b><span>TRADUCCIONES APROBADAS</span></div><div><b>${cover.review}</b><span>EN REVISIÓN</span></div><div><b>${cover.draft}</b><span>BORRADORES</span></div><div><b>${cover.missing}</b><span>PENDIENTES</span></div></div>
  <div class="l8-panel"><div class="l8-panel-head"><div><span class="l8-label">EXPEDIENTE PARALELO</span><h2>Traducción por capítulo</h2></div><span class="l8-status ${status}">${status==='approved'?'APROBADA':status==='review'?'EN REVISIÓN':'BORRADOR'}</span></div>
  <label class="l8-field"><span>CAPÍTULO DEL ARCHIVO</span><select id="l8TranslationChapter">${options}</select></label>
  ${stale?'<div class="l8-warning">El texto de origen cambió desde la última traducción guardada. Revísala antes de aprobarla.</div>':''}
  <div class="l8-translation-grid"><section class="l8-language-card"><div class="l8-lang-head"><b>ES · ORIGINAL</b><span>${esc(book?.name||chosen?.bookName||'ARCHIVO')}</span></div><h3>${esc(chosen?.title||'')}</h3><div class="l8-source-text">${esc(source.slice(0,9000))}${source.length>9000?'\n\n[Vista recortada: abre el capítulo para consultar el artículo completo.]':''}</div></section>
  <section class="l8-language-card"><div class="l8-lang-head"><b>EN · TRANSLATION</b><span>EDITORIAL COPY</span></div><form id="l8TranslationForm" data-id="${esc(chosen?.id||'')}"><label class="l8-field"><span>ENGLISH TITLE</span><input id="l8TranslationTitle" maxlength="180" value="${esc(entry?.titleEn||'')}" placeholder="Translated chapter title" required></label><label class="l8-field"><span>ENGLISH TEXT</span><textarea id="l8TranslationBody" rows="14" placeholder="Write the English version here…" required>${esc(entry?.bodyEn||'')}</textarea></label><label class="l8-field"><span>EDITORIAL STATUS</span><select id="l8TranslationStatus"><option value="draft" ${status==='draft'?'selected':''}>Draft · Borrador</option><option value="review" ${status==='review'?'selected':''}>Review · En revisión</option><option value="approved" ${status==='approved'?'selected':''}>Approved · Aprobada por el autor</option></select></label><label class="l8-field"><span>EDITORIAL NOTES</span><textarea id="l8TranslationNotes" rows="3" placeholder="Terminology, ambiguity, revision notes…">${esc(entry?.notes||'')}</textarea></label><div class="l8-action-row"><button class="l8-button primary" type="submit">Guardar traducción</button><button class="l8-button" type="button" data-l8-action="translation-export-one" data-id="${esc(chosen?.id||'')}">Exportar capítulo ↧</button></div></form></section></div>
  <div class="l8-footnote">La aprobación confirma la revisión editorial del texto inglés; no cambia el estado canónico de la versión española ni publica automáticamente el capítulo.</div></div>
  <div class="l8-two-col"><section class="l8-panel"><div class="l8-panel-head"><div><span class="l8-label">CONTROL DE TÉRMINOS</span><h2>Glosario bilingüe</h2></div><button class="l8-button" data-l8-action="glossary-export">Exportar glosario ↧</button></div><form id="l8GlossaryForm" class="l8-glossary-form"><input id="l8TermEs" placeholder="Término en español" maxlength="100" required><input id="l8TermEn" placeholder="English term" maxlength="100" required><input id="l8TermNote" placeholder="Nota de uso (opcional)" maxlength="200"><button class="l8-button primary" type="submit">Añadir término</button></form><div class="l8-glossary-list">${state.bilingual.glossary.length?state.bilingual.glossary.map((t,i)=>`<article class="l8-glossary-row"><div><b>${esc(t.es)}</b><span>↔</span><b>${esc(t.en)}</b><small>${esc(t.note||'Sin nota')}</small></div><button class="l8-icon-btn" data-l8-action="glossary-delete" data-index="${i}" aria-label="Eliminar término">×</button></article>`).join(''):'<div class="l8-empty">Añade nombres propios y conceptos que deban conservar una traducción coherente.</div>'}</div></section>
  <section class="l8-panel"><div class="l8-panel-head"><div><span class="l8-label">COBERTURA EDITORIAL</span><h2>Estado de los 100 capítulos</h2></div><button class="l8-button" data-l8-action="translation-export-all">Exportar todas ↧</button></div><div class="l8-coverage-bar"><i style="width:${cover.total?cover.approved/cover.total*100:0}%"></i></div><div class="l8-coverage-legend"><span><i class="approved"></i>${cover.approved} aprobadas</span><span><i class="review"></i>${cover.review} en revisión</span><span><i class="draft"></i>${cover.draft} borradores</span><span><i class="missing"></i>${cover.missing} pendientes</span></div><p class="l8-muted">Cada idioma conserva su autoridad editorial. Los campos vacíos no se rellenan automáticamente ni se inventan traducciones.</p></section></div>`);
}
function renderPublication() {
  const audit=publicationAudit(), p=state.publication, cover=audit.coverage;
  const checklist=[['backup','He creado un respaldo reciente.'],['rights','He revisado autoría, créditos y licencias de los recursos.'],['privacy','He comprobado que no hay contraseñas, claves privadas ni datos sensibles.'],['ownerReview','He revisado el contenido y las traducciones antes de publicarlos.']];
  return shell('CONTROL DE VERSIONES','Centro de publicación','Prepara versiones de AURION con controles verificables, notas de versión y checklist de despliegue. La publicación real se hará desde tu hosting; este módulo no utiliza tokens ni sube archivos.',`
  <div class="l8-stats"><div><b>${audit.passed}/${audit.total}</b><span>COMPROBACIONES LOCALES</span></div><div><b>${cover.approved}/100</b><span>TRADUCCIONES APROBADAS</span></div><div><b>${p.releases.length}</b><span>VERSIONES REGISTRADAS</span></div><div><b>0 COP</b><span>DESPLIEGUE AUTOMÁTICO</span></div></div>
  <div class="l8-two-col"><section class="l8-panel"><div class="l8-panel-head"><div><span class="l8-label">DIAGNÓSTICO DEL PAQUETE</span><h2>Lista de comprobación técnica</h2></div><button class="l8-button" data-l8-action="publication-refresh">↻ Volver a analizar</button></div><div class="l8-audit-list">${audit.checks.map(c=>`<div class="l8-audit-row"><span class="l8-audit-icon ${c.ok?'ok':'fail'}">${c.ok?'✓':'!'}</span><div><b>${esc(c.label)}</b><small>${esc(c.detail)}</small></div><span class="l8-audit-state">${c.ok?'OK':'REVISAR'}</span></div>`).join('')}</div><div class="l8-note">La auditoría comprueba archivos y estructura visibles desde la aplicación. No valida el despliegue externo ni los permisos reales de Supabase.</div></section>
  <section class="l8-panel"><div class="l8-panel-head"><div><span class="l8-label">CONTROL DEL PROPIETARIO</span><h2>Revisión previa</h2></div></div>${checklist.map(([id,label])=>`<label class="l8-check-row"><input type="checkbox" data-l8-check="${id}" ${p.checks[id]?'checked':''}><span>${esc(label)}</span></label>`).join('')}<div class="l8-divider"></div><div class="l8-environment"><b>Entorno detectado</b><span>${audit.environment.https?'HTTPS seguro':audit.environment.localhost?'Servidor local':'Archivo local / entorno sin HTTPS'}</span><small>${audit.environment.serviceWorkerControlled?'Service Worker controla esta página': 'Control offline aún no confirmado en esta sesión'}</small></div><div class="l8-action-row"><button class="l8-button primary" data-l8-action="release-create">Preparar versión</button><button class="l8-button" data-l8-action="release-report">Exportar informe ↧</button></div></section></div>
  <section class="l8-panel"><div class="l8-panel-head"><div><span class="l8-label">HISTORIAL DE VERSIONES</span><h2>Registro de publicación</h2></div><span class="l8-label">LOCAL · AUDITABLE</span></div>${p.releases.length?p.releases.slice().reverse().map(r=>`<article class="l8-release-row"><div><b>${esc(r.version)}</b><small>${new Date(r.createdAt).toLocaleString()} · ${esc(r.status)}</small><p>${esc(r.notes||'Preparación de versión AURION.')}</p></div><span class="l8-release-score">${r.passed}/${r.total}</span><button class="l8-icon-btn" data-l8-action="release-export" data-id="${esc(r.id)}" title="Exportar">↧</button></article>`).join(''):'<div class="l8-empty">Aún no hay versiones preparadas en este dispositivo.</div>'}</section>
  <section class="l8-panel l8-publish-boundary"><span class="l8-label">LO QUE FALTA FUERA DE AURION</span><h2>Despliegue real</h2><p>Cuando la revisión global esté aprobada, tendrás que subir el contenido de este ZIP a un hosting HTTPS (por ejemplo, GitHub Pages), comprobar la URL pública y después verificar la instalación PWA desde el equipo. Supabase, autenticación y sincronización entre dispositivos se revisan por separado.</p><div class="l8-action-row"><button class="l8-button" data-l8-action="release-checklist">Descargar checklist de despliegue ↧</button><button class="l8-button" data-page="manual">Consultar guía de inicio ↗</button></div></section>`);
}
function render(page) {
  if(page==='sound-studio') return renderSound();
  if(page==='bilingual-center') return renderBilingual();
  if(page==='publication-center') return renderPublication();
  return '';
}
function afterRender(page) {
  if(page==='sound-studio') {
    const audio=$('#l8AudioPreview'); if(audio && previewUrl) audio.src=previewUrl;
    const play=$('[data-l8-action="sound-play"]'); if(play) play.textContent=activeAudio?'↻ Reiniciar ambiente':'▶ Reproducir ambiente';
  }
}
function handleClick(e) {
  const b=e.target.closest('[data-l8-action]'); if(!b)return;
  const a=b.dataset.l8Action,id=b.dataset.id;
  try {
    if(a==='sound-play') startSoundscape(state.sound.preset).then(()=>{notify('Ambiente iniciado',AUDIO_PRESETS[state.sound.preset].name);afterRender('sound-studio');}).catch(err=>notify('No se pudo reproducir',err.message));
    if(a==='sound-stop'){stopSoundscape();notify('Audio detenido');afterRender('sound-studio');}
    if(a==='sound-preset'){state.sound.preset=id;save();if(activeAudio)startSoundscape(id).catch(err=>notify('No se pudo cambiar el ambiente',err.message));root.ArchiveApp?.navigate?.('sound-studio');}
    if(a==='sound-save') {const name=prompt('Nombre para este preset:','Mi ambiente AURION');if(!name?.trim())return;state.sound.saved.push({id:uid('sound'),name:name.trim().slice(0,60),preset:state.sound.preset,volume:state.sound.volume,layers:{...state.sound.layers},createdAt:new Date().toISOString()});save();root.ArchiveApp?.navigate?.('sound-studio');notify('Preset guardado','Solo en este dispositivo.');}
    if(a==='sound-load'){const p=state.sound.saved[Number(b.dataset.index)];if(p){state.sound.preset=p.preset;state.sound.volume=p.volume;state.sound.layers={...p.layers};save();root.ArchiveApp?.navigate?.('sound-studio');}}
    if(a==='sound-delete'){state.sound.saved.splice(Number(b.dataset.index),1);save();root.ArchiveApp?.navigate?.('sound-studio');}
    if(a==='translation-export-one'){const chapter=chapters().find(c=>c.id===id),entry=currentTranslation(id);if(!chapter||!entry){notify('Sin traducción guardada');return;}download(`${id}-EN.md`,`# ${entry.titleEn}\n\n> Original: ${chapter.title}\n> Estado: ${entry.status}\n\n${entry.bodyEn}\n`,'text/markdown;charset=utf-8');}
    if(a==='translation-export-all'){const payload={product:'AURION',language:'en',generatedAt:new Date().toISOString(),translations:state.bilingual.translations,glossary:state.bilingual.glossary};download('AURION_traducciones_ES-EN.json',JSON.stringify(payload,null,2));}
    if(a==='glossary-export')download('AURION_glosario_ES-EN.csv',['Español,English,Nota',...state.bilingual.glossary.map(t=>[t.es,t.en,t.note].map(v=>'"'+String(v||'').replace(/"/g,'""')+'"').join(','))].join('\n'),'text/csv;charset=utf-8');
    if(a==='glossary-delete'){state.bilingual.glossary.splice(Number(b.dataset.index),1);save();root.ArchiveApp?.navigate?.('bilingual-center');}
    if(a==='publication-refresh'){const r=publicationAudit();state.publication.report=r;save();root.ArchiveApp?.navigate?.('publication-center');notify('Auditoría actualizada',`${r.passed}/${r.total} comprobaciones superadas.`);}
    if(a==='release-create'){
      const audit=publicationAudit(), checks=state.publication.checks;
      const confirmed=Object.values(checks).every(Boolean), structurallyReady=audit.checks.every(x=>x.ok);
      const release={id:uid('release'),version:`${APP_VERSION}-publicacion.${state.publication.releases.length+1}`,createdAt:new Date().toISOString(),status:structurallyReady&&confirmed?'Lista para revisión final':'Borrador de publicación',passed:audit.passed,total:audit.total,coverage:audit.coverage,checks:{...checks},notes:'Lote 08 · Estudio sonoro, traducciones editoriales opcionales y Centro de publicación.'};
      state.publication.releases.push(release);state.publication.report=audit;save();root.ArchiveApp?.navigate?.('publication-center');notify('Versión registrada',release.status);}
    if(a==='release-report')download('AURION_informe_publicacion.json',JSON.stringify(releaseReport(),null,2));
    if(a==='release-export'){const r=state.publication.releases.find(x=>x.id===id);if(r)download(`AURION_${r.version.replace(/[^a-z0-9.-]/gi,'_')}.json`,JSON.stringify(r,null,2));}
    if(a==='release-checklist'){const text=`# AURION — Checklist de despliegue\n\n## Antes de subir\n- [ ] Revisar la versión completa en el PC.\n- [ ] Crear un respaldo del navegador y exportar los binarios de Mis archivos.\n- [ ] Confirmar licencias, créditos y privacidad.\n- [ ] Confirmar que la IA/API siga desactivada si el presupuesto es 0 COP.\n\n## Hosting HTTPS\n- [ ] Subir el contenido íntegro de la carpeta del ZIP, sin omitir assets, supabase/ ni documentos necesarios.\n- [ ] Configurar la raíz pública correctamente (index.html).\n- [ ] Abrir la URL pública y comprobar rutas, imágenes y navegación.\n- [ ] Comprobar manifest, iconos e instalación PWA.\n- [ ] Abrir la aplicación una vez con conexión para precargar el Service Worker.\n- [ ] Probar el modo offline después de esa primera carga.\n\n## Servicios externos\n- [ ] Configurar Supabase solo después de revisar las políticas y migraciones.\n- [ ] Verificar autenticación, RLS, Storage y sincronización con dos dispositivos.\n- [ ] No colocar service_role ni claves privadas en el frontend.\n\n## Después de publicar\n- [ ] Probar en PC y móvil.\n- [ ] Registrar la URL pública y la fecha de comprobación.\n- [ ] Conservar el ZIP de la versión anterior para recuperación manual.\n\n> Este checklist no ejecuta el despliegue; documenta el procedimiento manual.`;
      download('AURION_CHECKLIST_DESPLIEGUE.md',text,'text/markdown;charset=utf-8');}
  } catch(err){notify('Acción no completada',err.message||'Error inesperado.');}
}
function handleSubmit(e){
  if(e.target.id==='l8TranslationForm'){
    e.preventDefault();const chapterId=e.target.dataset.id;
    const raw={chapterId,titleEn:$('#l8TranslationTitle').value,bodyEn:$('#l8TranslationBody').value,status:$('#l8TranslationStatus').value,notes:$('#l8TranslationNotes').value};
    const checked=validateTranslation(raw);if(!checked.valid){notify('Revisa la traducción',checked.error);return;}
    const old=currentTranslation(chapterId),chapter=chapters().find(c=>c.id===chapterId);
    const now=new Date().toISOString(), history=Array.isArray(old?.history)?old.history.slice(-19):[];
    if(old) history.push({titleEn:old.titleEn,bodyEn:old.bodyEn,status:old.status,updatedAt:old.updatedAt||old.createdAt||now,revision:old.revision||1});
    state.bilingual.translations[chapterId]={...checked.value,sourceHash:sourceHash(chapterSource(chapter)),createdAt:old?.createdAt||now,updatedAt:now,revision:(old?.revision||0)+1,history};
    save();root.ArchiveApp?.navigate?.('bilingual-center');notify('Traducción guardada',checked.value.status==='approved'?'Marcada como aprobada por el autor.':'Guardada localmente, separada del original.');return;
  }
  if(e.target.id==='l8GlossaryForm'){
    e.preventDefault();const es=$('#l8TermEs').value.trim(),en=$('#l8TermEn').value.trim(),note=$('#l8TermNote').value.trim();
    if(!es||!en){notify('Completa ambos términos');return;}
    const dupe=state.bilingual.glossary.some(t=>t.es.toLocaleLowerCase()===es.toLocaleLowerCase()||t.en.toLocaleLowerCase()===en.toLocaleLowerCase());
    if(dupe){notify('Término existente','Revisa si debes editar la entrada en lugar de duplicarla.');return;}
    state.bilingual.glossary.push({id:uid('term'),es,en,note,status:'proposal',createdAt:new Date().toISOString()});save();root.ArchiveApp?.navigate?.('bilingual-center');notify('Término añadido','Glosario local en estado de propuesta.');
  }
}
function handleChange(e){
  if(e.target.id==='l8TranslationChapter'){state.bilingual.selected=e.target.value;save();root.ArchiveApp?.navigate?.('bilingual-center');}
  if(e.target.matches('[data-l8-layer]')){state.sound.layers[e.target.dataset.l8Layer]=e.target.checked;save();}
  if(e.target.id==='l8SoundVolume'){state.sound.volume=Number(e.target.value);$('#l8VolumeValue').textContent=`${state.sound.volume}%`;save();}
  if(e.target.matches('[data-l8-check]')){state.publication.checks[e.target.dataset.l8Check]=e.target.checked;save();}
}
function handleInput(e){if(e.target.id==='l8SoundVolume'){$('#l8VolumeValue').textContent=`${e.target.value}%`;state.sound.volume=Number(e.target.value);save();}}
function afterAudioFile(e){const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith('audio/')){notify('Formato no admitido','Selecciona un archivo de audio.');return;}if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(file);const audio=$('#l8AudioPreview');if(audio){audio.src=previewUrl;audio.hidden=false;}notify('Audio listo para previsualizar',`${file.name} · No se ha subido.`);}
if(typeof document!=='undefined'){
  document.addEventListener('click',handleClick);
  document.addEventListener('submit',handleSubmit);
  document.addEventListener('change',e=>{handleChange(e);if(e.target.id==='l8AudioFile')afterAudioFile(e);});
  document.addEventListener('input',handleInput);
  root.addEventListener?.('beforeunload',()=>{if(activeAudio)stopSoundscape();});
}
const api={render,afterRender,chapters,validateTranslation,translationCoverage,translationIsStale,sourceHash,chapterSource,soundscapePresetList,publicationAudit,releaseReport,stopSoundscape,getState:()=>JSON.parse(JSON.stringify(state))};
root.AurionLot08=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
