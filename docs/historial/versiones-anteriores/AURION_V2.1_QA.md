# AURION 2.1.0 — Informe de calidad (QA)

## Alcance revisado

- Unificación de accesos duplicados a Academia y Energy Protocol; se retiraron las entradas antiguas del menú.
- Academia principal consolidada: 10 rutas prácticas de departamentos, 6 tutoriales paso a paso, 8 desafíos compartidos de Energy Protocol y logros.
- Las rutas antiguas `learning-academy` y `protocol` redirigen a los módulos completos `academy-studio` y `protocol-studio`. El progreso disponible de la Academia anterior se migra al espacio nuevo.
- Navegación por historial con botones Anterior / Siguiente y atajos `Alt + ←` / `Alt + →`. Las acciones internas reemplazan la entrada actual para evitar desajustes del historial.
- Navegación anterior/siguiente entre capítulos.
- Categorías del menú lateral plegables, con preferencia local.
- Guía principal condensada y consolidada; informes de lotes, manuales anteriores y especificaciones previas archivados.
- Actualización de la versión visible, del iniciador de Windows y de la caché del Service Worker.

## Validaciones automatizadas y estáticas

- Batería Node.js: **125 pruebas aprobadas, 0 fallidas**.
- Sintaxis JavaScript: **33 archivos** comprobados con `node --check` (21 archivos principales y 12 pruebas).
- Hojas CSS: **9**.
- Navegación lateral: **47 rutas únicas**, sin duplicados ni insignias antiguas V1/V2/LOTE.
- Identificadores HTML: **35**, sin duplicados.
- Referencias locales de HTML: **35**, sin archivos faltantes.
- Caché offline: **105 recursos**, sin rutas faltantes ni duplicados.
- Estructura de datos: los tests confirman **10 libros y 100 capítulos**.
- Integridad del ZIP: comprobada al empaquetar la entrega.

## No certificado en este entorno

- No se completó una sesión visual en navegador automatizado; el proceso de navegador no respondió de forma fiable.
- No se han probado credenciales ni servicios reales de Supabase.
- No se han probado sincronización entre dos dispositivos ni restauración real de medios en el equipo propietario.
- La revisión manual en PC y móvil sigue siendo necesaria.

## Límites funcionales que permanecen

- Los 100 capítulos están indexados; el desarrollo editorial específico de varios capítulos continúa pendiente.
- La interfaz completa en inglés aún no está terminada; el selector se mantiene deshabilitado para evitar una traducción parcial.
- IA externa desactivada: presupuesto autorizado **0 COP**.
- Simuladores y visualizaciones 3D mantienen los límites educativos y de formatos descritos en `GUIA_AURION.md`.

Las pruebas automatizadas y estáticas no equivalen a aprobación visual ni a certificación de producción.
