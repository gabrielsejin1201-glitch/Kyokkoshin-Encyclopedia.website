# Guía de uso — Editor Universal de Kyokkōshin V1.1

Esta guía describe las funciones incluidas en la revisión de construcción. La aplicación sigue siendo una web estática: el contenido compartido se guarda en Supabase, mientras que el código, los estilos y los archivos fuente se publican mediante GitHub Pages.

## 1. Abrir el editor

1. Abre la enciclopedia publicada mediante HTTPS.
2. Entra en **Modificar enciclopedia** y pulsa **Abrir editor universal**, o selecciona **Editor universal** en el menú lateral.
3. Para modificar el contenido compartido, inicia sesión con la cuenta que figure en `public.archive_admins`. Sin esa sesión, los cambios solo se guardan localmente en ese navegador.

## 2. Elegir una colección

El selector **Colección / tipo de contenido** permite trabajar con libros, textos editoriales de libros, capítulos, personajes, biografías ampliadas, habilidades, armas, organizaciones, acontecimientos, cosmología, energías, culturas, lenguas, modelos anatómicos, regiones anatómicas, emblemas, enfrentamientos, expedientes clasificados, patrimonio, lugares, investigaciones, instituciones, tecnología, especies, ecosistemas, tradiciones, gastronomía, instrumentos, obras, rutas comerciales, monedas, tratados, calendarios, unidades, fenómenos, bibliografía, cuerpos astronómicos, continentes, arquitectura, religiones, transporte, medicina, documentos, relaciones, Fragmento y colecciones personalizadas.

El selector **Registro existente** carga un elemento para modificarlo. Si se elige **Crear registro nuevo**, se crea una ficha adicional. Para datos que no encajan en una categoría predefinida, elige **Colección personalizada** y escribe su nombre.

## 3. Añadir cualquier tipo de información

Cada ficha incluye título, estado editorial, etiquetas, visibilidad y un campo de contenido principal de texto libre. El panel **Editor de campos estructurados** permite añadir propiedades propias de tipo texto, número, verdadero/falso, lista u objeto JSON, o valor nulo. El JSON completo permanece disponible para estructuras complejas, referencias, relaciones, listas, coordenadas, atributos y metadatos.

La estructura flexible permite registrar información nueva sin modificar el código fuente. No convierte automáticamente una ficha en una nueva página o herramienta visual: para eso se necesita una implementación de interfaz. Los registros de colecciones se consultan en **Registros ampliados** y sus tipos especializados también pueden aparecer en su módulo correspondiente.

## 4. Modificar capítulos y textos extensos

Para los cien capítulos originales, abre el capítulo y pulsa **Modificar capítulo**. Puedes cambiar el título, el estado editorial y los párrafos. El editor permite añadir párrafos y no impone un límite fijo de extensión. La referencia editorial es aproximadamente 15–20 párrafos sustanciales por capítulo y alrededor de 20 renglones visuales por párrafo en escritorio, pero la extensión debe responder al tema, no al relleno.

Para cambiar el resumen, etiquetas, número, libro asociado u otros metadatos del capítulo, cárgalo desde el Editor Universal. Los capítulos nuevos se crean allí y se vinculan a un libro mediante los campos del registro; después aparecen como volúmenes complementarios o capítulos complementarios sin sustituir los diez libros ni los cien capítulos originales.

El contenido **Texto continuo** debe usar párrafos conectados, sin numeración de párrafos y con vocabulario culto y técnico. La lectura estructurada sigue disponible para consulta breve.

## 5. Estado del canon y visibilidad

Estados documentales disponibles: **Confirmado**, **Pendiente**, **Interpretativo**, **Propuesta**, **Histórico** y **Descartado**. Utiliza Confirmado únicamente para decisiones canónicas aprobadas. Las propuestas creativas y los nombres nuevos deben mantenerse como Propuesta o Pendiente hasta su aprobación. Al guardar contenido editorial con la cuenta propietaria, se publica para visitantes de forma automática. Esta publicación no convierte una propuesta en canon: el estado documental sigue indicando si está pendiente, propuesta o confirmado. Los fragmentos de código de DEVELOPMENT CORE se mantienen privados.

No introduzcas como hechos las relaciones anatómicas o energéticas no verificadas. En el Atlas Anatómico-Energético, las regiones y capas son referencias documentales; una relación solo se resalta si ha sido introducida explícitamente y aprobada.

## 6. Guardar, archivar y restaurar

Pulsa **Guardar registro** para guardar la ficha. Con la cuenta propietaria y la migración universal aplicada, se sincroniza y publica automáticamente en Supabase. Si falla la conexión, queda local con estado pendiente y puede reintentarse desde **Sincronizar cambios locales**.

**Enviar a papelera** archiva el registro sin borrarlo definitivamente. La papelera permite restaurarlo. El historial guarda versiones anteriores; puedes restaurar una versión si es necesario. Para un registro que ya existe en el canon base, archivar crea una copia administrativa del registro y lo oculta de los índices visibles sin alterar el archivo original del paquete.

## 7. Bibliografía y referencias antiguas

Las referencias creadas desde el Editor Universal son registros versionados y compartibles. Las referencias que estaban guardadas únicamente en el navegador aparecen como **REFERENCIA LOCAL** en Bibliografía. Con sesión administradora, pulsa **Convertir en referencia editable** para pasarlas al registro universal y compartirlas. No se inventan autores, licencias ni URL.

## 8. Sincronización multidispositivo

1. Ejecuta `supabase/schema.sql` una sola vez en un proyecto nuevo.
2. Ejecuta `supabase/migration_universal_editor.sql` una sola vez después del esquema base. En esta revisión amplía los estados editoriales y crea el registro universal, historial y reglas de acceso.
3. Crea el usuario propietario en Supabase Authentication, copia su UUID y ejecuta `supabase/migration_single_owner_public_read.sql` después de reemplazar `REPLACE_WITH_OWNER_UUID`. Esta migración deja una sola membresía administrativa.
4. En cada dispositivo abre la misma página HTTPS y configura la misma Project URL y clave pública anon/publishable.
5. Inicia sesión con la cuenta propietaria en los dispositivos desde los que vas a editar. Los visitantes solo necesitan abrir la página pública.
6. Usa **Actualizar desde la nube** para recuperar contenido. Usa **Sincronizar cambios locales** para reintentar elementos que no se enviaron.

La migración universal debe estar instalada para que los registros `archive_records` se puedan consultar. Si Supabase devuelve un error de tabla no encontrada, verifica si existen `archive_records` y `archive_record_revisions` antes de ejecutar la migración. No ejecutes el esquema base repetidamente.

## 9. Conflictos y copias de seguridad

Cuando un registro universal cambió localmente y en la nube, el editor presenta ambas versiones y permite conservar la local o utilizar la remota. Para capítulos, el panel de conflictos permite revisar y resolver las versiones. Crea respaldos JSON antes de cambios importantes. Los respaldos estructurados no incluyen necesariamente los binarios de IndexedDB; descarga o publica los archivos multimedia por separado.

## 10. Alcance y límites actuales

El Editor Universal administra el contenido y los campos de información de las colecciones enumeradas. Para prototipar código HTML, CSS y JavaScript, validar JSON, revisar/descargar SQL o editar Python existe ahora DEVELOPMENT CORE; este módulo no modifica directamente los archivos publicados ni ejecuta comandos del sistema operativo. El Atlas Anatómico-Energético de esta revisión es un modelo esquemático 2D con vistas conceptuales; no es un modelo médico 3D. El estudio de emblemas crea símbolos vectoriales básicos con variantes visuales, pero no equivale todavía a un editor profesional de ilustración por capas y fotogramas clave. Las visualizaciones experimentales del Laboratorio no crean datos canónicos.

El funcionamiento con el proyecto Supabase del propietario requiere ejecutar la migración, tener RLS correctamente aplicado y comprobar la conexión real. La publicación pública de una ficha se realiza automáticamente al guardarla con la cuenta propietaria y conexión a Supabase. La aplicación no sincroniza por defecto favoritos, notas privadas, ajustes personales ni progreso de lectura.

## 11. Biblioteca multimedia compartida: metadatos, papelera y privacidad

Los recursos compartidos muestran controles de edición de metadatos y de archivado/restauración cuando hay una sesión administradora. El archivado actualiza el registro de `archive_media` (`is_deleted=true` y `is_published=false`) y conserva una instantánea en `archive_media_revisions`; la restauración vuelve a publicar los metadatos. Los visitantes solo consultan filas con `is_published=true` y `is_deleted=false`.

**Límite de privacidad importante:** en esta revisión el bucket `archive-media` se configura como público para que GitHub Pages pueda mostrar directamente imágenes y otros recursos. Por tanto, ocultar un registro o archivarlo impide que aparezca en la interfaz, pero no revoca necesariamente un URL público que ya se haya copiado o compartido. No subas a ese bucket archivos sensibles o privados. Para recursos estrictamente privados se necesitaría un bucket privado y enlaces firmados, que no forman parte de esta implementación.


## Borradores y publicación pública

Los elementos nuevos se publican automáticamente al guardarse con la cuenta propietaria. Las transiciones y la estructura visual de la aplicación no forman parte de los campos editables del Editor Universal. El botón «Sincronizar cambios locales» envía los pendientes, pero conserva el estado de visibilidad seleccionado.

Los recursos multimedia se almacenan en el bucket público `archive-media`; aunque su ficha quede sin publicar, el archivo binario puede abrirse mediante una URL directa si alguien la conoce. No utilices ese bucket para archivos sensibles o privados.


## 12. DEVELOPMENT CORE: código, terminal y parches

El apartado **DEVELOPMENT CORE** complementa el Editor Universal. La terminal ejecuta comandos internos permitidos; el editor trabaja con HTML, CSS, JavaScript, JSON, SQL y Python. HTML/CSS/JavaScript se previsualizan en un iframe aislado con CSP restrictiva. JSON se valida; SQL se revisa y descarga sin ejecutarse contra Supabase; Python se edita y descarga, pero necesita un intérprete externo.

Los fragmentos se guardan localmente en IndexedDB. Con sesión administradora y la migración universal instalada, **Guardar privado en nube** almacena el fragmento como registro `development_snippet` no publicado dentro de `archive_records`; desde otro dispositivo puedes iniciar sesión con la misma cuenta y usar **Consultar nube**. Los fragmentos permanecen privados.

**Preparar parche** crea una propuesta de archivo con ruta relativa. **Exportar paquete de cambios** descarga un JSON que debes revisar, respaldar y aplicar manualmente en una rama de desarrollo. La web de GitHub Pages no puede sobrescribir los archivos de su propio repositorio desde el navegador. La opción **Aplicar CSS temporal a esta sesión** solo introduce un estilo en la pestaña actual; se puede retirar con el botón correspondiente o recargando la página.

Consulta `GUIA_DEVELOPMENT_CORE_V1.1.md` para los comandos, pasos completos, límites de ejecución, sincronización privada y procedimiento de despliegue.

## 13. Guía operativa completa: editar la enciclopedia sin tocar código

### A. Abrir y localizar contenido

1. Abre **Modificar enciclopedia** desde la pantalla de inicio o el menú lateral.
2. Entra en **Editor Universal**.
3. En **Colección / tipo de contenido**, selecciona la clase que quieres administrar: personaje, habilidad, arma, organización, acontecimiento, cosmología, energía, cultura, lengua, región anatómica, emblema, documento, tecnología, cuerpo celeste u otra categoría disponible.
4. En **Registro existente**, elige un registro para editarlo. Para crear uno nuevo, selecciona **Crear registro nuevo**.
5. Usa la búsqueda y los filtros de tipo/estado para localizar registros; si un registro procede del catálogo base, el editor lo identifica como tal.

### B. Crear una ficha nueva

1. Selecciona el tipo adecuado. Si no existe, elige **Colección personalizada**.
2. Introduce título y contenido principal. El título debe identificar unívocamente la ficha dentro de su colección.
3. Elige el estado editorial correcto: Confirmado, Pendiente, Interpretativo, Propuesta, Histórico o Descartado.
4. Añade etiquetas para facilitar la búsqueda.
5. En **Editor de campos estructurados**, añade propiedades adicionales. Los campos compatibles incluyen texto, número, booleano, lista, objeto JSON y valor nulo. El objeto JSON permite representar estructuras anidadas, coordenadas, relaciones explícitas, fechas, atributos y metadatos.
6. Añade las relaciones y referencias que estén documentadas. No inventes relaciones anatómicas, energéticas, genealógicas o cronológicas para completar una ficha.
7. Pulsa **Guardar registro**; la cuenta propietaria publica automáticamente los cambios al sincronizarlos.
8. Con sesión administrativa y migración universal instalada, el registro puede sincronizarse como privado. Comprueba el estado de sincronización antes de cerrar la página.

### C. Editar un registro existente

1. Selecciona su colección y luego el registro en el selector.
2. Modifica título, descripción, estado, etiquetas o campos estructurados.
3. Si es un elemento base, comprueba que el editor lo identifica como registro de origen; no crees una segunda ficha para sustituirlo.
4. Pulsa **Guardar registro**. Si se produce un conflicto, compara la versión local y la remota; conserva la versión adecuada o fusiona manualmente los campos compatibles.
5. Revisa el historial para confirmar que la versión anterior se conservó.

### D. Editar libros y capítulos

- **Texto de un capítulo:** abre el capítulo y pulsa **Modificar capítulo**. Edita sus párrafos, agrega o elimina bloques y guarda. La longitud es orientativa: 15–20 párrafos sustanciales y alrededor de 20 renglones visuales por párrafo en escritorio cuando el tema lo justifique; no añadas contenido repetitivo para alcanzar una cuota.
- **Metadatos de capítulo:** cárgalo desde el Editor Universal para cambiar título, resumen, etiquetas, estado y datos estructurados. La edición dedicada controla los párrafos; el Editor Universal controla sus metadatos.
- **Texto editorial de un libro:** utiliza el tipo **Texto editorial de libros** y el registro relacionado con el libro correspondiente.
- **Nuevo capítulo o volumen complementario:** crea un registro de tipo Capítulo o Libro y asigna el identificador/volumen en los campos estructurados. Los elementos nuevos se incorporan como complementarios; no sustituyen los diez libros ni los cien capítulos originales.
- **Texto continuo:** redacta párrafos conectados sin numerar cada párrafo. Utiliza vocabulario culto, técnico y elaborado; mantén referencias, imágenes y diagramas junto al pasaje al que pertenecen.

### E. Publicación y estado del canon

1. Guarda con la cuenta propietaria: las fichas editoriales, capítulos, apartados y recursos se sincronizan y publican automáticamente cuando Supabase está conectado.
2. Los visitantes pueden leer el contenido publicado sin iniciar sesión; solo la cuenta propietaria puede escribir.
3. Si no hay conexión, los cambios permanecen pendientes en el dispositivo y se pueden reintentar con **Sincronizar cambios locales**.
4. La publicación no convierte una propuesta en canon. Solo selecciona **Confirmado** cuando exista aprobación expresa del creador. Los fragmentos de código de DEVELOPMENT CORE permanecen privados.

### F. Archivar, restaurar y comparar versiones

- Usa **Enviar a papelera** para retirar una ficha sin borrarla definitivamente.
- Entra en la papelera para restaurar un registro cuando corresponda.
- Consulta el historial de revisiones para comparar contenido anterior y actual.
- Antes de vaciar una papelera o eliminar definitivamente un recurso, exporta un respaldo y confirma la acción.
- En conflictos entre dispositivos, no sobrescribas sin comparar las dos versiones.

### G. Añadir archivos a un capítulo o expediente

1. Abre **Mis archivos y recursos** o la biblioteca multimedia.
2. Selecciona archivos o arrástralos a la zona de carga.
3. Completa título, categoría, descripción, autoría, fuente y licencia.
4. Asocia el recurso con la biblioteca general, un personaje, capítulo o apartado.
5. Para insertarlo dentro de un capítulo, elige la posición correspondiente al bloque o párrafo.
6. Revisa la previsualización y abre la imagen en el visor ampliado.
7. Publica el recurso únicamente si quieres que visitantes lo consulten.

**Límite de privacidad de esta revisión:** el bucket `archive-media` es público. No subas credenciales, documentos personales ni archivos sensibles. La visibilidad de la ficha no convierte en privado el URL de un archivo ya almacenado en ese bucket.

### H. Qué significa «todo editable» y qué no significa

El Editor Universal permite crear y modificar el contenido, metadatos y campos estructurados de las colecciones soportadas, y permite crear tipos de contenido personalizados. No reescribe automáticamente el código HTML/CSS/JavaScript ni crea por sí solo una interfaz visual nueva para cada tipo de ficha. Los tipos personalizados aparecen como registros y se pueden relacionar con otros elementos. Para cambiar el comportamiento visual de la aplicación, prepara código en **DEVELOPMENT CORE**, exporta un parche, revísalo y aplícalo manualmente en una rama de desarrollo antes de publicar.

## 14. Flujo recomendado entre Editor Universal y DEVELOPMENT CORE

1. Define primero el tipo de información y sus campos en el Editor Universal.
2. Introduce algunos registros de prueba y valida sus relaciones.
3. Si basta con una ficha consultable, usa la vista de **Registros ampliados**; no hace falta programar un módulo nuevo.
4. Si necesitas una nueva herramienta visual, prototipa su interfaz en DEVELOPMENT CORE y prueba HTML/CSS/JavaScript en el iframe aislado.
5. Guarda el fragmento local y exporta el espacio de trabajo.
6. Prepara un parche con una ruta relativa. Revisa el JSON y aplícalo manualmente en una copia del repositorio.
7. Ejecuta pruebas y verifica en una rama de previsualización antes de desplegar a GitHub Pages.
8. Solo después de desplegar el código, vuelve al Editor Universal para cargar y publicar los datos que utilizará el nuevo módulo.

Este flujo mantiene separadas las modificaciones de contenido y las modificaciones de código, y permite revisar ambas antes de hacerlas públicas.
