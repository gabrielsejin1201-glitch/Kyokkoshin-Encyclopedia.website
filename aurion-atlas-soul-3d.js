/* AURION · Integración 3D de Esencia del alma y Control de energía · V1.1 */
(() => {
  'use strict';
  const SELECTOR = '.aurion-anatomy3d-page .aal-soul-panel';
  let active = null;

  const markup = `
    <div class="aal3d-experience">
      <div class="aal3d-stage">
        <canvas data-aal3d-canvas aria-label="Núcleo de energía ficticio en 3D. Arrastra para rotar y usa la rueda para acercar." tabindex="0"></canvas>
        <div class="aal3d-hud"><span>AURION · SOUL CORE / 3D</span><span data-aal3d-status>EN ESPERA</span></div>
        <div class="aal3d-reticle" aria-hidden="true"></div>
        <div class="aal3d-stage-foot"><span>ESENCIA · NÚCLEO · FLUJO</span><span>MODELO CONCEPTUAL</span></div>
      </div>
      <aside class="aal3d-console">
        <span class="aal-kicker">CONSOLA DE EXPLORACIÓN</span>
        <h3>Control de energía</h3>
        <p>Activa el núcleo y ajusta sus parámetros visuales. La energía representada pertenece exclusivamente al sistema ficticio de AURION.</p>
        <label class="aal3d-slider"><span>Intensidad <output data-aal3d-intensity-out>68%</output></span><input type="range" min="10" max="100" value="68" data-aal3d-intensity></label>
        <label class="aal3d-slider"><span>Velocidad del flujo <output data-aal3d-speed-out>52%</output></span><input type="range" min="0" max="100" value="52" data-aal3d-speed></label>
        <div class="aal3d-actions">
          <button type="button" data-aal3d-start>Inicializar núcleo 3D</button>
          <button type="button" data-aal3d-pause disabled>Pausar flujo</button>
          <button type="button" data-aal3d-reset>Restablecer</button>
        </div>
        <div class="aal3d-telemetry"><div><small>ESTADO</small><b data-aal3d-mode>Desconectado</b></div><div><small>RENDER</small><b>WebGL · Three.js</b></div></div>
      </aside>
    </div>
    <div class="aal3d-concepts">
      <article><b>Esencia del alma</b><p>Identidad conceptual del individuo dentro del universo narrativo; no corresponde a una estructura anatómica observable.</p></article>
      <article><b>Núcleo energético</b><p>Centro simbólico que organiza la representación visual de la energía ficticia.</p></article>
      <article><b>Flujo de energía</b><p>Trayectorias luminosas y pulsos animados que representan la distribución energética del modelo.</p></article>
    </div>`;

  async function loadEngine() {
    const [THREE, orbit] = await Promise.all([
      import('three'),
      import('three/addons/controls/OrbitControls.js')
    ]);
    return { THREE, OrbitControls: orbit.OrbitControls };
  }

  function dispose() {
    if (!active) return;
    const s = active;
    active = null;
    s.dead = true;
    cancelAnimationFrame(s.frame);
    s.observer?.disconnect();
    s.controls.dispose();
    s.scene.traverse(o => {
      o.geometry?.dispose?.();
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.filter(Boolean).forEach(m => m.dispose?.());
    });
    s.renderer.dispose();
  }

  async function initialize(panel) {
    if (active?.panel === panel) return;
    if (active) dispose();
    const canvas = panel.querySelector('[data-aal3d-canvas]');
    const status = panel.querySelector('[data-aal3d-status]');
    const mode = panel.querySelector('[data-aal3d-mode]');
    status.textContent = 'INICIALIZANDO MOTOR…';
    try {
      const { THREE, OrbitControls } = await loadEngine();
      if (!panel.isConnected) return;
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.35));
      renderer.setClearColor(0x050912, 1);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x050912);
      scene.fog = new THREE.FogExp2(0x050912, 0.045);
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0.9, 7.2);

      scene.add(new THREE.HemisphereLight(0xdcecff, 0x101827, 1.7));
      const key = new THREE.PointLight(0xd9eaff, 110, 18);
      key.position.set(3, 4, 4); scene.add(key);
      const rim = new THREE.PointLight(0x78b9ff, 85, 16);
      rim.position.set(-4, -1, -3); scene.add(rim);
      const gold = new THREE.PointLight(0xe5ca8a, 28, 10);
      gold.position.set(0, -3, 2); scene.add(gold);

      const coreGroup = new THREE.Group();
      scene.add(coreGroup);
      const shell = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.78, 5),
        new THREE.MeshPhysicalMaterial({
          color: 0xb9d8f5, metalness: 0.24, roughness: 0.2,
          transmission: 0.12, thickness: 0.9,
          emissive: 0x4d91d4, emissiveIntensity: 1.45,
          clearcoat: 1, clearcoatRoughness: 0.16
        })
      );
      coreGroup.add(shell);
      const inner = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.42, 4),
        new THREE.MeshBasicMaterial({ color: 0xf4f8ff })
      );
      coreGroup.add(inner);

      const rings = [];
      [1.15, 1.48, 1.82].forEach((radius, i) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(radius, 0.012 + i * 0.003, 10, 160),
          new THREE.MeshStandardMaterial({
            color: i === 1 ? 0xe1c78c : 0x8dbfff,
            emissive: i === 1 ? 0x8b6f36 : 0x315f9c,
            emissiveIntensity: 1.1, metalness: 0.6, roughness: 0.26,
            transparent: true, opacity: 0.72
          })
        );
        ring.rotation.set(0.55 + i * 0.48, 0.25 + i * 0.62, 0.2 + i * 0.4);
        scene.add(ring); rings.push(ring);
      });

      const streams = [];
      for (let i = 0; i < 7; i++) {
        const a = i * Math.PI * 2 / 7;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0),
          new THREE.Vector3(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.35 * Math.sin(a * 2)),
          new THREE.Vector3(Math.cos(a + 0.35) * 2.15, Math.sin(a + 0.35) * 2.15, 0.48 * Math.cos(a))
        ]);
        scene.add(new THREE.Mesh(
          new THREE.TubeGeometry(curve, 52, 0.012, 8, false),
          new THREE.MeshBasicMaterial({ color: 0x8fc6ff, transparent: true, opacity: 0.5 })
        ));
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.052, 16, 12),
          new THREE.MeshBasicMaterial({ color: 0xf0dfb4 })
        );
        scene.add(bead);
        streams.push({ curve, bead, offset: i / 7 });
      }

      const starPositions = [];
      for (let i = 0; i < 420; i++) {
        const u = Math.random() * Math.PI * 2;
        const v = Math.acos(2 * Math.random() - 1);
        const r = 2.5 + Math.random() * 2.2;
        starPositions.push(r * Math.sin(v) * Math.cos(u), r * Math.cos(v), r * Math.sin(v) * Math.sin(u));
      }
      const starGeometry = new THREE.BufferGeometry();
      starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
      scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({
        color: 0x91a9c7, size: 0.018, transparent: true, opacity: 0.68
      })));

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.minDistance = 3.1;
      controls.maxDistance = 12;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.45;

      const state = {
        panel, renderer, scene, camera, controls, shell, inner, rings, streams,
        frame: 0, dead: false, paused: false, intensity: 0.68, speed: 0.52, observer: null
      };
      active = state;
      const resize = () => {
        if (!panel.isConnected) return;
        const r = canvas.getBoundingClientRect();
        if (!r.width || !r.height) return;
        renderer.setSize(r.width, r.height, false);
        camera.aspect = r.width / r.height;
        camera.updateProjectionMatrix();
      };
      state.observer = window.ResizeObserver ? new ResizeObserver(resize) : null;
      state.observer?.observe(canvas);
      resize();

      const animate = time => {
        if (state.dead) return;
        if (!panel.isConnected) { dispose(); return; }
        state.frame = requestAnimationFrame(animate);
        if (!state.paused) {
          const pulse = 0.88 + Math.sin(time * 0.0018) * 0.12;
          shell.material.emissiveIntensity = state.intensity * 2.1 * pulse;
          coreGroup.rotation.y += 0.0015 * (0.2 + state.speed);
          coreGroup.rotation.x += 0.0006;
          inner.scale.setScalar(0.9 + 0.12 * Math.sin(time * 0.002));
          rings.forEach((ring, i) => {
            ring.rotation.x += 0.00055 * (i + 1) * state.speed;
            ring.rotation.z += 0.00042 * (i + 1) * state.speed;
            ring.material.opacity = 0.28 + state.intensity * 0.55;
          });
          streams.forEach(stream => {
            const t = (time * 0.00012 * state.speed + stream.offset) % 1;
            stream.bead.position.copy(stream.curve.getPointAt(t));
          });
        }
        controls.update();
        renderer.render(scene, camera);
      };
      state.frame = requestAnimationFrame(animate);
      status.textContent = 'NÚCLEO ACTIVO · 3D';
      mode.textContent = 'Operativo';
      panel.querySelector('[data-aal3d-pause]').disabled = false;
      syncControls(panel);
    } catch (error) {
      status.textContent = 'MOTOR 3D NO DISPONIBLE';
      mode.textContent = 'Error';
      console.error('[AURION Soul Core]', error);
    }
  }

  function syncControls(panel) {
    const intensity = panel.querySelector('[data-aal3d-intensity]');
    const speed = panel.querySelector('[data-aal3d-speed]');
    panel.querySelector('[data-aal3d-intensity-out]').textContent = `${intensity.value}%`;
    panel.querySelector('[data-aal3d-speed-out]').textContent = `${speed.value}%`;
    if (active?.panel === panel) {
      active.intensity = Number(intensity.value) / 100;
      active.speed = Number(speed.value) / 100;
      active.controls.autoRotate = active.speed > 0;
    }
  }

  function enhance(panel) {
    if (panel.dataset.aal3dEnhanced === '1') return;
    const oldDiagram = panel.querySelector('.aal-soul-diagram');
    const oldCards = panel.querySelector('.aal-concept-grid');
    if (!oldDiagram || !oldCards) return;
    oldDiagram.outerHTML = markup;
    oldCards.remove();
    panel.dataset.aal3dEnhanced = '1';
    panel.querySelector('[data-aal3d-start]').addEventListener('click', () => initialize(panel));
    panel.querySelector('[data-aal3d-intensity]').addEventListener('input', () => syncControls(panel));
    panel.querySelector('[data-aal3d-speed]').addEventListener('input', () => syncControls(panel));
    panel.querySelector('[data-aal3d-pause]').addEventListener('click', event => {
      if (!active || active.panel !== panel) return;
      active.paused = !active.paused;
      event.currentTarget.textContent = active.paused ? 'Reanudar flujo' : 'Pausar flujo';
    });
    panel.querySelector('[data-aal3d-reset]').addEventListener('click', () => {
      if (active?.panel === panel) {
        active.camera.position.set(0, 0.9, 7.2);
        active.controls.target.set(0, 0, 0);
        active.controls.update();
      }
      panel.querySelector('[data-aal3d-intensity]').value = '68';
      panel.querySelector('[data-aal3d-speed]').value = '52';
      syncControls(panel);
    });
  }

  function scan() {
    document.querySelectorAll(SELECTOR).forEach(enhance);
  }
  const observer = new MutationObserver(scan);
  const host = document.getElementById('pageContainer') || document.body;
  observer.observe(host, { childList: true, subtree: true });
  scan();
  window.addEventListener('pagehide', dispose, { once: true });
})();
