# Registro de desarrollo · Archivo del Equilibrio V2.0

**Versión del producto:** 2.0.0  
**Build:** Full Local Build · **Fecha:** 28 de noviembre de 2026

## Base preservada

- Aplicación anterior, navegación, lector, temas, ventanas, barra de tareas, biblioteca, visor, audio, editor universal y Development Core.
- Diez libros, cien capítulos y sus identificadores.
- Registros narrativos, técnicas, arsenal, cronología, cosmología y referencias históricas disponibles.
- Preferencias locales y mecanismos de backup heredados.

## Módulos V2 incorporados

1. **Centro de investigación:** proyectos, expedientes, preguntas, hipótesis, experimentos, fuentes y resultados.
2. **Atlas universal:** elementos cosmológicos, lugares, cuerpos, especies, ecosistemas, culturas, tecnología, arquitectura y fenómenos.
3. **Civilizaciones y culturas:** perfiles de sociedad, lengua, linaje, ciudad, gobierno, economía, artes y comparación de hasta cuatro registros.
4. **Simuladores científicos:** calculadora matemática acotada, controles de escenarios y simulaciones exploratorias; no convierten resultados en canon.
5. **Museo virtual:** galería de ocho personajes y colección de ilustraciones de referencia.
6. **Administración y diagnóstico:** departamentos, perfiles, almacenamiento, conexión, exportación y mantenimiento.

## Centros de conocimiento e infraestructura editorial

- Explorador integral con índice transversal sobre libros, capítulos, personajes, habilidades, cronología, continuidad, expedientes, fuentes y relaciones.
- Libro de relaciones y procedencia: vínculos dirigidos por IDs, evidencia, fuentes, historial, publicación explícita y recuperación.
- Arquitectura de datos: registros flexibles, campos personalizados, aliases, snapshots, importación/exportación y papelera.
- Academia del Archivo con diez lecciones y progreso local.
- Grafo actualizado para resolver nodos dinámicos, evitando enlaces basados en índices fijos.
- Backups V2 que incorporan expedientes, fuentes, relaciones, borradores y datos del workspace.
- Exportación editorial de capítulos y libros a Markdown, TXT, HTML e impresión del navegador.

## Asistente editorial y conocimiento del canon

- Modos Editorial, Enciclopedia e Investigación.
- Preanálisis local de longitud, coincidencias textuales, repeticiones y registros léxicamente relacionados.
- Contexto del canon con estados Confirmado, Pendiente, Propuesta e Histórico.
- Borradores locales, informes exportables y preparación de contexto para la consulta de IA.
- Función Edge opcional para revisión semántica externa, con comprobación de JWT y pertenencia de la sesión a la cuenta propietaria.
- El proveedor externo no modifica libros, no publica y no aprueba el canon. El usuario debe revisar y aceptar manualmente las sugerencias.

La matriz de cien requisitos es una reconstrucción de las selecciones recordadas, no la transcripción literal del cuestionario. El corpus narrativo recoge una síntesis de la continuidad conversacional accesible; si se aporta el cuestionario original se puede cotejar sin sobrescribir el contenido existente.

## Datos iniciales de trabajo

En una primera instalación, el espacio V2 recibe datos de partida solo si la colección correspondiente está vacía. Nunca reemplaza registros locales ya existentes:

- Ocho expedientes para investigación y continuidad.
- Seis entradas del atlas basadas en hechos conocidos.
- Seis culturas propuestas: Auralis, Luneth, Atheria, Asterel, Nebrialis y Naevora. Las seis permanecen con estado **Propuesta**, regiones/eras por definir y campos editables.
- Tres escenarios de análisis hipotético.

Los registros se guardan localmente. Pueden editarse, exportarse, enviarse a la cuenta propietaria, volver a publicarse tras una edición y archivarse/restaurarse si existe conexión y sesión autorizada.

## Galería de personajes V2.0

Se instalaron ocho retratos individuales verticales para Kyokkōshin, Dream Catcher, Kinkō no Saiyaku (gusano), Kirey Tenka, Exotic Bat, Sol, Astraios y Oblivion. Los nombres proceden del catálogo de datos. Las ilustraciones antiguas se conservan en la colección histórica, separadas de los ocho retratos activos.

## Supabase e IA externa

Incluye esquema y migraciones para registros universales, revisiones, aliases, relaciones, fuentes, snapshots, Realtime, visibilidad pública y cuenta propietaria única. Incluye la Edge Function del asistente. No incluye ni almacena credenciales, no ejecuta migraciones en una cuenta externa y no afirma conexión remota activa.

Para activar dichos servicios, el propietario debe crear/enlazar su proyecto, ejecutar las migraciones en el orden de `SUPABASE_SETUP.md`, configurar su UUID, añadir la URL y clave pública al navegador y guardar `OPENAI_API_KEY` como secreto del servidor. No introducir `service_role` o secretos de proveedor en HTML/JavaScript.

## Verificación realizada

- 32/32 pruebas automatizadas Node.js aprobadas.
- Todos los archivos JavaScript principales pasan `node --check`.
- Cuatro hojas CSS analizadas sin errores de parseo.
- HTML estático sin IDs duplicados.
- Rutas locales y activos del Service Worker comprobados por pruebas.

## Límites conocidos

- No se certificó visualmente la ejecución en el navegador físico del propietario.
- No se ha conectado ni probado una cuenta Supabase real.
- No se ha realizado una solicitud real al proveedor de IA.
- El Atlas y las simulaciones son representaciones conceptuales; no son un motor 3D/VR o simulador científico especializado.
- Vídeo, narración, recursos geográficos externos y modelos avanzados requieren archivos/fuentes y licencias compatibles.
- El creador sigue siendo responsable de escribir los diez libros. No se generan cien capítulos con relleno ni se elevan propuestas a canon confirmado.

## Próximos pasos de puesta en servicio

1. Aportar el archivo literal del cuestionario si se desea cotejo exacto de sus cien respuestas.
2. Ejecutar Supabase siguiendo `SUPABASE_SETUP.md`.
3. Desplegar la Edge Function y configurar el secreto del proveedor.
4. Abrir el build en el PC, probar las rutas visuales y reportar cualquier error de navegador.
5. Publicar la carpeta completa en HTTPS después de configurar Supabase.


## Ampliación Estudio avanzado — build 2026-11-28b

Se añadió un espacio de trabajo avanzado de diez pestañas: visión general, editor, importador, evidencias/investigación, cartografía, genealogías/culturas, laboratorio, museo/exposiciones, grafo semántico y accesibilidad/auditoría.

Se integraron cuatro variantes de capítulo y tres modos editoriales; importación con vista previa y extracción de DOCX/EPUB/PDF/HTML/CSV/TSV; destinos de importación; evaluación y trazabilidad de evidencias; exportación GeoJSON; validación genealógica; series y análisis estadístico; repeticiones y comparación de experimentos; biblioteca multimedia IndexedDB; construcción de exposiciones con selección de activos; narración por síntesis de voz; cálculo de contraste, accesibilidad local y auditoría exportable; respaldo cifrado AES-GCM/PBKDF2.

Se añadieron doce pruebas unitarias de motores, elevando la batería total de 36 a 48. La caché del Service Worker se renovó para invalidar la versión anterior. Los alcances conceptuales (Atlas 3D, museo 2.5D y simuladores) y las dependencias de servicios externos se documentan explícitamente en `AURION_BUILD_QA.md`.


## Lote 02 — 2026-11-29
- Simuladores científicos: catálogo de ecuación libre, lineal, armónico, exponencial, logístico, trayectoria vertical ideal y enfriamiento exponencial; cálculo reproducible con validación de dominio y límites explícitos.
- Multimedia: metadatos, clasificación, filtros, deduplicación local por huella, política de revisión de licencias y papelera recuperable.
- Museo: estaciones, asignación secuencial de piezas, controles espaciales CSS 3D por ratón/teclado, escala y narración.
- Se conserva almacenamiento local, no se activa Supabase ni se habilitan llamadas pagadas de IA.

### Lote 02 — cierre técnico (29-11-2026)
- Corregida la ruta de repetición de experimentos para entregar el arreglo de muestras al resumen estadístico y la gráfica.
- Suite final ampliada a 66 pruebas; todas aprobadas.
- Validación de sintaxis de 25 scripts JavaScript, análisis de 5 hojas CSS y revisión de 110 rutas del service worker.
- Integración de resultados y limitaciones en `LOTE_02_RESULTADOS.md`.


## Lote 03 — 2026-11-29

- Se integran las nueve áreas restantes en tres suites: producción editorial, exploración del conocimiento y gobierno/experiencia.
- Se incorpora revisión editorial heurística, búsqueda transversal con operadores/filtros, eventos temporales con incertidumbre, ampliación de grafo y exportación GraphML.
- Se añade diagnóstico/auditoría local, backup cifrado completo con binarios IndexedDB, restauración local y preferencias persistentes de tema, acento, densidad, ancho y animaciones.
- Se amplía el catálogo científico a trece modelos/presets y se incorpora metadato reproducible por ejecución.
- Se añade archivo multimedia cifrado con binarios y visor geométrico Canvas para modelos OBJ/STL en el museo.
- Se renueva la caché del service worker y se actualizan las guías.

### Cierre técnico Lote 03

- 75/75 pruebas automatizadas aprobadas.
- Scripts JavaScript del proyecto comprobados con `node --check`.
- Cinco hojas CSS analizadas con PostCSS; 35 IDs HTML sin duplicados.
- Manifiesto local del service worker verificado.
- No se certifica prueba visual de navegador real ni despliegue de Supabase. IA externa bloqueada; presupuesto inicial 0 COP.


## Actualización — Lote 06 (29 de noviembre de 2026)

- Integrados Atlas de estructuras, Laboratorio energético avanzado y Reconstrucción de enfrentamientos.
- Persistencia local separada del canon, exportación JSON y controles de procedencia.
- Suite acumulada: 102/102 pruebas automatizadas aprobadas.
- Validación visual en el PC del propietario pendiente; no se certifica navegador en esta compilación.


## Actualización — Lote 07 (29 de noviembre de 2026)
- Añadidos Genealogía y matriz de relaciones, Energy Protocol de ocho desafíos y Academia con seis tutoriales/cinco logros.
- Relaciones y progreso permanecen locales y separados del canon.
- Suite acumulada: 109/109 pruebas automatizadas aprobadas.


## Registro incremental — Lote 08

- Incorporados Estudio sonoro, Centro bilingüe ES/EN y Centro de publicación.
- Las traducciones mantienen estados y revisiones separadas del original; el glosario se exporta a CSV.
- La generación sonora utiliza Web Audio local y presets de bajo nivel; la previsualización de pistas subidas es temporal.
- El Centro de publicación comprueba estructura y recursos visibles, reúne confirmaciones y registra candidatos. No despliega ni conecta credenciales.
- Datos Lote 08 locales en `aurion.lote08.workspace.v1`; no modifica libros, capítulos ni canon.
