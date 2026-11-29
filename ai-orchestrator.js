/* AURION AI Orchestrator · cliente sin secretos ni llamadas directas al proveedor. */
(() => {
  'use strict';
  const PREF_KEY = 'aurion-ai-preferences-v1';
  const SPECIALISTS = {
    editorial: { label: 'Editor de claridad', group: 'editorial', description: 'Trabaja ritmo, estructura, cohesión y legibilidad sin borrar la voz narrativa.' },
    continuity: { label: 'Analista de continuidad', group: 'canon', description: 'Compara el borrador con el contexto aportado y marca tensiones sin decidir cuál versión prevalece.' },
    research: { label: 'Investigador documental', group: 'research', description: 'Examina hipótesis, evidencia, fuentes, método y afirmaciones que necesitan respaldo.' },
    style: { label: 'Arquitecto de estilo', group: 'editorial', description: 'Propone ajustes de tono, precisión terminológica y variedad expresiva.' },
    translation: { label: 'Revisor bilingüe', group: 'translation', description: 'Revisa equivalencia español–inglés y conserva nombres propios y conceptos del universo.' },
    development: { label: 'Consultor de desarrollo', group: 'creative', description: 'Ayuda a ordenar ideas y convertirlas en propuestas claramente separadas del canon.' }
  };
  const DEFAULTS = Object.freeze({ allowEditorial: true, allowCanon: true, allowResearch: true, allowTranslation: true, allowCreative: true, allowCanonContext: false });
  const clone = value => JSON.parse(JSON.stringify(value));
  function getPreferences() {
    try {
      const saved = JSON.parse(localStorage.getItem(PREF_KEY) || '{}');
      return Object.fromEntries(Object.keys(DEFAULTS).map(key => [key, typeof saved[key] === 'boolean' ? saved[key] : DEFAULTS[key]]));
    } catch { return clone(DEFAULTS); }
  }
  function savePreferences(patch = {}) {
    const current = getPreferences();
    const next = { ...current };
    for (const key of Object.keys(DEFAULTS)) if (typeof patch[key] === 'boolean') next[key] = patch[key];
    localStorage.setItem(PREF_KEY, JSON.stringify(next));
    return next;
  }
  function specialist(id) { return SPECIALISTS[id] || SPECIALISTS.editorial; }
  function permissionFor(id) {
    const group = specialist(id).group;
    return ({ editorial: 'allowEditorial', canon: 'allowCanon', research: 'allowResearch', translation: 'allowTranslation', creative: 'allowCreative' })[group];
  }
  async function checkStatus() {
    const cloud = window.ArchiveCloud;
    if (!cloud) return { state: 'missing-client', message: 'El puente de Supabase no se ha cargado.' };
    let session;
    try { session = await cloud.getSessionInfo(); }
    catch (error) { return { state: 'connection-error', message: error?.message || 'No fue posible consultar Supabase.' }; }
    if (!session.configured) return { state: 'not-configured', message: 'Configura la URL y la clave pública de Supabase en Ajustes.' };
    if (!session.authenticated) return { state: 'signed-out', message: 'Inicia sesión con la cuenta propietaria para consultar el estado de IA.' };
    if (!session.admin) return { state: 'not-owner', message: 'La sesión actual no tiene permisos de propietario.' };
    try {
      const status = await cloud.invokeEditorialAssistant({ action: 'status' });
      return { state: status.enabled ? 'ready' : 'locked', ...status };
    } catch (error) {
      return { state: 'function-error', message: error?.message || 'No se pudo consultar la función editorial-assistant.' };
    }
  }
  async function review(payload = {}) {
    const role = String(payload.specialist || 'editorial');
    const preferences = getPreferences();
    const required = permissionFor(role);
    if (!preferences[required]) throw new Error('Este tipo de asistencia está desactivado en los permisos locales de AURION.');
    if (!payload.consentDraft) throw new Error('Confirma expresamente que deseas enviar este borrador al proveedor de IA.');
    const context = String(payload.context || '');
    if (context && (!payload.consentContext || !preferences.allowCanonContext)) throw new Error('El contexto del canon está bloqueado. Activa su permiso y confirma su inclusión antes de enviarlo.');
    if (!String(payload.draft || '').trim()) throw new Error('El borrador está vacío.');
    if (!window.ArchiveCloud) throw new Error('El puente de Supabase no está disponible.');
    const status = await checkStatus();
    if (status.state !== 'ready') throw new Error(status.message || 'La pasarela de IA no está habilitada. No se ha transmitido el borrador.');
    return window.ArchiveCloud.invokeEditorialAssistant({
      action: 'review', specialist: role,
      title: String(payload.title || '').slice(0, 180),
      chapter: payload.chapter && typeof payload.chapter === 'object' ? payload.chapter : {},
      draft: String(payload.draft), context,
      consentDraft: true, consentContext: !!(context && payload.consentContext),
      maxOutputTokens: Number(payload.maxOutputTokens) || undefined
    });
  }
  window.AurionAI = { version: '1.0.0', specialists: SPECIALISTS, defaults: clone(DEFAULTS), getPreferences, savePreferences, specialist, checkStatus, review };
})();
