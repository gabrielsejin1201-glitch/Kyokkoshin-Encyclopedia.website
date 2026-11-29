# AURION V2.3.0 — Mejoras de funcionamiento local y robustez

**Fecha:** 29 de noviembre de 2026

## Aplicación

- La carga del cliente Supabase pasó a ser diferida: solo ocurre cuando el proyecto tiene URL HTTPS y clave pública configurada.
- Se bloquea el almacenamiento de claves secretas y `service_role` en el navegador.
- La página de versiones añade una estimación de almacenamiento local y un control para actualizarla.
- El guardado del núcleo ahora captura errores de cuota y muestra un aviso en lugar de detener silenciosamente el flujo.
- El respaldo JSON incorpora espacios locales de los módulos, con lista permitida de claves y prefijos. No exporta credenciales ni configuración de Supabase.
- La restauración valida contenedores, matrices y objetos antes de reemplazar el estado, exige confirmación y limita el archivo de entrada.
- Se refuerza el modo offline: caché con prefijo propio, navegación online-first con `index.html` de respaldo y respuesta 503 para recursos estáticos realmente ausentes.
- Se agregan enlace para saltar al contenido, región viva para anunciar la sección actual y `aria-current` en la navegación activa.
- Se mantienen tres perfiles de visualización: Rendimiento, Equilibrado y Cinemático.
- Se actualizan la versión, la guía, el README, las notas y la caché PWA.
- Se corrige la etiqueta residual de edición 2.2 en la portada principal y el encabezado residual V2.2 en la hoja de módulos, se ordenan las notas V2.2 en el historial y se corrige el índice relativo de las guías históricas.
- Se documentan los límites verificados de esta edición para no confundir pruebas automáticas con una validación visual completa.

## Datos y compatibilidad

Se conservan IDs, claves y formatos heredados para no invalidar los datos locales existentes. Los respaldos antiguos con `format: kyokkoshin-archive-backup` siguen aceptándose si la estructura de sus campos es válida.

## No se cambió

- No se alteró el canon ni se redactó contenido nuevo para los libros.
- No se activó la IA externa ni se modificó el presupuesto de 0 COP.
- No se configuró Supabase ni se guardaron credenciales.
- No se ejecutó un despliegue ni se configuró dominio u hosting.
