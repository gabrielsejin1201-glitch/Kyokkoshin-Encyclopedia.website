# Notas de entrega V1.1 — Arsenal e imágenes

## Cambios visibles

- Ocho armas cuentan con ilustraciones individuales WebP de alta calidad recortadas de la lámina 4×2: espada, escudo, martillo, lanza, Deadeye, dagas, guadaña y cadenas.
- El catálogo visual del arsenal presenta cada arma en su propio recuadro. **Abrir ficha** muestra el expediente; **Ampliar** abre la ilustración en el visor sin desenfoque.
- Se corrigió el manejador de apertura de fichas de armas.
- Las imágenes insertadas en la enciclopedia reciben una vista previa ligeramente desenfocada y un control para ampliarlas. Las imágenes creadas dinámicamente también se detectan.
- El caché del Service Worker se actualizó y precarga las ocho imágenes nuevas.

## Acceso y publicación

- Solo la única cuenta propietaria puede abrir el Editor Universal, DEVELOPMENT CORE y el gestor para añadir archivos.
- Los cambios editoriales y multimedia se marcan como públicos al guardarlos con el propietario y se comparten con lectores anónimos.
- Los visitantes consultan el contenido sin autenticarse y no pueden escribir mediante las políticas RLS.
- Se añadió `supabase/migration_single_owner_public_read.sql`, que limpia otras membresías administrativas y restringe `archive_admins` a una sola fila. El propietario debe reemplazar el UUID de marcador y ejecutar el SQL después de las otras dos migraciones.
- Los recursos multimedia permanecen en un bucket público para permitir su lectura sin cuenta. No cargar archivos confidenciales.
- Las transiciones y la estructura visual del sitio no se convierten en campos editables del Editor Universal.

## Instalación / verificación pendiente del propietario

1. Ejecutar `supabase/schema.sql` si el proyecto es nuevo.
2. Ejecutar `supabase/migration_universal_editor.sql`.
3. Crear el usuario propietario en Supabase Authentication, copiar su UUID y reemplazar `REPLACE_WITH_OWNER_UUID` en `supabase/migration_single_owner_public_read.sql`.
4. Ejecutar la migración de propietario único.
5. Configurar Project URL + clave pública anon/publishable en cada dispositivo.
6. Desplegar esta carpeta actualizada en el mismo alojamiento HTTPS.

El paquete no puede crear ni configurar un proyecto Supabase remoto y no afirma haber ejecutado pruebas reales contra la base del propietario. La sintaxis JavaScript y la estructura del ZIP se validan localmente antes de la entrega.
