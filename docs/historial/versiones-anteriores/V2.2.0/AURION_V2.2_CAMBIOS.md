# AURION V2.2.0 — Consolidación de versiones y guía técnica unificada

## Cambios de esta edición

- Se unificaron las instrucciones del Editor Universal y DEVELOPMENT CORE en `GUIA_EDITOR_UNIVERSAL.md`, ahora titulada Guía unificada V2.2.
- La guía explica qué herramienta usar, flujos de edición, estados del canon, sincronización, seguridad, respaldo, terminal interna, sandbox, fragmentos y preparación de parches.
- Se retiraron las etiquetas V1.x de la interfaz activa y de los documentos vigentes. El encabezado del asistente de inteligencia ahora usa la identidad V2.2.
- Los manuales anteriores se conservaron en `docs/historial/`; no se eliminó su contenido.
- La versión de AURION, portada, exportaciones editoriales, metadatos de publicación y caché PWA se actualizó a 2.2.0.
- La documentación de Supabase ya no describe la migración de propietario único como una edición V1.1; identifica la migración por su nombre de archivo.
- Se actualizaron comentarios de versión antiguos en CSS, JavaScript y encabezados SQL sin cambiar la lógica de las migraciones.

## Compatibilidad preservada

Las claves internas `*-v1`, los formatos de datos heredados y las identidades de migraciones se mantienen cuando son necesarias para leer almacenamiento local y respaldos existentes. No son módulos V1 visibles. Cambiarlas sin una migración de datos podría hacer que AURION no encuentre progreso, borradores o respaldos anteriores.

## Herramientas que siguen diferenciadas

Editor Universal y DEVELOPMENT CORE se documentan en conjunto, pero no se fusionan en una sola herramienta de interfaz: el primero administra contenido editorial y el segundo prepara y prueba cambios técnicos. Mantenerlos separados evita que un cambio de código se confunda con una modificación del canon.
