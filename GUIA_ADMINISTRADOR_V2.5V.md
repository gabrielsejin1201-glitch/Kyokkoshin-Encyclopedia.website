# AURION V2.5V — Guía del administrador

## 1. Navegar sin perderse

- **Logotipo AURION:** vuelve al Centro de operaciones.
- **Buscador global:** busca libros, capítulos, personajes y registros. `Ctrl + K` enfoca el buscador.
- **Índice lateral:** los encabezados agrupan módulos en bloques desplegables. El botón de menú contrae o restaura el índice.
- **Directorio general:** reúne enlaces a todos los módulos y a los 100 capítulos. La cabecera de cada página incluye un botón «Directorio».
- **Guía del administrador:** acceso permanente a esta guía desde la cabecera y el índice lateral.
- **Barra inferior:** accesos rápidos a las secciones más utilizadas.
- **Panel contextual derecho:** pestañas Referencias, Relaciones y Datos.
- **Historial de página:** en los expedientes que lo muestran, los botones Anterior y Siguiente permiten volver a páginas visitadas.

## 2. Abrir un capítulo exacto

1. Pulsa **Directorio**.
2. Despliega **Enciclopedia central**.
3. Abre el libro correspondiente.
4. Pulsa el capítulo exacto.
5. Para editarlo, abre **Modificar enciclopedia**, selecciona el capítulo y pulsa **Editar capítulo seleccionado**. En los capítulos también puede aparecer el botón **Modificar capítulo**.

## 3. Subir una imagen

1. Abre **Mis archivos y recursos**.
2. Pulsa **Selecciona o arrastra tus recursos**.
3. Completa **Título / colección**, **Tipo de recurso**, **Asociar a**, posición, autoría, licencia y descripción.
4. En **Carpeta independiente**, selecciona una carpeta. Esta organización es independiente del destino: puedes guardar una imagen en `Ilustraciones` y asociarla al personaje Kyokkōshin.
5. Marca **Quiero compartir estos recursos con los visitantes** si deseas publicarlos.
6. Pulsa **Guardar en mi biblioteca**.
7. Con una sesión administradora activa, la aplicación intenta subirlos al bucket `archive-media`. Si el intento no se realiza o falla, quedan en IndexedDB con estado pendiente.
8. Para reintentar los elementos pendientes, abre **Modificar enciclopedia → Sincronización compartida · Supabase → Sincronizar cambios locales**.

## 4. Administrar carpetas independientes

En **Mis archivos y recursos**, el panel **Carpetas independientes** permite:

- **Crear carpeta:** escribe su nombre y pulsa «Crear carpeta». Si estás dentro de otra carpeta, puedes crear una subcarpeta en esa ubicación.
- **Abrir carpeta:** pulsa su tarjeta o nombre para ver sus subcarpetas y filtrar los recursos.
- **Todas las carpetas:** vuelve al nivel raíz.
- **Carpeta superior:** sube un nivel.
- **Renombrar:** cambia el nombre sin alterar los archivos.
- **Mover recurso:** usa el selector «CARPETA» de cada tarjeta.
- **Eliminar carpeta:** requiere confirmación. Los recursos y subcarpetas se mueven a la carpeta superior; no se borran las imágenes.
- **Filtro de carpetas:** el selector junto a los filtros limita la biblioteca a una carpeta, a recursos sin carpeta o a todas las carpetas.

Las carpetas locales se sincronizan antes que sus recursos cuando pulsas «Sincronizar cambios locales». Al abrir el organizador con la sesión administradora, AURION consulta también las carpetas remotas y las incorpora a la biblioteca de ese navegador, conservando los cambios locales pendientes. Para sincronizar carpetas entre navegadores y visitantes, ejecuta una vez la migración `supabase/migration_v25_media_folders.sql`.

## 5. Panel Supabase

Ruta: **Modificar enciclopedia → Sincronización compartida · Supabase**.

- **Guardar conexión:** guarda la Project URL y la clave pública `anon`/`publishable`.
- **Iniciar sesión de administrador:** inicia la sesión del propietario autorizado.
- **Cerrar sesión:** termina la sesión de administración en ese navegador.
- **Actualizar desde la nube:** consulta y actualiza los datos remotos. No sube recursos locales pendientes.
- **Sincronizar cambios locales:** publica cambios editoriales, registros y recursos multimedia marcados para compartir; también sincroniza carpetas y movimientos pendientes.

El estado esperado para publicar es **CONECTADA · ADMINISTRADOR**. No pongas una clave `service_role` o `sb_secret_` en el navegador.

## 6. Biblioteca multimedia compartida

Ruta: **Biblioteca multimedia**.

- La galería compartida agrupa los recursos por carpeta.
- En tarjetas publicadas puedes ampliar imágenes.
- Con sesión administradora puedes editar metadatos y carpeta, archivar un recurso o restaurarlo si está en papelera.
- Archivar una ficha no equivale a borrar permanentemente el archivo binario del Storage.

## 7. Copias de seguridad

Ruta: **Mis archivos y recursos → Respaldo de archivos multimedia**.

- **Exportar biblioteca multimedia:** genera un ZIP con binarios, etiquetas, destino y carpetas.
- **Restaurar biblioteca multimedia:** incorpora el ZIP conservando la estructura de carpetas y los identificadores.
- **Versiones y respaldo:** gestiona copias editoriales JSON y versiones de trabajo.

Crea una copia antes de restaurar. Los respaldos JSON editoriales no incluyen los binarios de imágenes; utiliza también el ZIP multimedia.

## 8. Solución rápida de problemas

- **No aparece una imagen en la galería:** comprueba que «Quiero compartir estos recursos con los visitantes» quedó marcado y que la cuenta propietaria estaba conectada.
- **Sigue indicando guardado local:** entra en Modificar enciclopedia y pulsa «Sincronizar cambios locales».
- **No aparecen las carpetas desde otro navegador:** confirma que ejecutaste `migration_v25_media_folders.sql` en Supabase y vuelve a cargar la página.
- **No se puede editar o publicar:** inicia sesión con el usuario cuyo UUID está autorizado en `archive_admins`.
- **No ves los cambios nuevos:** usa `Ctrl + F5` o vuelve a abrir AURION para actualizar los recursos del navegador.

## 9. Seguridad

El bucket `archive-media` es público para lectura. No subas contraseñas, documentos privados ni información sensible. Solo publica archivos que tengas derecho a compartir.
