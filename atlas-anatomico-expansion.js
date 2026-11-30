/* AURION V2.7.5 · Atlas anatómico monocromático ampliado.
   Visualización anatómica didáctica por capas; no es un modelo clínico ni diagnóstico. */
(() => {
  'use strict';
  const api = window.ArchiveUniversal;
  if (!api || typeof api.renderBodyAtlas !== 'function') return;

  const SYSTEMS = {
    skeletal: {
      name: 'Sistema óseo', short: 'Óseo', color: '#f1f1f1',
      intro: 'Conjunto de huesos, cartílagos y articulaciones que proporciona soporte, protege estructuras internas y trabaja con el sistema muscular para producir movimiento.',
      structures: ['Cráneo y mandíbula: protegen el encéfalo y forman la estructura ósea de la cabeza.', 'Columna vertebral: organiza el eje corporal y protege la médula espinal.', 'Caja torácica: costillas y esternón rodean órganos del tórax.', 'Cinturas y extremidades: conectan el tronco con brazos y piernas.'],
      functions: ['Sostén y forma del cuerpo.', 'Protección de órganos internos.', 'Participación en el movimiento y la postura.', 'Almacenamiento de minerales y producción de células sanguíneas en la médula ósea.'],
      route: 'Esqueleto axial: cráneo, columna vertebral y caja torácica. Esqueleto apendicular: cinturas escapular y pélvica, brazos y piernas.',
      fact: 'El tejido óseo es dinámico: se remodela durante toda la vida y responde a las cargas mecánicas.'
    },
    muscular: {
      name: 'Sistema muscular', short: 'Muscular', color: '#d2d2d2',
      intro: 'Los músculos esqueléticos, lisos y cardíacos generan fuerza mediante la contracción. La vista muestra grupos musculares superficiales de referencia, no todas las fibras ni variaciones individuales.',
      structures: ['Deltoides, pectorales y músculos de la espalda: actúan sobre hombros y tronco.', 'Bíceps, tríceps y músculos del antebrazo: participan en los movimientos de brazos y manos.', 'Recto abdominal y oblicuos: intervienen en la estabilidad y los movimientos del tronco.', 'Glúteos, cuádriceps, isquiotibiales y pantorrilla: participan en el soporte y la locomoción.'],
      functions: ['Movimiento voluntario y mantenimiento de la postura.', 'Estabilización de articulaciones.', 'Producción de calor.', 'Movimiento involuntario de órganos y bombeo cardíaco.'],
      route: 'El músculo esquelético se fija al hueso mediante tendones. Los grupos musculares coordinan acciones; el músculo liso y el cardíaco tienen control involuntario.',
      fact: 'El cuerpo también contiene músculo liso en órganos y vasos, además del músculo cardíaco del corazón.'
    },
    nervous: {
      name: 'Sistema nervioso', short: 'Nervioso', color: '#bdbdbd',
      intro: 'Recibe estímulos, integra información y coordina respuestas. La representación destaca encéfalo, médula espinal y trayectos nerviosos periféricos principales.',
      structures: ['Encéfalo: integra información y coordina múltiples funciones.', 'Médula espinal: comunica el encéfalo con el cuerpo y participa en reflejos.', 'Nervios periféricos: conectan el sistema nervioso central con órganos y tejidos.', 'Receptores sensoriales: detectan cambios del entorno y del medio interno.'],
      functions: ['Procesamiento de información sensorial.', 'Coordinación de movimientos y respuestas.', 'Regulación de funciones automáticas.', 'Participación en memoria, aprendizaje, lenguaje y emociones.'],
      route: 'Sistema nervioso central: encéfalo y médula espinal. Sistema nervioso periférico: nervios y ganglios que conectan el centro con el resto del organismo.',
      fact: 'Las neuronas transmiten señales mediante impulsos eléctricos y comunicación química en las sinapsis.'
    },
    circulatory: {
      name: 'Sistema circulatorio', short: 'Circulatorio', color: '#e0e0e0',
      intro: 'El sistema cardiovascular impulsa y distribuye la sangre. El esquema presenta el corazón y una red vascular simplificada para mostrar trayectos generales.',
      structures: ['Corazón: órgano muscular que impulsa la sangre.', 'Arterias: llevan la sangre desde el corazón hacia los tejidos.', 'Venas: devuelven la sangre hacia el corazón.', 'Capilares: permiten el intercambio de sustancias con los tejidos.'],
      functions: ['Transporte de oxígeno, nutrientes y otras sustancias.', 'Retorno de dióxido de carbono y productos de desecho.', 'Distribución del calor corporal.', 'Transporte de células y componentes del sistema inmunitario.'],
      route: 'Circulación pulmonar: corazón y pulmones. Circulación sistémica: corazón y resto del organismo. La dirección del flujo define arterias y venas.',
      fact: 'Arteria y vena indican la dirección de circulación respecto al corazón, no el nivel de oxígeno de la sangre.'
    },
    respiratory: {
      name: 'Sistema respiratorio', short: 'Respiratorio', color: '#c6c6c6',
      intro: 'Conduce el aire hasta los pulmones y permite el intercambio de oxígeno y dióxido de carbono entre el aire y la sangre.',
      structures: ['Cavidad nasal, faringe y laringe: participan en la entrada y conducción del aire.', 'Tráquea: vía que conduce el aire hacia los bronquios.', 'Bronquios y bronquiolos: distribuyen el aire dentro de los pulmones.', 'Alvéolos: pequeñas estructuras donde ocurre el intercambio gaseoso.'],
      functions: ['Ventilación pulmonar.', 'Intercambio gaseoso.', 'Contribución al equilibrio ácido-base.', 'Filtrado, humidificación y calentamiento del aire inspirado.'],
      route: 'El aire pasa por las vías superiores, tráquea, bronquios y bronquiolos hasta los alvéolos. El diafragma y los músculos respiratorios modifican el volumen torácico.',
      fact: 'El intercambio de gases ocurre principalmente en los alvéolos, a través de una barrera muy fina entre aire y sangre.'
    },
    digestive: {
      name: 'Sistema digestivo', short: 'Digestivo', color: '#adadad',
      intro: 'Transforma los alimentos, absorbe nutrientes y agua, y prepara los residuos para su eliminación. El esquema reúne órganos principales y órganos accesorios.',
      structures: ['Esófago y estómago: conducen y mezclan el alimento.', 'Intestino delgado: realiza gran parte de la digestión y absorción de nutrientes.', 'Intestino grueso: absorbe agua y contribuye a formar las heces.', 'Hígado, vesícula biliar y páncreas: aportan sustancias que participan en la digestión.'],
      functions: ['Ingestión y transporte del alimento.', 'Digestión mecánica y química.', 'Absorción de nutrientes y agua.', 'Formación y eliminación de residuos.'],
      route: 'Boca → faringe → esófago → estómago → intestino delgado → intestino grueso. Hígado, vesícula y páncreas colaboran mediante secreciones.',
      fact: 'La mayor parte de la absorción de nutrientes ocurre en el intestino delgado.'
    }
  };

  const bodyBase = `<path d="M110 20 C91 20 82 35 86 55 C89 70 99 78 110 79 C121 78 131 70 134 55 C138 35 129 20 110 20Z" fill="url(#anatBody)" stroke="#bdbdbd" stroke-width="1.4"/><path d="M96 78 Q82 82 73 89 L53 105 L43 160 L52 166 L66 123 L80 113 L82 165 L77 212 Q88 230 110 230 Q132 230 143 212 L138 165 L140 113 L154 123 L168 166 L177 160 L167 105 L147 89 Q138 82 124 78Z" fill="url(#anatBody)" stroke="#a9a9a9" stroke-width="1.5"/><path d="M82 213 Q110 229 138 213 L143 242 L136 264 L130 292 L126 350 L116 364 L105 364 L94 350 L90 292 L84 264 L77 242Z" fill="url(#anatBody)" stroke="#a9a9a9" stroke-width="1.5"/><path d="M88 241 L83 294 L77 352 L73 389 L82 400 L93 390 L101 350 L105 294 L105 245 M132 241 L137 294 L143 352 L147 389 L138 400 L127 390 L119 350 L115 294 L115 245" fill="none" stroke="#a9a9a9" stroke-width="8" stroke-linecap="round"/>`;
  const svgWrap = (label, inner) => `<svg viewBox="0 0 220 420" role="img" aria-label="${label}"><defs><linearGradient id="anatBody" x1="0" x2="1"><stop offset="0" stop-color="#626262" stop-opacity=".12"/><stop offset=".48" stop-color="#f4f4f4" stop-opacity=".16"/><stop offset="1" stop-color="#626262" stop-opacity=".12"/></linearGradient></defs><g class="anat-figure-base">${bodyBase}</g>${inner}</svg>`;

  const drawings = {
    skeletal: svgWrap('Sistema óseo humano, vista anterior didáctica', `<g fill="none" stroke="#f0f0f0" stroke-linecap="round" stroke-linejoin="round">
      <path stroke-width="2.5" d="M110 25 C95 24 92 35 94 49 C96 61 101 68 110 68 C119 68 124 61 126 49 C128 35 125 24 110 25Z M98 48 Q110 54 122 48 M101 59 L110 64 L119 59"/>
      <path stroke-width="4" d="M110 70 L110 210 M110 83 L87 88 L78 116 L85 148 M110 83 L133 88 L142 116 L135 148"/>
      <path stroke-width="2.2" d="M86 92 Q110 78 134 92 M83 105 Q110 90 137 105 M81 119 Q110 103 139 119 M82 133 Q110 116 138 133 M84 147 Q110 130 136 147 M87 161 Q110 145 133 161 M92 175 Q110 163 128 175"/>
      <path stroke-width="3" d="M110 77 L110 204 M86 90 L72 111 L66 148 L70 183 M134 90 L148 111 L154 148 L150 183"/>
      <path stroke-width="5" d="M73 112 L58 160 L48 208 M147 112 L162 160 L172 208 M88 211 L82 265 L79 319 L74 374 M132 211 L138 265 L141 319 L146 374"/>
      <path stroke-width="3" d="M58 160 L70 183 M162 160 L150 183 M48 208 L42 225 L49 229 L60 211 M172 208 L178 225 L171 229 L160 211 M74 374 L66 392 L92 394 M146 374 L154 392 L128 394"/>
      <path stroke-width="3.5" d="M89 207 Q110 194 131 207 L139 228 Q110 242 81 228Z M91 230 L110 245 L129 230 M94 242 L88 263 M126 242 L132 263"/>
      <g stroke-width="1.5"><path d="M90 91 Q110 99 130 91 M88 105 Q110 114 132 105 M87 119 Q110 128 133 119 M88 133 Q110 142 132 133 M91 148 Q110 157 129 148"/><path d="M92 260 L103 266 L99 320 M128 260 L117 266 L121 320"/></g>
      <g fill="#ededed" stroke="none"><circle cx="110" cy="72" r="3"/><circle cx="88" cy="210" r="4"/><circle cx="132" cy="210" r="4"/><circle cx="82" cy="265" r="3"/><circle cx="138" cy="265" r="3"/></g>
    </g>`),
    muscular: svgWrap('Sistema muscular humano, grupos superficiales esquemáticos', `<g stroke="#e6e6e6" stroke-width="1.4" fill="#c9c9c9" fill-opacity=".58" stroke-linejoin="round">
      <path d="M94 79 Q110 70 126 79 L137 92 L132 115 Q121 130 110 124 Q99 130 88 115 L83 92Z"/>
      <path d="M91 85 Q76 77 69 93 L57 125 Q60 145 79 151 L93 120Z M129 85 Q144 77 151 93 L163 125 Q160 145 141 151 L127 120Z"/>
      <path d="M88 121 Q99 119 110 129 Q121 119 132 121 L135 159 Q123 170 110 164 Q97 170 85 159Z"/>
      <path d="M90 164 Q110 171 130 164 L128 202 Q110 211 92 202Z"/>
      <path d="M84 204 Q95 212 108 209 L103 263 Q93 275 80 260Z M112 209 Q125 212 136 204 L140 260 Q127 275 117 263Z"/>
      <path d="M82 261 Q95 267 103 260 L97 317 L85 354 L75 350 L78 310Z M138 261 Q125 267 117 260 L123 317 L135 354 L145 350 L142 310Z"/>
      <path d="M70 124 Q62 132 57 156 L49 202 L58 207 L72 166 L81 143Z M150 124 Q158 132 163 156 L171 202 L162 207 L148 166 L139 143Z"/>
    </g><g fill="none" stroke="#fafafa" stroke-width="1.25" opacity=".9"><path d="M110 84 V124 M92 129 Q100 143 110 137 Q120 143 128 129 M91 146 Q100 157 110 151 Q120 157 129 146 M94 174 Q110 184 126 174 M93 188 Q110 197 127 188 M91 207 Q110 220 129 207 M91 227 L88 258 M129 227 L132 258 M88 269 L82 335 M132 269 L138 335"/><path d="M78 94 Q83 111 91 116 M142 94 Q137 111 129 116 M66 151 L58 193 M154 151 L162 193"/></g>`),
    nervous: svgWrap('Sistema nervioso humano con encéfalo, médula y nervios periféricos', `<g fill="none" stroke="#eeeeee" stroke-linecap="round" stroke-linejoin="round">
      <path stroke-width="2.5" d="M110 25 C98 17 87 25 89 36 C78 43 84 57 95 59 C99 69 111 70 116 61 C129 66 139 55 133 45 C139 31 126 20 116 26Z M110 25 V62 M96 29 Q106 36 100 47 M124 29 Q114 36 120 47 M94 47 Q101 55 109 52 M126 47 Q119 55 111 52"/>
      <path stroke-width="4" d="M110 63 C105 92 115 115 110 141 C105 169 115 191 110 224"/>
      <g stroke-width="2.1"><path d="M110 82 L88 95 L76 118 L63 141 L55 181 L49 211 M110 82 L132 95 L144 118 L157 141 L165 181 L171 211"/><path d="M110 120 L88 137 L80 162 L72 187 M110 120 L132 137 L140 162 L148 187"/><path d="M110 158 L91 177 L87 205 L82 234 M110 158 L129 177 L133 205 L138 234"/><path d="M110 190 L96 216 L94 248 L90 275 M110 190 L124 216 L126 248 L130 275"/><path d="M55 181 L39 204 M55 181 L61 207 M165 181 L159 207 M165 181 L181 204"/></g>
      <g fill="#f1f1f1" stroke="none"><circle cx="110" cy="82" r="3.2"/><circle cx="110" cy="120" r="3.2"/><circle cx="110" cy="158" r="3.2"/><circle cx="110" cy="190" r="3.2"/></g>
    </g>`),
    circulatory: svgWrap('Sistema circulatorio humano con corazón y vasos principales', `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g stroke="#f3f3f3" stroke-width="3.6"><path d="M110 104 V63 Q110 45 95 43 L79 27 M110 63 Q110 45 125 43 L141 27 M110 103 L87 135 L72 175 L63 223 L59 286 L56 350 M110 103 L133 135 L148 175 L157 223 L161 286 L164 350"/><path d="M110 116 L92 151 L87 192 L85 239 L79 300 L74 367 M110 116 L128 151 L133 192 L135 239 L141 300 L146 367"/></g>
      <g stroke="#bdbdbd" stroke-width="2.2"><path d="M97 110 L68 130 L49 164 L42 215 M123 110 L152 130 L171 164 L178 215 M87 191 L66 217 L53 255 M133 191 L154 217 L167 255 M88 239 L98 270 L94 328 M132 239 L122 270 L126 328" stroke-dasharray="4 3"/></g>
      <path d="M110 96 C96 78 78 91 82 110 C85 128 101 139 110 148 C119 139 135 128 138 110 C142 91 124 78 110 96Z" fill="#d0d0d0" fill-opacity=".55" stroke="#f7f7f7" stroke-width="2.5"/>
      <path d="M110 99 V121 M110 105 Q119 98 127 105" stroke="#fff" stroke-width="1.5"/>
      <g stroke="#f5f5f5" stroke-width="1.5"><path d="M56 350 L48 374 M164 350 L172 374 M59 286 L48 308 M161 286 L172 308"/></g>
    </g>`),
    respiratory: svgWrap('Sistema respiratorio humano, pulmones y vías aéreas', `<g fill="none" stroke="#ededed" stroke-linecap="round" stroke-linejoin="round">
      <path stroke-width="5" d="M110 62 V145 M110 144 L97 162 M110 144 L123 162"/>
      <path stroke-width="2.2" d="M97 162 L84 183 L78 220 M123 162 L136 183 L142 220"/>
      <path d="M96 145 C78 135 58 151 54 178 C49 211 59 252 80 259 C98 264 103 237 103 210 L103 164Z" fill="#d4d4d4" fill-opacity=".22" stroke-width="2.8"/>
      <path d="M124 145 C142 135 162 151 166 178 C171 211 161 252 140 259 C122 264 117 237 117 210 L117 164Z" fill="#d4d4d4" fill-opacity=".22" stroke-width="2.8"/>
      <path stroke-width="1.6" d="M65 183 Q82 194 98 181 M61 208 Q82 219 101 206 M119 181 Q138 194 155 183 M119 206 Q138 219 159 208 M69 232 Q84 240 99 230 M121 230 Q136 240 151 232"/>
      <path stroke-width="2.5" d="M52 265 Q110 283 168 265"/>
      <g stroke-width="1.4" stroke-dasharray="3 3"><path d="M84 260 V274 M136 260 V274"/></g>
    </g>`),
    digestive: svgWrap('Sistema digestivo humano con órganos principales', `<g fill="none" stroke="#eeeeee" stroke-linecap="round" stroke-linejoin="round">
      <path stroke-width="4" d="M110 67 V120 Q110 133 119 140"/>
      <path d="M118 139 C138 126 153 142 151 161 C149 181 131 195 114 186 C101 178 101 155 118 139Z" fill="#d2d2d2" fill-opacity=".35" stroke-width="2.4"/>
      <path d="M91 137 Q73 126 62 140 Q57 157 71 170 Q89 174 101 160Z" fill="#d2d2d2" fill-opacity=".34" stroke-width="2.2"/>
      <path d="M105 190 Q110 183 117 190 Q124 197 117 207 Q110 216 103 207 Q96 197 105 190Z" fill="#d2d2d2" fill-opacity=".38" stroke-width="2"/>
      <path d="M87 210 C74 200 65 215 73 229 C65 243 76 252 89 244 C101 253 113 244 107 231 C116 218 103 204 92 214Z" fill="#d2d2d2" fill-opacity=".16" stroke-width="2.4"/>
      <path d="M87 219 Q99 211 106 223 Q114 235 103 244 Q91 252 80 243 Q71 235 81 225 Q91 217 99 228 Q105 237 96 241 Q86 244 81 235" stroke-width="2.6"/>
      <path d="M72 205 Q61 215 67 249 Q71 266 88 265 L133 265 Q151 264 153 246 Q158 215 145 205" stroke-width="3.2"/>
      <path d="M83 266 Q110 273 137 266 L132 288 Q110 297 88 288Z" fill="#d2d2d2" fill-opacity=".2" stroke-width="2"/>
    </g>`)
  };

  function esc(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function renderSystemPanel(key) {
    const item = SYSTEMS[key] || SYSTEMS.skeletal;
    return `<div class="anat-system-panel" data-anat-current-system="${key}">
      <div class="anat-system-illustration" style="--anat-accent:${item.color}">${drawings[key]}</div>
      <div class="anat-system-copy"><div class="anat-system-eyebrow">FICHA DIDÁCTICA · ANATOMÍA GENERAL</div><h3>${item.name}</h3><p class="anat-system-intro">${item.intro}</p>
        <div class="anat-info-columns"><section><h4>Estructuras principales</h4><ul>${item.structures.map(text=>`<li>${esc(text)}</li>`).join('')}</ul></section><section><h4>Funciones</h4><ul>${item.functions.map(text=>`<li>${esc(text)}</li>`).join('')}</ul></section></div>
        <div class="anat-route"><b>Organización anatómica</b><p>${esc(item.route)}</p></div><div class="anat-fact"><span>◈</span><p>${esc(item.fact)}</p></div>
      </div></div>`;
  }
  function renderSystemsHub() {
    const tabs = Object.entries(SYSTEMS).map(([key,item],index)=>`<button class="anat-system-tab ${index===0?'active':''}" type="button" role="tab" aria-selected="${index===0?'true':'false'}" data-anat-system="${key}">${item.short}</button>`).join('');
    return `<section class="panel anat-systems-hub" aria-labelledby="anatSystemsTitle"><div class="anat-section-head"><div><span class="anat-section-kicker">BIBLIOTECA ANATÓMICA</span><h2 id="anatSystemsTitle">Sistemas del cuerpo humano</h2><p>Explora seis sistemas mediante ilustraciones vectoriales ampliadas, estructuras, funciones y fichas de consulta.</p></div><span class="anat-index">06 SISTEMAS</span></div>
      <div class="anat-system-tabs" role="tablist" aria-label="Sistemas anatómicos">${tabs}</div><div id="anatSystemContent" aria-live="polite">${renderSystemPanel('skeletal')}</div>
    </section>`;
  }
  function render3DLayer(key, depth) {
    return `<div class="anat3d-layer ${key==='skeletal'?'is-visible':''}" data-anat3d-layer="${key}" style="--anat-depth:${depth}px">${drawings[key]}</div>`;
  }
  function render3DViewer() {
    const keys=Object.keys(SYSTEMS),depths=[28,17,7,-7,-17,-28];
    return `<section class="panel anat3d-panel" aria-labelledby="anat3dTitle"><div class="anat-section-head"><div><span class="anat-section-kicker">VISUALIZACIÓN ESPACIAL · MONOCROMÁTICA</span><h2 id="anat3dTitle">Atlas anatómico 3D por capas</h2><p>Gira el modelo, separa sistemas y examina la anatomía desde distintos ángulos. El contraste y todos los trazos permanecen en escala de grises.</p></div><span class="anat3d-chip">6 CAPAS · SVG</span></div>
      <div class="anat3d-layout"><div class="anat3d-stage" data-anat3d-stage><div class="anat3d-grid-floor"></div><div class="anat3d-stack" data-anat3d-stack>${keys.map((key,i)=>render3DLayer(key,depths[i])).join('')}</div><div class="anat3d-axis-label">X · Y · Z / VISTA INTERACTIVA</div><div class="anat3d-stage-mark">AURION · ANATOMY LAB</div></div>
      <div class="anat3d-tools"><div class="anat3d-control-group"><label for="anatYaw">Rotación horizontal <output data-anat-yaw-out>−18°</output></label><input id="anatYaw" type="range" min="-80" max="80" value="-18" data-anat3d-yaw><div class="anat3d-range-labels"><small>IZQUIERDA</small><small>DERECHA</small></div></div><div class="anat3d-control-group"><label for="anatPitch">Inclinación <output data-anat-pitch-out>4°</output></label><input id="anatPitch" type="range" min="-35" max="35" value="4" data-anat3d-pitch><div class="anat3d-range-labels"><small>SUPERIOR</small><small>INFERIOR</small></div></div>
      <div class="anat3d-presets"><b>ÁNGULOS PREDEFINIDOS</b><div><button type="button" class="btn" data-anat3d-preset="front">Frontal</button><button type="button" class="btn" data-anat3d-preset="side">Lateral</button><button type="button" class="btn" data-anat3d-preset="back">Posterior</button></div></div>
      <div class="anat3d-layer-list"><b>CAPAS ANATÓMICAS VISIBLES</b>${keys.map((key,i)=>`<label><input type="checkbox" data-anat3d-toggle="${key}" ${i===0?'checked':''}><span class="anat-layer-dot" style="--anat-accent:${SYSTEMS[key].color}"></span>${SYSTEMS[key].name}</label>`).join('')}</div><button type="button" class="btn anat3d-reset" data-anat3d-reset>↺ Restablecer modelo</button></div></div>
      <div class="anat3d-readout"><span><b>PROYECCIÓN</b> Perspectiva oblicua</span><span><b>GEOMETRÍA</b> Capas vectoriales</span><span><b>ALCANCE</b> Educativo / esquemático</span></div>
      <p class="anat3d-note">El modelo utiliza ilustraciones vectoriales independientes con profundidad visual, rotación y superposición. No es una malla anatómica médica, un escaneo corporal ni una herramienta de diagnóstico. La anatomía real presenta variaciones individuales.</p>
    </section>`;
  }

  const originalRender = api.renderBodyAtlas.bind(api);
  api.renderBodyAtlas = function expandedMonochromeBodyAtlas() {
    const html = originalRender();
    const addon = `${renderSystemsHub()}${render3DViewer()}`;
    const combined = html.includes('<div class="note-box">') ? html.replace('<div class="note-box">', `${addon}<div class="note-box">`) : `${html}${addon}`;
    return `<div class="aurion-anatomy-mono">${combined}</div>`;
  };

  function set3DRotation(root, yaw, pitch) {
    const stack = root?.querySelector('[data-anat3d-stack]');
    if (!stack) return;
    stack.style.setProperty('--anat-yaw', `${yaw}deg`);
    stack.style.setProperty('--anat-pitch', `${pitch}deg`);
    const yOut=root.querySelector('[data-anat-yaw-out]'),pOut=root.querySelector('[data-anat-pitch-out]');
    if(yOut)yOut.textContent=`${Math.round(yaw)}°`;if(pOut)pOut.textContent=`${Math.round(pitch)}°`;
  }
  document.addEventListener('click', event => {
    const tab = event.target.closest('[data-anat-system]');
    if (tab) {
      const hub = tab.closest('.anat-systems-hub'); if (!hub) return;
      hub.querySelectorAll('[data-anat-system]').forEach(button => {const active=button===tab;button.classList.toggle('active',active);button.setAttribute('aria-selected',active?'true':'false');});
      const target=hub.querySelector('#anatSystemContent');if(target)target.innerHTML=renderSystemPanel(tab.dataset.anatSystem);return;
    }
    const preset=event.target.closest('[data-anat3d-preset]');
    if(preset){const panel=preset.closest('.anat3d-panel'),yaw=panel?.querySelector('[data-anat3d-yaw]'),pitch=panel?.querySelector('[data-anat3d-pitch]');const angles={front:[0,0],side:[68,3],back:[-80,0]}[preset.dataset.anat3dPreset]||[0,0];if(yaw)yaw.value=angles[0];if(pitch)pitch.value=angles[1];set3DRotation(panel,...angles);return;}
    if (event.target.closest('[data-anat3d-reset]')) {const panel=event.target.closest('.anat3d-panel'),yaw=panel?.querySelector('[data-anat3d-yaw]'),pitch=panel?.querySelector('[data-anat3d-pitch]');if(yaw)yaw.value=-18;if(pitch)pitch.value=4;panel?.querySelectorAll('[data-anat3d-toggle]').forEach((x,i)=>{x.checked=i===0;const layer=panel.querySelector(`[data-anat3d-layer="${x.dataset.anat3dToggle}"]`);layer?.classList.toggle('is-visible',i===0);});set3DRotation(panel,-18,4);}
  });
  document.addEventListener('input', event => {
    const panel=event.target.closest('.anat3d-panel');if(!panel)return;
    if(event.target.matches('[data-anat3d-yaw],[data-anat3d-pitch]')){const yaw=Number(panel.querySelector('[data-anat3d-yaw]')?.value??-18),pitch=Number(panel.querySelector('[data-anat3d-pitch]')?.value??4);set3DRotation(panel,yaw,pitch);}
  });
  document.addEventListener('change', event => {
    const toggle=event.target.closest('[data-anat3d-toggle]');if(!toggle)return;const panel=toggle.closest('.anat3d-panel'),layer=panel?.querySelector(`[data-anat3d-layer="${toggle.dataset.anat3dToggle}"]`);layer?.classList.toggle('is-visible',toggle.checked);
  });
  document.addEventListener('pointerdown', event => {
    const stage=event.target.closest('[data-anat3d-stage]');if(!stage||event.pointerType==='touch')return;
    stage.dataset.dragStartX=String(event.clientX);stage.dataset.dragStartY=String(event.clientY);stage.dataset.dragStartYaw=String(Number(stage.closest('.anat3d-panel')?.querySelector('[data-anat3d-yaw]')?.value??-18));stage.dataset.dragStartPitch=String(Number(stage.closest('.anat3d-panel')?.querySelector('[data-anat3d-pitch]')?.value??4));stage.setPointerCapture?.(event.pointerId);
  });
  document.addEventListener('pointermove', event => {
    const stage=event.target.closest('[data-anat3d-stage]');if(!stage||!stage.hasPointerCapture?.(event.pointerId)||!stage.dataset.dragStartX)return;
    const panel=stage.closest('.anat3d-panel'),yaw=Math.max(-80,Math.min(80,Number(stage.dataset.dragStartYaw)+(event.clientX-Number(stage.dataset.dragStartX))*.38)),pitch=Math.max(-35,Math.min(35,Number(stage.dataset.dragStartPitch)-(event.clientY-Number(stage.dataset.dragStartY))*.22));
    const yi=panel?.querySelector('[data-anat3d-yaw]'),pi=panel?.querySelector('[data-anat3d-pitch]');if(yi)yi.value=String(Math.round(yaw));if(pi)pi.value=String(Math.round(pitch));set3DRotation(panel,yaw,pitch);
  });
  document.addEventListener('pointerup', event => {const stage=event.target.closest('[data-anat3d-stage]');if(stage)delete stage.dataset.dragStartX;});
})();
