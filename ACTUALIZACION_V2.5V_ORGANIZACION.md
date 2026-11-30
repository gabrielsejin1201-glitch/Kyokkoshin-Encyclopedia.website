# Actualización AURION V2.5V · Organización y carpetas

## Archivos que se reemplazan
- `index.html` — añade acceso persistente a Directorio general y Guía del administrador; mantiene el bootstrap público de Supabase.
- `app.js` — añade el directorio de navegación con acceso a los 10 libros y 100 capítulos, los bloques por área y la guía dentro de AURION. Parte de `AURION_appjs_corregido`.
- `styles.css` — estilos de directorio, guía y panel de carpetas.
- `asset-manager.js` — carpetas independientes, subcarpetas, renombrar, mover, eliminar de forma segura, filtro y respaldo ZIP que conserva la estructura.
- `supabase-bridge.js` — sincronización de carpetas y folder_id de recursos.
- `sw.js` — invalida la caché anterior y registra la migración y guía.
- `aurion-public-supabase.js` — configuración pública incluida en el ZIP de conexión que compartiste.

## Archivo nuevo
- `supabase/migration_v25_media_folders.sql` — crea `archive_media_folders` y la columna `archive_media.folder_id`.

## Documento nuevo
- `GUIA_ADMINISTRADOR_V2.5V.md` — guía fuera de la interfaz para consulta del propietario.

## Instalación
1. Descarga una copia de seguridad del sitio/repo antes de sustituir archivos.
2. Sube los archivos de este ZIP conservando las rutas indicadas. No borres ni reemplaces otros módulos.
3. En Supabase SQL Editor, ejecuta una sola vez `supabase/migration_v25_media_folders.sql`.
4. Espera a que GitHub Pages publique y abre AURION con `Ctrl + F5`.
5. Inicia sesión como propietario y crea una carpeta de prueba.
6. Añade una imagen de prueba, selecciona la carpeta, asóciala a un personaje o capítulo, marca la casilla de publicación y guarda.
7. En Modificar enciclopedia pulsa «Sincronizar cambios locales». Comprueba la carpeta y el recurso desde la galería pública/incógnito.

## Compatibilidad y límites
- Se conserva `V2.5V`; no se cambia el contenido de los libros ni capítulos.
- La migración es aditiva y no borra recursos anteriores. Los recursos ya existentes quedan con `folder_id = NULL` hasta que el administrador los organice.
- Las carpetas y recursos locales existentes se conservan en IndexedDB; el gestor sube la versión de IndexedDB de 1 a 2 sin eliminar el almacén `assets`.
- Los cambios de carpeta realizados sobre recursos ya publicados se guardan como pendientes y se aplican en la siguiente sincronización del propietario.
- Si la migración SQL aún no se ejecutó, las funciones antiguas de galería continúan cargando; las carpetas compartidas no estarán disponibles hasta ejecutar la migración.
- La IA permanece desactivada; este parche no agrega llamadas de IA, claves de proveedores ni servicios de pago.
- Las URLs públicas solo deben apuntar a archivos que se puedan compartir.

## Comprobaciones hechas
- Se comparó `app.js` corregido con el `app.js` del ZIP V2.5V existente. Se conservó la corrección previa que centraliza el panel Supabase y mantiene accesible el formulario de conexión.
- - Los cinco archivos JavaScript pasaron `node --check`.
- Las 144 pruebas automatizadas del proyecto pasaron (144/144), distribuidas en 15 archivos de prueba, incluidas las pruebas de navegación, respaldo multimedia, Supabase, service worker e integración estática.
- Se comprobó que la nueva migración es aditiva y que el service worker incluye las nuevas rutas.
- No se modificó `VERSION.txt`; la versión visible sigue siendo V2.5V.
