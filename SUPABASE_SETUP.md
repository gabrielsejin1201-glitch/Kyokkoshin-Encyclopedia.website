# Configuración de Supabase — AURION · Archivo del Equilibrio V2.5V

La web es pública: cualquier visitante puede leer capítulos, expedientes e imágenes publicados **sin iniciar sesión**. La edición queda reservada a una sola cuenta propietaria. Los cambios guardados por esa cuenta se sincronizan y publican automáticamente cuando Supabase está conectado.

## 1. Crear el proyecto y preparar las tablas

1. Crea un proyecto en Supabase y conserva su URL HTTPS.
2. Abre **SQL Editor**.
3. Ejecuta `supabase/schema.sql` una sola vez.
4. Ejecuta `supabase/migration_universal_editor.sql` una sola vez.
5. Ejecuta `supabase/migration_v2_registry_realtime.sql` una sola vez.
6. Ejecuta `supabase/migration_v2_complete_ledger.sql` una sola vez para añadir relaciones, procedencia, snapshots y el bucket privado.
7. No ejecutes la migración de administrador único todavía: primero crea tu usuario y copia su UUID, como se explica en la sección 2.

El esquema crea `archive_admins`, las tablas de capítulos y apartados compartidos, la biblioteca multimedia y el bucket público `archive-media`. La migración universal añade el registro flexible `archive_records`, el historial y las políticas de visibilidad. `migration_v2_registry_realtime.sql` añade el registro maestro, aliases, preferencias y auditoría; `migration_v2_complete_ledger.sql` añade relaciones, fuentes, snapshots y el bucket privado. La migración de propietario único se ejecuta al final cuando ya tienes el UUID de tu cuenta.

## 2. Crear la única cuenta propietaria

1. En Supabase, abre **Authentication → Users** y crea manualmente tu usuario con tu correo y contraseña.
2. Copia el UUID de ese usuario.
3. En SQL Editor, puedes consultar los usuarios disponibles con:

```sql
select id, email from auth.users order by created_at;
```

4. Abre `supabase/migration_single_owner_public_read.sql`.
5. Sustituye `REPLACE_WITH_OWNER_UUID` por el UUID de tu usuario. Conserva las comillas simples.
6. Ejecuta la migración.

Esta migración elimina las membresías administrativas de otras cuentas dentro de `archive_admins` y crea una restricción que impide añadir una segunda. **No elimina usuarios de Authentication ni contenido.** No compartas tu contraseña ni la clave `service_role`.

No hace falta crear cuentas para los visitantes. Aunque alguien tenga o cree una cuenta en Supabase, no podrá editar el Archivo si no forma parte de `archive_admins`; además, el índice único impide añadir una segunda membresía administrativa.

## 3. Conectar la página

1. Abre la página publicada mediante HTTPS.
2. Entra en **Modificar enciclopedia → Sincronización compartida · Supabase**.
3. Copia desde el panel de API la **Project URL** y la clave pública **anon / publishable**.
4. Guarda la conexión.
5. Inicia sesión con la cuenta propietaria.
6. El panel debe identificarla como administradora.

La URL y la clave pública se guardan en el navegador actual. Configura los mismos valores en cada dispositivo desde el que quieras administrar el Archivo. **Solo la cuenta propietaria necesita iniciar sesión para editar.** Los visitantes no deben iniciar sesión.

No introduzcas la clave `service_role` ni claves secretas en la web, HTML, JavaScript o repositorios.

## 4. Cómo se publica y sincroniza el contenido

- Al guardar un capítulo, apartado, registro universal o metadato multimedia con la cuenta propietaria, la aplicación lo marca como publicado y Supabase lo comparte con los visitantes.
- Los visitantes anónimos pueden leer los datos publicados; RLS impide que inserten, modifiquen o eliminen contenido.
- Si no hay conexión, los cambios locales pueden quedar pendientes en ese dispositivo. Al recuperar Internet, usa **Sincronizar cambios locales** desde el panel de administración para reenviarlos.
- Para trabajar desde otro dispositivo, abre la misma web HTTPS, configura la misma URL y clave pública y, para editar, inicia sesión con la misma cuenta propietaria.
- La web consulta contenido público al actualizarse y utiliza Realtime cuando está disponible. En caso de que una pestaña no refleje un cambio, recárgala o usa **Actualizar desde la nube**.

Las preferencias visuales personales, favoritos, progreso y algunas notas siguen siendo locales a cada navegador; esta sincronización compartida se aplica a los contenidos editoriales, registros y recursos del Archivo.

## 5. Publicar la web

Sube la carpeta completa del proyecto a tu alojamiento HTTPS (por ejemplo, GitHub Pages). Conserva `supabase/`, `supabase-bridge.js`, `universal-editor.js`, `image-viewer.js`, `asset-manager.js`, `sw.js` y todos los recursos de `assets/`. La base de datos Supabase y el alojamiento de la página son servicios distintos: actualizar uno no despliega automáticamente el otro.

## 6. Imágenes y archivos multimedia

Los archivos añadidos desde **Mis archivos y recursos** se guardan localmente y, con la cuenta propietaria y Supabase conectado, se suben al bucket `archive-media` y se publican automáticamente. Los visitantes pueden abrirlos desde la Biblioteca multimedia o desde la sección a la que estén asociados.

**Límite de privacidad:** `archive-media` es un bucket público para que una página estática pueda mostrar imágenes sin autenticar al visitante. Una URL directa del archivo puede seguir abriéndose aunque su ficha se archive u oculte de la interfaz. No subas contraseñas, documentos personales ni archivos confidenciales. Para almacenar medios realmente privados haría falta un bucket privado y un flujo de URLs firmadas.

Las imágenes de la enciclopedia utilizan una vista previa ligeramente desenfocada y un botón **Ampliar**. Al abrirlas, el visor muestra el archivo sin el desenfoque y permite pantalla completa. El visor se aplica también a las imágenes que se añadan posteriormente en módulos dinámicos.

## 7. Qué significa que solo exista un administrador

La restricción de propietario tiene dos capas:

1. La interfaz reserva el Editor Universal, la modificación editorial, la subida de archivos y DEVELOPMENT CORE a la sesión administradora.
2. Las políticas RLS de Supabase permiten escribir únicamente a una cuenta registrada en `archive_admins`; la migración `migration_single_owner_public_read.sql` limita esa tabla a una sola fila.

Ocultar botones no es la protección principal: las políticas de la base de datos son las que rechazan escrituras no autorizadas. No compartas el acceso al proyecto Supabase con otras personas con permisos de propietario o de SQL Editor, porque esos permisos administrativos del propio proyecto están fuera del control de la web.

## 8. Comprobación y solución de problemas

- **Cuenta no autorizada:** comprueba el UUID de Authentication y que `archive_admins` contiene exactamente esa cuenta.
- **Error al ejecutar la migración de propietario:** verifica que sustituiste el marcador por un UUID real y que ya ejecutaste `schema.sql` y `migration_universal_editor.sql`.
- **No se pueden abrir registros universales:** ejecuta `migration_universal_editor.sql` y confirma que existen `archive_records` y `archive_record_revisions`.
- **No aparecen capítulos o apartados nuevos:** confirma que la migración universal se ejecutó y que la sesión propietaria está activa al guardar.
- **No se publican archivos:** revisa el límite de tamaño, el tipo MIME permitido, la conexión y los permisos del bucket.
- **No ves un cambio hecho desde otro dispositivo:** recarga la página o pulsa **Actualizar desde la nube**; confirma que ambos dispositivos usan la misma URL de proyecto y el mismo sitio publicado.
- **La página no refleja el código nuevo:** despliega la nueva carpeta del proyecto. El cambio en Supabase no actualiza por sí solo archivos estáticos alojados en GitHub Pages.

## 9. Limitaciones que siguen vigentes

- Esta entrega prepara el código y las migraciones, pero no puede crear el proyecto Supabase, ejecutar SQL en tu cuenta ni conocer tu UUID. Debes completar esos pasos en tu panel.
- Las transiciones y la estructura visual de la aplicación no forman parte de los campos editables del Editor Universal.
- DEVELOPMENT CORE prepara y exporta propuestas de cambios de código; no escribe directamente en el repositorio publicado.
- Los archivos que se suban sin conexión permanecen locales hasta que puedan sincronizarse.


## 10. Asistente de IA editorial integrado (opcional)

El asistente funciona en dos niveles: el preanálisis local no necesita credenciales y puede señalar coincidencias textuales; la revisión semántica externa está **deshabilitada y bloqueada por código** en la edición vigente de AURION. El presupuesto autorizado es 0 COP. Aunque se despliegue por error la función Edge, esta devuelve `AI_BUDGET_DISABLED` (HTTP 402) sin enviar solicitudes a OpenAI.

No despliegues ni configures la IA externa en esta fase. No introduzcas una API key ni habilites gasto. Una activación futura requerirá una autorización explícita, una nueva compilación, un presupuesto/cupo transaccional verificable y un modelo vigente seleccionado. La mera configuración de secretos no será suficiente para habilitarla.

La Edge Function valida la sesión propietaria y conserva la regla de no modificar capítulos, no publicar cambios y no aprobar canon. El preanálisis local sigue funcionando sin llamadas externas.


## 11. Relaciones, procedencia y medios privados integrados

La migración `migration_v2_complete_ledger.sql` crea tablas separadas para relaciones explícitas y fuentes/procedencia, con estados editoriales y RLS. Los registros locales no se publican solos: al pulsar Publicar, la aplicación crea la ficha universal usando la sesión de propietario. El bucket `archive-private` es privado y solo accesible por la cuenta administradora; los recursos que quieras compartir con visitantes deben permanecer en `archive-media` después de verificar que son aptos para publicación. No guardes borradores sensibles en un bucket público.


## 12. Bloqueo de gasto inicial AURION

La compilación vigente contiene un bloqueo de pago de IA por defecto: `paidAiFeatureEnabled = false`, `AI_SPENDING_ENABLED` no está autorizado y `AI_BUDGET_COP` se interpreta como 0 si no existe. La función devuelve `AI_BUDGET_DISABLED` antes de leer la clave del proveedor o contactar la API. Este bloqueo es intencional y debe mantenerse mientras el presupuesto sea 0 COP. Para una futura activación se requiere una nueva revisión técnica que incorpore contabilidad de consumo, límites mensuales transaccionales, alertas y autorización del propietario.


## Capa IA opcional (Lote 04)

La integración de IA se prepara en `AI_CONNECT_SETUP.md`. La función se mantiene bloqueada por defecto y no consume créditos con el presupuesto en cero. Aplica la migración `supabase/migration_v3_ai_guardrails.sql` solo cuando vayas a conectar esa función; nunca coloques la clave privada del proveedor en el frontend.
