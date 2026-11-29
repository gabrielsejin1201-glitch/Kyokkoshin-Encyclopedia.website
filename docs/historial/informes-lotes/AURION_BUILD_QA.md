# AURION V2.0.0 — Informe acumulado de QA de los Lotes 01–06

**Marca:** AURION — Archivo del Equilibrio  
**Universo narrativo:** Kyokkōshin  
**Build más reciente:** 2.0.0 · Estudio Avanzado · Lote 06 · 29 de noviembre de 2026  
**Alcance:** compilación local; no certificación de producción.

## 1. Historial de pruebas automatizadas

El número de pruebas fue creciendo por lote. La cifra vigente al cierre del Lote 04 es **88/88 aprobadas, 0 fallidas** con `node --test tests/*.test.js`. Los recuentos históricos de los lotes anteriores se mantienen en sus respectivos addendums.

La batería cubre estructura 10×10, corpus y estados de continuidad, preanálisis editorial, bloqueo de IA con presupuesto 0 COP, marca y PWA, recursos locales, módulos V2, importación/exportación, copias/restauración, cola condicionada a propietario, funciones del Estudio avanzado y motores puros.

Pruebas nuevas de motores:
- Parser matemático acotado, funciones, variables y rechazo de código arbitrario/división por cero.
- Parser CSV con comillas, separadores y saltos de línea; exportación con neutralización de celdas que podrían interpretarse como fórmulas.
- Búsqueda con frases, filtros, AND/OR y negación.
- Validación de relaciones y duplicados.
- Estadísticas de series y área aproximada por regla trapezoidal.
- Análisis de grado, nodos aislados y componentes del grafo.
- Validación de latitud/longitud y distinción de coordenadas vacías respecto de 0,0.
- Prevención de ciclos genealógicos y construcción de árboles.
- Cálculo de contraste de color.

## 2. Validaciones estáticas

- Todos los archivos JavaScript: `node --check` sin errores.
- CSS: cinco hojas procesadas mediante PostCSS sin errores.
- HTML: 35 IDs estáticos, sin duplicados; referencias locales verificadas.
- Manifest PWA: JSON válido e iconos locales presentes.
- Service Worker: caché renovada en cada lote; identificador vigente `aurion-archive-v200-lote04-20261129a`.
- Presupuesto IA: la Edge Function responde `AI_BUDGET_DISABLED` antes de invocar un proveedor; presupuesto predeterminado 0 COP.

## 3. Qué se amplió

- Editor avanzado con variantes extensa, breve, técnica y divulgativa; modos bloques, continuo y JSON estructurado; bloques insertables; guardado local, snapshots, revisiones, comparación, comentarios y tareas.
- Importador universal con vista previa, conservación de fuente y destinos para editor, investigación, atlas, civilizaciones y tablas. Formatos: TXT, Markdown, HTML saneado, JSON, CSV/TSV, DOCX, EPUB y PDF; medios de imagen/audio/vídeo se registran en la biblioteca IndexedDB. La extracción PDF requiere descargar PDF.js desde CDN; no incluye OCR para documentos escaneados.
- Centro de evidencia e investigación con fuentes, metodología, calidad/revisión, historial y exportación.
- Cartografía con capas, validación de coordenadas, vista de lista/mapa, vista 3D conceptual y exportación GeoJSON.
- Genealogías con validación de ciclos, árbol/forest y expedientes de cultura editables.
- Laboratorio con fórmulas y variables, muestreo de series, estadísticas, historial de corridas, repetición y comparación.
- Museo local con medios IndexedDB, miniaturas, metadatos/licencias, exposiciones con recursos seleccionados, rotación visual y narración de voz del navegador.
- Grafo semántico con relaciones tipadas, filtros, análisis de componentes/grado y archivo/restauración.
- Accesibilidad local con perfiles tipográficos, espaciado, contraste, movimiento, foco y subrayado; auditoría automática básica y exportación CSV/JSON.
- Exportación y restauración de respaldo cifrado AES-GCM con derivación PBKDF2.

## 4. Límites explícitos

- Atlas 3D: representación conceptual manipulable, no motor GIS/astronómico ni modelo científico a escala.
- Museo en la línea base del Lote 01: sala conceptual inicial. La ampliación vigente del Lote 02 añade una sala espacial con perspectiva CSS 3D y controles; no es motor WebGL/VR y no renderiza la malla interna de GLB/GLTF/STL/OBJ.
- Simuladores: calculadora y modelos/series reproducibles definidos por el usuario; no son simuladores científicos específicos ni producen canon.
- Búsqueda de imágenes: metadatos, nombre y texto disponible; no incluye reconocimiento visual/IA.
- IA semántica remota: bloqueada por presupuesto 0 COP. Preanálisis local no equivale a razonamiento de modelo.
- DOCX/EPUB: se extrae contenido textual; la conversión no garantiza preservar toda la maquetación compleja, campos, notas o elementos embebidos. PDF escaneados requieren OCR externo no incluido.

- La guía `GUIA_ESTUDIO_AVANZADO_AURION.md` forma parte del paquete y del precache del Service Worker.

## 5. Pruebas que siguen pendientes

- Navegación visual y flujos interactivos en Chrome/Edge del PC del propietario.
- Accesibilidad manual con teclado y lector de pantalla; auditoría WCAG completa.
- Rendimiento en equipos modestos, móviles y conexión lenta.
- Supabase real: migraciones, RLS, Storage, Realtime, MFA y sincronización simultánea entre dos dispositivos.
- Despliegue HTTPS/PWA instalada y prueba de actualización real del Service Worker.
- Restauración de backups en un segundo navegador/dispositivo.
- Empaquetado de escritorio Tauri; se mantiene como fase posterior.

## 6. Coste y privacidad

- OpenAI API: desactivada y bloqueada por código; 0 COP.
- No hay credenciales del propietario dentro del ZIP.
- Datos nuevos del Estudio avanzado se guardan localmente; medios en IndexedDB.
- Supabase no está conectado; las migraciones solo se incluyen como archivos.
- Hosting, dominio propio, tiendas y planes pagos están excluidos.

## 7. Conclusión

Los resultados de cada lote se registran en sus addendums. Al cierre del Lote 05, la compilación pasa **95/95 pruebas automatizadas** y las validaciones estáticas acumuladas indicadas. No se declara certificada para producción ni se afirma que servicios externos estén conectados.


## Actualización Lote 01 — 2026-11-28

Se amplió Centro de Investigación, Atlas universal y Civilizaciones y culturas. La batería actual ejecutada con `node --test tests/*.test.js` registra **58 pruebas aprobadas y 0 fallidas**. Se añadieron pruebas de afirmaciones/evidencias, jerarquía y cronología del Atlas, completitud y comparación civilizatoria. La prueba visual de navegador quedó sin certificar porque Chromium fue bloqueado por el entorno (`ERR_BLOCKED_BY_ADMINISTRATOR`); debe verificarse en el PC del propietario. Las llamadas pagadas de IA permanecen desactivadas con presupuesto 0 COP.


## Addendum Lote 02 — 2026-11-29

La compilación incorpora los siete modelos reproducibles del simulador, exportación de muestras CSV, filtros/huellas/metadatos/papelera de multimedia y una galería espacial CSS 3D por estaciones. La guía `GUIA_ESTUDIO_AVANZADO_AURION.md` describe el uso y los límites. Este addendum no declara verificado el renderizado de mallas 3D ni la interfaz en todos los navegadores; queda prueba visual local pendiente en el PC del propietario.

## QA de entrega — Lote 02 (29-11-2026)

- Pruebas automatizadas: **66/66 aprobadas** (`node --test tests/*.test.js`).
- Sintaxis JavaScript: 25 archivos comprobados con `node --check`, sin errores.
- Hojas CSS: 5 archivos procesados con PostCSS, sin errores de análisis.
- Service worker: 110 rutas locales comprobadas; ninguna ausente.
- HTML principal: 35 atributos ID comprobados; sin duplicados.
- Integridad visual en navegador real: pendiente de ejecución en el PC del propietario. El entorno de construcción bloqueó la apertura del navegador de prueba; no se declara una prueba visual aprobada.
- Límites del Lote 02: museo espacial mediante CSS 3D, no WebGL/VR; geometría de modelos no renderizada; exportación multimedia en JSON solo incluye metadatos, no binarios.

Consultar `LOTE_02_RESULTADOS.md` para el alcance detallado y los pendientes conocidos.


## Addendum Lote 03 — 2026-11-29

Se integran las nueve áreas restantes en tres suites (Producción editorial, Exploración del conocimiento y Gobierno y experiencia). Se amplían los simuladores a trece modelos/presets, los respaldos/archivo multimedia para incluir binarios locales cifrados y el museo con visor geométrico Canvas para OBJ/STL.

### QA de entrega — Lote 03 (29-11-2026)

- Pruebas automatizadas: **75/75 aprobadas** (`node --test tests/*.test.js`).
- JavaScript: 25 scripts comprobados con `node --check`, sin errores.
- CSS: cinco hojas analizadas con PostCSS, sin errores.
- HTML principal: 35 IDs, sin duplicados.
- Service worker: 112 recursos registrados; ninguna ruta está ausente.
- No se certifica la prueba visual en navegador real ni la restauración multi-dispositivo.
- Límites: visor geométrico Canvas para OBJ/STL, no WebGL/VR integral; búsqueda local textual, no vectorial/OCR; calidad editorial heurística; seguridad/MFA y nube dependen de Supabase configurado y probado.
- La IA externa permanece bloqueada con presupuesto 0 COP.

Consultar `LOTE_03_RESULTADOS.md` para alcance completo, matriz 3 × 3, límites y pendientes.


## Lote 04 · Capa de inteligencia

- Orquestador cliente sin secretos y con seis especialistas: `ai-orchestrator.js`.
- Edge Function protegida por JWT, propietario, host permitido, doble interruptor de gasto, reserva SQL y consentimiento.
- Migración `supabase/migrations/20261129_ai_usage_guardrails.sql` crea el registro de uso sin contenido de prompts ni respuestas.
- IA externa no activada ni probada contra proveedor; presupuesto de esta compilación: 0 COP.
- Revisar `AI_CONNECT_SETUP.md` antes de desplegar o activar.

### Resultado final Lote 04

- **88/88 pruebas automatizadas aprobadas** (`node --test tests/*.test.js`).
- **27 archivos JavaScript** pasan `node --check` (incluye scripts de prueba y archivos históricos).
- **5 hojas CSS** analizadas sin errores con PostCSS.
- HTML principal: **35 IDs**, sin duplicados.
- Service worker: **117 recursos**, sin referencias locales faltantes.
- `supabase/functions/editorial-assistant/index.ts` pasa una comprobación TypeScript local con stubs de entorno Deno/Supabase; no se desplegó ni probó en el entorno real.
- La interfaz de consola genera su HTML en una prueba aislada, pero no se completó la prueba visual de navegador en esta sesión.


## Addendum Lote 05 — 2026-11-29

- Forja 3D WebGL local para OBJ/STL, con normalización, rotación, zoom, aristas y límite de 180.000 triángulos.
- Buscador local enriquecido con puntuación ponderada, filtros `type/status/book/tag`, frases exactas y expansión léxica.
- OCR opcional mediante Tesseract.js: carga únicamente bajo acción expresa; reconocimiento local en navegador tras descarga del motor/modelo español.
- Panel de diagnóstico local con estructura, IDs, capacidades de navegador, estado Supabase y aviso de presupuesto IA 0 COP.
- **95/95 pruebas automatizadas aprobadas** (`node --test tests/*.test.js`).
- **29 scripts JavaScript** (21 de aplicación y 8 de prueba) pasan `node --check`.
- **6 hojas CSS** analizadas con PostCSS, sin errores.
- HTML principal: **35 IDs**, sin duplicados.
- Service Worker: **123 recursos**, sin rutas locales faltantes.
- La interacción WebGL/OCR y la integración real de backend quedan pendientes de prueba en el PC del propietario.


## Cierre del Lote 06

- Suite acumulada: **102/102 aprobadas, 0 fallidas**.
- Nuevos módulos: Atlas de estructuras, Laboratorio energético avanzado y Reconstrucción de enfrentamientos.
- Pruebas específicas: validación de coordenadas/nodos, enlaces, proyección espacial, métricas, fases, fuentes y orden secuencial.
- Service Worker actualizado a `aurion-archive-v200-lote06-20261129a`.
- La interacción visual, almacenamiento real en navegador objetivo, OCR/WebGL en el equipo del propietario y los servicios remotos continúan pendientes de verificación manual.


## Cierre del Lote 07
- Suite acumulada: **109/109 aprobadas, 0 fallidas**.
- Módulos nuevos: Genealogía y matriz de relaciones, Energy Protocol ampliado y Academia del Archivo.
- Pruebas añadidas para relaciones tipificadas y procedencia, retos, tutoriales y recursos.
- La verificación visual en el equipo del propietario y la accesibilidad manual siguen pendientes.


## Actualización Lote 08

Se integraron tres espacios nuevos y se ejecutó la batería automatizada del lote. No se certifica todavía la prueba de navegador en el PC del propietario, la reproducción de audio en dispositivos físicos, ni el despliegue/funcionamiento de Supabase en producción. Ver `LOTE_08_QA.md`.
