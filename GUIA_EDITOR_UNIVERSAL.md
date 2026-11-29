# AURION — Guía unificada de edición y desarrollo V2.5V

**Edición vigente: V2.5V · Archivo del Equilibrio**  
Este manual integra las instrucciones del Editor Universal y DEVELOPMENT CORE en una sola guía. No son dos versiones de la misma herramienta: se complementan. El Editor Universal administra el contenido; DEVELOPMENT CORE prepara y prueba cambios técnicos.

## 1. Qué herramienta debo usar

| Necesitas… | Abre… | Qué hace |
|---|---|---|
| Editar un libro, capítulo, personaje, técnica, arma, cultura o ficha | **Editor Universal** | Modifica contenido, metadatos, relaciones, estados editoriales e historial. |
| Crear una colección o tipo de ficha nuevo | **Editor Universal** | Añade registros y propiedades estructuradas sin tocar el código. |
| Probar HTML, CSS o JavaScript | **DEVELOPMENT CORE** | Edita y previsualiza código en un entorno aislado. |
| Validar JSON, preparar SQL o guardar scripts Python | **DEVELOPMENT CORE** | Revisa o prepara archivos; no ejecuta SQL ni Python desde el navegador. |
| Crear una propuesta de cambio en archivos de la web | **DEVELOPMENT CORE** | Prepara un parche exportable que después debes revisar y aplicar manualmente. |
| Probar un cambio antes de publicarlo | **DEVELOPMENT CORE + copia de desarrollo** | Facilita prototipos, pero no reemplaza las pruebas del sitio completo. |

**Regla principal:** no uses el Editor Universal para cambiar el diseño o el código fuente; tampoco uses DEVELOPMENT CORE como sustituto del editor de libros y capítulos.

## 2. Abrir AURION y preparar el trabajo

1. Extrae el ZIP completo en una carpeta nueva. No mezcles archivos de dos entregas distintas.
2. En Windows ejecuta `iniciar-local.bat`. Mantén abierta la ventana del servidor mientras uses la página.
3. En macOS o Linux abre una terminal en la carpeta y ejecuta `python3 -m http.server 8000`; visita `http://localhost:8000`.
4. No abras `index.html` mediante `file://`: algunas funciones de almacenamiento, módulos y PWA requieren `localhost` o HTTPS.
5. Antes de una edición importante, exporta un respaldo y comprueba que el archivo se descargó.

## 3. Editor Universal: crear y administrar fichas

### Elegir el tipo correcto

Abre **Modificar enciclopedia → Editor Universal**. En **Colección / tipo de contenido** elige una categoría existente. La biblioteca incluye libros, textos editoriales, capítulos, personajes, biografías, habilidades, armas, organizaciones, acontecimientos, cosmología, energías, culturas, lenguas, regiones anatómicas, emblemas, enfrentamientos, patrimonio, lugares, investigaciones, instituciones, tecnología, especies, ecosistemas, tradiciones, gastronomía, obras, rutas, calendarios, fenómenos, bibliografía, documentos, relaciones, Fragmento y otras colecciones.

Para editar, selecciona un **Registro existente**. Para crear una ficha, elige **Crear registro nuevo**. Si ninguna categoría encaja, utiliza **Colección personalizada** y define un nombre claro.

### Campos y estructura

Cada registro puede incluir:

- Título y contenido principal.
- Estado editorial, etiquetas y visibilidad.
- Campos adicionales de tipo texto, número, verdadero/falso, lista, objeto JSON o valor nulo.
- Relaciones, referencias, coordenadas, fechas y metadatos explícitos.

El bloque JSON permite estructuras anidadas. No agregues relaciones, datos anatómicos, energéticos o genealógicos por suposición: registra solo información documentada y marca lo incierto como pendiente o propuesta.

### Editar libros y capítulos

Los diez libros y cien capítulos originales conservan sus identificadores. Para cambiar el texto de un capítulo, abre el capítulo y pulsa **Modificar capítulo**: ese editor administra título, estado y párrafos. Usa el Editor Universal para sus metadatos, resúmenes, etiquetas y campos estructurados. No crees una ficha duplicada para sustituir un capítulo existente.

Los capítulos o libros adicionales deben registrarse como complementarios y vincularse de forma explícita; no deben reemplazar los diez libros ni los cien capítulos originales. Para el texto continuo usa párrafos conectados, sin numeración artificial ni contenido de relleno. La extensión debe responder a la complejidad del tema.

### Estados editoriales y canon

| Estado | Cuándo usarlo |
|---|---|
| **Confirmado** | Decisión canónica aprobada expresamente. |
| **Pendiente** | Falta información, decisión o revisión. |
| **Interpretativo** | Explicación o lectura que no debe tratarse como hecho. |
| **Propuesta** | Idea nueva todavía no aprobada. |
| **Histórico** | Dato conservado como antecedente, no como versión vigente. |
| **Descartado** | Alternativa que se decidió no utilizar; se conserva para trazabilidad. |

Guardar o publicar una ficha no la convierte automáticamente en canon. La etiqueta editorial determina su estado. Las propuestas del asistente, borradores y traducciones necesitan revisión humana.

## 4. Guardar, revisar y recuperar contenido

1. Pulsa **Guardar registro** y revisa el mensaje del sistema.
2. Si Supabase está conectado y has iniciado sesión con la cuenta propietaria, el contenido compatible puede sincronizarse y publicarse para visitantes.
3. Sin conexión, los cambios compatibles quedan pendientes en el dispositivo; usa **Sincronizar cambios locales** cuando vuelva Internet.
4. **Enviar a papelera** archiva la ficha sin borrarla definitivamente. Desde la papelera puedes restaurarla.
5. Usa el historial para comparar versiones antes de restaurar. Si dos dispositivos editaron el mismo registro, compara las versiones local y remota; no sobrescribas sin revisar.

Las preferencias, favoritos, notas personales y parte del progreso permanecen locales. No asumas que todo se sincroniza solo porque la cuenta esté conectada.

## 5. DEVELOPMENT CORE: terminal y comandos

Abre **DEVELOPMENT CORE** desde la barra lateral o con `Ctrl + /`. La terminal ejecuta únicamente comandos internos permitidos por AURION. No es PowerShell, CMD, Bash ni una terminal real del sistema operativo.

| Comando | Función |
|---|---|
| `help` / `ayuda` | Muestra los comandos disponibles. |
| `clear` / `limpiar` | Limpia la salida de terminal. |
| `status` / `estado` | Resume la estructura y el estado de Supabase. |
| `validate` / `validar` | Comprueba aspectos estructurales básicos; no sustituye una auditoría completa. |
| `backup` / `respaldo` | Solicita el respaldo JSON del Archivo. |
| `cloud` / `nube` | Consulta conexión y sesión administrativa. |
| `books` / `libros` | Lista los diez libros. |
| `chapters` / `capitulos` | Muestra el recuento de capítulos. |
| `characters` / `personajes` | Abre el catálogo o muestra su recuento. |
| `modules` / `módulos` | Lista destinos reconocidos. |
| `snippets` / `fragmentos` | Muestra fragmentos de código guardados. |
| `save` / `guardar` | Guarda el fragmento activo. |
| `preview` / `previsualizar` | Actualiza la previsualización aislada. |
| `home`, `editor`, `manual`, `network`, `assets`, `settings` | Abre el área correspondiente. |
| `book 1` … `book 10` | Abre un libro. |
| `go <módulo>` / `ir <módulo>` | Abre un módulo permitido. |
| `search <texto>` / `buscar <texto>` | Busca títulos de libros, capítulos y personajes. |
| `open <término>` / `abrir <término>` | Abre una coincidencia reconocida. |

Si un comando no aparece en `help`, no asumas que existe. No escribas comandos de Windows ni de una terminal externa esperando que AURION los ejecute.

## 6. DEVELOPMENT CORE: editor, lenguajes y previsualización

El editor ofrece seis áreas:

- **HTML, CSS y JavaScript:** prototipos de interfaz que pueden probarse en la previsualización.
- **JSON:** el botón de revisión valida la sintaxis y estructura básica.
- **SQL:** se revisa y descarga; no se ejecuta contra Supabase desde el navegador.
- **Python:** se edita y descarga como archivo `.py`; necesitas Python externo para ejecutarlo.

### Usar el sandbox de vista previa

1. Edita HTML, CSS o JavaScript.
2. Pulsa **Ejecutar / revisar** o **Actualizar vista previa**.
3. Examina la salida y la consola de errores.
4. Si falla, corrige el código y vuelve a ejecutar.
5. Si el prototipo se queda bloqueado, reinicia la vista previa o recarga AURION.

La previsualización usa un `iframe` aislado, con permisos y política de contenido restrictivos. No comparte el DOM, cookies, almacenamiento, sesión de Supabase ni credenciales de AURION. No permite conexiones de red arbitrarias. Una vista previa correcta tampoco garantiza que el código funcionará dentro de la aplicación real.

**CSS temporal:** aplicar CSS temporal modifica solamente la pestaña actual. Retíralo con el botón correspondiente o recarga la página. No aplica JavaScript arbitrario al contexto principal.

## 7. Biblioteca de fragmentos y sincronización privada

- **Guardar fragmento** almacena el trabajo en IndexedDB del navegador actual.
- **Exportar espacio** genera un JSON para trasladar el trabajo.
- **Importar espacio** recupera un JSON exportado anteriormente; confirma la importación después de crear un respaldo.
- **Guardar privado en nube** y **Consultar nube** requieren Supabase configurado, la migración universal y la sesión propietaria autorizada.

Los fragmentos técnicos se guardan como registros privados (`development_snippet`), no como contenido público. Si falta la tabla, la migración o la sesión, la biblioteca local debe seguir siendo tu respaldo de trabajo y el estado de nube puede fallar. No marques fragmentos de código como publicados.

## 8. Preparar un parche de código sin arriesgar la web

1. Prueba primero el cambio en la previsualización aislada.
2. En **Ruta relativa del archivo**, indica dónde iría el archivo, por ejemplo `custom-snippets/panel.css`.
3. Pulsa **Preparar parche** y revisa el contenido.
4. Exporta el paquete de cambios.
5. Guarda una copia del repositorio y crea una rama de pruebas.
6. Aplica manualmente el parche en esa rama; revisa diferencias, sintaxis, enlaces y pruebas.
7. Solo después de validar el resultado, incorpora el cambio a la versión que vas a publicar.

**Preparar o exportar un parche no modifica la web publicada.** GitHub Pages y otros alojamientos estáticos no permiten que la aplicación se sobrescriba a sí misma desde el navegador. La publicación se hace mediante el repositorio o el panel de alojamiento.

## 9. Supabase: conexión segura

Supabase es opcional para la lectura local. Para sincronización real entre dispositivos necesitas tu propio proyecto:

1. Crea el proyecto y ejecuta `supabase/schema.sql` una sola vez.
2. Ejecuta `supabase/migration_universal_editor.sql`.
3. Ejecuta `supabase/migration_v2_registry_realtime.sql`.
4. Ejecuta `supabase/migration_v2_complete_ledger.sql`.
5. Crea el usuario propietario en Authentication, copia su UUID y ejecuta `supabase/migration_single_owner_public_read.sql` sustituyendo el marcador correspondiente.
6. Configura en AURION la Project URL y la clave pública `anon` / `publishable`; inicia sesión con la cuenta propietaria.
7. Comprueba lectura y escritura y repite la prueba desde un segundo dispositivo.

Sigue también `SUPABASE_SETUP.md`; si tu proyecto ya tiene migraciones aplicadas, verifica su estado antes de volver a ejecutarlas. No ejecutes una migración repetidamente sin comprobar si es idempotente.

**Nunca** pongas `service_role`, contraseñas de base de datos o claves privadas en HTML, JavaScript, JSON de configuración, fragmentos o repositorios públicos. El bucket `archive-media` es público: una ficha oculta no revoca una URL del archivo que ya se haya compartido. No subas documentos sensibles. Para medios privados utiliza el bucket privado y el flujo autorizado que describe la configuración de Supabase.

## 10. Respaldo y restauración

Hay diferentes alcances de respaldo; no los confundas:

- **Respaldo JSON de Versiones y respaldo:** contiene preferencias, progreso, favoritos, borradores, fuentes, notas, historial y colecciones compatibles. No incluye necesariamente todos los binarios multimedia ni la base de datos remota.
- **Respaldo completo cifrado de AURION Studio:** puede empaquetar estado local y archivos multimedia compatibles en un ZIP cifrado, según los límites del navegador y del espacio disponible.
- **Copia de Supabase:** es independiente; debes usar las herramientas de copia/exportación de tu proyecto.

Antes de restaurar, exporta otra copia. Conserva la contraseña de cifrado por separado; si la pierdes, el respaldo podría no recuperarse. Prueba la restauración con datos de prueba antes de depender de ella.

## 11. IA, coste y permisos

El asistente local puede realizar comprobaciones sin coste externo. La conexión a un proveedor de IA está desactivada; el presupuesto autorizado sigue en **0 COP**. No añadas claves de API al navegador ni habilites gasto sin autorización expresa.

Las sugerencias de IA son propuestas. El asistente no debe escribir directamente los libros, aprobar canon ni publicar por su cuenta. El propietario revisa y acepta cualquier cambio editorial.

## 12. Atajos y solución de problemas

| Atajo | Acción |
|---|---|
| `Ctrl + /` | Abrir DEVELOPMENT CORE y enfocar la terminal. |
| `Ctrl + S` | Guardar el fragmento cuando el editor de código tiene el foco. |
| `Ctrl + K` | Enfocar la búsqueda global. |
| `Ctrl + B` | Mostrar u ocultar la barra lateral. |
| `Alt + ←` / `Alt + →` | Recorrer las páginas visitadas. |
| `Esc` | Cerrar ventanas o salir de pantalla completa. |

| Problema | Comprobación recomendada |
|---|---|
| Pantalla en blanco o módulo sin cargar | Comprueba el servidor local y recarga con `Ctrl + F5`. |
| El código nuevo no aparece | Reinicia el servidor local; en una PWA publicada, renueva la caché del sitio. |
| No se guarda un fragmento | Comprueba almacenamiento del navegador y espacio disponible; evita incógnito. |
| Error de sincronización | Revisa URL, clave pública, sesión propietaria, migraciones, RLS y conexión. |
| La previsualización se bloquea | Reinicia el sandbox; reduce el código o elimina bucles pesados. |
| No se oye el audio | Pulsa reproducir o activar audio, revisa volumen y salida de sonido. |

## 13. Lista de control antes de publicar una mejora

- [ ] Crear un respaldo local y, si corresponde, uno de Supabase.
- [ ] Confirmar que el contenido nuevo no introduce canon sin aprobar.
- [ ] Probar las acciones en la vista previa y en una copia local completa.
- [ ] Revisar consola, navegación, móvil, teclado y movimiento reducido.
- [ ] Verificar licencias y procedencia de recursos.
- [ ] Confirmar que no hay secretos en archivos públicos.
- [ ] Ejecutar pruebas automatizadas y revisar cambios manualmente.
- [ ] Publicar desde el repositorio / alojamiento, no desde la vista previa.
- [ ] Abrir la versión publicada y comprobarla de nuevo.

## 14. Compatibilidad e identificadores antiguos

AURION conserva ciertos identificadores internos acabados en `-v1` en almacenamiento local, formatos de exportación y tablas. Son nombres de compatibilidad utilizados para recuperar los datos ya guardados en los navegadores y respaldos anteriores; **no representan departamentos V1 activos ni opciones separadas**. No los cambies manualmente ni borres sus claves: hacerlo podría dejar atrás progreso, borradores, preferencias o respaldos existentes.

Los manuales anteriores y los prototipos se conservan dentro de `docs/historial/`. La única guía activa de edición y desarrollo es este documento unificado V2.5V.
