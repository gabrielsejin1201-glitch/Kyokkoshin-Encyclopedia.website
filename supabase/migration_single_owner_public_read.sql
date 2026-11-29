-- AURION V2.2 — Acceso público y cuenta propietaria única (migración compatible)
-- Ejecutar DESPUÉS de schema.sql y migration_universal_editor.sql.
-- Sustituye el marcador de la variable owner_uuid_text por el UUID real del usuario propietario.
-- Esta operación elimina únicamente membresías administrativas de otras cuentas;
-- NO elimina usuarios de Authentication ni datos del Archivo.

-- Consulta de referencia para localizar el UUID del usuario propietario:
-- select id, email from auth.users order by created_at;

DO $$
DECLARE
  owner_uuid_text text := 'REPLACE_WITH_OWNER_UUID';
  owner_id uuid;
BEGIN
  IF owner_uuid_text !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    RAISE EXCEPTION 'El valor de owner_uuid_text no parece un UUID válido. Sustitúyelo por el UUID real de tu cuenta propietaria.';
  END IF;
  owner_id := owner_uuid_text::uuid;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = owner_id) THEN
    RAISE EXCEPTION 'El UUID indicado no corresponde a un usuario existente en auth.users.';
  END IF;

  DELETE FROM public.archive_admins WHERE user_id <> owner_id;
  INSERT INTO public.archive_admins (user_id)
  VALUES (owner_id)
  ON CONFLICT (user_id) DO NOTHING;
END $$;

-- Índice único sobre una expresión constante: la tabla no puede contener más de un administrador.
CREATE UNIQUE INDEX IF NOT EXISTS archive_admins_single_owner_only_idx
  ON public.archive_admins ((true));

-- No se concede INSERT/UPDATE/DELETE público sobre archive_admins.
-- RLS limita la lectura de membresía a la fila cuyo user_id coincide con auth.uid().
-- Las políticas de las demás tablas permiten SELECT anónimo solo de contenido publicado
-- y reservan INSERT/UPDATE/DELETE a la única fila administrativa anterior.
