/* AURION V2.5V · Ampliación focal del Atlas Anatómico-Energético.
   Añade fichas didácticas e ilustraciones SVG esquemáticas sin alterar los registros existentes. */
(() => {
  'use strict';
  const api = window.ArchiveUniversal;
  if (!api || typeof api.renderBodyAtlas !== 'function') return;

  const SYSTEMS = {
    skeletal: {
      name: 'Sistema óseo', short: 'Óseo', color: '#d8e5ef',
      intro: 'El sistema óseo está formado por huesos, cartílagos, articulaciones y ligamentos. Proporciona soporte, protege órganos y trabaja junto con los músculos para producir movimiento.',
      structures: ['Huesos: estructuras rígidas que forman el esqueleto.', 'Articulaciones: zonas donde se unen dos o más huesos.', 'Cartílagos: tejido flexible que amortigua y facilita el movimiento.', 'Ligamentos: bandas resistentes que estabilizan las articulaciones.'],
      functions: ['Sostener y dar forma al cuerpo.', 'Proteger estructuras como el encéfalo, el corazón y los pulmones.', 'Participar en el movimiento junto con músculos y tendones.', 'Almacenar minerales y alojar médula ósea, donde se producen células sanguíneas.'],
      route: 'El esqueleto axial comprende cráneo, columna vertebral y caja torácica. El esqueleto apendicular incluye las cinturas y los huesos de las extremidades.',
      fact: 'El hueso es un tejido vivo: se renueva y responde a las cargas mecánicas.'
    },
    muscular: {
      name: 'Sistema muscular', short: 'Muscular', color: '#dba6a0',
      intro: 'El sistema muscular incluye músculos esqueléticos, músculo liso y músculo cardíaco. Sus tejidos se contraen para mover el cuerpo o producir movimientos internos.',
      structures: ['Músculos esqueléticos: se unen al esqueleto mediante tendones.', 'Músculo liso: forma parte de las paredes de varios órganos y vasos.', 'Músculo cardíaco: constituye la pared muscular del corazón.', 'Tendones: conectan músculos con huesos u otras estructuras.'],
      functions: ['Permitir movimientos voluntarios y mantener la postura.', 'Generar calor como resultado de la actividad muscular.', 'Mover sustancias dentro de órganos, como ocurre en el tubo digestivo.', 'Mantener el bombeo rítmico de la sangre mediante el músculo cardíaco.'],
      route: 'Los músculos esqueléticos trabajan en grupos coordinados. En muchos movimientos, un grupo produce la acción principal mientras otro controla o revierte el movimiento.',
      fact: 'No todos los músculos están bajo control voluntario: el músculo liso y el cardíaco funcionan de manera involuntaria.'
    },
    nervous: {
      name: 'Sistema nervioso', short: 'Nervioso', color: '#b5a5e8',
      intro: 'El sistema nervioso recibe información, la procesa y coordina respuestas. Está formado por neuronas y células de soporte que transmiten y organizan señales eléctricas y químicas.',
      structures: ['Encéfalo: integra información y coordina numerosas funciones.', 'Médula espinal: comunica el encéfalo con gran parte del cuerpo y participa en reflejos.', 'Nervios periféricos: conectan el sistema nervioso central con tejidos y órganos.', 'Receptores sensoriales: detectan cambios internos y externos.'],
      functions: ['Procesar información sensorial.', 'Coordinar movimientos y respuestas.', 'Regular funciones automáticas, como parte de la actividad cardíaca y digestiva.', 'Participar en memoria, aprendizaje, lenguaje y emociones.'],
      route: 'El sistema nervioso central está formado por encéfalo y médula espinal. El sistema periférico conecta estas estructuras con el resto del organismo e incluye vías sensitivas y motoras.',
      fact: 'Las neuronas se comunican mediante impulsos eléctricos y señales químicas en las sinapsis.'
    },
    circulatory: {
      name: 'Sistema circulatorio', short: 'Circulatorio', color: '#8fc8e8',
      intro: 'El sistema circulatorio o cardiovascular mueve la sangre por el organismo. El corazón impulsa la circulación y los vasos sanguíneos distribuyen la sangre entre los pulmones y los tejidos.',
      structures: ['Corazón: órgano muscular que impulsa la sangre.', 'Arterias: llevan la sangre desde el corazón hacia los tejidos.', 'Venas: devuelven la sangre hacia el corazón.', 'Capilares: vasos microscópicos donde ocurre el intercambio con los tejidos.'],
      functions: ['Transportar oxígeno, nutrientes y otras sustancias.', 'Recoger dióxido de carbono y productos de desecho.', 'Participar en la distribución del calor.', 'Colaborar en el transporte de células y componentes del sistema inmunitario.'],
      route: 'La circulación pulmonar conecta corazón y pulmones para el intercambio gaseoso. La circulación sistémica lleva sangre entre el corazón y el resto del cuerpo.',
      fact: 'Arteria y vena describen la dirección del flujo respecto al corazón, no el nivel de oxígeno de la sangre.'
    }
  };

  const drawings = {
    skeletal: `<svg viewBox="0 0 220 300" role="img" aria-label="Ilustración esquemática del sistema óseo"><g fill="none" stroke="#d8e5ef" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8" d="M110 24 C91 24 86 39 91 52 C96 65 124 65 129 52 C134 39 129 24 110 24Z"/><path stroke-width="5" d="M110 63 V183 M96 71 L79 113 L72 157 M124 71 L141 113 L148 157 M110 87 C79 82 73 98 84 110 C96 121 103 111 110 102 C117 111 124 121 136 110 C147 98 141 82 110 87Z M110 111 C80 108 76 125 88 137 C98 147 104 138 110 132 C116 138 122 147 132 137 C144 125 140 108 110 111Z M110 139 C86 137 83 151 94 163 C102 171 105 164 110 159 C115 164 118 171 126 163 C137 151 134 137 110 139Z"/><path stroke-width="9" d="M91 184 L83 222 L77 269 M129 184 L137 222 L143 269 M80 113 L57 158 L48 203 M140 113 L163 158 L172 203"/><path stroke-width="5" d="M48 203 L39 216 M48 203 L53 218 M172 203 L167 218 M172 203 L181 216 M77 269 L66 283 M77 269 L88 283 M143 269 L132 283 M143 269 L154 283"/><path stroke-width="6" d="M91 184 Q110 171 129 184 L139 198 Q110 211 81 198Z"/></g><g fill="#d8e5ef" opacity=".85"><circle cx="110" cy="40" r="2"/><circle cx="110" cy="183" r="3"/></g></svg>`,
    muscular: `<svg viewBox="0 0 220 300" role="img" aria-label="Ilustración esquemática del sistema muscular"><g stroke="#dba6a0" stroke-width="1.8" fill="#dba6a0" fill-opacity=".32"><path d="M91 65 Q110 54 129 65 L139 107 Q131 125 110 126 Q89 125 81 107Z"/><path d="M84 72 Q69 68 63 91 L48 156 Q52 169 63 162 L90 106Z M136 72 Q151 68 157 91 L172 156 Q168 169 157 162 L130 106Z"/><path d="M94 126 Q110 119 126 126 L132 174 Q110 186 88 174Z"/><path d="M89 178 Q110 188 131 178 L135 202 Q110 216 85 202Z"/><path d="M88 204 L103 205 L99 265 Q90 275 81 265Z M117 205 L132 204 L139 265 Q130 275 121 265Z"/><path d="M48 156 L39 201 L49 208 L63 163Z M172 156 L181 201 L171 208 L157 163Z"/></g><g fill="none" stroke="#f1c6bd" stroke-width="2" opacity=".8"><path d="M110 67 V120 M92 130 Q110 145 128 130 M91 151 Q110 165 129 151 M89 185 Q110 197 131 185 M89 215 L91 259 M131 215 L129 259"/></g></svg>`,
    nervous: `<svg viewBox="0 0 220 300" role="img" aria-label="Ilustración esquemática del sistema nervioso"><g fill="none" stroke="#b5a5e8" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="7" d="M110 58 V244"/><path stroke-width="3.5" d="M110 98 L78 123 L60 161 L49 204 M110 98 L142 123 L160 161 L171 204 M110 142 L83 163 L74 210 M110 142 L137 163 L146 210 M110 186 L92 209 L88 252 M110 186 L128 209 L132 252"/><path stroke-width="4" d="M110 20 C90 12 76 27 79 43 C65 52 75 72 91 71 C99 83 121 83 129 71 C145 72 155 52 141 43 C144 27 130 12 110 20Z"/><path stroke-width="2" d="M110 21 V69 M88 25 Q100 35 93 49 M132 25 Q120 35 127 49"/><path stroke-width="2.5" d="M49 204 L34 226 M49 204 L57 232 M171 204 L163 232 M171 204 L186 226"/></g><g fill="#b5a5e8"><circle cx="110" cy="98" r="4"/><circle cx="110" cy="142" r="4"/><circle cx="110" cy="186" r="4"/></g></svg>`,
    circulatory: `<svg viewBox="0 0 220 300" role="img" aria-label="Ilustración esquemática del sistema circulatorio"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#e37d79" stroke-width="7" d="M109 104 V52 M109 52 L79 28 M109 52 L140 28 M109 104 L74 139 L56 203 L51 255 M109 104 L145 139 L164 203 L169 255"/><path stroke="#79bde8" stroke-width="6" d="M93 104 V56 M93 56 L68 39 M93 104 L51 146 L39 208 L43 255 M93 104 L132 145 L181 208 L177 255"/><path d="M109 100 C92 78 67 91 72 116 C75 133 97 148 109 160 C121 148 143 133 146 116 C151 91 126 78 109 100Z" fill="#d97979" fill-opacity=".55" stroke="#f0a2a0" stroke-width="2.5"/><path stroke="#e37d79" stroke-width="3" d="M109 103 V71"/><path stroke="#79bde8" stroke-width="3" d="M93 108 V77"/></g><g fill="#e7edf3"><circle cx="109" cy="52" r="3"/><circle cx="51" cy="255" r="3"/><circle cx="169" cy="255" r="3"/></g></svg>`
  };

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }

  function renderSystemPanel(key) {
    const item = SYSTEMS[key] || SYSTEMS.skeletal;
    return `<div class="anat-system-panel" data-anat-current-system="${key}">
      <div class="anat-system-illustration" style="--anat-accent:${item.color}">${drawings[key]}</div>
      <div class="anat-system-copy"><div class="anat-system-eyebrow">FICHA DIDÁCTICA · ANATOMÍA GENERAL</div><h3>${item.name}</h3><p class="anat-system-intro">${item.intro}</p>
        <div class="anat-info-columns"><section><h4>Estructuras principales</h4><ul>${item.structures.map(text=>`<li>${text}</li>`).join('')}</ul></section><section><h4>Funciones</h4><ul>${item.functions.map(text=>`<li>${text}</li>`).join('')}</ul></section></div>
        <div class="anat-route"><b>Organización</b><p>${item.route}</p></div><div class="anat-fact"><span>◈</span><p>${item.fact}</p></div>
      </div></div>`;
  }

  function renderSystemsHub() {
    const tabs = Object.entries(SYSTEMS).map(([key,item],index)=>`<button class="anat-system-tab ${index===0?'active':''}" type="button" role="tab" aria-selected="${index===0?'true':'false'}" data-anat-system="${key}">${item.short}</button>`).join('');
    return `<section class="panel anat-systems-hub" aria-labelledby="anatSystemsTitle"><div class="anat-section-head"><div><span class="anat-section-kicker">BIBLIOTECA ANATÓMICA</span><h2 id="anatSystemsTitle">Sistemas del cuerpo humano</h2><p>Explora cada sistema mediante ilustraciones vectoriales y fichas organizadas por estructuras, funciones y organización.</p></div><span class="anat-index">04 SISTEMAS</span></div>
      <div class="anat-system-tabs" role="tablist" aria-label="Sistemas anatómicos">${tabs}</div><div id="anatSystemContent" aria-live="polite">${renderSystemPanel('skeletal')}</div>
    </section>`;
  }

  function render3DLayer(key, depth) {
    const color = SYSTEMS[key].color;
    return `<div class="anat3d-layer ${key==='skeletal'?'is-visible':''}" data-anat3d-layer="${key}" style="--anat-depth:${depth}px;--anat-layer-color:${color}">${drawings[key]}</div>`;
  }

  function render3DViewer() {
    return `<section class="panel anat3d-panel" aria-labelledby="anat3dTitle"><div class="anat-section-head"><div><span class="anat-section-kicker">VISUALIZACIÓN ESPACIAL</span><h2 id="anat3dTitle">Modelo anatómico 3D por capas</h2><p>Activa las capas y cambia el ángulo para comparar la disposición general de los sistemas.</p></div><span class="anat3d-chip">3D ESQUEMÁTICO</span></div>
      <div class="anat3d-layout"><div class="anat3d-stage" data-anat3d-stage><div class="anat3d-stack" data-anat3d-stack>${render3DLayer('skeletal',28)}${render3DLayer('muscular',8)}${render3DLayer('nervous',-8)}${render3DLayer('circulatory',-28)}</div><div class="anat3d-axis-label">X · Y · Z</div></div>
      <div class="anat3d-tools"><div class="anat3d-control-group"><label for="anatYaw">Rotación horizontal</label><input id="anatYaw" type="range" min="-65" max="65" value="-18" data-anat3d-yaw><div class="anat3d-range-labels"><small>Izquierda</small><small>Derecha</small></div></div><div class="anat3d-control-group"><label for="anatPitch">Inclinación</label><input id="anatPitch" type="range" min="-25" max="25" value="4" data-anat3d-pitch><div class="anat3d-range-labels"><small>Arriba</small><small>Abajo</small></div></div>
      <div class="anat3d-layer-list"><b>Capas visibles</b>${Object.entries(SYSTEMS).map(([key,item],i)=>`<label><input type="checkbox" data-anat3d-toggle="${key}" ${key==='skeletal'?'checked':''}><span class="anat-layer-dot" style="--anat-accent:${item.color}"></span>${item.name}</label>`).join('')}</div><button type="button" class="btn anat3d-reset" data-anat3d-reset>Restablecer vista</button></div></div>
      <p class="anat3d-note">Representación vectorial didáctica con perspectiva y capas separadas. No es una malla anatómica médica a escala ni sustituye un modelo clínico o diagnóstico.</p>
    </section>`;
  }

  const originalRender = api.renderBodyAtlas.bind(api);
  api.renderBodyAtlas = function expandedBodyAtlas() {
    let html = originalRender();
    const addon = `${renderSystemsHub()}${render3DViewer()}`;
    if (html.includes('<div class="note-box">')) html = html.replace('<div class="note-box">', `${addon}<div class="note-box">`);
    else html += addon;
    return html;
  };

  function set3DRotation(root, yaw, pitch) {
    const stack = root?.querySelector('[data-anat3d-stack]');
    if (!stack) return;
    stack.style.setProperty('--anat-yaw', `${yaw}deg`);
    stack.style.setProperty('--anat-pitch', `${pitch}deg`);
  }

  document.addEventListener('click', event => {
    const tab = event.target.closest('[data-anat-system]');
    if (tab) {
      const hub = tab.closest('.anat-systems-hub');
      if (!hub) return;
      hub.querySelectorAll('[data-anat-system]').forEach(button => {
        const active = button === tab;
        button.classList.toggle('active', active);
        button.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      const target = hub.querySelector('#anatSystemContent');
      if (target) target.innerHTML = renderSystemPanel(tab.dataset.anatSystem);
      return;
    }
    if (event.target.closest('[data-anat3d-reset]')) {
      const panel = event.target.closest('.anat3d-panel');
      const yaw = panel?.querySelector('[data-anat3d-yaw]');
      const pitch = panel?.querySelector('[data-anat3d-pitch]');
      if (yaw) yaw.value = -18;
      if (pitch) pitch.value = 4;
      set3DRotation(panel, -18, 4);
    }
  });

  document.addEventListener('input', event => {
    const panel = event.target.closest('.anat3d-panel');
    if (!panel) return;
    if (event.target.matches('[data-anat3d-yaw], [data-anat3d-pitch]')) {
      const yaw = Number(panel.querySelector('[data-anat3d-yaw]')?.value ?? -18);
      const pitch = Number(panel.querySelector('[data-anat3d-pitch]')?.value ?? 4);
      set3DRotation(panel, yaw, pitch);
    }
  });

  document.addEventListener('change', event => {
    const toggle = event.target.closest('[data-anat3d-toggle]');
    if (!toggle) return;
    const panel = toggle.closest('.anat3d-panel');
    const layer = panel?.querySelector(`[data-anat3d-layer="${toggle.dataset.anat3dToggle}"]`);
    if (layer) layer.classList.toggle('is-visible', toggle.checked);
  });

  document.addEventListener('pointerdown', event => {
    const stage = event.target.closest('[data-anat3d-stage]');
    if (!stage || event.pointerType === 'touch') return;
    stage.dataset.dragStartX = String(event.clientX);
    stage.dataset.dragStartY = String(event.clientY);
    stage.dataset.dragStartYaw = String(Number(stage.closest('.anat3d-panel')?.querySelector('[data-anat3d-yaw]')?.value ?? -18));
    stage.dataset.dragStartPitch = String(Number(stage.closest('.anat3d-panel')?.querySelector('[data-anat3d-pitch]')?.value ?? 4));
    stage.setPointerCapture?.(event.pointerId);
  });
  document.addEventListener('pointermove', event => {
    const stage = event.target.closest('[data-anat3d-stage]');
    if (!stage || !stage.hasPointerCapture?.(event.pointerId) || !stage.dataset.dragStartX) return;
    const panel = stage.closest('.anat3d-panel');
    const yaw = Math.max(-65, Math.min(65, Number(stage.dataset.dragStartYaw) + (event.clientX - Number(stage.dataset.dragStartX)) * .38));
    const pitch = Math.max(-25, Math.min(25, Number(stage.dataset.dragStartPitch) - (event.clientY - Number(stage.dataset.dragStartY)) * .22));
    const yawInput = panel?.querySelector('[data-anat3d-yaw]');
    const pitchInput = panel?.querySelector('[data-anat3d-pitch]');
    if (yawInput) yawInput.value = String(Math.round(yaw));
    if (pitchInput) pitchInput.value = String(Math.round(pitch));
    set3DRotation(panel, yaw, pitch);
  });
  document.addEventListener('pointerup', event => {
    const stage = event.target.closest('[data-anat3d-stage]');
    if (stage) delete stage.dataset.dragStartX;
  });

  document.documentElement.classList.add('aurion-anatomy-expanded');
})();
