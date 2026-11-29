# DEVELOPMENT CORE — Guía de uso y seguridad

**KYOKKŌSHIN — ARCHIVO DEL EQUILIBRIO · V1.0**

DEVELOPMENT CORE reúne una terminal de comandos internos, editor de código, vista previa aislada, biblioteca de scripts, guardado local, sincronización privada opcional y preparación de parches. Está diseñado para facilitar el trabajo sobre la enciclopedia sin convertir el navegador en una terminal con acceso al ordenador.

## 1. Abrir DEVELOPMENT CORE

1. Abre Kyokkōshin desde GitHub Pages o desde el servidor local `iniciar-local.bat`.
2. Abre el menú lateral y selecciona **DEVELOPMENT CORE**. También puedes pulsar `Ctrl + /`.
3. La página muestra el estado de la estructura editorial, el estado de Supabase, la terminal, el editor y la vista previa.
4. El Editor Universal continúa siendo el lugar principal para modificar datos y contenido de la enciclopedia. DEVELOPMENT CORE se utiliza para probar código, guardar fragmentos y preparar propuestas de cambios técnicos.

## 2. Terminal de comandos

La terminal interpreta únicamente comandos internos autorizados por la aplicación. No ejecuta PowerShell, Bash, CMD, Git, procesos del sistema operativo ni comandos arbitrarios.

| Comando | Acción |
|---|---|
| `help` / `ayuda` | Mostrar los comandos disponibles. |
| `clear` / `limpiar` | Limpiar la salida visible de la terminal. |
| `status` / `estado` | Consultar el estado de la estructura base y Supabase. |
| `validate` / `validar` | Revisar comprobaciones estructurales básicas: diez libros, cien capítulos, IDs y títulos. No sustituye QA completo. |
| `backup` / `respaldo` | Solicitar el respaldo JSON del Archivo. Los fragmentos de código se exportan además desde la propia biblioteca de desarrollo. |
| `cloud` / `nube` | Consultar el estado de conexión y la sesión administrativa. |
| `books` / `libros` | Listar los libros base. |
| `chapters` / `capitulos` | Mostrar el número de capítulos de la estructura base. |
| `characters` / `personajes` | Mostrar el recuento y abrir el catálogo de personajes. |
| `modules` / `módulos` | Listar los destinos reconocidos. |
| `snippets` / `fragmentos` | Mostrar el recuento de fragmentos disponibles. |
| `save` / `guardar` | Guardar el fragmento activo localmente. |
| `preview` / `previsualizar` | Actualizar la vista previa aislada. |
| `home` / `inicio` | Abrir el Centro de operaciones. |
| `editor` | Abrir el Editor Universal. |
| `manual` | Abrir el Manual de usuario. |
| `network` / `red` | Abrir la Red de interconexiones. |
| `assets` / `archivos` | Abrir Mis archivos y recursos. |
| `settings` / `configuración` | Abrir Configuración. |
| `book 1` … `book 10` | Abrir uno de los diez libros. |
| `go <módulo>` / `ir <módulo>` | Abrir un módulo de la lista permitida. |
| `search <texto>` / `buscar <texto>` | Buscar en títulos base de libros, capítulos y personajes. |
| `open <término>` / `abrir <término>` | Abrir una coincidencia de libro, capítulo, personaje o módulo. |

Los comandos se ejecutan en la aplicación; no se interpretan como instrucciones de la terminal de Windows o del sistema operativo.

## 3. Editor de código

El editor trabaja con seis pestañas:

- **HTML:** estructura de la página de prueba.
- **CSS:** apariencia de la página de prueba.
- **JavaScript:** interacciones ejecutadas dentro de la vista previa aislada.
- **JSON:** datos y configuraciones; el botón Ejecutar / revisar valida el JSON.
- **SQL:** consultas y migraciones en modo revisión/descarga. No se ejecutan desde el navegador.
- **Python:** edición y descarga de archivos `.py`. La página estática no incluye un intérprete Python.

Cada pestaña conserva su contenido dentro del espacio de código actual. Los cambios se guardan como borrador de trabajo en IndexedDB después de una breve pausa al escribir. Pulsa **Guardar fragmento** para añadirlo a la biblioteca local. `Ctrl + S` también guarda el fragmento cuando el editor de código tiene el foco.

## 4. Vista previa aislada

1. Edita HTML, CSS o JavaScript.
2. Pulsa **Ejecutar / revisar** o **Actualizar vista previa**.
3. El resultado se muestra dentro de un `iframe` con atributo `sandbox="allow-scripts"` y una Content Security Policy restrictiva.
4. La vista previa no comparte el origen con la aplicación principal, no puede leer su DOM, sus cookies, su almacenamiento, la sesión de Supabase ni las credenciales configuradas.
5. La CSP bloquea conexiones de red, formularios, iframes anidados, workers, objetos y recursos externos. Para imágenes de prueba utiliza datos locales `data:` o `blob:`.
6. Los mensajes `console.log`, `console.warn`, `console.error` y errores de ejecución se muestran en la consola de la vista previa cuando el navegador los reporta.

La vista previa es un entorno de prototipado. No es un entorno de producción ni una garantía de que el código funcionará dentro de la enciclopedia real. Un bucle infinito o un script excesivamente pesado puede bloquear la vista previa; reinicia el módulo o recarga la página para retirarlo.

## 5. Aplicación temporal de CSS

El botón **Aplicar CSS temporal a esta sesión** inserta el CSS activo en la página actual del navegador. Es una prueba local y reversible, no una modificación de los archivos fuente.

- **Retirar CSS temporal** elimina la hoja temporal.
- Recargar la página también retira el estilo temporal.
- Un CSS mal diseñado puede ocultar botones, cambiar tamaños o afectar la navegación de esta pestaña. Conserva el código original y utiliza la vista previa aislada primero.

No se permite aplicar JavaScript arbitrario directamente al contexto principal de la enciclopedia.

## 6. Biblioteca de scripts y sincronización privada

**Guardar fragmento** almacena el proyecto actual en IndexedDB de este navegador. **Exportar espacio** descarga un JSON con el espacio activo y la biblioteca local de fragmentos; **Importar espacio** permite recuperar un archivo JSON previamente exportado.

Para sincronizar los fragmentos entre dispositivos:

1. Ejecuta en Supabase el esquema base y la migración del Editor Universal si todavía no están instalados. La tabla `archive_records` debe existir.
2. Configura la misma Project URL y clave pública en cada navegador.
3. Inicia sesión con la cuenta administradora autorizada en `archive_admins`.
4. Pulsa **Guardar privado en nube** para subir el fragmento activo como registro `development_snippet` con `is_published=false`.
5. En otro dispositivo, inicia sesión con la misma cuenta y pulsa **Consultar nube** o **Actualizar biblioteca**.

Los fragmentos se guardan como registros privados en `archive_records` y sus revisiones quedan sujetas al historial universal existente. No se publican a visitantes. Si la tabla o la migración no existe, la biblioteca local sigue funcionando y el módulo mostrará el error de sincronización.

## 7. Preparación de parches

El campo **Ruta relativa del archivo** permite indicar la ruta de destino del código activo. La aplicación rechaza rutas absolutas y segmentos `..` para evitar que el paquete de cambios intente escapar de su carpeta.

1. Selecciona la pestaña de código que vas a proponer.
2. Introduce la ruta relativa, por ejemplo `custom-snippets/mi-panel.css`.
3. Pulsa **Preparar parche**.
4. Repite el proceso para otros archivos si es necesario.
5. Pulsa **Exportar paquete de cambios** para descargar un JSON con archivos, contenido e instrucciones.
6. Revisa el paquete, crea una copia de seguridad del repositorio, aplica manualmente los cambios en una rama de pruebas y ejecuta QA antes de publicar.

**Exportar un parche no cambia la aplicación.** GitHub Pages entrega archivos estáticos y el navegador no puede sobrescribir los ficheros de su propio repositorio. Para automatizar publicaciones futuras se necesita un flujo de GitHub Actions o una herramienta externa con permisos mínimos y secretos protegidos; esos tokens nunca deben colocarse en el JavaScript público.

## 8. Cómo usarlo junto con el Editor Universal

- Utiliza **Editor Universal** para modificar libros, capítulos, personajes, habilidades, armas, cosmología, culturas, organizaciones, eventos, emblemas, regiones y tipos de contenido personalizados.
- Utiliza **DEVELOPMENT CORE** para prototipar HTML/CSS/JavaScript, validar JSON, preparar archivos SQL o Python para descarga, guardar fragmentos, ejecutar comandos internos, previsualizar interfaces y exportar parches.
- Para añadir un nuevo tipo de ficha sin programar, crea una colección personalizada en el Editor Universal.
- Para convertir una nueva idea en un módulo visual, primero prototipa su interfaz en el sandbox; después prepara el parche, revísalo y aplícalo en el repositorio de desarrollo.

El Editor Universal modifica el contenido de la enciclopedia. DEVELOPMENT CORE permite preparar y probar código, pero no reemplaza el ciclo de desarrollo, revisión y despliegue de los archivos fuente.

## 9. Seguridad y limitaciones

- No introduzcas contraseñas, tokens privados ni claves `service_role` en fragmentos, parches o archivos publicados.
- La clave `anon` / `sb_publishable` puede utilizarse en el cliente únicamente con RLS y Storage Policies correctamente configuradas.
- SQL se descarga y revisa, pero no se ejecuta desde esta página. Ejecuta migraciones manualmente en Supabase SQL Editor después de verificar y respaldar el proyecto.
- Python se edita y descarga; para ejecutarlo necesitas un entorno Python separado.
- La terminal no tiene acceso al sistema de archivos del ordenador ni a procesos del sistema operativo.
- Los fragmentos almacenados en Supabase permanecen privados por defecto; no marques los scripts como publicados.
- El CSS temporal solo afecta a la pestaña actual.
- La aplicación requiere una prueba real con el Supabase del propietario para certificar la sincronización entre dispositivos.

## 10. Teclas rápidas

| Atajo | Acción |
|---|---|
| `Ctrl + /` | Abrir DEVELOPMENT CORE y enfocar la terminal. |
| `Ctrl + S` | Guardar el fragmento mientras el editor de código tiene el foco. |
| `Ctrl + K` | Enfocar búsqueda global. |
| `Esc` | Cerrar modales o salir de pantalla completa. |

---

**Regla operativa:** el código experimental se prueba en sandbox; los datos editoriales se gestionan en el Editor Universal; las modificaciones de fuente se exportan como parches y se revisan en una copia de desarrollo antes de su despliegue.
