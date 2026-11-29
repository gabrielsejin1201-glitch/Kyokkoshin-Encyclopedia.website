# AURION — ARCHIVO DEL EQUILIBRIO
## Documento Maestro Final · Especificación de Construcción V2.0
**Marca de aplicación:** AURION · **Universo/archivo:** Kyokkōshin — Archivo del Equilibrio
**Versión del documento:** 1.1 · **Producto objetivo:** AURION V2.0 final · **Fecha de actualización:** 28 de noviembre de 2026
**Estado:** especificación consolidada de cinco rondas; no equivale a que la versión final esté implementada.

## 1. Propósito y alcance

**Marca de producto:** AURION — Archivo del Equilibrio. El universo y contenido editorial siguen identificados como Kyokkōshin.
Este documento consolida las decisiones de las cuatro rondas técnicas y la ronda final de identidad/distribución, los seis bloques iniciales de requisitos, los diez departamentos temáticos, la matriz reconstruida de 100 requisitos y el estado documentado de la compilación V2.0. Define el producto objetivo, los módulos, la arquitectura, los criterios de aceptación y las decisiones externas aún abiertas.

**Distinción esencial:** una especificación aprobada no es una función implementada. El estado de la compilación V2.0 actual es el descrito en `V2.0_ESTADO_COMPLETO.md` y `V2.0_RELEASE.md`; varias funciones avanzadas requieren desarrollo adicional o servicios externos.

## 2. Principios no negociables
1. La autoría editorial de los diez libros y cien capítulos corresponde al creador. La infraestructura puede sugerir y revisar, pero no escribir capítulos completos por iniciativa propia.
2. El contenido confirmado, la propuesta, la hipótesis/interpretación, el dato pendiente, el histórico y lo descartado se almacenan como estados diferentes y visibles.
3. La IA puede producir propuestas creativas cuando falta información, pero estas conservan procedencia y quedan como Propuesta/Pendiente hasta aprobación explícita. No se convierten en canon confirmado automáticamente.
4. No se fabrican citas, fuentes, datos científicos, fechas, valores numéricos ni capacidades. La IA distingue fuente interna, fuente externa y deducción.
5. Los IDs estables son la identidad primaria. Los títulos pueden cambiar; los aliases se conservan y las referencias estructuradas apuntan a IDs, no a cadenas de texto.
6. Los cambios deben tener historial, comparación, recuperación y registro de procedencia.
7. La sincronización no sobrescribe silenciosamente. Se combinan cambios no conflictivos; los conflictos se presentan para decisión humana.
8. El público puede leer y utilizar herramientas de consulta autorizadas; solamente la cuenta propietaria puede modificar/publicar contenido compartido.
9. Las claves secretas nunca se incluyen en HTML, JavaScript público o repositorios; se gestionan como secretos de backend.
10. El rendimiento y la legibilidad prevalecen sobre la intensidad visual. Debe existir degradación adaptativa y alternativas accesibles.
11. No se declara terminada una función por existir un botón o una pantalla. Debe tener lógica, persistencia adecuada, errores gestionados y pruebas de aceptación.
12. La estrategia inicial es coste cero: no se contratan planes, dominios, tiendas o APIs pagadas sin autorización explícita; las cuotas gratuitas y sus limitaciones deben quedar visibles.

## 3. Decisiones aprobadas en cinco rondas

### Ronda 1 — Visión general
1. **Pantalla de inicio.** Portal cinematográfico e inmersivo, con centro de mando integrado.
2. **Navegación.** Navegación contextual que cambia según la actividad.
3. **Editor por defecto.** Elegir cada vez que abro un capítulo.
4. **Asistentes de IA.** Un asistente principal que deriva tareas a los otros.
5. **Centro de Investigación.** Todo integrado en un centro de investigación completo.
6. **Atlas.** Todos los formatos, seleccionables según el expediente.
7. **Simuladores.** Laboratorios completos con escenarios y experimentación.
8. **Museo Virtual.** Todo integrado, con vistas de galería, exposición y museo 3D.
9. **Idiomas.** Español e inglés completos.
10. **Ideas nuevas / información ausente.** Permitir propuestas creativas y conservar siempre su historial y procedencia.
11. **Criterio de versión final.** Una versión definitiva con documentación, pruebas y guía de administración.

### Ronda 2 — Arquitectura funcional avanzada
1. **Distribución de tareas entre asistentes.** Permite combinar especialistas y trabajar en paralelo cuando sea conveniente.
2. **Contexto de IA.** Selecciona automáticamente el contexto necesario según la tarea y permite ampliarlo.
3. **Contradicciones del canon.** Informe comparativo, mapa de contradicciones y expediente de conflicto con gravedad, origen, fechas y consecuencias; historial y seguimiento de resolución.
4. **Referencias y citas.** Citas dentro del texto, notas al pie y panel lateral con fuentes, fragmentos y ubicación exacta; formatos seleccionables.
5. **Ciclo de propuestas.** Proceso completo: idea, propuesta, revisión, aprobación, canon confirmado, rechazo, archivo y recuperación; configurable por tipo y con registro de aprobación.
6. **Bilingüismo.** Sistema bilingüe completo con comparación, detección de diferencias y revisión de traducciones.
7. **Publicación.** Estados, previsualización, aprobación y posibilidad de revertir publicaciones.
8. **Red de interconexiones.** Tarjetas explicativas, apertura de expedientes, recorridos entre conceptos, filtros y seguimiento.
9. **Rigor de investigación.** Fuentes, evidencia, metodología, responsables, resultados reproducibles, comparación, evaluación de fiabilidad y trazabilidad.
10. **Simuladores.** Laboratorios con modelos, fórmulas, historial, comparación y repetición de experimentos.
11. **Atlas.** Capas, cronología, filtros, relaciones y exploración espacial.
12. **Museo.** Recorridos guiados, salas interactivas, objetos, imágenes, audio, vídeo, exposiciones 3D y exposiciones personalizadas.
13. **Visitantes.** Lectura, búsqueda, descarga, impresión, compartir referencias, favoritos, historial y preferencias locales; sin edición ni publicación.
14. **Autenticación de propietario.** Varios métodos de autenticación y autenticación multifactor.
15. **Copias de seguridad.** Cifrado, retención configurable, restauración selectiva o total y sistema completo de recuperación.
16. **Actualizaciones.** Sistema modular con versiones, pruebas previas, reversión y registro de cambios.

### Ronda 3 — Especificación funcional detallada
1. **Editor de capítulos.** Tres modos (documento, bloques y modular), intercambiables sin perder formato.
2. **Bloques de contenido.** Sistema ampliable con texto, títulos, imágenes, tablas, listas, fórmulas, gráficos, diagramas, citas, notas, expedientes, fichas, cronologías, mapas y modelos interactivos.
3. **Variantes editoriales.** Versiones larga, breve, técnica y divulgativa, vinculadas.
4. **Historial.** Historial completo con diferencias visuales y restauración selectiva.
5. **Revisión editorial.** Comentarios, corrección ortográfica/gramatical/terminológica, revisión de canon y fuentes, tareas, estados y aprobación antes de publicar.
6. **Constructor de datos.** Constructor universal con relaciones, vistas y gráficos.
7. **Gestor multimedia.** Biblioteca completa con carga, metadatos, licencias, fuentes, versiones, reutilización, edición sencilla y procesamiento multimedia avanzado.
8. **Importación de documentos.** Sin respuesta en esta ronda; resuelto por la respuesta 15 de la Ronda 4.
9. **Buscador.** Motor avanzado con operadores, filtros personalizados, relaciones y búsqueda en documentos e imágenes.
10. **Interconexiones.** Vistas intercambiables, tipos de conexión, historial y análisis de relaciones.
11. **Cronologías.** Sistema temporal con incertidumbre, fuentes, versiones y comparación de cronologías.
12. **Expedientes.** Sistema ontológico con atributos, dependencias, versiones y vistas especializadas.
13. **Fiabilidad de investigación.** Evaluación configurable e historial de revisiones.
14. **Experimentos.** Constructor de laboratorios con modelos, parámetros, ecuaciones, gráficos y experimentos reproducibles.
15. **Atlas.** Expediente espacial con datos científicos, historia, visualización 2D/3D y referencias.
16. **Museo.** Constructor de exposiciones con salas, recorridos, narraciones, objetos y presentación pública.
17. **Espacios de trabajo.** Personalización por perfiles, iluminación, cursor, densidad, animaciones y rendimiento por módulo.
18. **Accesibilidad.** Sistema integral con pruebas automáticas y controles configurables.
19. **Seguridad y auditoría.** Centro completo con registros, filtros, alertas, políticas y exportación.
20. **Development Core.** Entorno integrado con editor, pruebas, documentación, dependencias, control de versiones y despliegue controlado.

### Ronda 4 — Arquitectura técnica y funcionamiento definitivo
1. **Almacenamiento de información.** Arquitectura ontológica ampliable, capaz de incorporar nuevos tipos sin reconstruir la base.
2. **Relaciones entre registros.** Sistema semántico con reglas, dependencias, cardinalidad e historial.
3. **Renombrado.** Actualizar referencias estructuradas, previsualizar usos, conservar alias antiguos, registrar cambios y detectar posibles referencias en textos.
4. **Sincronización.** Sistema híbrido completo con sincronización, versiones, reintentos y resolución de conflictos.
5. **Edición simultánea.** Combinar automáticamente cambios no conflictivos y pedir decisión para los demás.
6. **Modo sin conexión.** Modo offline completo con cola de cambios y sincronización posterior.
7. **Backend de IA.** Backend modular que permita cambiar de proveedor o servidor sin modificar la interfaz.
8. **Selección de modelos.** Enrutamiento inteligente por coste, capacidad, velocidad y tipo de trabajo.
9. **Credenciales de IA.** Rotación, límites de consumo, alertas y auditoría de credenciales.
10. **Trabajo paralelo de IA.** Panel de ejecución, resultados individuales, comparación y síntesis del asistente principal.
11. **Autonomía de IA.** Permisos configurables por módulo, con historial, comparación y reversión.
12. **Bilingüismo.** Sincronización de versiones, traducción asistida y revisión de coherencia.
13. **Visibilidad pública.** Sistema multinivel con vista previa de visitante y auditoría.
14. **Actualizaciones.** Canales de desarrollo, pruebas, preproducción y producción con reversión.
15. **Importación.** TXT, Markdown, HTML, JSON, CSV, DOCX, PDF, EPUB, ZIP, carpetas, imágenes, audio y vídeo; conversión, deduplicación, validación y vista previa.
16. **Almacenamiento multimedia.** Almacenamiento local y remoto, formatos optimizados, miniaturas y control de versiones.
17. **Respaldos.** Copias automáticas, manuales, previas a cambios, cifradas, con retención configurable, copias externas y pruebas de recuperación.
18. **Rendimiento.** Detección automática, perfiles manuales y límites de recursos.
19. **Definición de finalización.** Módulos implementados; pruebas funcionales, de seguridad, sincronización y recuperación; documentación, guías, rendimiento, accesibilidad y despliegue.

### Aclaración resuelta de la Ronda 3
La pregunta 8 de la Ronda 3 (formatos de importación) quedó sin respuesta. La Ronda 4, pregunta 15, la resolvió: importación universal de TXT, Markdown, HTML, JSON, CSV, DOCX, PDF, EPUB, ZIP, carpetas, imágenes, audio y vídeo, con conversión, deduplicación, validación y vista previa.


### Ronda final — Identidad, costes, distribución y continuidad
1. **Nombre de la aplicación.** AURION — Archivo del Equilibrio. El nombre Kyokkōshin continúa identificando el universo narrativo y no se sustituye.
2. **Logotipo.** Símbolo cósmico futurista con anillos, engranajes y geometría celestial. Se producirán variantes de icono, logotipo horizontal y versión monocromática; el acento visual podrá ser dorado/luminoso sobre base oscura.
3. **Plataformas.** Web, PWA instalable en Windows/Android/iOS y aplicación de escritorio para Windows, macOS y Linux. Estrategia: una aplicación web común, PWA como distribución móvil sin tienda y empaquetado de escritorio opcional mediante tecnología multiplataforma libre.
4. **Proveedor inicial de IA.** OpenAI como primer adaptador, manteniendo una arquitectura intercambiable con otros proveedores.
5. **Presupuesto de IA.** Presupuesto inicial aprobado: **0 COP**. Todas las llamadas pagadas a la API quedan deshabilitadas por defecto. No se añade método de pago ni se activa consumo hasta autorización explícita del propietario.
6. **Autoridad bilingüe.** Español e inglés tienen autoridad editorial equivalente, con aprobaciones independientes por idioma y comparación de diferencias. No se impone un único idioma fuente.
7. **Estados.** Se conservan los estados canónicos/editoriales ya definidos y se permiten estados de flujo personalizados por departamento. Los estados del canon (Confirmado, Pendiente, Propuesta, Interpretación/Hipótesis, Histórico, Descartado) se mantienen separados del estado de publicación (Borrador, Revisión, Aprobado, Publicado, Archivado u otros configurables).
8. **Autonomía creativa de IA.** Permisos independientes por tipo de información: propuestas, borradores autónomos y categorías autorizadas. Toda modificación conserva procedencia, historial y reversión; la aprobación canónica se mantiene explícita.
9. **Hosting.** Arquitectura independiente del proveedor; comparar coste, límites, privacidad, seguridad y portabilidad. Se adopta estrategia *free-first* sin obligación de contratar un plan.
10. **Dirección y repositorio.** Mantener inicialmente la dirección temporal disponible; preparar dominio propio para una etapa futura, sin comprarlo ahora. No se indicó una URL de repositorio nuevo; no se inventa.
11. **Autenticación.** Compatibilidad con todos los métodos admitidos por el proveedor elegido, recuperación segura, MFA y auditoría. Se habilitarán solo métodos efectivamente configurados y probados.
12. **Calidad, rendimiento y accesibilidad.** Sistema adaptativo con pruebas automáticas y auditorías manuales, perfiles configurables y adaptación por dispositivo. Los objetivos numéricos se documentan como umbrales de ingeniería propuestos y se validan en QA, no como pruebas ya superadas.
13. **Recursos.** Admitir formatos profesionales y recursos propios, originales o con licencia verificable. No incorporar recursos con licencia desconocida; conservar autor, fuente, licencia, fecha, versión y permisos.
14. **Cien preguntas históricas.** Combinar el archivo original cuando se aporte con la reconstrucción disponible de conversaciones y documentos. La matriz de 100 requisitos actual no se presenta como transcripción literal. Las partes no recuperables se marcan como ausentes, no se inventan.
15. **Asuntos canónicos abiertos.** Aplicar permisos por categoría: propuestas, borradores autónomos y aprobaciones manuales. Toda expansión creativa permanece identificada como propuesta hasta aprobación.
16. **Aplicación sin coste.** No se cancelan la web ni la PWA: se excluye por ahora la publicación en tiendas de aplicaciones de pago. Se prioriza una ruta gratuita de navegador/PWA y descargas directas de escritorio, siempre dentro de los límites de servicios gratuitos. No contratar dominio, hosting premium, firma de código de pago ni servicios de IA pagados sin consentimiento explícito.

## 4. Requisitos históricos conservados — seis bloques
### I. Centro de gestión y edición
Editor por bloques y documento completo; alternancia de lectura; crear, editar, archivar, restaurar, duplicar, reordenar y mover capítulos; autoguardado/manual; versiones, respaldos y papelera; contenido enriquecido; tablas configurables; variantes larga/breve; edición privada.

### II. Galerías, imágenes y recursos
Carga desde dispositivo, arrastrar y soltar, portapapeles y URL; galerías por personaje, arma, libro, tema y acontecimiento; metadatos, procedencia y licencias; cuadrícula, carrusel, mosaico, zoom y comparación; recursos reutilizables y enlaces verificados.

### III. Enciclopedia y organización del conocimiento
Diez libros y cien capítulos; texto continuo de referencia de 15–20 párrafos completos sin relleno; dossiers de personajes, habilidades, energías, armas, lugares, dimensiones, fenómenos, organizaciones y eventos; estados canónicos diferenciados; glosario, bibliografía, índices, cronologías y relaciones.

### IV. Exploración, búsqueda y conexiones
Búsqueda instantánea y filtros por libro, capítulo, entidad, habilidad, fecha y estado; grafos, mapas mentales, árboles, dependencias y cronologías; definiciones emergentes, historial, favoritos, rutas guiadas y comparación de hasta cuatro elementos.

### V. Diseño, personalización y experiencia
Base monocromática con acentos contextuales; Liquid Glass y efectos de iluminación; temas claro/oscuro/invertido/alto contraste; escritorios y paneles configurables; cursor contextual; animaciones y audio por sección; perfiles de rendimiento ligero/equilibrado/cinemático; accesibilidad y adaptación móvil.

### VI. Almacenamiento, seguridad y funcionamiento
Almacenamiento local e híbrido; exportación e importación; respaldos programados/manuales y antes de cambios; historial y recuperación; autenticación de propietario, permisos y auditoría; modo offline, cola de sincronización, control de almacenamiento, compresión, duplicados y diagnósticos.

## 5. Ampliaciones complementarias conservadas — diez áreas
### Investigación
Panel configurable de investigaciones recientes, estadísticas y descubrimientos pendientes; categorías; expedientes científicos, históricos, clasificados y experimentales; objetivos, resultados, fuentes, evidencias, participantes, comparaciones, informes y biblioteca científica.

### IA
Asistentes separados para enciclopedia, investigación y edición, coordinados por un asistente principal; fuentes internas/externas seleccionables; contradicciones y conexiones; resúmenes, informes, cronologías, corrección, propuestas revisables, cuestionarios, traducción, memoria de preferencias e historial reversible.

### Atlas
Geología, biología, cultura, tecnología, territorios, fronteras, rutas, asentamientos, mapas 2D/3D/inmersivos, dimensiones, ecosistemas, flora, fauna, materiales, arquitectura, cosmología y capas con filtros.

### Edición
Biografías, diarios, cartas y documentos institucionales; editor completo; plantillas, carpetas, etiquetas, comentarios, notas, citas; publicación revisada; revistas, monografías, exportación PDF/EPUB/HTML/DOCX/MD y maquetación.

### Personas y civilizaciones
Psicología, cronología, relaciones, ideología, genealogías, genética, linajes, clanes, instituciones, lenguas, vestimenta, gastronomía, arte, música, arquitectura, economía, gobiernos, creencias, tecnología, testimonios y comparaciones.

### Ciencia
Simuladores físicos, energéticos, temporales y ambientales; clasificación y medición de energías; fichas técnicas; escalas, unidades, fórmulas, gráficos, modelos 2D/3D, paradojas, registros de combate, calculadora y astronomía.

### Multimedia
Imágenes, vídeo, audio y 3D; galerías, zoom, comparaciones, revelado progresivo opcional; ilustraciones históricas; reproductores; narración, ambientes y efectos opcionales; presentaciones, metadatos, licencias y museo virtual.

### Navegación
Centro de mando, menús contextuales, atajos y gestos; búsqueda semántica; grafos 2D/3D y árboles; cronología; tarjetas y paneles; favoritos, notas privadas, colecciones, historial y recorridos guiados.

### Personalización
Temas monocromáticos; luz contextual; paneles movibles y redimensionables; tipografías, espaciado y ancho de lectura; modos de lectura/investigación/presentación/concentración; contraste, teclado, lector de pantalla, movimiento reducido y perfiles de rendimiento.

### Administración
Seguridad, almacenamiento, actividad, configuración global, auditoría, respaldos, permisos, detección de enlaces e imágenes rotas, limpieza, optimización, versiones, pruebas previas, GitHub, almacenamiento externo, APIs, módulos y extensiones.

## 6. Arquitectura objetivo
### Cliente web/PWA
Interfaz responsive, navegación contextual, editor, lectores, módulos de investigación, atlas, museo y panel de trabajo. La interfaz no contiene secretos.

### Núcleo ontológico
Registros universales tipados, esquemas extensibles, campos personalizados, IDs estables, aliases, versionado, procedencia y estados de canon.

### Motor de relaciones
Relaciones semánticas tipadas y dirigidas; cardinalidad, reglas, dependencias, temporalidad, fuentes, vigencia e historial.

### Persistencia local
IndexedDB para contenido/archivos, almacenamiento local para preferencias pequeñas, snapshots y cola offline. Exportación completa e importación validada.

### Backend y nube
Supabase para Auth, Postgres, Storage y Realtime; Edge Functions como gateway seguro. RLS como autoridad de permisos. Conectores sustituibles.

### Gateway de IA
Enrutador independiente del proveedor; selección por tarea, coste, capacidad y latencia; límites, auditoría, rotación de secretos, consentimiento, historial y abstención.

### Publicación
Pipeline desarrollo → pruebas → preproducción → producción; migraciones versionadas, pruebas antes del despliegue, historial y rollback.

### Observabilidad
Registros de actividad y errores, alertas, métricas de sincronización, consumo de IA, salud del almacenamiento y diagnóstico exportable.

## 7. Líneas de trabajo para implementación
### A. Núcleo ontológico y datos
Modelo universal/extensible; esquemas tipados; relaciones semánticas; IDs y aliases; provenance ledger; migraciones; validación y compatibilidad.

### B. Editor y flujo editorial
Tres editores intercambiables; bloques ampliables; cuatro variantes vinculadas; importador universal; tablas/constructor de datos; comentarios; tareas; revisión; papelera; historial por campo/bloque; restauración selectiva; publicación.

### C. IA coordinada
Asistente principal y tres especialistas (editorial, enciclopédico, investigación); contexto automático ampliable; ejecución paralela; panel de tareas; comparación/síntesis; citas; contradicciones; traducción; propuestas; permisos; auditoría.

### D. Investigación y ciencia
Proyectos, objetivos, preguntas, hipótesis, protocolos, participantes, evidencias, fuentes, resultados, reproducibilidad, evaluación de fiabilidad, comparadores, laboratorios, unidades y gráficas.

### E. Atlas y cronología
Atlas 2D/3D/espacial; capas, escalas, coordenadas, dimensiones, territorios, ecosistemas, cultura, tecnología; línea temporal con incertidumbre y variantes; fuentes y vínculos.

### F. Civilizaciones y ontología cultural
Genealogías, instituciones, gobierno, lengua, ciudades, economía, cultura material e inmaterial, cronologías, fuentes y comparación hasta cuatro.

### G. Museo y multimedia
Biblioteca local/remota, licencias, versiones, miniaturas, transcodificación/optimización, galerías, salas, rutas, narración, audiovisuales, objetos 3D y exposiciones públicas.

### H. Exploración y visualización
Búsqueda avanzada, operadores, filtros, consultas semánticas, documentos e imágenes; grafos 2D/3D, árboles, dependencias, recorridos, comparadores y paneles contextuales.

### I. Personalización y accesibilidad
Inicio cinematográfico con centro de mando; navegación contextual; escritorios; temas, luz, cursor, densidad, animación, audio, accesibilidad, perfiles adaptativos y mobile.

### J. Seguridad, administración y Dev Core
Autenticación multimétodo/MFA; RLS; visibilidad multinivel; auditoría; claves; copias cifradas; DR; diagnósticos; entornos; editor de código, pruebas, dependencias, documentación y despliegue controlado.

## 8. Modelo de gobernanza editorial y canon
- Estados mínimos: Confirmado, Pendiente, Propuesta, Interpretación/Hipótesis, Histórico y Descartado.
- Toda propuesta creativa conserva autoría/procedencia, fecha, fuentes y revisiones.
- Flujo: Idea → Propuesta → Revisión → Aprobación → Canon confirmado; también rechazo, archivo y recuperación.
- La IA puede investigar, redactar borradores, detectar contradicciones y proponer soluciones, pero nunca cambiar por sí sola el canon confirmado ni publicar.
- Los capítulos son autoría del creador; la IA lo asiste y revisa, no los rellena automáticamente.
- Los datos no resueltos se mantienen pendientes. Los documentos históricos no sustituyen decisiones más recientes.

## 9. Contenido y estructura editorial
- Mantener 10 libros y 100 capítulos con IDs estables.
- La guía de estilo vigente para texto continuo es aproximadamente 15–20 párrafos sustanciales, sin numeración de párrafos, con registro culto/técnico y sin relleno; es una guía, no una cuota.
- Estilos disponibles: texto continuo y estructurado; variantes larga, breve, técnica y divulgativa vinculadas.
- Idiomas: español e inglés completos, con autoridad editorial equivalente y aprobaciones independientes. Las variantes de cada idioma mantienen vínculos, historial y herramientas de comparación, sin imponer una versión fuente única.

## 10. Visibilidad, permisos y seguridad
- Visitantes anónimos: consultar material público, buscar, imprimir/descargar/compartir referencias y conservar favoritos/historial local; nunca escribir ni publicar en la nube.
- Propietario único: única identidad con permisos de escritura/publicación remota, protegida por MFA y RLS. La autenticación será multimétodo, con recuperación segura y auditoría; solo se habilitan métodos compatibles y realmente probados.
- Visibilidad multinivel por módulo, libro, capítulo, expediente y recurso.
- Los borradores personales permanecen privados; la publicación requiere previsualización y aprobación explícita.
- Claves de IA y service role solo en secretos de backend; jamás en el código cliente.
- Recursos privados en bucket privado y URLs firmadas; medios públicos en bucket público solo si se han aprobado.

## 11. Copias, sincronización y modo offline
- IndexedDB para registros y archivos locales; preferencias pequeñas separadas.
- Cola offline durable, reintentos y sincronización bidireccional.
- Merge automático solo para cambios no conflictivos; conflictos restantes con diff por campo y decisión del propietario.
- Versiones, snapshots, papelera, restauración selectiva/total y exportación completa.
- Copias cifradas con retención configurable, externas independientes y pruebas periódicas de recuperación.

## 12. Criterios de aceptación
### Datos y relaciones
Alta/edición/archivado/recuperación; IDs estables; renombrado conserva enlaces; aliases; validación de cardinalidad; procedencia e historial visibles.

### Editor
Cambio entre los tres modos sin pérdida de formato; bloques insertables; autosave/manual; variantes vinculadas; diff visual; restauración granular; importación con preview.

### IA
Contexto trazable; proveedores intercambiables; concurrencia paralela; costes y límites; citas comprobables; ninguna publicación o canonización sin aprobación; secretos aislados del cliente.

### Investigación
Fuentes/evidencias vinculadas; metodología y reproducibilidad; evaluación explicable; resultados comparables; exportación y recuperación.

### Atlas y 3D
Capas, filtros y cronología; expediente con fuentes; modo 2D alternativo; desempeño medido; datos/activos con licencia.

### Museo
Galerías y salas; recorridos guiados/libres; recursos y derechos; audio/vídeo accesibles; exposición pública con preview.

### Visitantes
Lectura/búsqueda/descarga/impresión/favoritos locales; todas las escrituras remotas denegadas; RLS probado sin sesión.

### Propietario y seguridad
MFA según configuración; RLS write solo owner; rotación y límites de secretos; auditoría; archivos privados separados de públicos.

### Offline/sync
Edición sin red; cola persistente; reintentos; merge automático no conflictivo; conflicto por campo para decisión; no pérdida en cierres inesperados.

### Backups/DR
Cifrado; retención; copia externa; restauración total y selectiva; prueba periódica con evidencia de integridad.

### Rendimiento/accesibilidad
Pruebas en navegadores/dispositivos objetivo; límites de carga y memoria; teclado, contraste, lector de pantalla y movimiento reducido; fallback 2D.

### Release
Migraciones repetibles; smoke/regresión; staging; despliegue controlado; rollback probado; guía de instalación y operación.

## 13. Configuraciones e insumos que todavía requieren intervención
Las decisiones generales de las cinco rondas ya están cerradas. Lo siguiente no requiere otra ronda de planificación; son acciones operativas o materiales que solo pueden facilitarse desde las cuentas o archivos del propietario.

| Elemento operativo | Estado / intervención necesaria |
|---|---|
| Proyecto Supabase | El propietario crea o selecciona el proyecto, facilita URL y clave pública anon; la clave service-role nunca se comparte con el cliente ni se pega en el chat. |
| Identidad propietaria | Configurar el UUID autorizado, MFA, recuperación y políticas RLS; probar la escritura exclusiva del propietario. |
| API de OpenAI | Deshabilitada con presupuesto 0 COP. No se necesita para probar el modo local. Solo se configura un secreto de backend tras autorización expresa de presupuesto. |
| Repositorio de código | No se indicó URL. Se mantiene el código fuente empaquetado y la dirección temporal existente; la conexión a un repositorio concreto se hace cuando el propietario indique cuál usar. |
| Dominio | Aplazado. Se usa la dirección temporal gratuita del hosting elegido; no se compra dominio ahora. |
| Archivo literal de las 100 respuestas | No está adjunto en la biblioteca consultada como transcripción literal independiente. Se combinará el archivo si el propietario lo aporta con la reconstrucción disponible; no se inventarán pasajes ausentes. |
| Canon no resuelto | Se mantienen expedientes pendientes/propuestas. La IA puede desarrollar alternativas según permisos, pero la aprobación sigue siendo manual. |
| Recursos multimedia de terceros | Cada recurso nuevo necesita fuente y licencia comprobables. No se importan materiales de licencia desconocida. |
| Publicación en tiendas | Excluida de la fase actual para mantener coste cero. La PWA y la distribución directa no requieren pagar una inscripción de tienda. |
| Copias externas | La app generará snapshots locales y exportaciones. Copias automáticas remotas, retención ampliada o almacenamiento fuera de cuota dependerán de capacidades gratuitas disponibles o de una autorización posterior; no se activa facturación automática. |

### 13.1 Política de coste cero y decisión sobre la aplicación
**No hay que pagar para desarrollar la aplicación ni para conservar una PWA instalable.** La construcción se basará en tecnologías de código abierto y servicios gratuitos dentro de sus cuotas. La decisión del propietario es mantener el presupuesto inicial en 0 COP.

| Componente | Ruta sin coste inicial | Límites o costes que se evitan |
|---|---|---|
| Web / PWA | Aplicación web estática alojada en un plan gratuito, con dirección temporal del proveedor. | Dominio personalizado y planes de hosting premium aplazados. |
| Escritorio | Empaquetado opcional con Tauri, tecnología de código abierto; distribución directa de instaladores desde la web. | No publicar en tiendas ni contratar firma comercial de código inicialmente. |
| Móvil | PWA instalable desde el navegador en Android/iOS; no requiere ficha en tienda para el uso personal. | Se excluyen por ahora las tiendas oficiales. |
| Datos y autenticación | Supabase Free como opción inicial, manteniendo una capa de acceso sustituible. | No actualizar a Pro/Team ni activar cargos adicionales automáticamente. El plan gratuito tiene cuotas y puede pausar proyectos inactivos. |
| IA | Análisis local y preparación de contexto sin llamadas pagadas. Adaptador OpenAI desactivado hasta autorización. | API de pago con presupuesto inicial 0 COP. La facturación de API es separada de la suscripción ChatGPT. |
| Dominio | URL temporal del hosting. | Compra de dominio aplazada. |

La distribución por tiendas sería opcional y no forma parte del alcance sin coste: Apple Developer Program anuncia una membresía de 99 USD por año y Google Play Console una tarifa de registro de 25 USD, además de requisitos de edad para abrir la cuenta de desarrollador. Por esa razón no se configurará ninguna publicación en tiendas en esta fase. La aplicación continuará como web/PWA y paquetes de escritorio de distribución directa.

**Regla de gasto:** ningún servicio podrá pasar de gratuito a pago, activar recargas, cambiar de plan o consumir API de IA facturable sin aprobación explícita del propietario. Donde el proveedor permita límites de gasto, se activan; si no los permite, la integración permanece desactivada.

## 14. Hoja de ruta de construcción definitiva de AURION
1. Congelar y auditar la base actual; preservar la V2.0 de referencia; crear identidad AURION y logotipo vectorial original; preparar migraciones y pruebas de regresión.
2. Completar núcleo ontológico, relaciones, editor, historial e importador.
3. Cerrar backend seguro, Supabase, sincronización offline/online y conflictos.
4. Conectar gateway de IA y tres especialistas, evaluación semántica, citas y bilingüismo.
5. Completar investigación, atlas, simuladores, civilizaciones y museo.
6. Completar navegación, personalización, accesibilidad, rendimiento y Development Core.
7. Preparar staging/producción, backups, rollback, manuales y certificación final.
8. Implementar la estrategia de distribución sin coste: web/PWA y empaquetado de escritorio directo opcional; excluir tiendas y planes pagos.
9. Solo tras autorización explícita, activar IA externa, hosting ampliado, dominio, copias remotas premium o distribución en tiendas.

## 15. Estado real de la compilación V2.0.0 de referencia
La compilación de referencia se describe como Full Local Build. Su registro informa 32/32 pruebas automatizadas aprobadas, verificación sintáctica de JavaScript, parseo de cuatro CSS, HTML sin IDs estáticos duplicados y comprobación de recursos locales. Es un resultado reportado por esa compilación y no equivale a certificación de producción ni a validación de esta revisión documental. Sin embargo, la prueba visual en el PC del propietario, la nube real, la sincronización multidispositivo, los proveedores externos de IA, la certificación accesible y la prueba de despliegue siguen pendientes.

## 16. Fuentes internas de continuidad
- `DOCUMENTO_MAESTRO_CONSTRUCCION_V1.0_FINAL.docx`.
- `MATRIZ_100_REQUISITOS_RECONSTRUIDA_V2.0.md`.
- `REGISTRO_REQUISITOS_ANTERIORES.md`.
- `V2.0_ESTADO_COMPLETO.md`.
- `V2.0_RELEASE.md`.
- `V2.0_PLAN_MAESTRO.md`.
- `SUPABASE_SETUP.md`.
- `EXPANSION_CANON_PROPUESTA_V1.0.md` y `EXPANSION_CANON_PROPUESTA_V2.0.md`.

**Nota sobre las 100 preguntas históricas:** la matriz de 100 requisitos incluida en el paquete es una reconstrucción funcional de lo que se recuperó del contexto y documentos. No es una transcripción literal de las 100 preguntas y respuestas originales. Si se requiere trazabilidad palabra por palabra, debe añadirse el archivo original.


## 17. Identidad AURION, distribución y referencias de coste
### 17.1 Identidad de producto
- **Nombre de aplicación:** AURION.
- **Descriptor:** Archivo del Equilibrio.
- **Relación con el universo:** Kyokkōshin sigue siendo el nombre del universo/proyecto narrativo; AURION es la identidad de la plataforma que lo organiza.
- **Logotipo:** emblema cósmico futurista con anillos orbitales, engranajes y geometría celestial; debe existir como SVG original escalable, icono cuadrado, wordmark horizontal y versión monocromática. No debe confundirse con símbolos ya registrados de terceros.
- **Paleta:** base oscura y monocromática, con luz blanca y acento dorado/luminoso; el diseño debe admitir temas alternativos y alto contraste.

### 17.2 Arquitectura recomendada con coste inicial cero
La arquitectura será neutral por proveedor mediante adaptadores, pero la primera implementación priorizará el menor coste operativo:
1. **Cliente único web/PWA:** una base de interfaz responsive; instalación desde navegador en escritorio y móvil.
2. **Escritorio multiplataforma:** Tauri como empaquetador opcional para Windows, macOS y Linux, manteniendo el mismo frontend. Los instaladores se distribuyen directamente, no mediante tiendas, mientras se mantenga el presupuesto cero.
3. **Hosting:** comparar proveedores y comenzar con un plan gratuito y URL temporal. Cloudflare ofrece un plan Free de 0 USD/mes; la selección final debe confirmar límites y términos vigentes al desplegar.
4. **Backend/datos:** Supabase Free puede servir para prototipo y uso ligero: la página oficial publica cuotas gratuitas (entre ellas 500 MB de base de datos, 1 GB de almacenamiento y 5 GB de transferencia, con límites de proyectos/usuarios y pausa por inactividad). Debe diseñarse para exportación/migración y no depender de funciones de pago.
5. **IA:** adaptador OpenAI preparado, pero bloqueado; presupuesto global y por proveedor en 0 COP. El modo local continúa funcionando. No se deben enviar solicitudes API facturables mientras esté bloqueado.
6. **Respaldo:** snapshots locales automáticos mientras la aplicación se usa, exportación manual cifrada y copia independiente bajo control del propietario. Las copias automáticas del proveedor no se presuponen incluidas en planes gratuitos.
7. **Dominio:** usar URL temporal; dominio propio solo si el propietario lo autoriza más adelante.

### 17.3 Diferencia entre construir la app y publicarla en tiendas
Desarrollar AURION como web/PWA o empaquetar una versión de escritorio con herramientas abiertas no exige pagar una licencia de desarrollo de la app. Lo que sí puede generar gastos opcionales es el registro en tiendas, un dominio personalizado, hosting por encima de cuotas, copias premium, firma comercial de paquetes o llamadas a IA facturables. Esos elementos quedan excluidos hasta recibir autorización explícita.

No se crearán cuentas de desarrollador de tiendas ni se intentará sortear sus requisitos. Si en el futuro se reconsidera una tienda, se revisarán sus condiciones y costes vigentes antes de cualquier paso.

### 17.4 Umbrales propuestos para QA
Como punto de partida de ingeniería (no como certificación ya obtenida):
- Accesibilidad: objetivo mínimo WCAG 2.2 AA; pruebas automáticas y auditoría manual de teclado, foco, contraste, lector de pantalla, zoom y movimiento reducido.
- Rendimiento: usar Core Web Vitals como referencia; objetivos sugeridos en percentil 75: LCP ≤ 2,5 s, INP ≤ 200 ms y CLS ≤ 0,1, registrando equipo y condiciones de prueba.
- Compatibilidad: versiones actuales estables de Chrome, Edge, Firefox y Safari; PWA móvil y escritorio; pruebas específicas en equipos de recursos modestos.
- Adaptación: modo ligero, equilibrado y cinematográfico, más límites por módulo y fallback 2D cuando 3D no sea viable.

### 17.5 Fuentes externas de precios y licencias consultadas (28 de noviembre de 2026)
- Cloudflare Plans: https://www.cloudflare.com/plans/ — plan Free publicado a 0 USD/mes.
- Supabase Pricing: https://supabase.com/pricing — plan Free y cuotas/limitaciones publicadas.
- OpenAI API Billing: https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform — ChatGPT y API tienen sistemas de facturación separados.
- OpenAI API Pricing: https://developers.openai.com/api/docs/pricing — los precios dependen del modelo y del uso.
- Tauri: https://github.com/tauri-apps/tauri — licencia MIT/Apache 2.0 donde corresponde y soporte multiplataforma.
- Apple Developer Program: https://developer.apple.com/help/account/membership/program-enrollment/ — membresía anual publicada de 99 USD.
- Google Play Console: https://support.google.com/googleplay/android-developer/answer/6112435 — tarifa de registro publicada de 25 USD; la ayuda indica edad mínima de 18 años para cuentas Play Console.
- GitHub Pages Limits: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits — disponibilidad y límites del alojamiento.

Los precios, cuotas y condiciones pueden cambiar. Se deben verificar de nuevo antes de activar servicios externos o publicar.

## Apéndice A — Matriz de 100 requisitos reconstruida

# Matriz de 100 requisitos reconstruida — V2.0

**Naturaleza:** reconstrucción estructurada a partir de las decisiones y selecciones que constan en el contexto del proyecto y sus documentos. **No es la transcripción literal de las 100 preguntas originales.** Se incorpora para trazabilidad mientras no esté disponible el archivo fuente.

Cada punto expresa un requisito o decisión funcional conservada. El estado de implementación se encuentra en `V2.0_ESTADO_COMPLETO.md` y `V2.0_FINAL_QA.md`.

## I · Gestión y edición

001. Editor por bloques y documento completo, con cambio entre ambas vistas.
002. Crear, editar, archivar, restaurar, duplicar y reordenar libros/capítulos/partes cuando se habilite edición editorial.
003. Importar TXT, Markdown y JSON; los formatos DOCX/PDF requieren conversor compatible.
004. Formato enriquecido con encabezados, listas, tablas, imágenes, citas y notas.
005. Guardado local, guardado manual, autosave, historial y snapshots.
006. Comparación de versiones y restauración sin sobrescritura silenciosa.
007. Papelera recuperable con confirmación de borrado.
008. Campos y tablas personalizadas con validación básica.
009. Lectura continua o estructurada y versiones breves/largas cuando existan.
010. Publicación compartida solo mediante acción expresa de la cuenta propietaria.

## II · Multimedia y recursos

011. Carga de imágenes/archivos desde el selector del dispositivo.
012. Zona de arrastrar y soltar en biblioteca de recursos.
013. Biblioteca organizada por personaje, arma, capítulo, tema y evento.
014. Metadatos de autor, origen, licencia, fecha y destino.
015. Galerías en cuadrícula y visor ampliado.
016. Vista previa y descarga de recursos locales.
017. Reutilización de recursos en distintos expedientes mediante referencias.
018. Audio opcional y efectos de interfaz configurables, desactivados por defecto.
019. Vídeo con controles de reproducción cuando exista archivo compatible.
020. Museo virtual con colecciones y recorridos; modelos 3D externos quedan sujetos a archivos fuente.

## III · Enciclopedia y archivo

021. Mantener diez libros y cien capítulos con identificadores estables.
022. Capítulos independientes y referencias cruzadas entre libros.
023. Guía editorial de 15–20 párrafos sustanciales, sin relleno obligatorio.
024. Expedientes de personajes, habilidades, armas, dimensiones, fenómenos y organizaciones.
025. Estados separados: Confirmado, Pendiente, Propuesta, Interpretativo, Histórico y Descartado.
026. Glosario y terminología con búsqueda transversal.
027. Bibliografía, fuentes, evidencia y notas de procedencia.
028. Expedientes históricos, científicos, clasificados y de investigación.
029. Cronología independiente conectada a personajes y acontecimientos.
030. Exportación por capítulo, libro o índice general.

## IV · Exploración y navegación

031. Búsqueda global por títulos, texto, alias, tags e identificadores.
032. Filtros por tipo, estado, libro y capítulo.
033. Grafo de relaciones con navegación a expedientes.
034. Árboles y rutas guiadas de investigación.
035. Cronología personal, cosmológica, histórica y de civilizaciones.
036. Tarjetas y vistas contextuales para registros relacionados.
037. Favoritos e historial de lectura locales.
038. Comparador de dos a cuatro registros.
039. Atajos y panel de comandos para navegación.
040. Índice global que integra contenido base, expedientes locales, fuentes y relaciones.

## V · Diseño y personalización

041. Identidad monocromática futurista con acentos contextuales.
042. Temas oscuros, claros y perfiles visuales.
043. Paneles y ventanas flotantes con control de escritorio.
044. Barra lateral plegable con botón persistente de restauración.
045. Panel contextual con secciones de referencias, relaciones y datos.
046. Ajustes locales de tipografía, tamaño y ancho de lectura.
047. Perfiles de lectura, investigación, presentación y concentración.
048. Movimiento y efectos ajustables para rendimiento.
049. Sonido por secciones con volumen separado y apagado inicial.
050. Diseño adaptable a escritorio, tableta y móvil; accesibilidad requiere certificación de dispositivos.

## VI · Almacenamiento y seguridad

051. Persistencia local con almacenamiento adecuado a estructuras y archivos.
052. Respaldos JSON de la aplicación y espacios de trabajo V2.
053. Importación y restauración desde copias válidas.
054. Historial de versiones y snapshots locales.
055. Borradores y preferencias personales conservados localmente.
056. Proyecto Supabase opcional para contenido compartido.
057. Cuenta propietaria única y lectura pública anónima mediante RLS.
058. Cola de publicaciones locales y reintento manual con cuenta propietaria.
059. Medios públicos separados de bucket privado para archivos privados.
060. Conflictos remotos detectados en relaciones/fuentes sin pisar borradores locales más recientes.

## VII · Centro de investigación

061. Crear proyectos con objetivo, pregunta, estado y categoría.
062. Crear expedientes científicos, históricos, experimentales y clasificados.
063. Crear hipótesis separadas de resultados confirmados.
064. Crear experimentos con método, participantes y resultados.
065. Guardar fuentes y referencias para cada investigación.
066. Comparar hipótesis y conservar múltiples interpretaciones.
067. Exportar investigaciones en JSON.
068. Vincular investigaciones con personajes, fenómenos y capítulos.
069. Usar panel de actividad y diagnóstico de investigación.
070. Conservar borradores locales hasta publicación expresa.

## VIII · Asistentes de IA

071. Asistente editorial separado de la enciclopedia y la investigación.
072. Modo editorial para claridad, ortografía y estructura.
073. Modo enciclopédico para cotejo con el contexto del Archivo.
074. Modo investigación para preguntas, fuentes y evidencia.
075. Preanálisis local de repeticiones literales.
076. Coincidencias léxicas con expedientes relacionados.
077. Contexto de canon con estados y límites explícitos.
078. Revisión semántica externa por Edge Function con consentimiento.
079. Historial y propuestas que no se aplican automáticamente.
080. El autor conserva aprobación, edición y publicación final.

## IX · Atlas y laboratorio

081. Atlas con capas de cosmología y dimensiones.
082. Fichas de cuerpos celestes, lugares, territorios y fenómenos.
083. Fichas de especies, ecosistemas y biología.
084. Capas de cultura, tecnología y arquitectura.
085. Campos de región, coordenadas y fuentes cuando estén establecidas.
086. Controles de simulación energética exploratoria.
087. Calculadora matemática con parser limitado y seguro.
088. Escenarios temporales hipotéticos separados de cronología confirmada.
089. Comparación y exportación de registros del atlas.
090. Los modelos 3D científicos y VR requieren modelos/datos externos y no se simulan como reales.

## X · Civilizaciones, administración y Development Core

091. Fichas de civilizaciones con gobierno, lengua, linajes, ciudades y economía.
092. Campos culturales para artes, costumbres, arquitectura y vida cotidiana.
093. Comparación de hasta cuatro civilizaciones.
094. Organizaciones, instituciones y genealogías como tipos de expediente.
095. Diez departamentos administrativos conectados a módulos del Archivo.
096. Diagnóstico de estructura, almacenamiento, enlaces y disponibilidad local.
097. Development Core con editor HTML/CSS/JS/JSON/SQL/Python.
098. Terminal restringida y vista previa aislada.
099. Parches exportables y despliegue manual, sin modificar producción directamente.
100. Integraciones GitHub/API sujetas a permisos, configuración y secretos seguros.

## Criterio de fidelidad

Cuando un requisito depende de servicios externos o recursos no disponibles, se conserva su interfaz y especificación y se marca la dependencia; no se simula conexión real. Los contenidos de los diez libros siguen bajo autoría del creador. Las propuestas de lore se mantienen separadas del canon confirmado.