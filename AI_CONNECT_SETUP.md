# AURION · Preparar y conectar la capa de IA

## Política vigente de AURION · presupuesto permanente de 0 COP

La configuración aprobada para esta edición mantiene la IA externa **desactivada de forma permanente** y un **presupuesto permanente de 0 COP**. **No se debe desplegar** la Edge Function `editorial-assistant`, no se deben ejecutar pasos de conexión con proveedores y **no introduzcas claves de API** en AURION. El contenido técnico que sigue se conserva únicamente como antecedente de diseño y no constituye una instrucción de activación para el proyecto actual.

---

**Estado inicial de esta entrega:** preparada, pero bloqueada. No hay claves de proveedor en el proyecto. El presupuesto inicial es **0 COP** y las dos banderas de activación permanecen apagadas.

## Qué incluye

- Pasarela segura mediante la función Supabase `editorial-assistant`.
- Arquitectura de proveedor intercambiable para endpoints HTTPS compatibles con la API Chat Completions de OpenAI.
- Seis especialistas: claridad editorial, continuidad, investigación, estilo, traducción y desarrollo de propuestas.
- Consentimiento por solicitud para transmitir el borrador y consentimiento separado para incluir extractos de contexto.
- Permisos locales por área de trabajo. El servidor no recibe facultades de escritura editorial ni publicación.
- Registro de consumo por solicitud: proveedor, modelo, especialista, tokens, coste estimado y estado. No se guardan borradores, prompts ni respuestas en la tabla de consumo.
- Reserva transaccional de presupuesto mensual y límite diario mediante RPC y bloqueo por propietario.
- Resultados que vuelven como propuestas; guardarlas en AURION es una acción local explícita.

## Requisitos antes de conectar

1. Proyecto Supabase creado y configurado en **Configuración → Conexión cloud** con URL y clave pública anon/publishable.
2. Cuenta propietaria autenticada y registrada en `public.archive_admins`.
3. Migración SQL aplicada: `supabase/migrations/20261129_ai_usage_guardrails.sql` (también disponible como `supabase/migration_v3_ai_guardrails.sql`).
4. Función Edge desplegada desde `supabase/functions/editorial-assistant/index.ts`.
5. Secreto de API de un proveedor que ofrezca endpoint HTTPS compatible con `POST /v1/chat/completions` y un modelo permitido.
6. Precios por 1.000 tokens de entrada y salida convertidos a COP según el proveedor/modelo elegido.

## Paso 1 · Aplicar el SQL

En Supabase Dashboard abre **SQL Editor**, crea una consulta y pega el contenido de `supabase/migration_v3_ai_guardrails.sql`. Ejecútala una sola vez. La migración crea `archive_ai_usage` y dos funciones protegidas para reservar y cerrar solicitudes. Comprueba que la tabla exista antes de desplegar la función.

## Paso 2 · Configurar secretos en Supabase

Puedes hacerlo desde el panel de secretos del proyecto o con Supabase CLI después de enlazar el proyecto. Nunca pegues la clave del proveedor en `index.html`, en el navegador, en `localStorage`, en un archivo `.env` que vayas a compartir ni en el ZIP.

Variables requeridas de la función:

| Secreto | Ejemplo de valor / uso |
|---|---|
| `AI_PROVIDER_NAME` | Etiqueta legible del proveedor |
| `AI_API_URL` | URL HTTPS completa del endpoint Chat Completions |
| `AI_ALLOWED_HOSTS` | Host exacto permitido, sin protocolo; admite lista separada por comas |
| `AI_API_KEY` | Clave privada del proveedor |
| `AI_MODEL` | Identificador exacto del modelo |
| `AI_INPUT_COP_PER_1K` | Precio de entrada por 1.000 tokens, convertido a COP |
| `AI_OUTPUT_COP_PER_1K` | Precio de salida por 1.000 tokens, convertido a COP |
| `AI_MAX_OUTPUT_TOKENS` | Límite de salida; máximo 4.096 en esta versión |
| `AI_MAX_REQUESTS_PER_DAY` | Número máximo de consultas al día |
| `AI_BUDGET_COP` | Presupuesto mensual máximo autorizado en COP |
| `AI_FEATURE_ENABLED` | `false` por defecto; solo `true` tras autorización expresa |
| `AI_SPENDING_ENABLED` | `false` por defecto; segundo interruptor obligatorio |
| `ARCHIVE_ALLOWED_ORIGIN` | Origen exacto de la web desplegada, recomendado en producción |

Además, Supabase proporciona `SUPABASE_URL` y `SUPABASE_ANON_KEY` a la Edge Function. La función no utiliza la clave service-role.

## Paso 3 · Desplegar la función

Desde la raíz del proyecto enlazado con Supabase ejecuta:

```bash
supabase functions deploy editorial-assistant
```

Configura los secretos desde el panel o mediante `supabase secrets set`. Ejemplo de estructura, **no copiar los ceros como autorización para gastar**:

```bash
supabase secrets set \
  AI_PROVIDER_NAME="Proveedor compatible" \
  AI_API_URL="https://TU-HOST-PERMITIDO/v1/chat/completions" \
  AI_ALLOWED_HOSTS="TU-HOST-PERMITIDO" \
  AI_API_KEY="TU_CLAVE_PRIVADA" \
  AI_MODEL="IDENTIFICADOR_DEL_MODELO" \
  AI_INPUT_COP_PER_1K="0" \
  AI_OUTPUT_COP_PER_1K="0" \
  AI_MAX_OUTPUT_TOKENS="1400" \
  AI_MAX_REQUESTS_PER_DAY="0" \
  AI_BUDGET_COP="0" \
  AI_FEATURE_ENABLED="false" \
  AI_SPENDING_ENABLED="false"
```

Los precios, el límite diario y el presupuesto deben revisarse antes de la activación. Los importes por tokens son estimaciones en COP; pueden variar por cambio de moneda, impuestos, descuentos y tarifas del proveedor.

## Paso 4 · Verificar sin gastar

1. Abre AURION → Asistente editorial → **Comprobar configuración**.
2. Esta operación solo consulta el estado de configuración y el resumen de consumo. No llama al modelo.
3. Si el sistema indica migración pendiente, verifica que ejecutaste el SQL.
4. Si indica propietario pendiente, cierra sesión e inicia con la cuenta incluida en `archive_admins`.
5. La configuración detectada no significa que el modelo ya haya sido probado. La compatibilidad real se comprueba en la primera consulta autorizada.

## Paso 5 · Activar solo con autorización de presupuesto

No actives la IA por el mero hecho de haber desplegado la función. Primero confirma el coste del modelo, define un presupuesto mensual y un límite diario. Después, y solo si estás de acuerdo, configura simultáneamente:

- `AI_FEATURE_ENABLED=true`
- `AI_SPENDING_ENABLED=true`
- `AI_BUDGET_COP` con un valor positivo que hayas autorizado.
- `AI_MAX_REQUESTS_PER_DAY` con un límite conservador.
- Tarifas de entrada y salida correctas en COP por cada 1.000 tokens.

Si cualquier interruptor o presupuesto permanece en cero, la función rechazará la consulta antes de llamar al proveedor. La reserva SQL controla el presupuesto mensual estimado y el volumen diario. Revisa siempre los consumos del panel del proveedor; este control de AURION no sustituye la facturación oficial.

## Privacidad y límites

- Las llamadas se realizan únicamente después de que el propietario marque el consentimiento para enviar el borrador.
- Los extractos de canon se adjuntan solo cuando se seleccionan y se habilita su permiso local adicional.
- Las solicitudes se envían a Supabase y, al habilitar el servicio, al proveedor elegido. No uses contenido privado que no quieras compartir con ese proveedor.
- El registro de consumo no guarda el contenido del borrador ni la respuesta.
- La clave de proveedor queda en secretos de Supabase. La aplicación cliente solo usa la clave pública del proyecto.
- La IA devuelve recomendaciones y propuestas. No puede editar tablas editoriales, aprobar canon ni publicar contenido.
- Esta versión admite endpoints HTTPS compatibles con Chat Completions. APIs con formato distinto requieren un adaptador adicional.
- Las preferencias de permisos de especialistas se guardan localmente en este dispositivo; la protección decisiva del servidor es que el endpoint solo entrega texto y no expone operaciones de escritura.
- La reserva de coste es estimativa. Usa límites conservadores y verifica la facturación real en el proveedor.
