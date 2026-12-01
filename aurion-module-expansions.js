/* AURION · Laboratorio anatómico ampliado · V1.0
 * Extensión aditiva del visor activo. Los GLB se descargan solo al solicitarlos.
 * La esencia del alma y el flujo energético son conceptos ficticios de AURION.
 */
(() => {
  'use strict';

  const RELEASE = 'https://github.com/gabrielsejin1201-glitch/Kyokkoshin-Encyclopedia.website/releases/download/v1.0-anatomy/';
  const ASSETS = [
    {id:'skeletal',name:'Sistema óseo',file:'Skeletal.glb',size:'9,6 MB',url:`${RELEASE}Skeletal.glb`,note:'Estructura ósea de referencia para explorar el armazón corporal.'},
    {id:'muscular',name:'Sistema muscular',file:'Muscular.glb',size:'25,5 MB',url:`${RELEASE}Muscular.glb`,note:'Volúmenes musculares independientes para observar la organización superficial.'},
    {id:'nervous',name:'Sistema nervioso',file:'Nervous.glb',size:'84,6 MB',url:`${RELEASE}Nervous.glb`,note:'Modelo de gran tamaño. Se descarga únicamente al pulsar Cargar modelo.'}
  ];

  const CATALOG = {
    systems: [
      {id:'nervous',title:'Sistema nervioso',tag:'CENTRAL Y PERIFÉRICO',summary:'Recibe estímulos, integra información y coordina respuestas.',detail:'Se organiza en sistema nervioso central —encéfalo y médula espinal— y sistema nervioso periférico —nervios y ganglios—. Las neuronas transmiten señales y las células gliales cumplen funciones de soporte y regulación.',parts:'Encéfalo · cerebelo · tronco encefálico · médula espinal · nervios periféricos',role:'Integración sensorial, coordinación motora y regulación de funciones.'},
      {id:'cardio',title:'Sistema cardiovascular',tag:'TRANSPORTE',summary:'Distribuye sangre, gases, nutrientes y productos de desecho.',detail:'El corazón impulsa la sangre por los circuitos pulmonar y sistémico. Los vasos se ramifican en arterias, arteriolas, capilares, vénulas y venas.',parts:'Corazón · aorta · arterias · capilares · venas cavas · vasos pulmonares',role:'Transporte y mantenimiento del medio interno.'},
      {id:'resp',title:'Sistema respiratorio',tag:'INTERCAMBIO GASEOSO',summary:'Conduce el aire y permite el intercambio de oxígeno y dióxido de carbono.',detail:'Las vías respiratorias conducen el aire hasta las regiones alveolares. Allí se produce el intercambio gaseoso entre el aire y la sangre capilar.',parts:'Nariz · faringe · laringe · tráquea · bronquios · bronquiolos · alvéolos',role:'Ventilación e intercambio gaseoso.'},
      {id:'digest',title:'Sistema digestivo',tag:'PROCESAMIENTO',summary:'Procesa alimentos y facilita la absorción de nutrientes.',detail:'El tubo digestivo transforma los alimentos mediante procesos mecánicos y químicos. El hígado, el páncreas y las glándulas asociadas aportan secreciones que colaboran con la digestión.',parts:'Boca · esófago · estómago · intestino delgado · colon · hígado · páncreas',role:'Digestión, absorción y eliminación de residuos.'},
      {id:'urinary',title:'Sistema urinario',tag:'FILTRACIÓN',summary:'Filtra la sangre y participa en el equilibrio de agua y electrolitos.',detail:'Los riñones forman orina mediante filtración y ajustes tubulares. Los uréteres la conducen hasta la vejiga y la uretra permite su eliminación.',parts:'Riñones · nefronas · uréteres · vejiga · uretra',role:'Regulación del volumen, electrolitos y eliminación de desechos.'},
      {id:'skeletal',title:'Sistema esquelético',tag:'SOPORTE Y PROTECCIÓN',summary:'Da soporte, protege estructuras internas y facilita el movimiento.',detail:'El esqueleto axial incluye cráneo, columna y caja torácica. El apendicular comprende cinturas y extremidades. El tejido óseo también participa en el almacenamiento mineral y la hematopoyesis.',parts:'Cráneo · columna · costillas · esternón · pelvis · huesos de las extremidades',role:'Sostén, protección, movimiento y reserva mineral.'},
      {id:'muscular',title:'Sistema muscular',tag:'MOVIMIENTO',summary:'Genera fuerza, mantiene la postura y estabiliza articulaciones.',detail:'El tejido muscular se clasifica en esquelético, cardíaco y liso. Sus células se especializan en la contracción, aunque los tres tipos presentan organización y control distintos.',parts:'Músculos del tronco · hombros · brazos · cadera · piernas · músculo cardíaco · músculo liso',role:'Movimiento, postura, estabilidad y producción de calor.'},
      {id:'endocrine',title:'Sistema endocrino',tag:'REGULACIÓN HORMONAL',summary:'Libera hormonas que regulan procesos corporales.',detail:'Las glándulas endocrinas liberan mensajeros químicos a la circulación. Sus señales intervienen en crecimiento, metabolismo, reproducción y equilibrio interno.',parts:'Hipófisis · tiroides · paratiroides · suprarrenales · páncreas endocrino',role:'Coordinación hormonal de funciones del organismo.'},
      {id:'lymphatic',title:'Sistema linfático e inmunitario',tag:'DEFENSA Y RETORNO',summary:'Contribuye al retorno de líquidos y a la vigilancia inmunitaria.',detail:'Los vasos linfáticos recogen líquido intersticial y lo conducen hacia la circulación. Los órganos linfoides alojan células que participan en la respuesta inmunitaria.',parts:'Vasos linfáticos · ganglios · bazo · timo · tejido linfoide',role:'Defensa, transporte linfático y equilibrio de líquidos.'},
      {id:'integumentary',title:'Sistema tegumentario',tag:'BARRERA EXTERNA',summary:'Forma una barrera protectora y participa en sensibilidad y regulación térmica.',detail:'La piel comprende epidermis y dermis, asociadas a estructuras anexas. Actúa como barrera frente al entorno y contiene receptores sensoriales.',parts:'Epidermis · dermis · glándulas cutáneas · folículos pilosos · uñas',role:'Protección, sensibilidad y regulación térmica.'},
      {id:'reproductive',title:'Sistema reproductor',tag:'ANATOMÍA GENERAL',summary:'Reúne órganos y conductos con funciones reproductivas.',detail:'Comprende estructuras anatómicas que varían entre los modelos de referencia. Esta ficha ofrece una descripción general, sin sustituir materiales especializados.',parts:'Gónadas · conductos · glándulas accesorias · órganos externos e internos',role:'Producción de gametos y funciones reproductivas.'}
    ],
    organs: [
      ['heart','Corazón','Impulsa la sangre mediante contracciones coordinadas.','Aurículas · ventrículos · válvulas · miocardio'],
      ['brain','Encéfalo','Integra información sensorial y participa en movimiento, memoria y otras funciones.','Cerebro · cerebelo · tronco encefálico'],
      ['lungs','Pulmones','Contienen superficies alveolares donde ocurre el intercambio gaseoso.','Bronquios · bronquiolos · alvéolos · pleuras'],
      ['liver','Hígado','Interviene en metabolismo, producción de bilis y síntesis de proteínas plasmáticas.','Lóbulos · lobulillos · conductos biliares'],
      ['stomach','Estómago','Almacena y mezcla alimentos e inicia parte de su digestión.','Cardias · fondo · cuerpo · píloro'],
      ['kidneys','Riñones','Filtran la sangre y regulan agua, electrolitos y equilibrio ácido-base.','Corteza · médula · pelvis renal · nefronas'],
      ['pancreas','Páncreas','Combina secreciones digestivas con funciones endocrinas.','Acinos · conductos · islotes pancreáticos'],
      ['intestine','Intestinos','Completan la digestión y absorben nutrientes y agua.','Duodeno · yeyuno · íleon · colon'],
      ['spleen','Bazo','Participa en la vigilancia inmunitaria de la sangre.','Pulpa roja · pulpa blanca'],
      ['bladder','Vejiga urinaria','Almacena temporalmente la orina.','Músculo detrusor · mucosa · trígono'],
      ['thyroid','Tiroides','Produce hormonas que intervienen en el metabolismo.','Folículos tiroideos · células foliculares'],
      ['skin','Piel','Forma una barrera externa y contiene receptores sensoriales.','Epidermis · dermis · hipodermis asociada']
    ].map(([id,title,summary,parts])=>({id,title,tag:'ÓRGANO',summary,detail:summary,parts,role:'Estructura anatómica de referencia.'})),
    tissues: [
      ['epithelial','Tejido epitelial','Recubre superficies, reviste cavidades y forma glándulas.','Epitelio simple · estratificado · seudoestratificado'],
      ['connective','Tejido conjuntivo','Contiene células y matriz extracelular; une, sostiene y protege.','Laxo · denso · adiposo · cartílago · hueso'],
      ['muscular','Tejido muscular','Sus células se especializan en generar fuerza por contracción.','Esquelético · cardíaco · liso'],
      ['nervous','Tejido nervioso','Neuronas y células gliales permiten comunicación e integración.','Neuronas · astrocitos · oligodendrocitos · microglía'],
      ['blood','Tejido sanguíneo','Tejido conjuntivo líquido formado por plasma y elementos formes.','Plasma · eritrocitos · leucocitos · plaquetas']
    ].map(([id,title,summary,parts])=>({id,title,tag:'MICROANATOMÍA',summary,detail:summary,parts,role:'Grupo tisular de referencia.'})),
    pathways: [
      ['systemic','Circulación sistémica','Ventrículo izquierdo → aorta → arterias → capilares → venas → venas cavas → aurícula derecha.','Distribuye sangre entre el corazón y los tejidos.'],
      ['pulmonary','Circulación pulmonar','Ventrículo derecho → arterias pulmonares → capilares pulmonares → venas pulmonares → aurícula izquierda.','Conecta el corazón con los pulmones para el intercambio gaseoso.'],
      ['air','Recorrido del aire','Nariz o boca → faringe → laringe → tráquea → bronquios → vías menores → alvéolos.','Ruta simplificada de conducción del aire.'],
      ['digestive','Procesamiento digestivo','Boca → faringe → esófago → estómago → intestino delgado → intestino grueso.','El hígado y el páncreas colaboran mediante secreciones.'],
      ['urine','Formación y conducción de orina','Riñones → uréteres → vejiga → uretra.','La filtración y los ajustes de composición ocurren en los riñones.'],
      ['neural','Integración nerviosa','Receptor → vías aferentes → médula o encéfalo → vías eferentes → efector.','Esquema general: los circuitos reales dependen de la función.']
    ].map(([id,title,steps,note])=>({id,title,tag:'RECORRIDO FUNCIONAL',summary:steps,detail:note,parts:steps,role:'Secuencia didáctica simplificada.'}))
  };

  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let enginePromise = null;
  let viewerState = null;

  function allItems(tab) { return CATALOG[tab] || CATALOG.systems; }

  function install(root) {
    if (!root || root.dataset.aalReady === '1') return;
    const anchor = root.querySelector('.a3d-info-grid');
    if (!anchor) return;
    root.dataset.aalReady = '1';

    const section = document.createElement('section');
    section.className = 'aurion-anatomy-lab';
    section.innerHTML = `
      <header class="aal-heading"><div><span class="aal-kicker">08 / LABORATORIO ANATÓMICO</span><h2>Exploración por sistemas, órganos y tejidos</h2><p>Biblioteca didáctica para ampliar el visor tridimensional. Selecciona una ficha para consultar su organización y función general.</p></div><span class="aal-counter">4 ESCALAS DE ESTUDIO</span></header>
      <div class="aal-browser"><div class="aal-toolbar"><div class="aal-tabs" role="tablist" aria-label="Escala anatómica"><button type="button" data-aal-tab="systems" aria-selected="true">Sistemas</button><button type="button" data-aal-tab="organs" aria-selected="false">Órganos</button><button type="button" data-aal-tab="tissues" aria-selected="false">Tejidos</button><button type="button" data-aal-tab="pathways" aria-selected="false">Recorridos</button></div><label class="aal-search">Buscar en el atlas<input type="search" data-aal-search placeholder="Ej. corazón, nervioso, epitelial…" autocomplete="off"></label></div>
        <div class="aal-card-grid" data-aal-cards aria-live="polite"></div>
        <aside class="aal-detail" data-aal-detail aria-live="polite"><span class="aal-kicker">FICHA DE CONSULTA</span><h3>Selecciona una estructura</h3><p>El detalle aparecerá aquí sin modificar el registro original del Archivo.</p></aside></div>
      <section class="aal-soul-panel"><div class="aal-section-title"><div><span class="aal-kicker">09 / MODELO NARRATIVO DE AURION</span><h2>Esencia del alma y arquitectura energética</h2><p>Este módulo es independiente de la anatomía humana y pertenece al sistema ficticio de AURION.</p></div><span class="aal-fiction-tag">CONCEPTO FICTICIO</span></div>
        <div class="aal-soul-diagram"><div class="aal-soul-orbit" aria-hidden="true"></div><div class="aal-soul-node"><span>01</span><b>Esencia del alma</b><small>Identidad conceptual</small></div><div class="aal-soul-link" aria-hidden="true">⇅</div><div class="aal-soul-node aal-soul-core"><span>02</span><b>Núcleo energético</b><small>Centro de organización</small></div><div class="aal-soul-link" aria-hidden="true">⇅</div><div class="aal-soul-node"><span>03</span><b>Flujo de energía</b><small>Distribución narrativa</small></div></div>
        <div class="aal-square-grid aal-concept-grid"><article><b>Esencia</b><p>Representa la fuente identitaria del individuo dentro del marco narrativo. No equivale a una estructura anatómica.</p></article><article><b>Núcleo</b><p>Actúa como centro conceptual donde se organiza y expresa la energía ficticia del sistema.</p></article><article><b>Flujo</b><p>Describe rutas, ramificaciones y circulación de energía como recurso visual y narrativo.</p></article></div>
      </section>
      <section class="aal-release-panel"><header class="aal-section-title"><div><span class="aal-kicker">10 / BIBLIOTECA DE MODELOS · RELEASE v1.0-anatomy</span><h2>Modelos anatómicos independientes</h2><p>Los archivos del Release se cargan individualmente. El modelo nervioso es voluminoso y no se descarga hasta que lo selecciones.</p></div><span class="aal-release-count">3 MODELOS</span></header>
        <div class="aal-release-layout"><div class="aal-model-list">${ASSETS.map(a=>`<article class="aal-model-card"><span class="aal-model-size">${esc(a.size)}</span><h3>${esc(a.name)}</h3><p>${esc(a.note)}</p><div><button type="button" data-aal-load="${a.id}">Cargar en visor ↗</button><a href="${a.url}" target="_blank" rel="noopener noreferrer">Abrir archivo ↗</a></div></article>`).join('')}</div>
          <div class="aal-viewer"><div class="aal-viewer-head"><span>VISOR GLB · THREE.JS</span><span data-aal-status>Esperando selección</span></div><canvas data-aal-canvas aria-label="Visor tridimensional de un modelo anatómico del Release"></canvas><div class="aal-viewer-progress"><span data-aal-progress></span></div><div class="aal-viewer-foot"><span data-aal-stats>Elige un modelo para comenzar.</span><span>Arrastra para rotar · rueda para acercar</span></div><div class="aal-viewer-actions"><button type="button" data-aal-reset>Restablecer vista</button><a data-aal-download href="#" hidden>Descargar GLB ↧</a></div></div></div>
        <p class="aal-license-note">La disponibilidad en el Release no implica que el modelo esté ya integrado en el visor principal. Estos modelos se abren en un visor separado. Conserva las atribuciones y condiciones de licencia de cada fuente al redistribuirlos.</p>
      </section>`;
    anchor.insertAdjacentElement('afterend', section);

    let activeTab = 'systems';
    let selectedId = '';
    const cards = section.querySelector('[data-aal-cards]');
    const detail = section.querySelector('[data-aal-detail]');
    const search = section.querySelector('[data-aal-search]');

    function showDetail(item) {
      if (!item) return;
      detail.innerHTML = `<span class="aal-kicker">${esc(item.tag)}</span><h3>${esc(item.title)}</h3><p>${esc(item.detail)}</p><div class="aal-detail-columns"><div><b>Componentes y estructuras</b><p>${esc(item.parts)}</p></div><div><b>Función / alcance</b><p>${esc(item.role)}</p></div></div>`;
    }
    function paintCards() {
      const q = String(search.value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
      const rows = allItems(activeTab).filter(item => !q || `${item.title} ${item.tag} ${item.summary} ${item.parts}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes(q));
      cards.innerHTML = rows.length ? rows.map(item => `<button type="button" class="aal-card ${item.id === selectedId ? 'is-selected' : ''}" data-aal-item="${esc(item.id)}"><small>${esc(item.tag)}</small><b>${esc(item.title)}</b><span>${esc(item.summary)}</span><i>ABRIR FICHA ↗</i></button>`).join('') : '<p class="aal-empty">No hay coincidencias para esta búsqueda.</p>';
      section.querySelectorAll('[data-aal-tab]').forEach(button => { const active = button.dataset.aalTab === activeTab; button.classList.toggle('is-active', active); button.setAttribute('aria-selected', String(active)); });
      if (rows.length && !rows.some(x => x.id === selectedId)) { selectedId = rows[0].id; showDetail(rows[0]); }
      if (!rows.length) detail.innerHTML = '<span class="aal-kicker">SIN RESULTADOS</span><h3>Sin coincidencias</h3><p>Prueba con otro término o cambia la escala de estudio.</p>';
    }
    section.addEventListener('click', event => {
      const tab = event.target.closest('[data-aal-tab]');
      if (tab) { activeTab = tab.dataset.aalTab; selectedId = ''; paintCards(); return; }
      const card = event.target.closest('[data-aal-item]');
      if (card) { selectedId = card.dataset.aalItem; const item = allItems(activeTab).find(x => x.id === selectedId); showDetail(item); cards.querySelectorAll('[data-aal-item]').forEach(x => x.classList.toggle('is-selected', x === card)); return; }
      const model = event.target.closest('[data-aal-load]');
      if (model) { loadReleaseModel(section, model.dataset.aalLoad); return; }
      if (event.target.closest('[data-aal-reset]')) resetReleaseCamera(section);
    });
    search.addEventListener('input', paintCards);
    paintCards();
    window.AurionResourceCatalog = {release:'v1.0-anatomy',assets:ASSETS.map(({id,name,file,size,url})=>({id,name,file,size,url,load:'on-demand'}))};
  }

  async function getThree() {
    if (!enginePromise) enginePromise = Promise.all([
      import('three'),
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/controls/OrbitControls.js')
    ]).then(([THREE, loader, controls]) => ({THREE, GLTFLoader:loader.GLTFLoader, OrbitControls:controls.OrbitControls}));
    return enginePromise;
  }

  function releaseStatus(root, message) { const node = root.querySelector('[data-aal-status]'); if (node) node.textContent = message; }
  function resetReleaseCamera(root) {
    if (!viewerState || viewerState.root !== root) return;
    viewerState.camera.position.set(0, 0, 3.8);
    viewerState.controls.target.set(0, 0, 0);
    viewerState.controls.update();
  }
  function disposeObject(object) {
    object?.traverse?.(node => {
      node.geometry?.dispose?.();
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.filter(Boolean).forEach(material => { Object.values(material).forEach(value => { if (value?.isTexture) value.dispose(); }); material.dispose?.(); });
    });
  }
  function ensureViewer(root, THREE, OrbitControls) {
    const canvas = root.querySelector('[data-aal-canvas]');
    if (!canvas) throw new Error('No se encontró el lienzo del visor.');
    if (viewerState?.root === root) return viewerState;
    if (viewerState) disposeViewer();
    const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false, powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x07111b, 1);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x07111b);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.001, 1000); camera.position.set(0,0,3.8);
    scene.add(new THREE.HemisphereLight(0xe5f4ff,0x1a2635,2.1));
    const key = new THREE.DirectionalLight(0xffffff,2.2); key.position.set(3,4,5); scene.add(key);
    const fill = new THREE.DirectionalLight(0x75bce9,1.0); fill.position.set(-4,1,-3); scene.add(fill);
    scene.add(new THREE.GridHelper(5,20,0x244056,0x152938));
    const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.dampingFactor = .065; controls.minDistance = .35; controls.maxDistance = 20;
    const state = {root,canvas,renderer,scene,camera,controls,model:null,raf:0,resizeObserver:null,disposed:false};
    const resize = () => { if (!root.isConnected) return; const rect = canvas.getBoundingClientRect(); if (!rect.width || !rect.height) return; renderer.setSize(rect.width,rect.height,false); camera.aspect=rect.width/rect.height; camera.updateProjectionMatrix(); };
    state.resizeObserver = window.ResizeObserver ? new ResizeObserver(resize) : null; state.resizeObserver?.observe(canvas); resize();
    const animate = () => { if (state.disposed) return; if (!root.isConnected) { disposeViewer(); return; } state.raf=requestAnimationFrame(animate); controls.update(); renderer.render(scene,camera); };
    state.raf=requestAnimationFrame(animate);
    viewerState = state;
    return state;
  }
  function disposeViewer() {
    const state=viewerState; if (!state) return; viewerState=null; state.disposed=true;
    cancelAnimationFrame(state.raf); state.resizeObserver?.disconnect(); state.controls?.dispose(); disposeObject(state.model); state.renderer?.dispose();
  }
  function loadReleaseModel(root, id) {
    const asset=ASSETS.find(item=>item.id===id); if (!asset) return;
    const buttons=[...root.querySelectorAll('[data-aal-load]')]; buttons.forEach(button=>button.disabled=true);
    const progress=root.querySelector('[data-aal-progress]'); if(progress)progress.style.width='0%';
    const stats=root.querySelector('[data-aal-stats]'); if(stats)stats.textContent=`Preparando ${asset.file} · ${asset.size}`;
    const download=root.querySelector('[data-aal-download]'); if(download){download.href=asset.url;download.hidden=false;download.download=asset.file;}
    releaseStatus(root,`Cargando ${asset.file}…`);
    getThree().then(({THREE,GLTFLoader,OrbitControls})=>{
      if (!root.isConnected) return;
      const state=ensureViewer(root,THREE,OrbitControls); const loader=new GLTFLoader(); loader.setCrossOrigin('anonymous');
      loader.load(asset.url,gltf=>{
        if (!root.isConnected || state.disposed) { disposeObject(gltf.scene); return; }
        if (state.model) { state.scene.remove(state.model); disposeObject(state.model); }
        state.model=gltf.scene; state.scene.add(state.model);
        const bounds=new THREE.Box3().setFromObject(state.model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
        const max=Math.max(size.x,size.y,size.z)||1; const factor=2.4/max; state.model.scale.setScalar(factor); state.model.position.sub(center.multiplyScalar(factor));
        state.controls.target.set(0,0,0); state.camera.position.set(0,0,3.8); state.camera.near=Math.max(.001,max*factor/1000); state.camera.far=Math.max(100,max*factor*20); state.camera.updateProjectionMatrix(); state.controls.update();
        let meshes=0,triangles=0; state.model.traverse(node=>{if(node.isMesh){meshes++;const index=node.geometry?.index;triangles+=index?index.count/3:(node.geometry?.attributes?.position?.count||0)/3;}});
        if(stats)stats.textContent=`${asset.name} · ${meshes.toLocaleString('es-CO')} mallas · ${Math.round(triangles).toLocaleString('es-CO')} triángulos`;
        if(progress)progress.style.width='100%'; releaseStatus(root,`${asset.file} cargado correctamente.`);
      },event=>{
        if (!root.isConnected) return;
        if (event.total>0) { const percent=Math.min(99,event.loaded/event.total*100); if(progress)progress.style.width=`${percent.toFixed(1)}%`; releaseStatus(root,`Descargando ${asset.file} · ${percent.toFixed(0)}%`); }
        else releaseStatus(root,`Descargando ${asset.file} · ${(event.loaded/1048576).toFixed(1)} MB recibidos`);
      },error=>{
        if (!root.isConnected) return;
        releaseStatus(root,'No se pudo abrir el modelo en este visor.'); if(stats)stats.textContent='Puede ser un problema de red, CORS o del propio archivo. Usa el enlace directo del Release.';
        if(progress)progress.style.width='0%'; console.error('[AURION anatomy] GLB load failed:',error);
      });
    }).catch(error=>{
      releaseStatus(root,'No se pudo iniciar el motor 3D.'); if(stats)stats.textContent=`Error del visor: ${error.message}`; console.error('[AURION anatomy] Three.js unavailable:',error);
    }).finally(()=>buttons.forEach(button=>{if(button.isConnected)button.disabled=false;}));
  }

  function observe() {
    const host=document.getElementById('pageContainer'); if(!host || host.dataset.aalObserver==='1')return;
    host.dataset.aalObserver='1'; const scan=()=>host.querySelectorAll('.aurion-anatomy3d-page').forEach(install);
    new MutationObserver(scan).observe(host,{childList:true,subtree:true}); scan();
  }
  window.AurionAnatomyLab={version:'1.0.0',catalog:CATALOG,assets:ASSETS};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observe,{once:true}); else observe();
  window.addEventListener('load',observe,{once:true});
})();
/* AURION · Simulador cosmológico conceptual · V1.0
 * Explora relaciones narrativas documentadas; no calcula distancias ni física real.
 */
(() => {
  'use strict';
  const NODES = [
    {id:'origin',code:'01',title:'Origen de la existencia',status:'Confirmado',text:'Los siete dioses primordiales combinaron voluntariamente sus poderes. La explosión resultante dio origen al universo, la materia y la existencia.',scope:'Acontecimiento cosmogónico documentado.'},
    {id:'seven',code:'02',title:'Siete dioses primordiales',status:'Confirmado',text:'Son fuerzas independientes identificadas por sus conceptos: espacio, tiempo, justicia, caos, vida, muerte y conocimiento. No tienen nombres propios establecidos.',scope:'Siete conceptos, sin nombres individuales confirmados.'},
    {id:'universe',code:'03',title:'Universo conocido',status:'Confirmado',text:'El universo conocido surgió de la combinación de poderes de los siete dioses. El mapa es conceptual y no representa distancias ni escalas físicas.',scope:'Dominio de existencia surgido del origen.'},
    {id:'matter',code:'04',title:'Materia y existencia',status:'Confirmado',text:'La materia y la existencia aparecieron a partir del acontecimiento cosmogónico originario.',scope:'Consecuencia del origen del universo.'},
    {id:'dimensions',code:'05',title:'Dimensiones',status:'Pendiente',text:'El canon contempla dimensiones, pero sus nombres, cantidad, estructura y relaciones todavía requieren documentación.',scope:'Categoría abierta; no se asignan cantidades ni nombres.'},
    {id:'structures',code:'06',title:'Estructuras cosmológicas',status:'Pendiente',text:'La organización completa de las estructuras cosmológicas todavía no está definida. Este espacio permanece abierto a futuras precisiones canónicas.',scope:'Índice de estructuras por documentar.'},
    {id:'entities',code:'07',title:'Entidades y fuerzas',status:'En desarrollo',text:'Los expedientes de entidades se consultan por separado. La ubicación espacial de cada entidad no se presupone en este mapa.',scope:'Conexión documental, no ubicación espacial.'},
    {id:'void',code:'08',title:'Vacío absoluto',status:'Confirmado',text:'Fuera del universo conocido existe un vacío absoluto. No se le atribuyen aquí regiones, habitantes o propiedades adicionales.',scope:'Exterior del universo conocido.'},
    {id:'regions',code:'09',title:'Regiones del universo',status:'Pendiente',text:'No hay un catálogo confirmado de regiones, sectores o divisiones del universo conocido. Este nodo funciona como índice pendiente.',scope:'No contiene nombres ni ubicaciones inventadas.'}
  ];
  const FORCES = ['Espacio','Tiempo','Justicia','Caos','Vida','Muerte','Conocimiento'];
  const LINKS = [['origin','seven'],['seven','universe'],['origin','matter'],['universe','dimensions'],['universe','regions'],['universe','entities'],['universe','void'],['universe','structures']];
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function install(host) {
    if (!host || host.querySelector('.aurion-cosmos-simulator')) return;
    const anchor = host.querySelector('#v275Cosmos') || host.querySelector('.atlas-view');
    if (!anchor) return;
    const section = document.createElement('section');
    section.className = 'aurion-cosmos-simulator';
    const positions = {origin:[50,8],seven:[50,31],universe:[50,55],matter:[16,57],dimensions:[83,35],regions:[18,83],entities:[83,75],void:[50,92],structures:[50,77]};
    const lines = LINKS.map(([a,b])=>{const p=positions[a],q=positions[b];return `<line x1="${p[0]}%" y1="${p[1]}%" x2="${q[0]}%" y2="${q[1]}%" data-acs-link/>`;}).join('');
    section.innerHTML = `
      <header class="acs-heading"><div><span class="acs-kicker">AURION · SIMULADOR COSMOLÓGICO</span><h2>Laboratorio de arquitectura universal</h2><p>Explora niveles, relaciones y conceptos del universo documentado. Los controles modifican la representación visual, nunca las propiedades físicas ni el canon.</p></div><span class="acs-label">MAPA CONCEPTUAL</span></header>
      <div class="acs-workspace"><div class="acs-map-column"><div class="acs-map-top"><span>RED DE ESTRUCTURAS · VISTA INTERACTIVA</span><span data-acs-count>09 NODOS</span></div>
        <div class="acs-map" data-acs-map style="--acs-expansion:1"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-acs-connections>${lines}</svg><div class="acs-node-layer" data-acs-nodes>${NODES.map(n=>`<button type="button" class="acs-node ${n.id==='universe'?'is-core':''}" style="--x:${positions[n.id][0]}%;--y:${positions[n.id][1]}%" data-acs-node="${n.id}"><small>${n.code}</small><b>${esc(n.title)}</b><i>${esc(n.status)}</i></button>`).join('')}</div><span class="acs-map-foot">SIN ESCALA FÍSICA · RELACIONES DOCUMENTALES</span></div>
        <div class="acs-controls"><label>Expansión de la representación <output data-acs-expansion-value>100%</output><input type="range" min="70" max="135" value="100" data-acs-expansion></label><label class="acs-toggle"><input type="checkbox" checked data-acs-toggle="connections"><span>Mostrar conexiones</span></label><label class="acs-toggle"><input type="checkbox" checked data-acs-toggle="nodes"><span>Mostrar nodos</span></label></div>
      </div><aside class="acs-inspector" data-acs-inspector aria-live="polite"><span class="acs-kicker">EXPEDIENTE COSMOLÓGICO</span><h3>Selecciona un nodo</h3><p>La ficha mostrará el estado documental y el alcance conocido de cada concepto.</p><div class="acs-inspector-foot">Confirmado, en desarrollo y pendiente se mantienen diferenciados.</div></aside></div>
      <section class="acs-level-section"><div class="acs-subhead"><div><span class="acs-kicker">01 / ÍNDICE DE EXPLORACIÓN</span><h3>Niveles de la cosmología</h3><p>Cada bloque abre una ficha independiente.</p></div><span class="acs-label">09 EXPEDIENTES</span></div><div class="acs-level-grid">${NODES.map(n=>`<button type="button" class="acs-level-card" data-acs-node="${n.id}"><small>${n.code} · ${esc(n.status)}</small><b>${esc(n.title)}</b><span>${esc(n.scope)}</span><i>CONSULTAR ↗</i></button>`).join('')}</div></section>
      <section class="acs-forces"><div class="acs-subhead"><div><span class="acs-kicker">02 / FUERZAS PRIMORDIALES</span><h3>Los siete conceptos</h3><p>El canon los identifica por concepto; no se asignan nombres personales.</p></div><span class="acs-label">7 CONCEPTOS</span></div><div class="acs-force-grid">${FORCES.map((force,i)=>`<div class="acs-force-card"><small>FUERZA 0${i+1}</small><b>${esc(force)}</b></div>`).join('')}</div></section>
      <p class="acs-disclaimer">Este simulador es una herramienta de organización y exploración narrativa. No representa un mapa astronómico, una simulación física ni una escala medible del universo.</p>`;
    anchor.insertAdjacentElement('afterend',section);

    function select(id) {
      const item=NODES.find(x=>x.id===id); if(!item)return;
      section.querySelectorAll('[data-acs-node]').forEach(button=>button.classList.toggle('is-selected',button.dataset.acsNode===id));
      const inspector=section.querySelector('[data-acs-inspector]');
      inspector.innerHTML=`<span class="acs-kicker">EXPEDIENTE ${item.code}</span><h3>${esc(item.title)}</h3><span class="acs-status ${item.status==='Confirmado'?'is-confirmed':item.status==='Pendiente'?'is-pending':'is-progress'}">${esc(item.status)}</span><p>${esc(item.text)}</p><div class="acs-inspector-foot"><b>Alcance:</b> ${esc(item.scope)}</div>`;
    }
    section.addEventListener('click',event=>{const node=event.target.closest('[data-acs-node]');if(node)select(node.dataset.acsNode);});
    const range=section.querySelector('[data-acs-expansion]'),map=section.querySelector('[data-acs-map]'),output=section.querySelector('[data-acs-expansion-value]');
    range.addEventListener('input',()=>{const value=Number(range.value);map.style.setProperty('--acs-expansion',String(value/100));output.textContent=`${value}%`;});
    section.querySelectorAll('[data-acs-toggle]').forEach(input=>input.addEventListener('change',()=>{
      const target=input.dataset.acsToggle==='connections'?section.querySelector('[data-acs-connections]'):section.querySelector('[data-acs-nodes]');
      target.hidden=!input.checked;
    }));
    select('origin');
  }

  function observe() {
    const host=document.getElementById('pageContainer'); if(!host || host.dataset.acsObserver==='1')return;
    host.dataset.acsObserver='1';
    const scan=()=>{if(host.querySelector('.atlas-view')||host.querySelector('#v275Cosmos'))install(host);};
    new MutationObserver(scan).observe(host,{childList:true,subtree:true}); scan();
  }
  window.AurionCosmosSimulator={version:'1.0.0',nodes:NODES,forces:FORCES};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observe,{once:true}); else observe();
  window.addEventListener('load',observe,{once:true});
})();
