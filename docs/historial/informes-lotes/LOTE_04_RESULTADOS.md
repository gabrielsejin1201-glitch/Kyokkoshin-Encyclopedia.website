# AURION V2.0.0 — Lote 04: Capa de inteligencia

**Fecha:** 29 de noviembre de 2026  
**Base:** proyecto integrado del Lote 03  
**Objetivo:** preparar la incorporación segura de un proveedor de IA, dejando la activación y el gasto bajo control explícito del propietario.

## Qué se incorporó

### Estación de inteligencia

- Nueva consola dentro del Asistente editorial, con selección de seis especialistas:
  1. **Editor de claridad:** estructura, fluidez, cohesión y legibilidad.
  2. **Analista de continuidad:** tensiones entre datos, estados de canon y posibles diferencias de versiones.
  3. **Investigador documental:** hipótesis, método, evidencias, trazabilidad y vacíos.
  4. **Arquitecto de estilo:** repetición, tono, precisión y variedad expresiva.
  5. **Revisor bilingüe:** equivalencia español–inglés y consistencia de términos.
  6. **Consultor de desarrollo:** elaboración de ideas nuevas con estado explícito de PROPUESTA.
- Descripciones diferenciadas por especialista y actualización contextual del enfoque seleccionado.
- Permisos locales por área: edición, continuidad, investigación, traducción y desarrollo.
- Consentimiento de un solo uso antes de cada envío. Si se modifica el borrador, la confirmación se reinicia.
- El envío de extractos del canon exige una preferencia adicional y la selección expresa de incluir contexto en esa consulta.
- Las respuestas se muestran como propuestas, pueden copiarse, exportarse a Markdown o guardarse localmente. No se integran automáticamente a los libros.
- Propuestas guardadas identificadas como no canónicas y separadas de los borradores editoriales.

### Pasarela de servidor

- La Edge Function `editorial-assistant` admite un proveedor configurable mediante secretos de Supabase.
- Compatibilidad de esta versión: endpoint HTTPS con formato OpenAI Chat Completions. Se puede cambiar el proveedor configurando endpoint, host permitido, modelo y clave en el servidor; APIs con formato distinto necesitan adaptador.
- La clave privada no se captura ni se almacena en el cliente. El navegador utiliza únicamente la clave pública de Supabase y llama a la Edge Function autenticada.
- Requiere sesión válida y pertenencia a `archive_admins`.
- `AI_ALLOWED_HOSTS` restringe el host remoto permitido.
- Dos interruptores de seguridad separados: `AI_FEATURE_ENABLED` y `AI_SPENDING_ENABLED`.
- Presupuesto mensual, número máximo de solicitudes diarias y tope de tokens de salida configurables en secretos del servidor.
- Precio de entrada y salida por 1.000 tokens parametrizado en COP para estimar y reservar consumo.
- Reserva transaccional de coste con bloqueo por propietario; no llama al proveedor si no se puede reservar.
- Registro de uso guarda especialista, proveedor, modelo, tokens, coste estimado y estado; no guarda contenido del borrador, prompt ni respuesta.
- La comprobación de estado no llama al modelo y no consume créditos.

### Protección del canon y de los datos

- La Edge Function devuelve texto de revisión y metadatos, nunca ejecuta acciones editoriales.
- No hay operaciones de escritura, aprobación ni publicación en el endpoint de IA.
- La revisión no altera localStorage del borrador ni los registros del canon.
- Los datos solo se transmiten después de la confirmación del propietario. El contexto del Archivo tiene una autorización extra.
- La respuesta advierte que debe revisarse y no se considera canon.

### Interfaz y transiciones

- Se añadió una consola con jerarquía visual propia, estados de conexión legibles, panel de especialistas, matriz de permisos y espacio de propuestas.
- Nuevas transiciones suaves de entrada y estados interactivos; respeta `prefers-reduced-motion`.
- Textos de cada especialista describen tareas distintas para reducir mensajes genéricos o repetitivos.

## Preparación necesaria antes de conectar

1. Configurar Supabase en AURION y entrar con la cuenta propietaria.
2. Aplicar `supabase/migrations/20261129_ai_usage_guardrails.sql` o su copia `supabase/migration_v3_ai_guardrails.sql`.
3. Configurar los secretos indicados en `AI_CONNECT_SETUP.md`.
4. Desplegar `supabase/functions/editorial-assistant/index.ts`.
5. Comprobar la configuración desde Asistente editorial → Estación de inteligencia.
6. Mantener desactivadas las banderas y el presupuesto en cero hasta decidir y autorizar un importe.

## Estado de gasto y despliegue

- `AI_FEATURE_ENABLED=false` por defecto.
- `AI_SPENDING_ENABLED=false` por defecto.
- `AI_BUDGET_COP=0` por defecto.
- `AI_MAX_REQUESTS_PER_DAY=0` por defecto.
- No se incluyó ninguna clave de API ni secreto real en el ZIP.
- No se realizó ninguna llamada a un proveedor de IA en esta compilación.
- El proveedor no está conectado ni la Edge Function desplegada en el proyecto Supabase del propietario.

## Pruebas y límites

- Pruebas automatizadas locales: **88/88 aprobadas** (`node --test tests/*.test.js`), incluidas las validaciones del orquestador, consentimientos, guardrails SQL y ausencia de claves privadas en el cliente.
- Sintaxis JavaScript comprobada con `node --check`.
- La migración SQL se ha revisado estáticamente; debe ejecutarse en Supabase y verificarse en el proyecto real. La función TypeScript pasó comprobación local con stubs, pero requiere despliegue y verificación real.
- No se completó una prueba visual de navegador en esta sesión. Tampoco se probó la conexión real del proveedor ni la compatibilidad del modelo, porque no se añadieron credenciales ni se autorizó presupuesto.
- El coste en COP es una estimación basada en tarifas introducidas por el propietario. La estimación previa reserva un margen conservador según la longitud de la solicitud y el máximo de salida. Debe contrastarse con la facturación oficial del proveedor; impuestos, conversión y cambios de precio pueden diferir.
- Los permisos por categoría del navegador son preferencias de uso. La protección crítica del servidor consiste en que el endpoint solo devuelve texto y no puede escribir ni publicar.
- Esta entrega ofrece un especialista por consulta. La coordinación paralela entre varios modelos se deja para una fase posterior porque multiplica llamadas y gasto potencial.

**Resultado:** capa IA preparada y cerrada por defecto, con guía de conexión, permisos, consentimiento, trazabilidad de consumo y separación estricta entre propuestas y canon.
