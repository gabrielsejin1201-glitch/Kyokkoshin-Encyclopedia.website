/* AURION · Atlas anatómico-energético 3D real. Renderer WebGL local, sin dependencias externas. */
(() => {
  'use strict';
  const modelUrl = './assets/models/aurion-anatomia-energia.json';
  const glbUrl = './assets/models/aurion-anatomia-energia.glb';
  const GROUPS = [
    {id:'Anatomía exterior',label:'Volumen corporal'},
    {id:'Esqueleto',label:'Sistema óseo'},
    {id:'Músculos',label:'Sistema muscular'},
    {id:'Órganos',label:'Órganos internos'},
    {id:'Sistema nervioso',label:'Sistema nervioso'},
    {id:'Campo energético',label:'Campo energético conceptual'}
  ];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function render() {
    return `<div class="aurion-anatomy3d-page">
      <header class="a3d-page-head"><div><span class="a3d-kicker">ATLAS GENERALES · BIOESTRUCTURA</span><h1>Atlas anatómico-energético</h1><p>Un único modelo tridimensional integra estructuras corporales, anatomía interna y una capa energética conceptual. Cada conjunto se puede mostrar u ocultar por separado.</p></div><div class="a3d-head-stamp"><span>MODELO</span><b>3D</b><small>WEBGL · MALLAS</small></div></header>
      <section class="a3d-block a3d-view-block"><div class="a3d-block-head"><div><span class="a3d-index">01 / VISUALIZACIÓN</span><h2>Modelo volumétrico interactivo</h2><p>La escena utiliza mallas trianguladas reales, normales de superficie, iluminación y perspectiva. Arrastra para rotar y utiliza la rueda para acercar.</p></div><a class="a3d-download" href="${glbUrl}" download="AURION_Anatomia_Energia_3D.glb">Descargar modelo GLB ↧</a></div>
        <div class="a3d-view-layout"><div class="a3d-canvas-wrap"><canvas id="aurionAnatomyCanvas" aria-label="Modelo tridimensional anatómico y energético. Arrastra para rotar y usa la rueda para acercar." tabindex="0"></canvas><div class="a3d-canvas-hud"><span>XYZ · PERSPECTIVA REAL</span><span id="a3dLoadState">PREPARANDO MALLAS…</span></div><div class="a3d-canvas-corner a3d-corner-tl">AURION<br>ANATOMY CORE</div><div class="a3d-canvas-corner a3d-corner-br">ESCALA RELATIVA<br>MODELO EDUCATIVO</div></div>
          <aside class="a3d-controls"><div class="a3d-control-section"><span class="a3d-control-label">ÁNGULOS DE OBSERVACIÓN</span><div class="a3d-view-buttons"><button type="button" data-a3d-view="oblique">Oblicua 3D</button><button type="button" data-a3d-view="front">Frontal</button><button type="button" data-a3d-view="back">Posterior</button><button type="button" data-a3d-view="left">Lateral izq.</button><button type="button" data-a3d-view="right">Lateral der.</button><button type="button" data-a3d-view="top">Superior</button><button type="button" data-a3d-view="reset">Restablecer</button></div></div>
            <div class="a3d-control-section"><span class="a3d-control-label">CAPAS DEL MODELO</span><div class="a3d-layer-list">${GROUPS.map((g,i)=>`<label><input type="checkbox" data-a3d-layer="${esc(g.id)}" checked><span class="a3d-layer-mark a3d-layer-${i}"></span><span>${esc(g.label)}</span></label>`).join('')}</div><div class="a3d-layer-actions"><button type="button" data-a3d-layers="all">Mostrar todas</button><button type="button" data-a3d-layers="none">Ocultar todas</button></div></div>
            <div class="a3d-control-section a3d-zoom-section"><label for="a3dZoom">Profundidad / zoom <output id="a3dZoomOut">100%</output></label><input id="a3dZoom" type="range" min="55" max="170" value="100"></div>
            <div class="a3d-model-stats" id="a3dModelStats"><div><small>OBJETOS 3D</small><b>—</b></div><div><small>TRIÁNGULOS</small><b>—</b></div></div>
          </aside></div><p class="a3d-model-status" id="a3dModelStatus" role="status">Cargando el conjunto de mallas 3D…</p></section>
      <section class="a3d-info-grid">
        <article class="a3d-block"><span class="a3d-index">02 / ESTRUCTURA ANATÓMICA</span><h2>Arquitectura corporal</h2><div class="a3d-info-list"><div><b>Esqueleto</b><p>Craneo, mandíbula, columna, vértebras, costillas, clavículas, escápulas, pelvis y huesos principales de las extremidades.</p></div><div><b>Músculos</b><p>Volúmenes diferenciados de hombros, tórax, espalda, brazos, pared abdominal, cadera y extremidades inferiores.</p></div><div><b>Órganos</b><p>Encéfalo, pulmones, corazón, hígado, estómago, riñones, páncreas, bazo e intestinos, separados para su exploración.</p></div><div><b>Sistema nervioso</b><p>Representación simplificada del encéfalo, médula y trayectos periféricos principales.</p></div></div></article>
        <article class="a3d-block"><span class="a3d-index">03 / MODELO ENERGÉTICO</span><h2>Campo y rutas conceptuales</h2><p>El segundo conjunto se encuentra integrado en el mismo cuerpo tridimensional: núcleos, ramales, eje central y superficies envolventes. Se puede aislar con el control de capas.</p><div class="a3d-energy-specs"><div><span>01</span><b>Núcleos</b><small>Puntos volumétricos independientes</small></div><div><span>02</span><b>Trayectorias</b><small>Tubos 3D con grosor y profundidad</small></div><div><span>03</span><b>Campo envolvente</b><small>Superficies orbitales espaciales</small></div></div><p class="a3d-science-note">La capa energética es una visualización conceptual de AURION. No representa órganos, meridianos ni un campo fisiológico medido por la ciencia médica.</p></article>
      </section>
      <section class="a3d-block"><div class="a3d-block-head"><div><span class="a3d-index">04 / CRITERIO CIENTÍFICO</span><h2>Alcance y precisión del modelo</h2></div><span class="a3d-tag">REFERENCIA EDUCATIVA</span></div><div class="a3d-criteria-grid"><div><b>Geometría</b><p>Superficies tridimensionales compuestas por vértices, caras triangulares y normales; no son ilustraciones planas.</p></div><div><b>Escala</b><p>Proporciones relativas para exploración general. No debe utilizarse para mediciones anatómicas, diagnóstico ni planificación clínica.</p></div><div><b>Variación biológica</b><p>La anatomía real varía entre personas. El modelo representa una síntesis didáctica y no un escaneo de una persona concreta.</p></div><div><b>Revisión por etapas</b><p>La malla es una primera base educativa editable. Cada pieza es independiente y puede ampliarse por regiones en revisiones sucesivas.</p></div></div></section>
    </div>`;
  }

  const identity = () => new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
  function multiply(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
  function perspective(fov,aspect,near,far){const f=1/Math.tan(fov/2),nf=1/(near-far),o=new Float32Array(16);o[0]=f/aspect;o[5]=f;o[10]=(far+near)*nf;o[11]=-1;o[14]=2*far*near*nf;return o;}
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
  function lookAt(eye,center,up){const z=norm(sub(eye,center)),x=norm(cross(up,z)),y=cross(z,x),o=identity();o[0]=x[0];o[1]=y[0];o[2]=z[0];o[4]=x[1];o[5]=y[1];o[6]=z[1];o[8]=x[2];o[9]=y[2];o[10]=z[2];o[12]=-dot(x,eye);o[13]=-dot(y,eye);o[14]=-dot(z,eye);return o;}

  function shader(gl,type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const error=gl.getShaderInfoLog(s);gl.deleteShader(s);throw new Error(error||'No se pudo compilar el visor 3D.');}return s;}
  function makeProgram(gl){
    const vs=`attribute vec3 aPosition; attribute vec3 aNormal; uniform mat4 uView; uniform mat4 uProjection; varying vec3 vNormal; varying vec3 vPosition; void main(){vec4 p=uView*vec4(aPosition,1.0);vPosition=p.xyz;vNormal=normalize((uView*vec4(aNormal,0.0)).xyz);gl_Position=uProjection*p;}`;
    const fs=`precision mediump float; varying vec3 vNormal; varying vec3 vPosition; uniform vec3 uColor; uniform vec3 uEmissive; uniform float uOpacity; uniform float uPulse; void main(){vec3 n=normalize(vNormal);vec3 l1=normalize(vec3(-0.55,0.72,0.65));vec3 l2=normalize(vec3(0.65,0.25,-0.55));float d=max(dot(n,l1),0.0)*0.62+max(dot(n,l2),0.0)*0.24;vec3 eye=normalize(-vPosition);float rim=pow(1.0-max(dot(n,eye),0.0),2.0)*0.26;float spec=pow(max(dot(reflect(-l1,n),eye),0.0),22.0)*0.30;vec3 base=uColor*(0.18+d+rim)+vec3(spec);vec3 glow=uEmissive*(0.72+0.20*uPulse);gl_FragColor=vec4(clamp(base+glow,0.0,1.0),uOpacity);}`;
    const p=gl.createProgram();gl.attachShader(p,shader(gl,gl.VERTEX_SHADER,vs));gl.attachShader(p,shader(gl,gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p)||'No se pudo enlazar el visor 3D.');return p;
  }

  let activeViewer=null;
  function mount(){
    const canvas=document.getElementById('aurionAnatomyCanvas');if(!canvas||canvas.dataset.mounted==='1')return;canvas.dataset.mounted='1';
    if(activeViewer?.dispose)activeViewer.dispose();activeViewer=null;
    const status=document.getElementById('a3dModelStatus'),loadState=document.getElementById('a3dLoadState');
    const fail=message=>{if(status)status.textContent=`El visor 3D no pudo iniciarse: ${message}`;if(loadState)loadState.textContent='VISOR NO DISPONIBLE';};
    const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false});if(!gl){fail('este navegador no habilitó WebGL. El modelo GLB sigue disponible para abrirlo en un visor 3D compatible.');return;}
    let program;try{program=makeProgram(gl);}catch(e){fail(e.message);return;}
    const loc={pos:gl.getAttribLocation(program,'aPosition'),normal:gl.getAttribLocation(program,'aNormal'),view:gl.getUniformLocation(program,'uView'),projection:gl.getUniformLocation(program,'uProjection'),color:gl.getUniformLocation(program,'uColor'),emissive:gl.getUniformLocation(program,'uEmissive'),opacity:gl.getUniformLocation(program,'uOpacity'),pulse:gl.getUniformLocation(program,'uPulse')};
    let meshes=[],visible=new Set(GROUPS.map(g=>g.id)),yaw=-0.42,pitch=-0.08,distance=3.65,drag=null,frame=0,disposed=false,model=null;
    const resize=()=>{const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.7),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;draw();}};
    function draw(time=0){if(disposed||!model)return;if(!canvas.isConnected){disposed=true;stop();return;}resizeNoDraw();const w=canvas.width,h=canvas.height;if(!w||!h)return;gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0.018,0.020,0.024,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
      const cp=Math.cos(pitch),eye=[Math.sin(yaw)*cp*distance,0.91+Math.sin(pitch)*distance,Math.cos(yaw)*cp*distance];const view=lookAt(eye,[0,0.90,0],[0,1,0]);const projection=perspective(0.60,w/h,0.02,20);gl.uniformMatrix4fv(loc.view,false,view);gl.uniformMatrix4fv(loc.projection,false,projection);gl.uniform1f(loc.pulse,Math.sin(time*.0018)*.5+.5);
      const ordered=[...meshes.filter(m=>m.group!=='Anatomía exterior'&&m.group!=='Campo energético'),...meshes.filter(m=>m.group==='Anatomía exterior'),...meshes.filter(m=>m.group==='Campo energético')];
      for(const m of ordered){if(!visible.has(m.group))continue;const transparent=m.opacity<.98;if(transparent){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}else{gl.disable(gl.BLEND);gl.depthMask(true);}gl.bindBuffer(gl.ARRAY_BUFFER,m.vbo);gl.enableVertexAttribArray(loc.pos);gl.vertexAttribPointer(loc.pos,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.nbo);gl.enableVertexAttribArray(loc.normal);gl.vertexAttribPointer(loc.normal,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ibo);gl.uniform3fv(loc.color,m.color);gl.uniform3fv(loc.emissive,m.emissive);gl.uniform1f(loc.opacity,m.opacity);gl.drawElements(gl.TRIANGLES,m.count,m.indexType,0);}
      gl.depthMask(true);gl.disable(gl.BLEND);frame=requestAnimationFrame(draw);
    }
    function resizeNoDraw(){const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.7),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}}
    function stop(){if(frame)cancelAnimationFrame(frame);frame=0;}
    function onPointerDown(e){drag={x:e.clientX,y:e.clientY,yaw,pitch};canvas.setPointerCapture?.(e.pointerId);}
    function onPointerMove(e){if(!drag)return;yaw=drag.yaw+(e.clientX-drag.x)*.008;pitch=Math.max(-1.25,Math.min(1.25,drag.pitch+(e.clientY-drag.y)*.006));}
    function onPointerUp(){drag=null;}
    function onWheel(e){e.preventDefault();distance=Math.max(2.25,Math.min(6.3,distance+e.deltaY*.0035));const out=document.getElementById('a3dZoomOut'),slider=document.getElementById('a3dZoom');if(out)out.textContent=`${Math.round(3.65/distance*100)}%`;if(slider)slider.value=String(Math.max(55,Math.min(170,Math.round(3.65/distance*100))));}
    canvas.addEventListener('pointerdown',onPointerDown);canvas.addEventListener('pointermove',onPointerMove);canvas.addEventListener('pointerup',onPointerUp);canvas.addEventListener('pointercancel',onPointerUp);canvas.addEventListener('wheel',onWheel,{passive:false});
    const ro=window.ResizeObserver?new ResizeObserver(()=>resize()):null;ro?.observe(canvas);window.addEventListener('resize',resize);
    const setView=name=>{const a={oblique:[-.42,-.08,3.65],front:[0,-.05,3.8],back:[Math.PI,-.05,3.8],left:[-Math.PI/2,-.05,3.8],right:[Math.PI/2,-.05,3.8],top:[0,1.12,4.6],reset:[-.42,-.08,3.65]}[name]||[-.42,-.08,3.65];yaw=a[0];pitch=a[1];distance=a[2];};
    canvas.closest('.a3d-view-layout')?.addEventListener('click',e=>{const viewBtn=e.target.closest('[data-a3d-view]');if(viewBtn){setView(viewBtn.dataset.a3dView);const slider=document.getElementById('a3dZoom');if(slider)slider.value='100';const out=document.getElementById('a3dZoomOut');if(out)out.textContent='100%';}
      const layerBtn=e.target.closest('[data-a3d-layers]');if(layerBtn){visible=layerBtn.dataset.a3dLayers==='all'?new Set(GROUPS.map(g=>g.id)):new Set();canvas.closest('.a3d-view-layout').querySelectorAll('[data-a3d-layer]').forEach(i=>i.checked=visible.has(i.dataset.a3dLayer));}});
    canvas.closest('.a3d-view-layout')?.addEventListener('change',e=>{const item=e.target.closest('[data-a3d-layer]');if(item){item.checked?visible.add(item.dataset.a3dLayer):visible.delete(item.dataset.a3dLayer);}});
    const slider=document.getElementById('a3dZoom');slider?.addEventListener('input',()=>{distance=3.65*100/Number(slider.value);const out=document.getElementById('a3dZoomOut');if(out)out.textContent=`${slider.value}%`;});
    canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')yaw-=.12;else if(e.key==='ArrowRight')yaw+=.12;else if(e.key==='ArrowUp')pitch=Math.min(1.25,pitch+.10);else if(e.key==='ArrowDown')pitch=Math.max(-1.25,pitch-.10);else return;e.preventDefault();});
    fetch(modelUrl,{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error(`No se encontró el archivo de geometría (${r.status}).`);return r.json();}).then(data=>{
      if(!data||data.format!=='aurion-3d-mesh-v1'||!Array.isArray(data.meshes)||!data.meshes.length)throw new Error('El archivo de mallas tiene un formato no reconocido.');
      model=data;meshes=data.meshes.map(m=>{if(!m.vertices?.length||!m.normals?.length||!m.indices?.length)throw new Error(`Geometría incompleta: ${m.name||'pieza sin nombre'}.`);const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.vertices),gl.STATIC_DRAW);const nbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,nbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.normals),gl.STATIC_DRAW);const ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);const use32=m.vertices.length/3>65535;gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,use32?new Uint32Array(m.indices):new Uint16Array(m.indices),gl.STATIC_DRAW);return {name:m.name,group:m.group,vbo,nbo,ibo,count:m.indices.length,indexType:use32?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,color:new Float32Array(m.color),emissive:new Float32Array(m.emissive),opacity:Number(m.opacity??1)};});
      const stats=document.getElementById('a3dModelStats');if(stats)stats.innerHTML=`<div><small>OBJETOS 3D</small><b>${data.stats.objects.toLocaleString('es-CO')}</b></div><div><small>TRIÁNGULOS</small><b>${data.stats.triangles.toLocaleString('es-CO')}</b></div>`;
      const message=`${data.stats.objects} objetos independientes · ${data.stats.triangles.toLocaleString('es-CO')} triángulos · seis capas`;if(status)status.textContent=`Modelo cargado: ${message}.`;if(loadState)loadState.textContent='MALLAS 3D ACTIVAS';resize();draw();
    }).catch(error=>fail(error.message));
    const previous=activeViewer;activeViewer={dispose(){disposed=true;stop();ro?.disconnect();window.removeEventListener('resize',resize);canvas.removeEventListener('pointerdown',onPointerDown);canvas.removeEventListener('pointermove',onPointerMove);canvas.removeEventListener('pointerup',onPointerUp);canvas.removeEventListener('pointercancel',onPointerUp);canvas.removeEventListener('wheel',onWheel);meshes.forEach(m=>{gl.deleteBuffer(m.vbo);gl.deleteBuffer(m.nbo);gl.deleteBuffer(m.ibo);});gl.deleteProgram(program);},setView};
    if(previous?.dispose)previous.dispose();
  }

  function observe(){const host=document.getElementById('pageContainer');if(!host||host.dataset.a3dObserver)return;host.dataset.a3dObserver='1';const observer=new MutationObserver(()=>{if(document.getElementById('aurionAnatomyCanvas'))mount();});observer.observe(host,{childList:true,subtree:true});if(document.getElementById('aurionAnatomyCanvas'))mount();}
  window.AurionAnatomyEnergy3D={render,mount,modelUrl,glbUrl};
  if(window.ArchiveUniversal)window.ArchiveUniversal.renderBodyAtlas=render;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observe,{once:true});else observe();
  const waitForHost=()=>{if(document.getElementById('pageContainer'))observe();};window.addEventListener('load',waitForHost,{once:true});
})();
