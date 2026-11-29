# AURION V2.0.0 — Lote 03

**Fecha:** 29 de noviembre de 2026  
**Base:** paquete completo del Lote 02 adjuntado por el propietario  
**Modalidad:** ampliación local, sin servicios de pago ni cambios al canon.

## Resumen ejecutivo

Este lote organiza los nueve departamentos que quedaban en tres suites de trabajo (3 × 3) y amplía los tres departamentos del Lote 02. La entrega es una versión integrada y funcional de primera fase; no equivale a certificación de producción ni a que cada capacidad esté terminada al nivel de un producto especializado.

## Matriz 3 × 3: nueve departamentos

### Suite A — Producción editorial

1. **Editor avanzado:** conserva las cuatro variantes de capítulo (extensa, breve, técnica y divulgativa) y los modos de edición existentes. Se mantienen borradores locales, snapshots, historial, revisión, comentarios y tareas vinculadas al capítulo.
2. **Importador universal:** conserva la vista previa y destinos de importación para texto, Markdown, HTML saneado, JSON, CSV/TSV, DOCX, EPUB, PDF y recursos multimedia. Los documentos que no contienen texto extraíble, los diseños complejos y algunos elementos incrustados requieren tratamiento adicional.
3. **Herramientas editoriales:** nuevo control local de cobertura y calidad heurística. Detecta capítulos o apartados sin contenido, posibles repeticiones literales, extensión baja y ausencia de fuente registrada; ofrece estados de revisión y exportación del informe. No corrige ni aprueba automáticamente contenido y no decide qué es canon.

### Suite B — Exploración del conocimiento

4. **Buscador avanzado:** búsqueda transversal sobre libros, capítulos, personajes, investigación, atlas, culturas, afirmaciones, evidencias, experimentos, exposiciones, multimedia, cronologías y relaciones. Acepta frases, términos y operadores/filtros disponibles en el motor local, como AND/OR/NOT, campos y límites temporales. No indexa el contenido visual de imágenes ni realiza OCR o búsqueda vectorial semántica.
5. **Red de interconexiones:** amplía el inventario de nodos con afirmaciones, evidencias, eventos, exposiciones y experimentos. Conserva relaciones dirigidas o bidireccionales, tipos, etiqueta, descripción, estado, periodo y fuente; añade métricas de grado/componentes/nodos aislados y exportación JSON/GraphML. La vista gráfica de esta versión es una representación 2D limitada a un subconjunto visible, no una escena 3D ni un motor de grafo a gran escala.
6. **Cronologías:** combina referencias temporales del corpus con eventos locales. Distingue etiquetas de fecha, periodos aproximados y secuencias sin forzar conversiones de edades o intervalos relativos a fechas exactas. Permite buscar, añadir, eliminar y exportar eventos. No resuelve automáticamente cuestiones de continuidad abiertas.

### Suite C — Gobierno y experiencia

7. **Administración y seguridad:** muestra estado local, actividad y diagnóstico de la capa de trabajo; ofrece comprobación/digest de auditoría y exportación. No es un servidor de identidad ni implementa MFA por sí sola. Los controles de cuenta y permisos remotos dependen de una configuración y prueba reales de Supabase.
8. **Sincronización y respaldos:** incorpora exportación de un archivo ZIP completo cifrado que puede contener estado exportable, preferencias, importaciones y archivos multimedia binarios almacenados en IndexedDB. Usa AES-GCM con clave derivada por PBKDF2; el usuario debe custodiar la contraseña. El restaurador combina los datos incluidos, excluye credenciales/tokens y requiere pruebas en una copia. La pantalla de sincronización informa el estado sin afirmar una sincronización en nube inexistente: Realtime y resolución de conflictos multi-dispositivo siguen dependiendo de Supabase configurado.
9. **Personalización y accesibilidad:** añade tema oscuro/claro/sistema, acento oro/plata/azul, densidad compacta/cómoda, ancho de lectura y preferencia de animación. Los controles tipográficos y de accesibilidad existentes permanecen disponibles. Las preferencias se guardan localmente; no sustituyen una auditoría WCAG completa ni pruebas manuales con tecnologías de asistencia.

## Ampliaciones de Lote 02 incluidas en este build

### Simuladores científicos

- Catálogo ampliado de **13 modelos/presets**, con ecuación libre y modelos lineales, armónicos, exponenciales, logísticos, de trayectoria vertical ideal, enfriamiento, oscilación amortiguada, decaimiento, movimiento uniforme, movimiento cuadrático, seno y crecimiento compuesto.
- Captura de parámetros, intervalo, unidades, muestras, hipótesis, metodología y notas; guardado reproducible con parámetros y versión del motor.
- Estadísticas, repetición, comparación de resultados y exportación CSV/JSON.
- Son modelos educativos idealizados; no son mediciones ni predicciones experimentales validadas.

### Multimedia

- Fichas, etiquetas, filtros, derechos declarados, huellas SHA-256 para identificar duplicados y papelera recuperable.
- Estadísticas por tipo, tamaño/uso disponible y estado de derechos.
- Archivo multimedia cifrado que incluye binarios locales; el backup completo también incorpora los binarios de IndexedDB cuando están disponibles.
- Las licencias se registran como declaraciones del usuario: AURION no verifica automáticamente titularidad o permisos.

### Museo virtual 3D

- Se conservan las exposiciones, estaciones, narraciones y sala espacial CSS 3D con rotación y zoom.
- Se añade un visor geométrico local en Canvas para mallas **OBJ y STL** (ASCII/binario STL), con controles de rotación/zoom y límites explícitos de lectura.
- GLB, GLTF, FBX y USDZ se pueden catalogar, pero no se interpretan en esta versión como mallas/materiales/animaciones completos. No es un motor WebGL completo ni VR.

## Preservación e integración

- Se parte del ZIP del Lote 02 recibido en esta conversación.
- Se mantienen los diez libros y cien capítulos existentes; no se reescribe el texto editorial.
- Las propuestas de contenido continúan como propuestas. No se introduce información nueva al canon de Kyokkōshin.
- No se activa Supabase, no se introducen credenciales y las llamadas facturables de IA siguen bloqueadas con presupuesto inicial **0 COP**.
- Los cambios de esta fase son locales y no publican capítulos ni exposiciones automáticamente.

## Validación técnica

- **75/75 pruebas automatizadas aprobadas** (`node --test tests/*.test.js`).
- JavaScript: **25 scripts** comprobados con `node --check`, sin errores.
- CSS: cinco hojas analizadas con PostCSS, sin errores de sintaxis.
- HTML principal: 35 IDs, sin duplicados.
- Service worker: **112 recursos** registrados, todos presentes en el paquete.
- El ZIP interno de respaldo superó una prueba de escritura/lectura e integridad CRC. No se certificó una prueba visual automatizada en navegador real. La validación visual, la restauración en un segundo navegador y las pruebas en móvil/PC quedan para el entorno del propietario.

## Pendientes conocidos

1. Pruebas visuales y funcionales manuales de las nueve suites en el PC del propietario.
2. Prueba práctica de cifrado, descarga y restauración del backup con una copia de datos; guardar la contraseña fuera del archivo.
3. Verificar límites de almacenamiento del navegador ante bibliotecas grandes.
4. Motor WebGL para formatos 3D avanzados (incluidos GLB/GLTF), materiales y animaciones; VR opcional posterior.
5. Búsqueda semántica/vectorial y búsqueda dentro de imágenes/OCR, si se desea y se autoriza su coste/recursos.
6. Sincronización real, MFA, RLS, Realtime, conflictos y restauración multi-dispositivo en Supabase.
7. Pruebas de accesibilidad WCAG completas, lector de pantalla, rendimiento y navegadores objetivo.
8. Centro de desarrollo integrado, empaquetado de escritorio y despliegue de producción.

**Resultado:** Lote 03 integrado como ampliación local de AURION V2.0.0. Las comprobaciones automatizadas pasan, pero las limitaciones anteriores se mantienen explícitas y la compilación no se presenta como producción certificada.
