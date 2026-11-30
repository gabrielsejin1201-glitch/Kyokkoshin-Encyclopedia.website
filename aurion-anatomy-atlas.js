/* AURION · Atlas anatómico-energético · V3.0.0
 * Viewer Three.js sobre open-anatomy-3d (modelos CC BY 4.0).
 * La capa energética y las láminas microscópicas son recursos conceptuales/didácticos.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

(() => {
  'use strict';

  const VERSION = '3.0.0';
  const PACKAGE = 'https://cdn.jsdelivr.net/npm/open-anatomy-3d@0.1.0/';
  const CATALOG_URL = `${PACKAGE}catalog.json`;
  const MODEL_URLS = {
    male: `${PACKAGE}models/anatomy-male.glb`,
    female: `${PACKAGE}models/anatomy-female.glb`
  };
  const SYSTEMS = [
    { id: 'skin', label: 'Piel y envoltura', description: 'Superficie corporal externa, configurada como una envoltura azul translúcida.' },
    { id: 'skeleton', label: 'Sistema óseo', description: 'Estructura de soporte y protección; el visor conserva el material óseo claro del modelo.' },
    { id: 'muscles', label: 'Sistema muscular', description: 'Conjuntos musculares esqueléticos representados como piezas independientes.' },
    { id: 'organs', label: 'Órganos internos', description: 'Órganos principales de los sistemas respiratorio, digestivo, urinario, endocrino, nervioso y reproductor.' },
    { id: 'vessels', label: 'Sistema vascular', description: 'Redes arteriales y venosas principales, separadas como una capa.' },
    { id: 'nerves', label: 'Sistema nervioso', description: 'Representación de estructuras nerviosas principales.' },
    { id: 'joints', label: 'Articulaciones', description: 'Doce referencias articulares seleccionables; aparecen como marcadores didácticos.' }
  ];
  const SYSTEM_LABELS = Object.fromEntries(SYSTEMS.map(x => [x.id, x.label]));
  const CATEGORY_LABELS = {
    'Cardiovascular': 'Cardiovascular', 'Respiratory': 'Respiratorio', 'Digestive': 'Digestivo',
    'Endocrine': 'Endocrino', 'Renal / Urinary': 'Urinario y renal', 'Musculoskeletal': 'Musculoesquelético',
    'Neurological': 'Nervioso', 'Eye / Sensory': 'Órganos de los sentidos', 'Reproductive': 'Reproductor',
    'Oral / ENT': 'Boca, nariz y garganta', 'Immune / Lymphatic': 'Inmunitario y linfático', 'Skin': 'Piel'
  };
  const LABELS_ES = {
    ankle_l:'Tobillo izquierdo',ankle_r:'Tobillo derecho',elbow_l:'Codo izquierdo',elbow_r:'Codo derecho',
    hip_l:'Cadera izquierda',hip_r:'Cadera derecha',knee_l:'Rodilla izquierda',knee_r:'Rodilla derecha',
    shoulder_l:'Hombro izquierdo',shoulder_r:'Hombro derecho',wrist_l:'Muñeca izquierda',wrist_r:'Muñeca derecha',
    abdominal_muscles:'Músculos abdominales',back_muscles_l:'Músculos de la espalda izquierda',back_muscles_r:'Músculos de la espalda derecha',
    calf_l:'Pantorrilla izquierda',calf_r:'Pantorrilla derecha',chest_muscles_l:'Pectoral izquierdo',chest_muscles_r:'Pectoral derecho',
    deltoid_l:'Deltoides izquierdo',deltoid_r:'Deltoides derecho',diaphragm:'Diafragma',cranial_nerves:'Nervios craneales y oculares',
    spinal_cord:'Médula espinal',adrenal_l:'Glándula suprarrenal izquierda',adrenal_r:'Glándula suprarrenal derecha',
    appendix:'Apéndice',brain:'Encéfalo',brainstem:'Tronco encefálico',breast_l:'Mama izquierda',breast_r:'Mama derecha',
    bronchi:'Bronquios',cerebellum:'Cerebelo',esophagus:'Esófago',eye_l:'Ojo izquierdo',eye_r:'Ojo derecho',
    fallopian_tubes:'Trompas uterinas',gallbladder:'Vesícula biliar y vías biliares',heart:'Corazón',kidney_l:'Riñón izquierdo',kidney_r:'Riñón derecho',
    colon:'Intestino grueso',larynx:'Laringe',liver:'Hígado',lung_l:'Pulmón izquierdo',lung_r:'Pulmón derecho',
    reproductive:'Órganos reproductores masculinos',ovary_l:'Ovario izquierdo',ovary_r:'Ovario derecho',pancreas:'Páncreas',
    pharynx:'Faringe',pituitary:'Hipófisis',prostate:'Próstata',salivary_glands:'Glándulas salivales',
    small_intestine:'Intestino delgado',spleen:'Bazo',stomach:'Estómago',thymus:'Timo',tongue:'Lengua',trachea:'Tráquea',
    ureter_l:'Uréter izquierdo',ureter_r:'Uréter derecho',bladder:'Vejiga urinaria',uterus:'Útero',vagina:'Vagina',
    spine_cervical:'Columna cervical',clavicle_l:'Clavícula izquierda',clavicle_r:'Clavícula derecha',foot_l:'Pie izquierdo',foot_r:'Pie derecho',
    forearm_l:'Huesos del antebrazo izquierdo',forearm_r:'Huesos del antebrazo derecho',hand_l:'Mano izquierda',hand_r:'Mano derecha',
    mandible:'Mandíbula',patella_l:'Rótula izquierda',patella_r:'Rótula derecha',spine_lumbar:'Columna lumbar',pelvis:'Pelvis y sacro',
    ribs_l:'Costillas izquierdas',ribs_r:'Costillas derechas',lower_leg_l:'Huesos de la pierna izquierda',lower_leg_r:'Huesos de la pierna derecha',
    scapula_l:'Escápula izquierda',scapula_r:'Escápula derecha',skull:'Cráneo',sternum:'Esternón',teeth:'Dientes y encías',
    femur_l:'Fémur izquierdo',femur_r:'Fémur derecho',spine_thoracic:'Columna torácica',humerus_l:'Húmero izquierdo',humerus_r:'Húmero derecho',
    skin:'Piel',aorta:'Aorta',arteries_abdomen:'Arterias del abdomen',arteries_thorax:'Arterias del tórax',arteries_head:'Arterias de cabeza y cuello',
    arteries_arm_l:'Arterias del brazo izquierdo',arteries_leg_l:'Arterias de la pierna izquierda',arteries_pelvis:'Arterias de la pelvis',
    arteries_arm_r:'Arterias del brazo derecho',arteries_leg_r:'Arterias de la pierna derecha',carotid_l:'Arteria carótida izquierda',
    carotid_r:'Arteria carótida derecha',coronary_arteries:'Arterias coronarias',vena_cava_inferior:'Vena cava inferior',
    pulmonary_vessels:'Vasos pulmonares',vena_cava_superior:'Vena cava superior',veins_abdomen:'Venas del abdomen',veins_thorax:'Venas del tórax',
    veins_arm_l:'Venas del brazo izquierdo',veins_leg_l:'Venas de la pierna izquierda',veins_pelvis:'Venas de la pelvis',
    veins_arm_r:'Venas del brazo derecho',veins_leg_r:'Venas de la pierna derecha'
  };
  const ORGAN_NOTES = {
    heart:'Órgano muscular que impulsa la sangre a través de la circulación pulmonar y sistémica.',
    lung_l:'Participa en el intercambio de oxígeno y dióxido de carbono entre el aire y la sangre.',
    lung_r:'Participa en el intercambio de oxígeno y dióxido de carbono entre el aire y la sangre.',
    brain:'Integra información sensorial, movimiento, memoria, lenguaje y múltiples funciones del organismo.',
    liver:'Interviene en el metabolismo, procesa nutrientes y produce sustancias necesarias para la digestión y la coagulación.',
    kidney_l:'Filtra la sangre y participa en el equilibrio de agua, electrolitos y eliminación de desechos.',
    kidney_r:'Filtra la sangre y participa en el equilibrio de agua, electrolitos y eliminación de desechos.',
    stomach:'Mezcla los alimentos y comienza su digestión química y mecánica.',
    pancreas:'Cumple funciones digestivas y endocrinas, incluida la regulación de la glucosa sanguínea.',
    small_intestine:'Es el principal lugar de digestión final y absorción de nutrientes.',
    colon:'Absorbe agua y electrolitos y participa en la formación y almacenamiento de las heces.',
    uterus:'Órgano muscular del sistema reproductor femenino.',
    prostate:'Glándula del sistema reproductor masculino que contribuye al líquido seminal.',
    bladder:'Almacena temporalmente la orina antes de su eliminación.'
  };
  const SYSTEM_NOTES = {
    skin:'La piel constituye una barrera externa y participa en la protección, sensibilidad y regulación térmica.',
    skeleton:'El sistema óseo brinda soporte, protege estructuras internas y, junto con los músculos, permite el movimiento.',
    muscles:'Los músculos esqueléticos generan movimiento, contribuyen a la postura y producen calor.',
    organs:'Esta capa reúne órganos de distintas funciones. Selecciona una estructura para consultar su nombre y categoría.',
    vessels:'Las arterias y venas forman parte de la red que distribuye y retorna la sangre.',
    nerves:'El sistema nervioso recibe, procesa y transmite información mediante estructuras centrales y periféricas.',
    joints:'Los marcadores señalan regiones articulares de referencia. No representan una evaluación clínica.'
  };

  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalise = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const labelOf = item => LABELS_ES[item.key] || item.label || item.key;

  function render() {
    return `<div class="aurion-anatomy-atlas" data-aurion-anatomy-atlas>
      <header class="aa3d-hero">
        <div><span class="aa3d-eyebrow">AURION · ATLAS BIOLÓGICO · V3.0.0</span><h1>Atlas anatómico-energético</h1><p>Exploración tridimensional del cuerpo humano, sus sistemas y estructuras. Alterna entre dos modelos de referencia y examina cada capa por separado.</p></div>
        <div class="aa3d-hero-stamp"><span>ANATOMÍA</span><strong>3D</strong><small>MACRO · MICRO</small></div>
      </header>

      <section class="aa3d-workspace" aria-label="Explorador anatómico 3D">
        <div class="aa3d-view-column">
          <div class="aa3d-canvas-shell">
            <canvas id="aurionAtlasCanvas" tabindex="0" aria-label="Modelo anatómico 3D. Arrastra para rotar y utiliza la rueda o los controles para acercar."></canvas>
            <div class="aa3d-canvas-top"><span>XYZ · MODELO VOLUMÉTRICO</span><span id="aa3dLoadState">INICIANDO MOTOR 3D…</span></div>
            <div class="aa3d-canvas-bottom"><span>AURION / BIOESTRUCTURA</span><span id="aa3dViewState">VISTA OBLICUA</span></div>
            <div class="aa3d-crosshair" aria-hidden="true">+</div>
          </div>
          <div class="aa3d-view-toolbar">
            <div class="aa3d-toolbar-group"><span>VISTAS</span><button type="button" data-aa3d-view="front">Frontal</button><button type="button" data-aa3d-view="back">Posterior</button><button type="button" data-aa3d-view="left">Lateral</button><button type="button" data-aa3d-view="top">Superior</button><button type="button" data-aa3d-view="reset">Restablecer</button></div>
            <label class="aa3d-zoom-label">Zoom <input type="range" min="55" max="165" value="100" data-aa3d-zoom><output data-aa3d-zoom-out>100%</output></label>
          </div>
          <div class="aa3d-stats" id="aa3dStats"><div><b>147</b><span>REFERENCIAS</span></div><div><b>7</b><span>SISTEMAS</span></div><div><b>—</b><span>TRIÁNGULOS</span></div><div><b>—</b><span>PIEZAS 3D</span></div></div>
          <p class="aa3d-load-status" id="aa3dStatus" role="status" aria-live="polite">Preparando el catálogo anatómico…</p>
        </div>

        <aside class="aa3d-control-rail">
          <section class="aa3d-control-card"><div class="aa3d-card-head"><span>01 / MODELO DE REFERENCIA</span><i>◉</i></div><div class="aa3d-segmented"><button type="button" class="is-active" data-aa3d-sex="male">Masculino</button><button type="button" data-aa3d-sex="female">Femenino</button></div><p class="aa3d-help">Cada modelo dispone de estructuras diferenciadas. Los dos se cargan por separado para reducir el uso de memoria.</p></section>
          <section class="aa3d-control-card"><div class="aa3d-card-head"><span>02 / MODO DE EXPLORACIÓN</span><i>⌘</i></div><div class="aa3d-mode-list"><button type="button" data-aa3d-mode="anatomy">Solo anatomía</button><button type="button" class="is-active" data-aa3d-mode="combined">Anatomía + energía</button><button type="button" data-aa3d-mode="energy">Solo energía</button></div><p class="aa3d-help">La energía es ficticia: no representa órganos, meridianos ni un campo fisiológico; es un recurso narrativo del universo AURION.</p></section>
          <section class="aa3d-control-card"><div class="aa3d-card-head"><span>03 / CAPAS ANATÓMICAS</span><i>▤</i></div><div class="aa3d-layer-list">${SYSTEMS.map((system,index)=>`<label><input type="checkbox" data-aa3d-system="${system.id}" checked><span class="aa3d-layer-dot aa3d-dot-${system.id}"></span><span>${system.label}</span></label>`).join('')}</div><div class="aa3d-layer-actions"><button type="button" data-aa3d-layers="all">Mostrar todas</button><button type="button" data-aa3d-layers="none">Ocultar todas</button></div></section>
          <section class="aa3d-control-card aa3d-search-card"><div class="aa3d-card-head"><span>04 / BUSCADOR DE ESTRUCTURAS</span><i>⌕</i></div><input type="search" data-aa3d-search placeholder="Ej. corazón, fémur, pulmón…" autocomplete="off" aria-label="Buscar estructura anatómica"><div class="aa3d-search-results" data-aa3d-results><span>El catálogo aparecerá al cargar los modelos.</span></div><div class="aa3d-selection" data-aa3d-selection><span class="aa3d-selection-kicker">FICHA DE SELECCIÓN</span><b>Selecciona una estructura</b><p>Haz clic sobre una pieza del modelo o utiliza el buscador.</p></div></section>
        </aside>
      </section>

      <section class="aa3d-lower-grid">
        <article class="aa3d-panel aa3d-energy-panel"><div class="aa3d-section-head"><div><span>05 / SIMULADOR CONCEPTUAL</span><h2>Campo energético</h2><p>Activa el pulso luminoso, observa su expansión y simula un ciclo de carga y sobrecarga sin representar lesiones ni efectos biológicos reales.</p></div><span class="aa3d-chip">FICTICIO</span></div>
          <div class="aa3d-energy-meter"><div><span>INTENSIDAD SIMULADA</span><strong data-aa3d-energy-value>00%</strong></div><div class="aa3d-meter-track"><span data-aa3d-energy-bar></span></div><p data-aa3d-energy-status>Estado: en reposo conceptual.</p></div>
          <div class="aa3d-energy-actions"><button type="button" class="aa3d-primary-button" data-aa3d-charge>Cargar energía +12%</button><button type="button" data-aa3d-energy-reset>Reiniciar ciclo</button></div>
          <div class="aa3d-energy-stages"><span>REPOSO</span><span>ACTIVACIÓN</span><span>INTERFERENCIA</span><span>SOBRECARGA</span></div>
        </article>
        <article class="aa3d-panel aa3d-micro-panel"><div class="aa3d-section-head"><div><span>06 / MICROANATOMÍA</span><h2>Explorador de tejidos</h2><p>Escala complementaria para estudiar la organización microscópica básica de los tejidos humanos.</p></div><span class="aa3d-chip">MICRO</span></div>
          <div class="aa3d-tissue-tabs" role="tablist" aria-label="Tipos de tejido"><button type="button" class="is-active" data-aa3d-tissue="epithelial">Epitelial</button><button type="button" data-aa3d-tissue="connective">Conjuntivo</button><button type="button" data-aa3d-tissue="muscular">Muscular</button><button type="button" data-aa3d-tissue="nervous">Nervioso</button><button type="button" data-aa3d-tissue="blood">Sanguíneo</button></div>
          <div class="aa3d-tissue-view" data-aa3d-tissue-view><div class="aa3d-tissue-art aa3d-art-epithelial" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div><span>TEJIDO 01</span><h3>Epitelial</h3><p>Conjunto de células muy próximas que recubre superficies, reviste cavidades y forma glándulas. Sus funciones incluyen protección, absorción y secreción.</p></div></div>
          <p class="aa3d-micro-note">Los dibujos microscópicos son esquemas explicativos, no microfotografías ni cortes histológicos diagnósticos.</p>
        </article>
      </section>

      <section class="aa3d-reference-panel"><div><span>07 / CRITERIO DE USO</span><h2>Alcance del atlas</h2><p>Los modelos de referencia son recursos educativos de anatomía general. No representan todas las variantes humanas ni sustituyen atlas clínicos, evaluación profesional o material histológico especializado. La capa energética y su simulador pertenecen exclusivamente a la ambientación ficticia de AURION.</p></div><div class="aa3d-credit"><b>CRÉDITOS DEL MODELO</b><p>open-anatomy-3d v0.1.0 — modelos y catálogo CC BY 4.0. Datos adaptados de BodyParts3D © DBCLS; órganos femeninos del Human Reference Atlas / HuBMAP; superficie corporal femenina MakeHuman (CC0). Modificaciones de presentación: AURION.</p><a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">Licencia Creative Commons Atribución 4.0</a><a href="https://github.com/MervinR07/open-anatomy-3d" target="_blank" rel="noopener noreferrer">Proyecto y atribución completos</a></div></section>
    </div>`;
  }

  const tissue = {
    epithelial:{number:'01',title:'Epitelial',text:'Conjunto de células muy próximas que recubre superficies, reviste cavidades y forma glándulas. Sus funciones incluyen protección, absorción y secreción.',art:'epithelial'},
    connective:{number:'02',title:'Conjuntivo',text:'Presenta células distribuidas en una matriz extracelular. Da soporte, une tejidos y, según su tipo, almacena energía o facilita el transporte de sustancias.',art:'connective'},
    muscular:{number:'03',title:'Muscular',text:'Está formado por células especializadas en la contracción. Se organiza en tejido esquelético, cardíaco y liso, con propiedades y funciones diferentes.',art:'muscular'},
    nervous:{number:'04',title:'Nervioso',text:'Incluye neuronas y células gliales. Recibe, procesa y transmite información mediante señales electroquímicas.',art:'nervous'},
    blood:{number:'05',title:'Sanguíneo',text:'Es un tejido conjuntivo líquido formado por plasma y elementos formes, entre ellos eritrocitos, leucocitos y plaquetas.',art:'blood'}
  };
  function updateTissue(root,key){
    const data=tissue[key]||tissue.epithelial,view=root.querySelector('[data-aa3d-tissue-view]');
    if(!view)return;
    view.innerHTML=`<div class="aa3d-tissue-art aa3d-art-${data.art}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div><span>TEJIDO ${data.number}</span><h3>${data.title}</h3><p>${data.text}</p></div>`;
    root.querySelectorAll('[data-aa3d-tissue]').forEach(button=>{const active=button.dataset.aa3dTissue===key;button.classList.toggle('is-active',active);button.setAttribute('aria-selected',String(active));});
  }

  let activeViewer = null;
  const modelCache = new Map();

  function addEnergyNetwork(scene, box) {
    const group = new THREE.Group();
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const minY = box.min.y, h = size.y || 1, rx = Math.max(size.x * .34, .055), rz = Math.max(size.z * .48, .04);
    const blue = new THREE.MeshBasicMaterial({color:0x17bfff,transparent:true,opacity:.48,blending:THREE.AdditiveBlending,depthWrite:false});
    const pale = new THREE.MeshBasicMaterial({color:0x8feaff,transparent:true,opacity:.68,blending:THREE.AdditiveBlending,depthWrite:false});
    const paths = [];
    const front = center.z + size.z*.53;
    const p = (x,y,z=front) => new THREE.Vector3(center.x+x,minY+h*y,z);
    paths.push([p(0,.08),p(0,.25),p(0,.43),p(0,.61),p(0,.78),p(0,.94)]);
    paths.push([p(0,.80),p(-rx*.65,.83),p(-rx*1.05,.79),p(-rx*1.3,.70)]);
    paths.push([p(0,.80),p(rx*.65,.83),p(rx*1.05,.79),p(rx*1.3,.70)]);
    paths.push([p(-rx*1.3,.70),p(-rx*1.42,.59),p(-rx*1.5,.47)]);
    paths.push([p(rx*1.3,.70),p(rx*1.42,.59),p(rx*1.5,.47)]);
    paths.push([p(0,.46),p(-rx*.55,.39),p(-rx*.63,.27),p(-rx*.55,.06)]);
    paths.push([p(0,.46),p(rx*.55,.39),p(rx*.63,.27),p(rx*.55,.06)]);
    for(const points of paths){
      const curve=new THREE.CatmullRomCurve3(points);
      const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,48,Math.max(h*.0025,.002),8,false),blue.clone());
      tube.renderOrder=14;group.add(tube);
    }
    for(const [y,scale] of [[.35,1],[.52,.94],[.70,.82]]){
      const pts=[];for(let i=0;i<=96;i++){const a=i/96*Math.PI*2;pts.push(new THREE.Vector3(center.x+Math.cos(a)*rx*scale,minY+h*y,center.z+Math.sin(a)*rz*scale));}
      const ring=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),96,Math.max(h*.0018,.0016),7,false),blue.clone());ring.renderOrder=13;group.add(ring);
    }
    const nodePositions=[p(0,.08),p(0,.47),p(0,.80),p(0,.94),p(-rx*1.5,.47),p(rx*1.5,.47),p(-rx*.55,.06),p(rx*.55,.06)];
    for(const pos of nodePositions){const node=new THREE.Mesh(new THREE.SphereGeometry(Math.max(h*.007,.006),16,12),pale.clone());node.position.copy(pos);node.renderOrder=15;group.add(node);}
    group.visible=false;scene.add(group);
    return group;
  }

  function makeJointMarkers(root, catalog, sex, height) {
    const group = new THREE.Group();group.name='aurion-joint-markers';
    const material = new THREE.MeshStandardMaterial({color:0xffc46e,emissive:0x9a4c08,emissiveIntensity:.42,roughness:.32,metalness:.12});
    const geometry = new THREE.SphereGeometry(Math.max(height*.008,.006),18,14);
    for(const item of catalog.filter(x=>x.system==='joints')){
      const anchor = sex==='female' ? item.anchorFemale : item.anchor;
      if(!Array.isArray(anchor))continue;
      const marker=new THREE.Mesh(geometry,material);marker.position.set(anchor[0],anchor[1],anchor[2]);marker.name=item.key;marker.userData.anatomyKey=item.key;marker.userData.jointMarker=true;group.add(marker);
    }
    root.add(group);return group;
  }

  function setGlassSkin(root) {
    const skin=root.getObjectByName('skin');if(!skin)return;
    const meshes=[];skin.traverse(object=>{if(object.isMesh&&!object.userData.aurionGlow)meshes.push(object);});
    for(const mesh of meshes){
      const source=Array.isArray(mesh.material)?mesh.material:[mesh.material];
      const updated=source.map(original=>{
        const material=original.clone();
        if(material.color)material.color.set(0x52c9ff);
        material.transparent=true;material.opacity=.19;material.depthWrite=false;material.side=THREE.DoubleSide;
        if('roughness' in material)material.roughness=.16;
        if('metalness' in material)material.metalness=.18;
        if('transmission' in material)material.transmission=.18;
        if('thickness' in material)material.thickness=.32;
        if(material.emissive){material.emissive.set(0x047fcb);material.emissiveIntensity=.16;}
        material.needsUpdate=true;return material;
      });
      mesh.material=Array.isArray(mesh.material)?updated:updated[0];mesh.renderOrder=8;
      const outlineMaterial=new THREE.MeshBasicMaterial({color:0x28bfff,side:THREE.BackSide,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false});
      const outline=new THREE.Mesh(mesh.geometry,outlineMaterial);outline.name=`aurion-glow-${mesh.name}`;outline.userData.aurionGlow=true;
      outline.position.copy(mesh.position);outline.quaternion.copy(mesh.quaternion);outline.scale.copy(mesh.scale).multiplyScalar(1.014);outline.renderOrder=7;
      mesh.parent?.add(outline);
    }
  }

  function applySystemVisibility(viewer) {
    if(!viewer?.bodyRoot)return;
    for(const system of SYSTEMS){
      const node=system.id==='joints'?viewer.jointGroup:viewer.layerNodes[system.id];
      if(node)node.visible=viewer.layers[system.id]!==false;
    }
  }

  function applyMode(viewer) {
    if(!viewer)return;
    const body = viewer.mode!=='energy';
    if(viewer.bodyRoot)viewer.bodyRoot.visible=body;
    if(viewer.energyGroup)viewer.energyGroup.visible=viewer.mode!=='anatomy';
    const root=viewer.page;
    root.querySelectorAll('[data-aa3d-mode]').forEach(button=>button.classList.toggle('is-active',button.dataset.aa3dMode===viewer.mode));
    root.querySelectorAll('[data-aa3d-system]').forEach(input=>{input.disabled=viewer.mode==='energy';});
  }

  function setEnergyLevel(viewer, value) {
    viewer.energy=Math.max(0,Math.min(100,Math.round(value)));
    const root=viewer.page;
    const valueNode=root.querySelector('[data-aa3d-energy-value]'),bar=root.querySelector('[data-aa3d-energy-bar]'),status=root.querySelector('[data-aa3d-energy-status]'),charge=root.querySelector('[data-aa3d-charge]');
    if(valueNode)valueNode.textContent=`${String(viewer.energy).padStart(2,'0')}%`;
    if(bar)bar.style.width=`${viewer.energy}%`;
    if(status){
      const message=viewer.energy>=100?'Protocolo de pausa: sobrecarga conceptual. Reinicia el ciclo para continuar.':viewer.energy>=76?'Interferencia elevada: el campo entra en una fase inestable simulada.':viewer.energy>=40?'Actividad creciente: aumenta el pulso del campo ficticio.':viewer.energy>0?'Campo conceptual activo.':'En reposo conceptual.';
      status.textContent=`Estado: ${message}`;status.dataset.level=viewer.energy>=100?'overload':viewer.energy>=76?'unstable':'normal';
    }
    if(charge){charge.disabled=viewer.energy>=100;charge.textContent=viewer.energy>=100?'Ciclo pausado':'Cargar energía +12%';}
    if(viewer.energyGroup){
      viewer.energyGroup.scale.setScalar(1+viewer.energy*.00038);
      viewer.energyGroup.traverse(object=>{if(object.material&&'opacity' in object.material){const base=object.geometry?.type==='TubeGeometry'?.42:.58;object.material.opacity=base*(.28+viewer.energy/100*.72);}});
    }
  }

  function mount(canvas) {
    if(!canvas||canvas.dataset.aurionMounted==='1')return;
    if(activeViewer?.canvas===canvas)return;
    if(activeViewer?.dispose)activeViewer.dispose();
    const page=canvas.closest('[data-aurion-anatomy-atlas]');if(!page)return;
    canvas.dataset.aurionMounted='1';
    const status=page.querySelector('#aa3dStatus'),loadState=page.querySelector('#aa3dLoadState');
    const fail=message=>{if(status)status.textContent=`No se pudo iniciar el atlas 3D: ${message}`;if(loadState)loadState.textContent='VISOR NO DISPONIBLE';};
    let renderer,scene,camera,controls,resizeObserver,animation=0,disposed=false,bodyRoot=null,energyGroup=null,jointGroup=null,layerNodes={},catalog=[],catalogMap=new Map(),sex='male',mode='combined',energy=0,box=null,modelStats={meshes:0,triangles:0},selectedHelper=null;
    const layers=Object.fromEntries(SYSTEMS.map(x=>[x.id,true]));
    const loader=new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
    const abort=new AbortController();
    let frameCanvas=canvas;

    try{
      renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.12;
      scene=new THREE.Scene();scene.background=new THREE.Color(0x050b12);scene.fog=new THREE.Fog(0x050b12,4.4,11);
      camera=new THREE.PerspectiveCamera(34,1,.01,100);camera.position.set(0,1.05,3.9);
      scene.add(new THREE.HemisphereLight(0xbfeaff,0x09131e,2.05));
      const key=new THREE.DirectionalLight(0xffffff,2.0);key.position.set(2.5,3.2,3.4);scene.add(key);
      const fill=new THREE.DirectionalLight(0x39aaff,1.3);fill.position.set(-3,1.4,-2.4);scene.add(fill);
      const rim=new THREE.PointLight(0x18aaff,42,5.5,2);rim.position.set(0,1.3,-.2);scene.add(rim);
      controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.065;controls.target.set(0,.88,0);controls.minDistance=.55;controls.maxDistance=9;controls.minPolarAngle=.08;controls.maxPolarAngle=Math.PI-.08;controls.rotateSpeed=.72;controls.zoomSpeed=.86;
    }catch(error){fail(error.message||'WebGL no está disponible.');return;}

    const viewer={canvas,page,renderer,scene,camera,controls,dispose:null,bodyRoot,energyGroup,jointGroup,layerNodes,layers,mode,energy,sex,catalog,catalogMap,box,modelStats,loader,raycaster,pointer,selectedHelper,abort};
    activeViewer=viewer;

    function resize(){if(disposed||!renderer)return;const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight);renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}
    resizeObserver=window.ResizeObserver?new ResizeObserver(resize):null;resizeObserver?.observe(canvas);
    window.addEventListener('resize',resize,{signal:abort.signal});

    function showSelection(item){
      const panel=page.querySelector('[data-aa3d-selection]');if(!panel)return;
      if(!item){panel.innerHTML='<span class="aa3d-selection-kicker">FICHA DE SELECCIÓN</span><b>Selecciona una estructura</b><p>Haz clic sobre una pieza del modelo o utiliza el buscador.</p>';return;}
      const system=SYSTEM_LABELS[item.system]||item.system;
      const category=CATEGORY_LABELS[item.category]||item.category||'Anatomía general';
      const description=ORGAN_NOTES[item.key]||SYSTEM_NOTES[item.system]||'Estructura anatómica incluida en el modelo de referencia.';
      panel.innerHTML=`<span class="aa3d-selection-kicker">ESTRUCTURA IDENTIFICADA</span><b>${esc(labelOf(item))}</b><p>${esc(description)}</p><div><span>${esc(system)}</span><span>${esc(category)}</span></div><small>Clave del catálogo: ${esc(item.key)}</small>`;
    }

    function searchResults(query){
      const resultBox=page.querySelector('[data-aa3d-results]');if(!resultBox)return;
      const q=normalise(query);
      if(!q){resultBox.innerHTML='<span>Busca por nombre, sistema o categoría.</span>';return;}
      const hits=catalog.filter(item=>normalise(`${item.key} ${item.label} ${labelOf(item)} ${item.system} ${item.category}`).includes(q)).slice(0,9);
      resultBox.innerHTML=hits.length?hits.map(item=>`<button type="button" data-aa3d-pick="${esc(item.key)}"><b>${esc(labelOf(item))}</b><small>${esc(SYSTEM_LABELS[item.system]||item.system)} · ${esc(CATEGORY_LABELS[item.category]||item.category)}</small></button>`).join(''):'<span>No se encontraron coincidencias en el catálogo.</span>';
    }

    function focusObject(object){
      if(!object||!box)return;
      const bounds=new THREE.Box3().setFromObject(object);
      if(bounds.isEmpty())return;
      const center=bounds.getCenter(new THREE.Vector3());
      controls.target.lerp(center,.8);controls.update();
      if(selectedHelper){scene.remove(selectedHelper);selectedHelper.geometry?.dispose();selectedHelper.material?.dispose();selectedHelper=null;}
      selectedHelper=new THREE.BoxHelper(object,0x55d8ff);selectedHelper.material.transparent=true;selectedHelper.material.opacity=.82;selectedHelper.material.depthTest=false;selectedHelper.renderOrder=20;scene.add(selectedHelper);viewer.selectedHelper=selectedHelper;
    }

    async function chooseStructure(key){
      let item=catalogMap.get(key);if(!item)return;
      if(item.sex&&item.sex!==sex){await changeSex(item.sex);item=catalogMap.get(key)||item;}
      showSelection(item);
      const object=bodyRoot?.getObjectByName(key);
      if(object)focusObject(object);
      else if(item.system==='joints'&&jointGroup){const marker=jointGroup.getObjectByName(key);if(marker)focusObject(marker);}
      const search=page.querySelector('[data-aa3d-search]');if(search)search.value=labelOf(item);
      page.querySelectorAll('[data-aa3d-pick]').forEach(button=>button.classList.toggle('is-selected',button.dataset.aa3dPick===key));
    }

    async function getCatalog(){
      if(catalog.length)return catalog;
      const response=await fetch(CATALOG_URL,{mode:'cors',cache:'force-cache'});
      if(!response.ok)throw new Error(`catálogo remoto no disponible (${response.status})`);
      const data=await response.json();if(!Array.isArray(data))throw new Error('el catálogo no tiene el formato esperado');
      catalog=data;catalogMap=new Map(data.map(item=>[item.key,item]));viewer.catalog=catalog;viewer.catalogMap=catalogMap;return catalog;
    }

    function makeStats(root){let meshes=0,triangles=0;root.traverse(object=>{if(object.isMesh){meshes++;const geometry=object.geometry;triangles+=geometry.index?geometry.index.count/3:(geometry.attributes.position?.count||0)/3;}});return {meshes,triangles:Math.round(triangles)};}

    function setGlass(root){setGlassSkin(root);}

    function applyVisibility(){
      if(!bodyRoot)return;
      for(const system of SYSTEMS){const node=system.id==='joints'?jointGroup:layerNodes[system.id];if(node)node.visible=layers[system.id]!==false;}
      if(selectedHelper)selectedHelper.visible=mode!=='energy';
    }

    function updateMode(){
      if(bodyRoot)bodyRoot.visible=mode!=='energy';
      if(energyGroup)energyGroup.visible=mode!=='anatomy';
      page.querySelectorAll('[data-aa3d-mode]').forEach(button=>button.classList.toggle('is-active',button.dataset.aa3dMode===mode));
      page.querySelectorAll('[data-aa3d-system]').forEach(input=>input.disabled=mode==='energy');
      const label=mode==='anatomy'?'ANATOMÍA':mode==='energy'?'CAMPO ENERGÉTICO':'ANATOMÍA + ENERGÍA';
      const viewState=page.querySelector('#aa3dViewState');if(viewState)viewState.textContent=label;
    }

    function setModelStats(stats){
      const node=page.querySelector('#aa3dStats');if(!node)return;
      const tris=stats.triangles.toLocaleString('es-CO');
      node.innerHTML=`<div><b>${catalog.length}</b><span>REFERENCIAS</span></div><div><b>7</b><span>SISTEMAS</span></div><div><b>${tris}</b><span>TRIÁNGULOS</span></div><div><b>${stats.meshes.toLocaleString('es-CO')}</b><span>PIEZAS 3D</span></div>`;
    }

    async function changeSex(nextSex){
      if(!['male','female'].includes(nextSex)||nextSex===sex&&bodyRoot)return;
      sex=nextSex;viewer.sex=sex;
      page.querySelectorAll('[data-aa3d-sex]').forEach(button=>button.classList.toggle('is-active',button.dataset.aa3dSex===sex));
      if(status)status.textContent=`Cargando modelo ${sex==='male'?'masculino':'femenino'}…`;
      if(loadState)loadState.textContent='DESCARGANDO MALLAS…';
      if(bodyRoot){scene.remove(bodyRoot);bodyRoot=null;viewer.bodyRoot=null;}
      if(energyGroup){scene.remove(energyGroup);energyGroup=null;viewer.energyGroup=null;}
      if(selectedHelper){scene.remove(selectedHelper);selectedHelper.geometry?.dispose();selectedHelper.material?.dispose();selectedHelper=null;}
      try{
        let entry=modelCache.get(sex);
        if(!entry){
          await MeshoptDecoder.ready;
          const gltf=await loader.loadAsync(MODEL_URLS[sex]);
          const root=gltf.scene;root.name=`aurion-body-${sex}`;root.updateMatrixWorld(true);
          const bounds=new THREE.Box3().setFromObject(root),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
          const stats=makeStats(root);setGlass(root);
          const layerMap={};for(const system of SYSTEMS){if(system.id!=='joints')layerMap[system.id]=root.getObjectByName(system.id);}
          const joints=makeJointMarkers(root,catalog,sex,size.y);
          entry={root,bounds,size,center,stats,layerMap,joints};modelCache.set(sex,entry);
        }
        bodyRoot=entry.root;box=entry.bounds;layerNodes=entry.layerMap;jointGroup=entry.joints;modelStats=entry.stats;
        viewer.bodyRoot=bodyRoot;viewer.box=box;viewer.layerNodes=layerNodes;viewer.jointGroup=jointGroup;viewer.modelStats=modelStats;
        scene.add(bodyRoot);
        energyGroup=addEnergyNetwork(scene,box);viewer.energyGroup=energyGroup;
        const target=entry.center.clone();controls.target.copy(target);
        const height=entry.size.y||1;camera.near=Math.max(.004,height/300);camera.far=height*14;camera.position.set(target.x,target.y+height*.16,target.z+height*2.35);camera.updateProjectionMatrix();
        controls.minDistance=height*.48;controls.maxDistance=height*5.4;controls.update();
        applyVisibility();updateMode();setEnergyLevel(viewer,energy);setModelStats(modelStats);
        if(status)status.textContent=`Modelo cargado: ${sex==='male'?'masculino':'femenino'} · ${entry.stats.meshes.toLocaleString('es-CO')} piezas renderizables · ${entry.stats.triangles.toLocaleString('es-CO')} triángulos.`;
        if(loadState)loadState.textContent=`MODELO ${sex==='male'?'MASCULINO':'FEMENINO'} ACTIVO`;
        showSelection(null);
      }catch(error){
        if(status)status.textContent=`No se pudo cargar el modelo ${sex==='male'?'masculino':'femenino'}: ${error.message}. Comprueba la conexión y vuelve a intentarlo.`;
        if(loadState)loadState.textContent='MODELO NO DISPONIBLE';
      }
    }

    function setView(name){
      if(!box)return;
      const center=box.getCenter(new THREE.Vector3()),height=box.getSize(new THREE.Vector3()).y||1,d=height*2.35;
      const positions={front:[center.x,center.y+height*.12,center.z+d],back:[center.x,center.y+height*.12,center.z-d],left:[center.x-d,center.y+height*.12,center.z],right:[center.x+d,center.y+height*.12,center.z],top:[center.x,center.y+d,center.z+.02],reset:[center.x,center.y+height*.16,center.z+d]};
      const pos=positions[name]||positions.reset;camera.position.set(...pos);controls.target.copy(center);controls.update();
      const out=page.querySelector('[data-aa3d-zoom-out]');if(out)out.textContent='100%';const slider=page.querySelector('[data-aa3d-zoom]');if(slider)slider.value='100';
      const state=page.querySelector('#aa3dViewState');if(state)state.textContent=name==='front'?'VISTA FRONTAL':name==='back'?'VISTA POSTERIOR':name==='left'||name==='right'?'VISTA LATERAL':name==='top'?'VISTA SUPERIOR':'VISTA OBLICUA';
    }

    function setEnergy(value){energy=Math.max(0,Math.min(100,Math.round(value)));viewer.energy=energy;
      const valueNode=page.querySelector('[data-aa3d-energy-value]'),bar=page.querySelector('[data-aa3d-energy-bar]'),state=page.querySelector('[data-aa3d-energy-status]'),button=page.querySelector('[data-aa3d-charge]');
      if(valueNode)valueNode.textContent=`${String(energy).padStart(2,'0')}%`;if(bar)bar.style.width=`${energy}%`;
      if(state){const message=energy>=100?'Protocolo de pausa: sobrecarga conceptual. Reinicia el ciclo para continuar.':energy>=76?'Interferencia elevada: el campo entra en una fase inestable simulada.':energy>=40?'Actividad creciente: aumenta el pulso del campo ficticio.':energy>0?'Campo conceptual activo.':'En reposo conceptual.';state.textContent=`Estado: ${message}`;state.dataset.level=energy>=100?'overload':energy>=76?'unstable':'normal';}
      if(button){button.disabled=energy>=100;button.textContent=energy>=100?'Ciclo pausado':'Cargar energía +12%';}
      if(energyGroup){energyGroup.scale.setScalar(1+energy*.00038);energyGroup.traverse(object=>{if(object.material&&'opacity' in object.material){object.material.opacity=(object.geometry?.type==='TubeGeometry'?.42:.58)*(.28+energy/100*.72);}});}
    }

    function pickAtEvent(event){
      if(mode==='energy'||!bodyRoot)return;
      const rect=canvas.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
      raycaster.setFromCamera(pointer,camera);
      const candidates=[];bodyRoot.traverse(object=>{if(!object.isMesh||!object.visible||object.userData.aurionGlow)return;let parent=object,isSkin=false;while(parent){if(parent.name==='skin'){isSkin=true;break;}parent=parent.parent;}if(!isSkin||event.altKey)candidates.push(object);});
      const hit=raycaster.intersectObjects(candidates,false)[0];if(!hit)return;
      let object=hit.object;let key=object.userData.anatomyKey||object.name;let item=catalogMap.get(key);
      if(!item){while(object&&!item){object=object.parent;if(object)item=catalogMap.get(object.name);}}
      if(item)chooseStructure(item.key);
    }

    const signal=abort.signal;
    page.addEventListener('click',event=>{
      const sexButton=event.target.closest('[data-aa3d-sex]');if(sexButton){changeSex(sexButton.dataset.aa3dSex);return;}
      const modeButton=event.target.closest('[data-aa3d-mode]');if(modeButton){mode=modeButton.dataset.aa3dMode;viewer.mode=mode;updateMode();return;}
      const viewButton=event.target.closest('[data-aa3d-view]');if(viewButton){setView(viewButton.dataset.aa3dView);return;}
      const layerAction=event.target.closest('[data-aa3d-layers]');if(layerAction){const next=layerAction.dataset.aa3dLayers==='all';for(const system of SYSTEMS){layers[system.id]=next;const input=page.querySelector(`[data-aa3d-system="${system.id}"]`);if(input)input.checked=next;}applyVisibility();return;}
      const pick=event.target.closest('[data-aa3d-pick]');if(pick){chooseStructure(pick.dataset.aa3dPick);return;}
      const charge=event.target.closest('[data-aa3d-charge]');if(charge){setEnergy(energy>=100?energy:Math.min(100,energy+12));return;}
      if(event.target.closest('[data-aa3d-energy-reset]')){setEnergy(0);return;}
      const tissueButton=event.target.closest('[data-aa3d-tissue]');if(tissueButton){updateTissue(page,tissueButton.dataset.aa3dTissue);return;}
    },{signal});
    page.addEventListener('change',event=>{const input=event.target.closest('[data-aa3d-system]');if(!input)return;layers[input.dataset.aa3dSystem]=input.checked;applyVisibility();},{signal});
    page.addEventListener('input',event=>{
      if(event.target.matches('[data-aa3d-search]'))searchResults(event.target.value);
      if(event.target.matches('[data-aa3d-zoom]')){const value=Number(event.target.value),target=controls.target.clone(),direction=camera.position.clone().sub(target).normalize();camera.position.copy(target).addScaledVector(direction,Math.max(.5,(box?.getSize(new THREE.Vector3()).y||1)*2.35*100/value));controls.update();const out=page.querySelector('[data-aa3d-zoom-out]');if(out)out.textContent=`${value}%`;}
    },{signal});
    canvas.addEventListener('click',pickAtEvent,{signal});

    const start=async()=>{
      try{
        await getCatalog();searchResults('');
        await changeSex('male');
        updateTissue(page,'epithelial');
      }catch(error){fail(error.message||'No se pudo leer el catálogo anatómico.');}
    };
    const clock=()=>{if(disposed)return;controls.update();if(renderer&&scene&&camera)renderer.render(scene,camera);animation=requestAnimationFrame(clock);};
    resize();start();clock();

    viewer.dispose=()=>{
      if(disposed)return;disposed=true;cancelAnimationFrame(animation);abort.abort();resizeObserver?.disconnect();controls?.dispose();
      if(selectedHelper){scene.remove(selectedHelper);selectedHelper.geometry?.dispose();selectedHelper.material?.dispose();}
      // Los GLB se conservan en modelCache para que cambiar de ruta no destruya sus mallas.
      renderer?.dispose();
      if(activeViewer===viewer)activeViewer=null;
    };
  }

  function observe(){
    const host=document.getElementById('pageContainer');if(!host||host.dataset.aurionAtlasObserver)return;host.dataset.aurionAtlasObserver='1';
    const scan=()=>{const canvas=host.querySelector('#aurionAtlasCanvas');if(canvas)mount(canvas);else if(activeViewer?.canvas&&!activeViewer.canvas.isConnected)activeViewer.dispose?.();};
    const observer=new MutationObserver(scan);observer.observe(host,{childList:true,subtree:true});scan();
  }

  window.AurionAnatomyEnergy3D={render,version:VERSION,modelUrls:MODEL_URLS,catalogUrl:CATALOG_URL};
  if(window.ArchiveUniversal)window.ArchiveUniversal.renderBodyAtlas=render;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observe,{once:true});else observe();
  window.addEventListener('load',observe,{once:true});
})();
