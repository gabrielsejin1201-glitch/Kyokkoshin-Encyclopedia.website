const CACHE = 'aurion-archive-v30-core-integrated-atlas-center-20261130-r3';
const CACHE_PREFIX = 'aurion-archive-';
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./v2-modules.css",
  "./aurion-advanced.css",
  "./aurion-lote05.css",
  "./aurion-lote06.css",
  "./aurion-lote07.css",
  "./aurion-lote08.css",
  "./aurion-responsive-fix.css",
  "./aurion-compact-layout.css",
  "./aurion-gallery-admin.css",
  "./aurion-atlas-center.css",
  "./aurion-3d-model.css",
  "./aurion-core.css",
  "./aurion-v275.css",
  "./archive-knowledge-v2.css",
  "./editorial-assistant.css",
  "./data.js",
  "./editorial.js",
  "./app.js",
  "./aurion-atlas-center.js",
  "./aurion-3d-model.js",
  "./universal-editor.js",
  "./development-core.js",
  "./asset-manager.js",
  "./media-backup.js",
  "./aurion-public-supabase.js",
  "./supabase-bridge.js",
  "./image-viewer.js",
  "./canon-context-v2.js",
  "./assistant-core.js",
  "./ai-orchestrator.js",
  "./editorial-assistant.js",
  "./v2-modules.js",
  "./aurion-engines.js",
  "./aurion-advanced.js",
  "./aurion-lote05.js",
  "./aurion-lote06.js",
  "./aurion-lote07.js",
  "./aurion-lote08.js",
  "./aurion-v275.js",
  "./archive-knowledge-v2.js",
  "./manifest.webmanifest",
  "./assets/models/aurion-anatomia-energia.json",
  "./assets/models/aurion-anatomia-energia.glb",
  "./assets/aurion-logo-symbol.svg",
  "./assets/aurion-wordmark.svg",
  "./assets/aurion-icon-192.png",
  "./assets/aurion-icon-512.png",
  "./README.md",
  "./POLITICA_COSTE_CERO_AURION.md",
  "./PENDIENTES.md",
  "./VERSION.txt",
  "./AURION_V3.0_CAMBIOS.md",
  "./AURION_V3.0_QA.md",
  "./AI_CONNECT_SETUP.md",
  "./supabase/migrations/20261129_ai_usage_guardrails.sql",
  "./supabase/migration_v3_ai_guardrails.sql",
  "./SUPABASE_SETUP.md",
  "./GUIA_EDITOR_UNIVERSAL.md",
  "./GUIA_ADMINISTRADOR_V2.5V.md",
  "./ACTUALIZACION_V2.5V_ORGANIZACION.md",
  "./GUIA_AURION.md",
  "./supabase/schema.sql",
  "./supabase/migration_universal_editor.sql",
  "./supabase/migration_single_owner_public_read.sql",
  "./supabase/migration_v2_registry_realtime.sql",
  "./supabase/migration_v2_complete_ledger.sql",
  "./supabase/functions/editorial-assistant/index.ts",
  "./assets/cosmic-origin.svg",
  "./assets/custom/README.md",
  "./assets/domain.svg",
  "./assets/energy.svg",
  "./assets/fragment.svg",
  "./assets/images/archive-gallery/01-portal-engranajes-relampagos.webp",
  "./assets/images/archive-gallery/02-fracturas-galacticas.webp",
  "./assets/images/archive-gallery/03-orbes-runas-celestiales.webp",
  "./assets/images/archive-gallery/04-figura-vortice-cosmico.webp",
  "./assets/images/archive-gallery/05-portal-equinoccio.webp",
  "./assets/images/archive-gallery/06-batalla-energetica-cosmos.webp",
  "./assets/images/archive-gallery/07-figura-portal-energetico.webp",
  "./assets/images/archive-gallery/08-sigilos-portales.webp",
  "./assets/images/archive-gallery/09-ritual-vacio-electrico.webp",
  "./assets/images/archive-gallery/10-vortice-anillos-engranajes.webp",
  "./assets/images/archive-gallery/11-templo-astral.webp",
  "./assets/images/archive-gallery/12-deidad-celestial-oro-luz.webp",
  "./assets/images/archive-gallery/13-deidad-celestial-trono.webp",
  "./assets/images/archive-gallery/14-deidad-celestial-sin-nombre.webp",
  "./assets/images/archive-gallery/15-deidad-reino-celestial.webp",
  "./assets/images/archive-gallery/gallery-manifest.json",
  "./assets/images/arsenal/01-espada.webp",
  "./assets/images/arsenal/02-escudo.webp",
  "./assets/images/arsenal/03-martillo.webp",
  "./assets/images/arsenal/04-lanza.webp",
  "./assets/images/arsenal/05-deadeye.webp",
  "./assets/images/arsenal/06-dagas.webp",
  "./assets/images/arsenal/07-guadana.webp",
  "./assets/images/arsenal/08-cadenas.webp",
  "./assets/images/characters/01_Kyokkoshin.webp",
  "./assets/images/characters/02_Dream_Catcher.webp",
  "./assets/images/characters/03_Kinko_no_Saiyaku.webp",
  "./assets/images/characters/04_Kirey_Tenka.webp",
  "./assets/images/characters/05_Exotic_Bat.webp",
  "./assets/images/characters/06_Sol.webp",
  "./assets/images/characters/07_Astraios.webp",
  "./assets/images/characters/08_Oblivion.webp",
  "./assets/images/user-art/deidad-cosmica.webp",
  "./assets/images/user-art/kyokkoshin-vagabundo.webp",
  "./assets/images/user-art/paisaje-montanas.webp",
  "./assets/images/user-art/portal-cosmico.webp",
  "./assets/images/weapons/cadenas.jpg",
  "./assets/images/weapons/dagas.jpg",
  "./assets/images/weapons/deadeye.jpg",
  "./assets/images/weapons/escudo.jpg",
  "./assets/images/weapons/espada.jpg",
  "./assets/images/weapons/guadana.jpg",
  "./assets/images/weapons/lanza.jpg",
  "./assets/images/weapons/martillo.jpg",
  "./assets/kinko.svg",
  "./assets/sigil.svg",
  "./AURION_V2.5V_CAMBIOS.md",
  "./AURION_V2.5V_QA.md",
  "./AURION_V2.5V_PENDIENTES.md",
  "./MATRIZ_100_REQUISITOS_RECONSTRUIDA.md",
  "./iniciar-local.bat"
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    const results = await Promise.allSettled(ASSETS.map(url => cache.add(url)));
    const failed = results.filter(x => x.status === 'rejected').length;
    if (failed) console.warn(`V3.0.1 cache: ${failed} recursos no pudieron precargarse.`);
  }));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Navegaciones: busca una versión reciente en red y conserva index.html como fallback offline.
    if (request.mode === 'navigate') {
      try {
        const response = await fetch(request);
        if (response && response.status === 200) {
          const copy = response.clone();
          await cache.put(request, copy).catch(() => {});
          await cache.put('./index.html', response.clone()).catch(() => {});
        }
        return response;
      } catch {
        return await cache.match(request) || await cache.match('./index.html') || new Response('AURION no está disponible sin conexión. Conéctate una vez para cargar el archivo.', {status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    }
    // JS/CSS: red primero para impedir que una caché antigua vuelva a servir una versión rota.
    const codeResource = request.destination === 'script' || request.destination === 'style' || /\.(?:js|css)(?:\?|$)/i.test(url.pathname + url.search);
    if (codeResource) {
      try {
        const response = await fetch(request, {cache:'no-store'});
        if (response && response.status === 200 && response.type !== 'opaque') await cache.put(request, response.clone()).catch(() => {});
        return response;
      } catch {
        return await cache.match(request) || new Response('Código no disponible sin conexión.', {status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    }
    // Otros recursos: cache-first para conservar medios y modelos 3D sin conexión.
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.status === 200 && response.type !== 'opaque') await cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch {
      return new Response('Recurso no disponible sin conexión.', {status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
  })());
});
