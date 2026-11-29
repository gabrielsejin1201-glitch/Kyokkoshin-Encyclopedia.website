# AURION 2.1.0 — Cambios de navegación y mantenimiento

## Cambios incluidos

- Se unificaron los accesos visibles a Academia del Archivo y Energy Protocol. Los identificadores antiguos redirigen al módulo seleccionado para mantener compatibilidad con enlaces guardados.
- Se retiraron insignias V1/V2 y etiquetas de lote innecesarias del menú y de títulos principales; los documentos históricos se conservan en subcarpetas de `docs/historial/`.
- Se agruparon categorías del menú lateral con paneles plegables cuyo estado se guarda en el navegador.
- Se añadieron controles **Anterior / Siguiente** para el historial de páginas y atajos `Alt + ←` / `Alt + →`.
- Se añadieron controles **Capítulo anterior / siguiente** en la parte superior e inferior de cada capítulo.
- Se actualizó la identificación de la edición a 2.1.0.
- Se consolidó la documentación general en `GUIA_AURION.md`; las tres guías generales breves anteriores se archivaron para dejar un solo manual activo.
- Se archivaron documentos y scripts de prototipos previos sin eliminarlos.
- El selector de idioma ahora indica claramente que la interfaz inglesa completa está pendiente, en vez de ofrecer una opción parcial.

## Compatibilidad

Se conserva la estructura de los diez libros y cien capítulos, identificadores documentales, datos locales y módulos. Los nombres de ruta históricos `protocol` y `learning-academy` se redirigen a los módulos completos `protocol-studio` y `academy-studio`.

## Pendiente de validación manual

La revisión de navegador visual, pruebas con ratón/teclado/táctil, rendimiento real, sincronización Supabase y restauración remota deben realizarse en el equipo del propietario.

- Se corrigió una ruta huérfana de Academia: el menú ahora abre el módulo real del Lote 07, en lugar de una ruta antigua sin renderizador.
- Se archivaron los informes de los Lotes 01–08 y el QA acumulado en `docs/historial/informes-lotes/`; las especificaciones maestras previas quedaron en `docs/historial/especificaciones-anteriores/`.
- Se actualizó la guía de Supabase, el iniciador de Windows y la portada de exportaciones a la versión 2.1.0.
- Se fusionaron las dos Academias en una sola pantalla: 10 rutas de departamento + 6 tutoriales guiados + progreso + logros.
- La navegación con `noHistory` ahora reemplaza la entrada actual del historial para evitar que Anterior / Siguiente quede desfasado después de acciones internas.
