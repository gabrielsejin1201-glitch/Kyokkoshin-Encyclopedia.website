/* AURION · Atlas anatómico ampliado · V3.0.0
 * Extensión educativa para el visor 3D existente. No sustituye las mallas originales.
 * El directorio y las fichas amplían la consulta; la capa energética continúa siendo ficticia.
 */
(() => {
  'use strict';

  const CATALOG_FALLBACK = 'https://cdn.jsdelivr.net/npm/open-anatomy-3d@0.1.0/catalog.json';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  const SYSTEM_LABELS = {
    skin: 'Piel y envoltura', skeleton: 'Sistema óseo', muscles: 'Sistema muscular',
    organs: 'Órganos internos', vessels: 'Sistema vascular', nerves: 'Sistema nervioso',
    joints: 'Articulaciones'
  };

  const SYSTEM_GUIDE = [
    {id:'nervous', title:'Sistema nervioso', layer:'', search:'brain', summary:'Recibe estímulos, integra información y coordina respuestas. Incluye encéfalo, médula espinal, nervios y estructuras sensoriales.', examples:'Encéfalo · cerebelo · tronco encefálico · médula espinal · nervios periféricos'},
    {id:'cardio', title:'Sistema cardiovascular', layer:'', search:'heart', summary:'Transporta sangre, gases, nutrientes y productos de desecho mediante el corazón y una red de vasos.', examples:'Corazón · aorta · arterias · venas · vasos pulmonares'},
    {id:'resp', title:'Sistema respiratorio', layer:'organs', search:'lung', summary:'Conduce el aire y permite el intercambio de oxígeno y dióxido de carbono en las superficies respiratorias.', examples:'Faringe · laringe · tráquea · bronquios · pulmones'},
    {id:'digest', title:'Sistema digestivo', layer:'organs', search:'stomach', summary:'Procesa los alimentos, facilita la absorción de nutrientes y participa en la eliminación de residuos.', examples:'Boca · esófago · estómago · intestinos · hígado · páncreas'},
    {id:'urinary', title:'Sistema urinario', layer:'organs', search:'kidney', summary:'Filtra la sangre, regula el equilibrio de agua y electrolitos y conduce la orina para su almacenamiento y eliminación.', examples:'Riñones · uréteres · vejiga · uretra'},
    {id:'skeletal', title:'Sistema esquelético', layer:'skeleton', search:'skull', summary:'Proporciona soporte, protege órganos y ofrece puntos de inserción para músculos. La médula ósea participa en la formación de células sanguíneas.', examples:'Cráneo · columna · costillas · pelvis · huesos de las extremidades'},
    {id:'muscular', title:'Sistema muscular', layer:'muscles', search:'muscles', summary:'Los músculos generan movimiento, estabilizan articulaciones y contribuyen a mantener la postura.', examples:'Músculos del tronco · hombro · brazos · cadera · piernas'},
    {id:'endocrine', title:'Sistema endocrino', layer:'organs', search:'pituitary', summary:'Conjunto de glándulas y tejidos que liberan hormonas y participan en la regulación de numerosos procesos corporales.', examples:'Hipófisis · tiroides · suprarrenales · páncreas endocrino'},
    {id:'lymphatic', title:'Sistema linfático e inmunitario', layer:'organs', search:'spleen', summary:'Contribuye al retorno de líquido intersticial, al transporte de células inmunitarias y a la defensa del organismo.', examples:'Bazo · timo · ganglios y vasos linfáticos'},
    {id:'integumentary', title:'Sistema tegumentario', layer:'skin', search:'skin', summary:'La piel y sus anexos forman una barrera protectora y participan en la sensibilidad y la regulación térmica.', examples:'Piel · glándulas cutáneas · pelo · uñas'},
    {id:'reproductive', title:'Sistema reproductor', layer:'organs', search:'reproductive', summary:'Comprende órganos y conductos con funciones reproductivas. La anatomía varía entre los dos modelos de referencia.', examples:'Estructuras reproductoras masculinas y femeninas'}
  ];

  const NOTES = {
    brain:'El encéfalo integra información sensorial y participa en el movimiento, la memoria, el lenguaje, la emoción y otras funciones. El modelo lo representa como una estructura anatómica general.',
    cerebellum:'El cerebelo participa en la coordinación, el aprendizaje motor y el ajuste de los movimientos.',
    brainstem:'El tronco encefálico conecta regiones del encéfalo con la médula espinal y contiene centros que intervienen en funciones automáticas esenciales.',
    spinal_cord:'La médula espinal conduce señales entre el encéfalo y distintas regiones del cuerpo y participa en circuitos reflejos.',
    heart:'El corazón es un órgano muscular con cavidades que impulsa la sangre a través de la circulación pulmonar y sistémica.',
    aorta:'La aorta es la arteria principal de la circulación sistémica y distribuye sangre oxigenada desde el ventrículo izquierdo.',
    lung_l:'El pulmón izquierdo participa en el intercambio gaseoso entre el aire de los alvéolos y la sangre de los capilares pulmonares.',
    lung_r:'El pulmón derecho participa en el intercambio gaseoso entre el aire de los alvéolos y la sangre de los capilares pulmonares.',
    trachea:'La tráquea conduce el aire desde la laringe hacia los bronquios y posee anillos cartilaginosos que ayudan a mantenerla abierta.',
    bronchi:'Los bronquios distribuyen el aire desde la tráquea hacia cada pulmón y se ramifican en vías respiratorias menores.',
    diaphragm:'El diafragma es el principal músculo de la inspiración y separa las cavidades torácica y abdominal.',
    esophagus:'El esófago transporta el alimento desde la faringe hasta el estómago mediante movimientos coordinados de su pared muscular.',
    stomach:'El estómago almacena y mezcla temporalmente los alimentos y participa en su digestión química y mecánica.',
    small_intestine:'El intestino delgado completa gran parte de la digestión y constituye el principal sitio de absorción de nutrientes.',
    colon:'El colon absorbe agua y electrolitos y participa en la formación y el transporte del contenido intestinal.',
    liver:'El hígado interviene en el metabolismo, procesa nutrientes, produce bilis y sintetiza diversas proteínas plasmáticas.',
    pancreas:'El páncreas tiene una función exocrina digestiva y una función endocrina relacionada con la regulación de la glucosa sanguínea.',
    gallbladder:'La vesícula biliar almacena y concentra la bilis producida por el hígado y la libera hacia el intestino delgado.',
    kidney_l:'El riñón filtra la sangre, forma orina y contribuye a regular el volumen de agua, los electrolitos y el equilibrio ácido-base.',
    kidney_r:'El riñón filtra la sangre, forma orina y contribuye a regular el volumen de agua, los electrolitos y el equilibrio ácido-base.',
    ureter_l:'El uréter conduce la orina desde el riñón hasta la vejiga mediante contracciones de su pared muscular.',
    ureter_r:'El uréter conduce la orina desde el riñón hasta la vejiga mediante contracciones de su pared muscular.',
    bladder:'La vejiga almacena temporalmente la orina antes de su eliminación.',
    spleen:'El bazo participa en la vigilancia inmunitaria de la sangre y en el retiro de células sanguíneas envejecidas.',
    thymus:'El timo es un órgano linfoide relacionado con la maduración de determinados linfocitos T.',
    pituitary:'La hipófisis produce y libera hormonas que regulan distintas glándulas y funciones del organismo.',
    adrenal_l:'La glándula suprarrenal produce hormonas que participan en la respuesta al estrés, el metabolismo y el equilibrio hidroelectrolítico.',
    adrenal_r:'La glándula suprarrenal produce hormonas que participan en la respuesta al estrés, el metabolismo y el equilibrio hidroelectrolítico.',
    uterus:'El útero es un órgano muscular del sistema reproductor femenino donde puede desarrollarse un embarazo.',
    ovary_l:'El ovario participa en la producción de gametos y en la secreción de hormonas sexuales.',
    ovary_r:'El ovario participa en la producción de gametos y en la secreción de hormonas sexuales.',
    prostate:'La próstata es una glándula del sistema reproductor masculino que aporta parte del líquido seminal.',
    skull:'El cráneo protege el encéfalo y ofrece soporte a estructuras de la cara y los órganos de los sentidos.',
    spine_cervical:'La región cervical de la columna sostiene la cabeza y permite movimientos del cuello, además de proteger la médula espinal.',
    spine_thoracic:'La región torácica de la columna se articula con las costillas y contribuye a proteger las estructuras del tórax.',
    spine_lumbar:'La región lumbar soporta una parte importante de las cargas del tronco y permite movimientos del torso.',
    pelvis:'La pelvis conecta el tronco con las extremidades inferiores y protege estructuras de la cavidad pélvica.',
    femur_l:'El fémur es el hueso del muslo y uno de los principales elementos de soporte y movimiento de la extremidad inferior.',
    femur_r:'El fémur es el hueso del muslo y uno de los principales elementos de soporte y movimiento de la extremidad inferior.',
    skin:'La piel es una barrera externa con funciones de protección, sensibilidad y regulación de la temperatura.'
  };

  const REGIONS = [
    ['head','Cabeza'],['neck','Cuello'],['thorax','Tórax'],['abdomen','Abdomen'],
    ['pelvis','Pelvis'],['upper','Extremidad superior'],['lower','Extremidad inferior'],['general','General']
  ];

  const REGION_PATTERNS = [
    ['head',/brain|cerebell|skull|cranial|eye_|teeth|mandible|tongue|salivary|pituitary/],
    ['neck',/neck|cervical|larynx|pharynx|carotid|thyroid|trachea/],
    ['thorax',/heart|lung|bronch|rib|sternum|thorax|thoracic|diaphragm|aorta|pulmonary|thymus/],
    ['abdomen',/abdom|stomach|liver|pancreas|colon|intestin|kidney|ureter|spleen|gallbladder|appendix|adrenal/],
    ['pelvis',/pelvis|uterus|ovary|prostate|bladder|vagina|reproductive|fallopian/],
    ['upper',/shoulder|clavicle|scapula|humerus|arm_|forearm|wrist|hand_|elbow|deltoid|chest_muscles/],
    ['lower',/femur|knee|ankle|foot_|calf|patella|lower_leg|leg_|hip_|thigh/]
  ];

  const MICRO = [
    {title:'Epitelial',summary:'Células próximas que recubren superficies, cavidades y forman glándulas.',items:['Epitelio plano simple','Epitelio cúbico simple','Epitelio cilíndrico simple','Epitelio seudoestratificado','Epitelio estratificado']},
    {title:'Conjuntivo',summary:'Células distribuidas en una matriz extracelular que proporciona soporte, unión y reserva.',items:['Conjuntivo laxo','Conjuntivo denso','Tejido adiposo','Cartílago','Tejido óseo']},
    {title:'Muscular',summary:'Células especializadas en la contracción, organizadas en tres tipos principales.',items:['Músculo esquelético','Músculo cardíaco','Músculo liso']},
    {title:'Nervioso',summary:'Neuronas y células gliales que reciben, procesan y transmiten información.',items:['Neuronas','Astrocitos','Oligodendrocitos','Células de Schwann','Microglía']},
    {title:'Sanguíneo',summary:'Tejido conjuntivo líquido compuesto por plasma y elementos formes.',items:['Plasma','Eritrocitos','Leucocitos','Plaquetas']}
  ];

  const PATHWAYS = [
    {title:'Circulación sistémica',steps:'Ventrículo izquierdo → aorta → arterias → capilares de los tejidos → venas → venas cavas → aurícula derecha',note:'Esquema simplificado del recorrido general de la sangre por el organismo.'},
    {title:'Circulación pulmonar',steps:'Ventrículo derecho → arterias pulmonares → capilares pulmonares → venas pulmonares → aurícula izquierda',note:'Conecta el corazón con los pulmones para el intercambio gaseoso.'},
    {title:'Recorrido del aire',steps:'Nariz o boca → faringe → laringe → tráquea → bronquios → vías menores → alvéolos',note:'Ruta didáctica de conducción del aire; el intercambio ocurre en las superficies alveolares.'},
    {title:'Procesamiento digestivo',steps:'Boca → faringe → esófago → estómago → intestino delgado → intestino grueso',note:'El hígado y el páncreas contribuyen mediante secreciones digestivas.'},
    {title:'Formación y conducción de orina',steps:'Riñones → uréteres → vejiga → uretra',note:'La filtración y los ajustes de composición ocurren en los riñones.'},
    {title:'Integración nerviosa',steps:'Receptor sensorial → nervios periféricos → médula o encéfalo → vías de salida → órgano efector',note:'Es una representación general; los circuitos reales varían según la función.'}
  ];

  function regionOf(item) {
    const value = norm(`${item.key || ''} ${item.label || ''} ${item.category || ''}`);
    for (const [id, pattern] of REGION_PATTERNS) if (pattern.test(value)) return id;
    return 'general';
  }

  function noteOf(item) {
    return NOTES[item.key] || `Esta estructura pertenece a ${SYSTEM_LABELS[item.system] || item.system || 'la anatomía general'}. Forma parte de la organización anatómica representada por el modelo de referencia. La ficha ofrece una orientación introductoria y no una descripción clínica exhaustiva.`;
  }

  function install(root) {
    if (!root || root.dataset.aa3dpReady === '1') return;
    const anchor = root.querySelector('.aa3d-lower-grid');
    if (!anchor) return;
    root.dataset.aa3dpReady = '1';

    const section = document.createElement('section');
    section.className = 'aa3dp-suite';
    section.innerHTML = `
      <header class="aa3dp-head">
        <div><span class="aa3dp-kicker">08 / ARCHIVO ANATÓMICO AMPLIADO</span><h2>Explorador integral de estructuras</h2><p>Consulta el catálogo del modelo, filtra por sistema o región y abre cada estructura directamente en el visor 3D. Las fichas son material educativo introductorio.</p></div>
        <label class="aa3dp-quality">Calidad 3D <select data-aa3dp-quality aria-label="Calidad del visor 3D"><option value="low">Rendimiento</option><option value="balanced" selected>Equilibrada</option><option value="high">Alta</option></select></label>
      </header>
      <div class="aa3dp-browser">
        <div class="aa3dp-library">
          <div class="aa3dp-filters">
            <label>Buscar estructura<input type="search" data-aa3dp-query placeholder="Nombre, clave o categoría…" autocomplete="off"></label>
            <label>Sistema<select data-aa3dp-system><option value="">Todos los sistemas</option></select></label>
            <label>Región<select data-aa3dp-region><option value="">Todas las regiones</option>${REGIONS.map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label>
          </div>
          <div class="aa3dp-results-head"><span data-aa3dp-count>Preparando catálogo…</span><span>SELECCIONA UNA FICHA</span></div>
          <div class="aa3dp-results" data-aa3dp-results aria-live="polite"><p class="aa3dp-empty">El catálogo aparecerá cuando termine de cargar el modelo.</p></div>
          <button class="aa3dp-more" type="button" data-aa3dp-more hidden>Mostrar más resultados</button>
        </div>
        <aside class="aa3dp-detail" data-aa3dp-detail aria-live="polite">
          <span class="aa3dp-detail-kicker">FICHA ANATÓMICA</span><h3>Explora una estructura</h3><p>Selecciona un elemento del catálogo para consultar su función general y localizarlo en el modelo tridimensional.</p>
          <div class="aa3dp-detail-hint">El modelo de referencia no incluye todas las variantes anatómicas individuales.</div>
        </aside>
      </div>
      <section class="aa3dp-section">
        <div class="aa3dp-section-title"><div><span class="aa3dp-kicker">09 / SISTEMAS CORPORALES</span><h3>Guía funcional de sistemas</h3><p>Resumen educativo de los principales sistemas. No todos aparecen como capas independientes: el visor agrupa parte de ellos en la capa de órganos.</p></div></div>
        <div class="aa3dp-system-grid">${SYSTEM_GUIDE.map(item=>`<button type="button" class="aa3dp-system-card" data-aa3dp-guide="${item.id}"><b>${esc(item.title)}</b><span>${esc(item.summary)}</span><small>VER REFERENCIAS ↗</small></button>`).join('')}</div>
      </section>
      <section class="aa3dp-section aa3dp-pathway-section">
        <div class="aa3dp-section-title"><div><span class="aa3dp-kicker">10 / ORGANIZACIÓN FUNCIONAL</span><h3>Rutas anatómicas simplificadas</h3><p>Secuencias introductorias para comprender cómo se relacionan distintas estructuras.</p></div></div>
        <div class="aa3dp-pathway-grid">${PATHWAYS.map((item,i)=>`<article class="aa3dp-pathway"><span>RUTA 0${i+1}</span><h4>${esc(item.title)}</h4><p>${esc(item.steps)}</p><small>${esc(item.note)}</small></article>`).join('')}</div>
      </section>
      <section class="aa3dp-section">
        <div class="aa3dp-section-title"><div><span class="aa3dp-kicker">11 / MICROANATOMÍA</span><h3>Biblioteca de tejidos</h3><p>Ampliación esquemática de los cinco grupos principales de tejidos y algunos de sus subtipos.</p></div><span class="aa3dp-schematic">ESQUEMAS DIDÁCTICOS</span></div>
        <div class="aa3dp-micro-grid">${MICRO.map((item,i)=>`<details class="aa3dp-micro-card" ${i===0?'open':''}><summary><b>${esc(item.title)}</b><span>${item.items.length} referencias</span></summary><p>${esc(item.summary)}</p><ul>${item.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}</div>
        <p class="aa3dp-disclaimer">Los esquemas y descripciones son material educativo general; no son microfotografías, cortes histológicos diagnósticos ni sustituyen material académico especializado.</p>
      </section>
      <footer class="aa3dp-foot">AURION · Atlas ampliado · La capa energética pertenece al universo ficticio de AURION y no representa un fenómeno fisiológico real.</footer>
    `;
    anchor.before(section);

    const query = section.querySelector('[data-aa3dp-query]');
    const systemFilter = section.querySelector('[data-aa3dp-system]');
    const regionFilter = section.querySelector('[data-aa3dp-region]');
    const resultBox = section.querySelector('[data-aa3dp-results]');
    const countNode = section.querySelector('[data-aa3dp-count]');
    const moreButton = section.querySelector('[data-aa3dp-more]');
    let catalog = [];
    let visibleCount = 24;

    const activeSex = () => root.querySelector('[data-aa3d-sex].is-active')?.dataset.aa3dSex || 'male';

    function populateSystemFilter() {
      const systems = [...new Set(catalog.map(item => item.system).filter(Boolean))].sort((a,b)=>(SYSTEM_LABELS[a]||a).localeCompare(SYSTEM_LABELS[b]||b,'es'));
      systemFilter.innerHTML = '<option value="">Todos los sistemas</option>' + systems.map(id=>`<option value="${esc(id)}">${esc(SYSTEM_LABELS[id]||id)}</option>`).join('');
    }

    function renderResults() {
      const term = norm(query.value);
      const system = systemFilter.value;
      const region = regionFilter.value;
      const sex = activeSex();
      const filtered = catalog.filter(item => {
        if (system && item.system !== system) return false;
        if (region && regionOf(item) !== region) return false;
        if (item.sex && item.sex !== sex) return false;
        const searchable = norm(`${item.key || ''} ${item.label || ''} ${item.category || ''} ${SYSTEM_LABELS[item.system] || item.system || ''}`);
        return !term || searchable.includes(term);
      });
      const shown = filtered.slice(0, visibleCount);
      countNode.textContent = `${filtered.length.toLocaleString('es-CO')} estructuras encontradas · modelo ${sex==='male'?'masculino':'femenino'}`;
      resultBox.innerHTML = shown.length ? shown.map(item=>{
        const regionLabel = REGIONS.find(([id])=>id===regionOf(item))?.[1] || 'General';
        return `<button type="button" class="aa3dp-result" data-aa3dp-item="${esc(item.key)}"><b>${esc(item.label || item.key)}</b><small>${esc(SYSTEM_LABELS[item.system]||item.system||'Anatomía')} · ${esc(regionLabel)}</small></button>`;
      }).join('') : '<p class="aa3dp-empty">No hay coincidencias con esos filtros.</p>';
      moreButton.hidden = filtered.length <= visibleCount;
      moreButton.textContent = `Mostrar más (${Math.max(0,filtered.length-visibleCount)} restantes)`;
      resultBox.dataset.visibleKeys = shown.map(item=>item.key).join('|');
    }

    function showDetail(item) {
      const regionLabel = REGIONS.find(([id])=>id===regionOf(item))?.[1] || 'General';
      const category = item.category || 'Anatomía general';
      const detail = section.querySelector('[data-aa3dp-detail]');
      detail.innerHTML = `<span class="aa3dp-detail-kicker">ESTRUCTURA · ${esc(item.key || '')}</span><h3>${esc(item.label || item.key)}</h3><p>${esc(noteOf(item))}</p><div class="aa3dp-tags"><span>${esc(SYSTEM_LABELS[item.system]||item.system||'Anatomía')}</span><span>${esc(category)}</span><span>${esc(regionLabel)}</span></div><button type="button" class="aa3dp-focus" data-aa3dp-focus>Localizar en el modelo 3D ↗</button><div class="aa3dp-detail-hint">Ficha de referencia general. La representación puede estar simplificada y no incluye todas las variantes.</div>`;
      detail.querySelector('[data-aa3dp-focus]')?.addEventListener('click',()=>focusInMainViewer(item),{once:true});
    }

    function focusInMainViewer(item) {
      const input = root.querySelector('[data-aa3d-search]');
      if (!input) return;
      input.value = item.key || item.label || '';
      input.dispatchEvent(new Event('input',{bubbles:true}));
      const button = [...root.querySelectorAll('[data-aa3d-pick]')].find(node=>node.dataset.aa3dPick===item.key);
      if (button) button.click();
    }

    function selectItem(item) {
      if (!item) return;
      showDetail(item);
      focusInMainViewer(item);
      section.querySelectorAll('[data-aa3dp-item]').forEach(button=>button.classList.toggle('is-selected',button.dataset.aa3dpItem===item.key));
    }

    resultBox.addEventListener('click',event=>{
      const button=event.target.closest('[data-aa3dp-item]');
      if (!button) return;
      selectItem(catalog.find(item=>item.key===button.dataset.aa3dpItem));
    });
    [query,systemFilter,regionFilter].forEach(control=>control.addEventListener(control===query?'input':'change',()=>{visibleCount=24;renderResults();}));
    moreButton.addEventListener('click',()=>{visibleCount+=24;renderResults();});
    root.querySelectorAll('[data-aa3d-sex]').forEach(button=>button.addEventListener('click',()=>setTimeout(renderResults,80)));
    root.querySelectorAll('[data-aa3d-system]').forEach(input=>input.addEventListener('change',()=>{}));

    section.querySelectorAll('[data-aa3dp-guide]').forEach(button=>button.addEventListener('click',()=>{
      const guide=SYSTEM_GUIDE.find(item=>item.id===button.dataset.aa3dpGuide);
      if (!guide) return;
      query.value=guide.search;
      systemFilter.value=guide.layer;
      regionFilter.value='';
      visibleCount=24;
      renderResults();
      section.querySelector('.aa3dp-library')?.scrollIntoView({behavior:'smooth',block:'nearest'});
    }));

    const quality = section.querySelector('[data-aa3dp-quality]');
    quality.addEventListener('change',()=>{
      const applied=window.AurionAnatomyEnergy3D?.setPerformance?.(quality.value);
      quality.title=applied?'Perfil aplicado al visor 3D':'Perfil guardado; se aplicará cuando el visor termine de cargar.';
    });

    async function loadCatalog() {
      try {
        const url=window.AurionAnatomyEnergy3D?.catalogUrl || CATALOG_FALLBACK;
        const response=await fetch(url,{mode:'cors',cache:'force-cache'});
        if(!response.ok)throw new Error(`catálogo no disponible (${response.status})`);
        const data=await response.json();
        if(!Array.isArray(data))throw new Error('formato de catálogo no reconocido');
        catalog=data;
        populateSystemFilter();
        renderResults();
      } catch(error) {
        countNode.textContent='Catálogo ampliado no disponible';
        resultBox.innerHTML=`<p class="aa3dp-empty">No se pudo cargar el índice remoto (${esc(error.message)}). El visor 3D principal puede seguir funcionando cuando termine de descargar sus propios recursos.</p>`;
      }
    }

    loadCatalog();
  }

  function observe() {
    const host=document.getElementById('pageContainer');
    if(!host || host.dataset.aa3dpObserver==='1')return;
    host.dataset.aa3dpObserver='1';
    const scan=()=>host.querySelectorAll('[data-aurion-anatomy-atlas]').forEach(install);
    const observer=new MutationObserver(scan);
    observer.observe(host,{childList:true,subtree:true});
    scan();
  }

  window.AurionAnatomyAtlasPlus={version:'3.0.0',systems:SYSTEM_GUIDE.length,tissueGroups:MICRO.length};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observe,{once:true});
  else observe();
  window.addEventListener('load',observe,{once:true});
})();
