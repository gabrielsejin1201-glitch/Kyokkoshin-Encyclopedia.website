import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type Json = Record<string, unknown>;
const SPECIALISTS: Record<string, { name: string; instruction: string }> = {
  editorial: { name: "Editor de claridad", instruction: "Revisa estructura, fluidez, cohesión, gramática y legibilidad. Conserva la voz autoral y ofrece ejemplos breves, no una sustitución silenciosa del texto." },
  continuity: { name: "Analista de continuidad", instruction: "Compara el borrador únicamente con el contexto suministrado. Expón posibles tensiones, diferencias de versión y datos ausentes; no decidas cuál dato prevalece." },
  research: { name: "Investigador documental", instruction: "Evalúa hipótesis, método, trazabilidad, calidad de evidencia y preguntas no resueltas. No afirmes que consultaste fuentes externas." },
  style: { name: "Arquitecto de estilo", instruction: "Detecta muletillas, frases repetitivas, ritmo plano, variaciones de tono y oportunidades de precisión. Propón alternativas distintas entre sí." },
  translation: { name: "Revisor bilingüe", instruction: "Revisa o traduce el texto según la petición concreta. Conserva nombres propios, términos japoneses, transliteraciones y conceptos establecidos; señala términos sin equivalente claro." },
  development: { name: "Consultor de desarrollo", instruction: "Ayuda a desarrollar ideas y estructuras, pero etiqueta cualquier elemento nuevo como PROPUESTA. No lo conviertas en canon ni presentes inferencias como hechos." },
};

function corsFor(origin: string | null) {
  const configured = (Deno.env.get("ARCHIVE_ALLOWED_ORIGIN") || "").split(",").map(x => x.trim()).filter(Boolean);
  const allowed = !configured.length || !origin || configured.includes(origin);
  return { allowed, headers: {
    "Access-Control-Allow-Origin": configured.length ? (origin && configured.includes(origin) ? origin : configured[0]) : "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin",
  }};
}
function response(body: unknown, status = 200, corsHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
const numberEnv = (key: string, fallback = 0) => {
  const value = Number(Deno.env.get(key) ?? fallback);
  return Number.isFinite(value) ? value : fallback;
};
const truthyEnv = (key: string) => Deno.env.get(key) === "true";
function providerConfig() {
  const provider = Deno.env.get("AI_PROVIDER_NAME") || "Proveedor OpenAI-compatible";
  const apiUrl = Deno.env.get("AI_API_URL") || "";
  const apiKey = Deno.env.get("AI_API_KEY") || "";
  const model = Deno.env.get("AI_MODEL") || "";
  const allowedHosts = (Deno.env.get("AI_ALLOWED_HOSTS") || "").split(",").map(v => v.trim().toLowerCase()).filter(Boolean);
  let host = "";
  try { const parsed = new URL(apiUrl); if (parsed.protocol === "https:") host = parsed.hostname.toLowerCase(); } catch { /* configuration incomplete */ }
  const endpointAllowed = !!host && allowedHosts.length > 0 && allowedHosts.includes(host);
  const configured = !!(provider && apiUrl && apiKey && model && endpointAllowed);
  return { provider, apiUrl, apiKey, model, host, endpointAllowed, configured, allowedHosts };
}
function isSpecialist(value: unknown): value is string { return typeof value === "string" && Object.hasOwn(SPECIALISTS, value); }

Deno.serve(async (req) => {
  const cors = corsFor(req.headers.get("Origin"));
  if (!cors.allowed) return response({ error: "Origen no autorizado para esta función." }, 403, cors.headers);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors.headers });
  if (req.method !== "POST") return response({ error: "Método no permitido." }, 405, cors.headers);

  const authorization = req.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) return response({ error: "Se requiere una sesión autenticada." }, 401, cors.headers);
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (!supabaseUrl || !anonKey) return response({ error: "Faltan variables de Supabase en la función." }, 500, cors.headers);
  const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return response({ error: "La sesión no es válida." }, 401, cors.headers);
  const { data: adminRow, error: adminError } = await userClient.from("archive_admins").select("user_id").eq("user_id", userData.user.id).maybeSingle();
  if (adminError || !adminRow) return response({ error: "Solo la cuenta propietaria puede utilizar el asistente." }, 403, cors.headers);

  let body: Json;
  try { body = await req.json(); } catch { return response({ error: "El cuerpo JSON no es válido." }, 400, cors.headers); }
  const action = String(body.action || "review");
  const config = providerConfig();
  const featureEnabled = truthyEnv("AI_FEATURE_ENABLED");
  const spendingEnabled = truthyEnv("AI_SPENDING_ENABLED");
  const budgetCop = numberEnv("AI_BUDGET_COP", 0);
  const dailyLimit = Math.max(0, Math.floor(numberEnv("AI_MAX_REQUESTS_PER_DAY", 0)));
  const maxOutputTokens = Math.min(4096, Math.max(256, Math.floor(numberEnv("AI_MAX_OUTPUT_TOKENS", 1400))));
  const inputRate = numberEnv("AI_INPUT_COP_PER_1K", 0);
  const outputRate = numberEnv("AI_OUTPUT_COP_PER_1K", 0);

  if (action === "status") {
    let usage = { requestsThisMonth: 0, estimatedCopThisMonth: 0, migrationApplied: false };
    const monthStart = new Date(); monthStart.setUTCDate(1); monthStart.setUTCHours(0, 0, 0, 0);
    const { data: rows, error: usageError } = await userClient.from("archive_ai_usage").select("estimated_cost_cop,status").gte("created_at", monthStart.toISOString());
    if (!usageError && rows) usage = {
      requestsThisMonth: rows.filter((r: { status: string }) => r.status !== "provider_error").length,
      estimatedCopThisMonth: rows.reduce((sum: number, r: { estimated_cost_cop: number | string }) => sum + Number(r.estimated_cost_cop || 0), 0),
      migrationApplied: true,
    };
    const enabled = featureEnabled && spendingEnabled && budgetCop > 0 && dailyLimit > 0 && inputRate > 0 && outputRate > 0 && config.configured && usage.migrationApplied;
    return response({
      action: "status", provider: config.provider, model: config.model || "No configurado",
      providerConfigured: config.configured, endpointHostAllowed: config.endpointAllowed,
      featureEnabled, spendingEnabled, budgetCop, dailyLimit, maxOutputTokens,
      pricingConfigured: inputRate > 0 && outputRate > 0, enabled,
      state: enabled ? "ready" : "locked", usage,
      message: enabled ? "La configuración está preparada. La primera consulta verificará la compatibilidad real del proveedor." : "La IA permanece bloqueada hasta completar la configuración y autorizar expresamente un presupuesto positivo. Esta comprobación no consume créditos."
    }, 200, cors.headers);
  }
  if (action !== "review") return response({ error: "Acción no reconocida." }, 400, cors.headers);

  // Doble cierre de seguridad. Por defecto todas las variables son falsas o cero.
  if (!featureEnabled || !spendingEnabled || budgetCop <= 0 || dailyLimit <= 0) {
    return response({ error: "La IA externa continúa bloqueada. No se ha enviado el borrador ni se ha llamado al proveedor.", code: "AI_BUDGET_DISABLED", budgetCop: 0, canonChanged: false }, 402, cors.headers);
  }
  if (!config.configured || inputRate <= 0 || outputRate <= 0) return response({ error: "Falta configurar el endpoint HTTPS permitido, proveedor, modelo, clave y tarifas estimadas en los secretos de Supabase." }, 503, cors.headers);
  if (body.consentDraft !== true) return response({ error: "Falta la confirmación expresa para enviar el borrador." }, 400, cors.headers);

  const specialistId = body.specialist;
  if (!isSpecialist(specialistId)) return response({ error: "El especialista seleccionado no está disponible." }, 400, cors.headers);
  const specialist = SPECIALISTS[specialistId];
  const draft = String(body.draft || "");
  const context = String(body.context || "");
  const title = String(body.title || "Borrador sin título").slice(0, 180);
  const chapter = body.chapter && typeof body.chapter === "object" ? body.chapter as Record<string, unknown> : {};
  if (!draft.trim()) return response({ error: "El borrador está vacío." }, 400, cors.headers);
  if (draft.length > 30000 || context.length > 50000) return response({ error: "Se excedió el límite de 30.000 caracteres de borrador o 50.000 de contexto." }, 413, cors.headers);
  if (context.trim() && body.consentContext !== true) return response({ error: "El envío del contexto del Archivo requiere una confirmación separada." }, 400, cors.headers);

  const system = `Eres ${specialist.name}, un especialista editorial de AURION — Archivo del Equilibrio, dedicado al universo narrativo Kyokkōshin. ${specialist.instruction}

PROTOCOLO DE INTEGRIDAD:
- No inventes nombres, fechas, edades, poderes, cifras, fuentes, vínculos, acontecimientos ni límites.
- Conserva exactamente la ortografía de nombres, conceptos y términos japoneses recibidos.
- Distingue CONFIRMADO, PENDIENTE, PROPUESTA, INTERPRETACIÓN, HISTÓRICO y DESCARTADO.
- Si dos datos no coinciden, presenta ambos y explica la tensión; no la resuelvas unilateralmente.
- Si el contexto no permite validar una afirmación, indica qué información falta.
- No afirmes haber buscado en Internet ni consultado bibliografía no proporcionada.
- Tu salida es una sugerencia revisable. No tienes permiso para escribir en la base de datos, alterar el canon, aprobar contenido ni publicar.
- Evita fórmulas repetidas y descripciones genéricas; adapta cada observación a la función del párrafo.
Responde en español salvo que la tarea solicite explícitamente inglés. Usa títulos claros y ejemplos concretos cuando aporten valor.`;
  const user = `ESPECIALISTA: ${specialist.name}\nTÍTULO: ${title}\nCAPÍTULO: ${String(chapter.title || "No indicado")} · ${String(chapter.book || "Libro no indicado")}\n\nCONTEXTO AUTORIZADO DEL ARCHIVO:\n${context.trim() || "No se adjuntó contexto adicional. No presupongas que conoces el canon completo."}\n\nBORRADOR DEL AUTOR:\n${draft}`;
  const estimatedInputTokens = Math.ceil((system.length + user.length) / 2);
  const estimatedCost = (estimatedInputTokens / 1000) * inputRate + (maxOutputTokens / 1000) * outputRate;
  if (!Number.isFinite(estimatedCost) || estimatedCost <= 0) return response({ error: "No se pudo calcular una reserva de consumo válida." }, 503, cors.headers);

  const { data: reservationId, error: reserveError } = await userClient.rpc("archive_ai_reserve_request", {
    p_specialist: specialistId, p_provider: config.provider, p_model: config.model,
    p_estimated_cost_cop: estimatedCost, p_monthly_budget_cop: budgetCop, p_daily_limit: dailyLimit,
  });
  if (reserveError || !reservationId) return response({ error: reserveError?.message || "No se pudo reservar el presupuesto." , code: "AI_BUDGET_GUARD" }, 429, cors.headers);

  try {
    const upstream = await fetch(config.apiUrl, {
      method: "POST", signal: AbortSignal.timeout(60000),
      headers: { "Authorization": `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: config.model, temperature: 0.25, max_tokens: maxOutputTokens,
        messages: [{ role: "system", content: system }, { role: "user", content: user }] }),
    });
    let data: Json = {};
    try { data = await upstream.json(); } catch { /* provider returned a non-JSON error */ }
    if (!upstream.ok) throw new Error(String((data.error as Json | undefined)?.message || `El proveedor respondió HTTP ${upstream.status}.`));
    const choices = Array.isArray(data.choices) ? data.choices as Json[] : [];
    const message = choices[0]?.message as Json | undefined;
    const review = typeof message?.content === "string" ? message.content : "";
    if (!review.trim()) throw new Error("El modelo no devolvió texto compatible con Chat Completions.");
    const usage = (data.usage && typeof data.usage === "object") ? data.usage as Json : {};
    const inputTokens = Math.max(0, Number(usage.prompt_tokens ?? usage.input_tokens ?? estimatedInputTokens) || estimatedInputTokens);
    const outputTokens = Math.max(0, Number(usage.completion_tokens ?? usage.output_tokens ?? maxOutputTokens) || maxOutputTokens);
    const actualCost = (inputTokens / 1000) * inputRate + (outputTokens / 1000) * outputRate;
    const finalStatus = actualCost > estimatedCost + 0.0001 ? "budget_overrun" : "completed";
    const { error: finalizeError } = await userClient.rpc("archive_ai_finalize_request", {
      p_request_id: reservationId, p_input_tokens: inputTokens, p_output_tokens: outputTokens,
      p_actual_cost_cop: actualCost, p_status: finalStatus,
    });
    if (finalizeError) console.error("AURION AI usage finalization failed:", finalizeError.message);
    return response({ review, specialist: specialistId, specialistName: specialist.name,
      provider: config.provider, model: config.model, generatedAt: new Date().toISOString(),
      usage: { inputTokens, outputTokens, estimatedCostCop: Number(actualCost.toFixed(4)), status: finalStatus },
      saved: false, canonChanged: false, published: false,
      warning: finalStatus === "budget_overrun" ? "El consumo real superó la reserva estimada. Revisa las tarifas y reduce el límite de salida antes de continuar." : "La respuesta es una propuesta; revisa su contenido antes de incorporarla." }, 200, cors.headers);
  } catch (error) {
    await userClient.rpc("archive_ai_finalize_request", { p_request_id: reservationId, p_input_tokens: 0, p_output_tokens: 0, p_actual_cost_cop: 0, p_status: "provider_error" });
    return response({ error: error instanceof Error ? error.message : "Fallo de conexión con el proveedor.", canonChanged: false }, 502, cors.headers);
  }
});
