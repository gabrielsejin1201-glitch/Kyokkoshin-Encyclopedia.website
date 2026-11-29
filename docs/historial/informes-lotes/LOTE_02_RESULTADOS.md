# AURION — Resultados del Lote 02

**Build:** V2.0.0 · Lote 02 · 2026-11-29a  
**Base:** `AURION_Archivo_del_Equilibrio_V2.0.0_LOTE_01.zip`  
**Alcance:** simuladores científicos, biblioteca multimedia y museo virtual 3D.

## 1. Simuladores científicos

- Catálogo inicial de siete modelos: manual, lineal, armónico, exponencial, logístico, proyectil ideal y enfriamiento.
- Parámetros configurables, intervalos, número de muestras y unidades.
- Cálculo reproducible con el analizador matemático seguro existente; no se usa `eval` ni se ejecuta código introducido por el usuario.
- Validación de muestras y dominios; se rechazan simulaciones que no generan el conjunto válido completo.
- Historial de ejecuciones, repetición, comparación de curvas y resumen estadístico.
- Exportación de experimentos a JSON y series a CSV.

Los modelos son herramientas educativas idealizadas, no sustituyen mediciones ni simulaciones especializadas. Sus supuestos y límites se presentan en la interfaz.

## 2. Biblioteca multimedia

- Biblioteca con filtros de búsqueda, categoría y estado de derechos declarados.
- Fichas con autoría, año, categoría, licencia, procedencia, texto alternativo, descripción, etiquetas y notas de derechos.
- Detección de archivos duplicados mediante huella SHA-256, además de validación de tipo y límite de tamaño por archivo.
- Vista previa local para imágenes, audio y video. Los modelos 3D y documentos quedan catalogados.
- Papelera recuperable y opción de purga explícita.
- Exportación JSON del catálogo y sus metadatos.

La exportación JSON no contiene los archivos binarios. Los archivos locales se guardan en IndexedDB del navegador/dispositivo. La etiqueta de licencia es una declaración para revisión editorial: no certifica por sí sola que el usuario posea derechos. Los derechos desconocidos deben revisarse antes de publicar o redistribuir.

## 3. Museo virtual 3D

- Constructor de exposiciones con estado, tema visual, narración y estaciones ordenadas.
- Asociación de recursos multimedia a estaciones y fichas descriptivas de los objetos.
- Sala espacial con suelo, techo, paredes, portales y HUD; rotación con ratón o teclado, zoom y reinicio de vista.
- Navegación entre estaciones y narración mediante las funciones de voz disponibles en el navegador.
- Controles accesibles y avisos que explican los límites del visor.

**Alcance técnico:** la sala utiliza transformaciones CSS 3D. No es un motor WebGL ni una experiencia VR. Los archivos GLB/GLTF/OBJ/STL/USDZ/FBX pueden registrarse en la biblioteca, pero su geometría no se interpreta ni se dibuja como malla 3D en este lote.

## Compatibilidad y preservación

- Se parte del ZIP del Lote 01 aportado en esta conversación.
- Se conservaron los diez libros, cien capítulos y los datos/canon existentes; no se añadió lore nuevo ni se convirtió ninguna propuesta en canon.
- El estado local anterior continúa siendo compatible con el campo nuevo de papelera multimedia, que se inicializa sin borrar registros previos.
- La operación es local. No activa Supabase ni servicios externos. Las llamadas facturables de IA siguen bloqueadas y el presupuesto permanece en **0 COP**.
- Se renueva la caché del service worker para el build Lote 02.

## Pruebas y verificación

Las pruebas automatizadas cubren el catálogo y los límites de simulación, la huella y los controles de biblioteca, la papelera, la sala espacial, la persistencia y los recursos de la aplicación. Resultado final: **66/66 pruebas automatizadas aprobadas** (`node --test tests/*.test.js`). Además, 25 archivos JavaScript pasaron `node --check`, 5 hojas CSS pasaron el análisis PostCSS y las 110 rutas locales del service worker existen; el HTML principal tiene 35 IDs sin duplicados.

La inspección visual completa en el PC del usuario sigue pendiente: el entorno de construcción no consiguió abrir el navegador de prueba por una restricción de administrador. Por tanto, no se declara aprobada una prueba visual multiplataforma.

## Pendientes conocidos

1. Renderizado real de mallas 3D y visor WebGL/VR.
2. Exportación/paquete de binarios multimedia, no solo de metadatos.
3. Revisión humana de licencias, atribución y derechos de cada recurso.
4. Prueba visual e interacción final en el navegador del PC del usuario.
5. Los siguientes lotes de AURION: editor/importador/herramientas editoriales; buscador/grafo/cronologías; administración/seguridad/respaldos; personalización/accesibilidad/centro de desarrollo.
