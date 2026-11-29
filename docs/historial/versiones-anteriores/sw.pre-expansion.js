const CACHE = 'aurion-archive-v200-advanced-20261128b';
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./v2-modules.css",
  "./aurion-advanced.css",
  "./archive-knowledge-v2.css",
  "./editorial-assistant.css",
  "./data.js",
  "./editorial.js",
  "./app.js",
  "./universal-editor.js",
  "./development-core.js",
  "./asset-manager.js",
  "./supabase-bridge.js",
  "./image-viewer.js",
  "./canon-context-v2.js",
  "./assistant-core.js",
  "./editorial-assistant.js",
  "./v2-modules.js",
  "./aurion-engines.js",
  "./aurion-advanced.js",
  "./archive-knowledge-v2.js",
  "./manifest.webmanifest",
  "./assets/aurion-logo-symbol.svg",
  "./assets/aurion-wordmark.svg",
  "./assets/aurion-icon-192.png",
  "./assets/aurion-icon-512.png",
  "./README.md",
  "./GUIA_INICIO_AURION.md",
  "./POLITICA_COSTE_CERO_AURION.md",
  "./AURION_BUILD_QA.md",
  "./docs/DOCUMENTO_MAESTRO_FINAL_AURION_ARCHIVO_DEL_EQUILIBRIO_V2.0.md",
  "./docs/DOCUMENTO_MAESTRO_FINAL_AURION_ARCHIVO_DEL_EQUILIBRIO_V2.0.docx",
  "./VERSION.txt",
  "./V2.0_RELEASE.md",
  "./V2.0_ESTADO_COMPLETO.md",
  "./MATRIZ_100_REQUISITOS_RECONSTRUIDA_V2.0.md",
  "./V2.0_FINAL_QA.md",
  "./REGISTRO_REQUISITOS_ANTERIORES.md",
  "./EXPANSION_CANON_PROPUESTA_V2.0.md",
  "./SUPABASE_SETUP.md",
  "./GUIA_EDITOR_UNIVERSAL.md",
  "./GUIA_DEVELOPMENT_CORE_V1.0.md",
  "./CAMBIOS_EDITOR_UNIVERSAL_V1.0.md",
  "./EXPANSION_CANON_PROPUESTA_V1.0.md",
  "./VERIFICACION_QA_V1.0.md",
  "./PENDIENTES.md",
  "./V2.0_PROTOTIPO_01_QA.md",
  "./GUIA_INICIO_V2.0_PROTOTIPO_01.md",
  "./REGISTRO_DESARROLLO_V2.0.md",
  "./NOTAS_ENTREGA_V1.1.md",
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
  "./assets/sigil.svg"
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    const results = await Promise.allSettled(ASSETS.map(url => cache.add(url)));
    const failed = results.filter(x => x.status === 'rejected').length;
    if (failed) console.warn(`V2.0 cache: ${failed} recursos no pudieron precargarse.`);
  }));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && response.status === 200) { const copy=response.clone(); caches.open(CACHE).then(cache=>cache.put(request,copy)); }
    return response;
  }).catch(() => caches.match('./index.html'))));
});
