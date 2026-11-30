/* AURION V2.5V · Interfaz del asistente editorial. */
(function () {
  'use strict';
  const STORAGE_KEY = 'kyokkoshin-editorial-assistant-drafts-v1';
  const AI_PROPOSALS_KEY = 'aurion-ai-local-proposals-v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
  let lastReport = null;
  let lastAIResponse = null;

  function readDrafts() {
    try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(value) ? value : []; }
    catch { return []; }
  }
  function writeDrafts(items) { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }
  function selectedChapter() {
    const id = $('#assistantChapter')?.value || 'b1-c3';
    for (const book of (window.ARCHIVE_DATA?.books || [])) {
      const chapter = book.chapters.find(item => item.id === id);
      if (chapter) return { book, chapter };
    }
    return null;
  }
  function getForm() {
    const context = selectedChapter();
    return {
      chapterId: context?.chapter.id || '',
      chapterTitle: context?.chapter.title || '',
      bookName: context?.book.name || '',
      mode: $('#assistantMode')?.value || 'editorial',
      title: $('#assistantTitle')?.value || '',
      text: $('#assistantDraft')?.value || ''
    };
  }
  function renderReport(report) {
    const host = $('#assistantResults');
    if (!host) return;
    if (!report) {
      host.innerHTML = '<div class="assistant-empty"><span>⌁</span><strong>Sin análisis todavía</strong><p>Selecciona un capítulo, pega un borrador y ejecuta el preanálisis para ver coincidencias y advertencias.</p></div>';
      return;
    }
    const levelLabel = level => level === 'error' ? 'Requiere atención' : level === 'warning' ? 'Revisión recomendada' : 'Nota';
    host.innerHTML = `
      <div class="assistant-metrics">
        <div><strong>${report.metrics.words}</strong><small>PALABRAS</small></div>
        <div><strong>${report.metrics.paragraphs}</strong><small>PÁRRAFOS</small></div>
        <div><strong>${report.metrics.matchingRecords}</strong><small>COINCIDENCIAS</small></div>
        <div><strong>${report.metrics.repeatedSentences}</strong><small>REPETICIONES</small></div>
      </div>
      <section class="assistant-result-section"><div class="assistant-section-head"><h3>Señales detectadas</h3><span class="micro-label">PREANÁLISIS LOCAL</span></div>
        ${report.warnings.length ? report.warnings.map(item => `<div class="assistant-warning ${esc(item.level)}"><b>${esc(levelLabel(item.level))}</b><p>${esc(item.message)}</p></div>`).join('') : '<div class="assistant-ok">No se detectaron señales automáticas. Esto no certifica la veracidad del contenido.</div>'}
      </section>
      <section class="assistant-result-section"><div class="assistant-section-head"><h3>Registros potencialmente relacionados</h3><span class="micro-label">MÁX. 8 RESULTADOS</span></div>
        ${report.matches.length ? report.matches.map(item => `<article class="assistant-match"><div><span class="micro-label">${esc(item.type)} · ${esc(item.book)}</span><strong>${esc(item.title)}</strong><small>${esc(item.status)} · ${Math.round(item.containment * 100)} % de términos compartidos sobre el registro más corto</small></div><p>${esc(item.excerpt.slice(0, 280))}${item.excerpt.length > 280 ? '…' : ''}</p></article>`).join('') : '<div class="assistant-ok">No se encontraron coincidencias léxicas destacables en el índice disponible.</div>'}
      </section>
      ${report.repeatedSentences.length ? `<section class="assistant-result-section"><h3>Oraciones repetidas dentro del borrador</h3>${report.repeatedSentences.map(item => `<div class="assistant-warning warning"><p>«${esc(item.sentence)}»</p><small>Repetida ${item.count} veces</small></div>`).join('')}</section>` : ''}
      <details class="assistant-limitations"><summary>Alcance y límites de este análisis</summary><ul>${report.limitations.map(item => `<li>${esc(item)}</li>`).join('')}</ul></details>
      <div class="assistant-result-actions"><button class="btn" type="button" data-assistant-action="copy-context">Copiar contexto para IA ↗</button><button class="btn" type="button" data-assistant-action="export-report">Exportar informe</button></div>`;
  }
  function renderSavedDrafts() {
    const host = $('#assistantSavedDrafts');
    if (!host) return;
    const drafts = readDrafts();
    host.innerHTML = drafts.length ? drafts.slice(0, 12).map(item => `<article class="assistant-saved-item"><div><strong>${esc(item.title || 'Borrador sin título')}</strong><small>${esc(item.chapterTitle || 'Sin capítulo')} · ${new Date(item.updatedAt).toLocaleString('es-CO')}</small></div><div><button class="btn small" type="button" data-assistant-action="load-draft" data-id="${esc(item.id)}">Abrir</button><button class="btn small" type="button" data-assistant-action="delete-draft" data-id="${esc(item.id)}" aria-label="Eliminar borrador">×</button></div></article>`).join('') : '<p class="field-help">Todavía no hay borradores guardados en este dispositivo.</p>';
  }
  function chapterOptions() {
    return (window.ARCHIVE_DATA?.books || []).map(book => `<optgroup label="LIBRO ${String(book.number).padStart(2, '0')} · ${esc(book.name)}">${book.chapters.map(chapter => `<option value="${esc(chapter.id)}" ${chapter.id === 'b1-c3' ? 'selected' : ''}>${String(chapter.number).padStart(2, '0')} · ${esc(chapter.title)}</option>`).join('')}</optgroup>`).join('');
  }
  function renderAIStatus(status) {
    const host = $('#assistantAiStatus'); if (!host) return;
    if (!status) { host.innerHTML = '<div class="aurion-ai-status is-idle"><i></i><div><b>Preparativos instalados</b><span>La conexión aún no se ha comprobado. Esta comprobación no consume créditos.</span></div></div>'; return; }
    const ready = status.state === 'ready';
    const labels = { 'not-configured':'Supabase pendiente', 'signed-out':'Falta iniciar sesión', 'not-owner':'Cuenta sin permisos', 'connection-error':'No hay conexión', 'function-error':'Función no disponible', 'missing-client':'Cliente no disponible', 'locked':'IA bloqueada por seguridad' };
    const label = ready ? 'Configuración detectada' : (labels[status.state] || 'Revisión necesaria');
    const details = status.message || 'No se puede realizar una consulta todavía.';
    host.innerHTML = `<div class="aurion-ai-status ${ready ? 'is-ready' : 'is-locked'}"><i></i><div><b>${esc(label)}</b><span>${esc(details)}</span>${status.providerConfigured ? `<small>Proveedor: ${esc(status.provider || 'Configurado')} · Modelo: ${esc(status.model || 'No indicado')}</small>` : ''}${status.usage?.migrationApplied ? `<small>Uso estimado este mes: ${Number(status.usage.estimatedCopThisMonth || 0).toFixed(2)} COP · Solicitudes: ${Number(status.usage.requestsThisMonth || 0)}</small>` : ''}</div></div><div class="aurion-ai-status-tags"><span>Presupuesto: ${Number(status.budgetCop || 0).toLocaleString('es-CO')} COP/mes</span><span>Máx. ${Number(status.dailyLimit || 0)} solicitudes/día</span><span>${status.pricingConfigured ? 'Tarifas registradas' : 'Tarifas pendientes'}</span><span>${status.featureEnabled ? 'Función activada' : 'Función apagada'}</span><span>${status.spendingEnabled ? 'Gasto habilitado' : 'Gasto apagado'}</span><span>${status.usage?.migrationApplied ? 'Registro de consumo activo' : 'Migración SQL pendiente'}</span></div>`;
  }
  function renderAIResponse(result, error = '') {
    const host = $('#assistantAIResults'); if (!host) return;
    if (error) { host.innerHTML = `<div class="assistant-warning error"><b>No se pudo completar la consulta</b><p>${esc(error)}</p></div>`; return; }
    if (!result) { host.innerHTML = ''; return; }
    const meta = `${result.specialistName || result.specialist || 'Especialista'} · ${result.provider || 'Proveedor'} · ${result.model || 'Modelo'} · ${new Date(result.generatedAt || Date.now()).toLocaleString('es-CO')}`;
    host.innerHTML = `<article class="aurion-ai-answer"><header><span class="micro-label">PROPUESTA GENERADA · SIN CAMBIOS EN EL CANON</span><strong>${esc(result.specialistName || 'Respuesta del asistente')}</strong><small>${esc(meta)}</small></header><div class="aurion-ai-answer-body">${esc(result.review || '')}</div><footer><span>Consumo estimado: ${Number(result.usage?.estimatedCostCop || 0).toFixed(4)} COP · ${Number(result.usage?.inputTokens || 0)} entrada / ${Number(result.usage?.outputTokens || 0)} salida</span><div><button class="btn small" type="button" data-assistant-action="copy-ai-result">Copiar</button><button class="btn small" type="button" data-assistant-action="save-ai-proposal">Guardar propuesta</button><button class="btn small" type="button" data-assistant-action="download-ai-result">Exportar .md</button></div></footer>${result.warning ? `<p class="assistant-warning warning">${esc(result.warning)}</p>` : ''}</article>`;
  }
  function renderAIProcessing() {
    const host = $('#assistantAIResults'); if (!host) return;
    host.innerHTML = '<div class="aurion-ai-processing"><i></i><div><b>Preparando la revisión</b><span>Verificando permisos, presupuesto y compatibilidad del servicio. Todavía no se ha escrito ningún cambio.</span></div></div>';
  }
  function readAIProposals() { try { const value = JSON.parse(localStorage.getItem(AI_PROPOSALS_KEY) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } }
  function renderAIProposals() {
    const host = $('#assistantAIProposals'); if (!host) return;
    const items = readAIProposals();
    host.innerHTML = items.length ? items.slice(0, 8).map(item => `<article class="aurion-ai-proposal"><div><b>${esc(item.title || 'Propuesta sin título')}</b><small>${esc(item.specialist || 'Especialista')} · ${new Date(item.savedAt).toLocaleString('es-CO')}</small></div><button class="btn small" type="button" data-assistant-action="copy-saved-ai" data-id="${esc(item.id)}">Copiar</button></article>`).join('') : '<p class="field-help">Las propuestas que guardes aquí permanecerán en este dispositivo. No se incorporan a los libros ni se sincronizan solas.</p>';
  }
  function render() {
    return `
      <div class="page-topline"><div class="breadcrumb">ALIANZA <span>/</span> ASISTENTE EDITORIAL · ESTACIÓN IA</div><div class="page-actions"><span class="assistant-status-chip">MOTOR LOCAL + IA PREPARADA</span></div></div>
      <div class="page-banner assistant-banner"><span class="kicker">CENTRO DE APOYO AL AUTOR</span><h1 class="page-title">Asistente editorial</h1><p class="page-description">Prepara y revisa tus borradores con el índice actual del Archivo. El asistente propone; tú decides. Ningún análisis cambia el canon ni publica contenido.</p></div>
      <div class="assistant-notice"><b>IA preparada · consumo bloqueado.</b><span>El motor local sigue funcionando sin coste. El módulo de IA ya incluye su pasarela segura, especialistas y registro de consumo, pero no enviará datos al proveedor hasta que configures Supabase y autorices expresamente un presupuesto distinto de cero.</span></div>
      <section class="panel aurion-ai-console">
        <div class="aurion-ai-console-head"><div><span class="micro-label">AURION INTELLIGENCE LAYER · V3.0.1</span><h2>Estación de inteligencia</h2><p>Un equipo de especialistas para revisar, investigar y desarrollar propuestas. Cada consulta requiere tu confirmación; la IA nunca publica ni reescribe el canon por su cuenta.</p></div><div class="aurion-ai-orbit" aria-hidden="true"><span>AI</span><i></i><i></i><i></i></div></div>
        <div id="assistantAiStatus" class="aurion-ai-status-host"></div>
        <div class="aurion-ai-console-grid">
          <div class="aurion-ai-config-card"><span class="micro-label">01 / ESPECIALISTA</span><label for="assistantAiSpecialist">Elige el enfoque de trabajo</label><select id="assistantAiSpecialist" class="field-input"><option value="editorial">Editor de claridad</option><option value="continuity">Analista de continuidad</option><option value="research">Investigador documental</option><option value="style">Arquitecto de estilo</option><option value="translation">Revisor bilingüe</option><option value="development">Consultor de desarrollo</option></select><p id="assistantAiSpecialistDescription">Trabaja ritmo, estructura, cohesión y legibilidad sin borrar la voz narrativa.</p>
            <label class="aurion-ai-check"><input type="checkbox" id="assistantAiIncludeContext"> <span>Incluir extractos relevantes del canon como contexto</span></label>
            <label class="aurion-ai-check aurion-ai-consent"><input type="checkbox" id="assistantAiConsent"> <span>Confirmo el envío de este borrador y de cualquier contexto seleccionado para esta consulta.</span></label>
            <div class="aurion-ai-actions"><button class="btn" type="button" data-assistant-action="check-ai-status">Comprobar configuración ↗</button><button class="btn primary" type="button" data-assistant-action="analyze-ai">Consultar especialista</button></div>
          </div>
          <div class="aurion-ai-config-card aurion-ai-permissions"><span class="micro-label">02 / PERMISOS Y ALCANCE</span><strong>Define qué áreas puede asistir</strong><p>Estos permisos se guardan en este dispositivo. En el servidor, la IA solo devuelve propuestas; las escrituras y publicaciones siguen bloqueadas por diseño.</p>
            <label class="aurion-ai-check"><input type="checkbox" data-ai-permission="allowEditorial" checked> <span>Edición y claridad</span></label>
            <label class="aurion-ai-check"><input type="checkbox" data-ai-permission="allowCanon" checked> <span>Continuidad y canon</span></label>
            <label class="aurion-ai-check"><input type="checkbox" data-ai-permission="allowResearch" checked> <span>Investigación y evidencias</span></label>
            <label class="aurion-ai-check"><input type="checkbox" data-ai-permission="allowTranslation" checked> <span>Traducción y revisión bilingüe</span></label>
            <label class="aurion-ai-check"><input type="checkbox" data-ai-permission="allowCreative" checked> <span>Desarrollo de propuestas</span></label>
            <label class="aurion-ai-check"><input type="checkbox" data-ai-permission="allowCanonContext"> <span>Autorizar el envío de extractos del canon (además del borrador)</span></label>
            <div class="aurion-ai-hard-lock"><b>Siempre bloqueado:</b> escritura directa del canon, aprobación automática y publicación.</div>
          </div>
        </div>
        <div class="aurion-ai-setup-strip"><div><b>Credenciales fuera del navegador</b><p>La clave del proveedor se configura como secreto de Supabase. AURION nunca te pedirá pegarla en esta pantalla ni la guardará en localStorage.</p></div><button class="btn" type="button" data-page="settings">Configurar Supabase ↗</button></div>
        <div id="assistantAIResults" class="assistant-ai-results" aria-live="polite"></div>
        <div class="aurion-ai-proposals-wrap"><div class="panel-head"><h3>Propuestas guardadas</h3><small>ARCHIVO LOCAL · NO CANÓNICO</small></div><div id="assistantAIProposals"></div></div>
      </section>
      <div class="assistant-workspace">
        <section class="panel assistant-compose">
          <div class="panel-head"><h3>01 · Preparar documento</h3><small>ESPACIO DE TRABAJO LOCAL</small></div>
          <div class="field"><label for="assistantMode">MODO DE ASISTENCIA</label><select id="assistantMode" class="field-input"><option value="editorial">Revisión editorial · claridad y estructura</option><option value="encyclopedia">Enciclopedia · coherencia con el Archivo</option><option value="research">Investigación · preguntas y trazabilidad</option></select></div>
          <div class="field"><label for="assistantChapter">CAPÍTULO DE DESTINO</label><select id="assistantChapter" class="field-input">${chapterOptions()}</select></div>
          <div id="assistantChapterContext" class="assistant-context-card"></div>
          <div class="field"><label for="assistantTitle">TÍTULO DEL BORRADOR</label><input id="assistantTitle" class="field-input" maxlength="180" placeholder="Ej. Naturaleza y límites del Fragmento"></div>
          <div class="field"><label for="assistantDraft">TEXTO QUE QUIERES REVISAR</label><textarea id="assistantDraft" class="field-area assistant-draft" rows="16" spellcheck="true" placeholder="Pega aquí tu borrador. Puedes trabajar por párrafos o secciones; no se transmite automáticamente."></textarea><small class="field-help">El texto permanece local mientras editas. Solo una consulta confirmada puede enviarlo a la pasarela configurada.</small></div>
          <div class="assistant-compose-actions"><button class="btn primary" type="button" data-assistant-action="analyze">Analizar borrador local</button><button class="btn" type="button" data-assistant-action="save-draft">Guardar borrador local</button><button class="btn" type="button" data-assistant-action="copy-context">Preparar contexto para ChatGPT ↗</button></div>
          <div class="assistant-status-line" id="assistantFeedback" role="status" aria-live="polite">Listo para analizar. No se ha modificado ningún libro.</div>
        </section>
        <section class="panel assistant-analysis">
          <div class="panel-head"><h3>02 · Informe de revisión</h3><small>RESULTADOS EXPLICABLES</small></div>
          <div id="assistantResults"></div>
        </section>
      </div>
      <section class="panel assistant-drafts-panel"><div class="panel-head"><h3>03 · Borradores guardados</h3><small>SOLO ESTE DISPOSITIVO</small></div><div id="assistantSavedDrafts"></div></section>
      <section class="panel assistant-protocol"><div class="panel-head"><h3>Protocolo de integridad editorial</h3><small>APLICACIÓN OBLIGATORIA</small></div><div class="assistant-protocol-grid"><div><b>01 · No inventar</b><p>Los datos ausentes permanecen pendientes. El sistema no completa fechas, poderes, límites o relaciones por intuición.</p></div><div><b>02 · No duplicar</b><p>Se muestran referencias parecidas para que decidas si desarrollar, ampliar o enlazar un tema ya tratado.</p></div><div><b>03 · No alterar canon</b><p>Una sugerencia nunca se considera confirmada. La aprobación editorial queda bajo tu control.</p></div><div><b>04 · Trazabilidad</b><p>Las afirmaciones deben poder relacionarse con capítulos, expedientes o fuentes externas identificables.</p></div></div></section>`;
  }
  function updateChapterContext() {
    const context = selectedChapter();
    const host = $('#assistantChapterContext');
    if (!host) return;
    if (!context) { host.textContent = 'No se localizó el capítulo.'; return; }
    host.innerHTML = `<span class="micro-label">CONTEXTO DEL EXPEDIENTE · ${esc(context.chapter.status)}</span><strong>${esc(context.chapter.title)}</strong><small>Libro ${context.book.number} · ${esc(context.book.name)}</small><p>${esc(context.chapter.brief)}</p><p class="assistant-objective"><b>Objetivo documental:</b> ${esc(context.chapter.objective)}</p>`;
  }
  function feedback(message) { const host = $('#assistantFeedback'); if (host) host.textContent = message; }
  function download(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = filename; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        const area = document.createElement('textarea'); area.value = text; area.style.position = 'fixed'; area.style.opacity = '0'; document.body.append(area); area.select();
        const ok = document.execCommand('copy'); area.remove(); if (!ok) throw new Error('El navegador bloqueó la copia automática.');
      }
      feedback('Contexto copiado. Pégalo en tu conversación de IA para solicitar la revisión.');
    } catch (error) { feedback(`No se pudo copiar: ${error.message}`); }
  }
  function saveDraft() {
    const form = getForm();
    if (!form.text.trim()) { feedback('Escribe el borrador antes de guardarlo.'); return; }
    const drafts = readDrafts();
    const current = { id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title: form.title.trim() || 'Borrador sin título', chapterId: form.chapterId, chapterTitle: form.chapterTitle, bookName: form.bookName, mode: form.mode, status: 'Pendiente', text: form.text, updatedAt: new Date().toISOString() };
    drafts.unshift(current); writeDrafts(drafts.slice(0, 50)); renderSavedDrafts();
    feedback('Borrador guardado localmente con estado Pendiente. No se ha publicado ni sincronizado.');
  }
  function loadDraft(id) {
    const draft = readDrafts().find(item => item.id === id); if (!draft) return;
    if ($('#assistantChapter')) $('#assistantChapter').value = draft.chapterId || 'b1-c3';
    if ($('#assistantMode')) $('#assistantMode').value = draft.mode || 'editorial';
    if ($('#assistantTitle')) $('#assistantTitle').value = draft.title || '';
    if ($('#assistantDraft')) $('#assistantDraft').value = draft.text || '';
    updateChapterContext(); feedback('Borrador cargado. Revisa el estado y vuelve a analizarlo cuando quieras.');
  }
  function createReportMarkdown(report) {
    return `# Informe de preanálisis editorial\n\n- Fecha: ${report.analyzedAt}\n- Capítulo: ${report.chapter?.title || 'No seleccionado'}\n- Motor: ${report.engine}\n- Palabras: ${report.metrics.words}\n- Párrafos: ${report.metrics.paragraphs}\n\n## Advertencias\n\n${report.warnings.map(item => `- **${item.level}** ${item.message}`).join('\n') || '- Sin advertencias automáticas.'}\n\n## Registros relacionados\n\n${report.matches.map(item => `- **${item.title}** (${item.type}; ${item.book}; ${item.status}; coincidencia léxica ${Math.round(item.containment * 100)} %)\n  ${item.excerpt}`).join('\n') || '- Sin coincidencias destacables.'}\n\n## Límites\n\n${report.limitations.map(item => `- ${item}`).join('\n')}`;
  }
  async function handleAction(action, button) {
    const form = getForm();
    if (action === 'analyze') {
      lastReport = window.ArchiveAssistantCore.analyze({ text: form.text, data: window.ARCHIVE_DATA, chapterId: form.chapterId, title: form.title, contextRecords: window.ARCHIVE_CANON_CONTEXT?.records || [] });
      renderReport(lastReport);
      feedback(form.text.trim() ? 'Análisis terminado. Revisa las coincidencias: son señales, no veredictos.' : 'No hay texto para analizar.');
    } else if (action === 'save-draft') saveDraft();
    else if (action === 'check-ai-status') {
      feedback('Comprobando configuración segura de IA. Esta operación no consulta al modelo ni consume créditos.');
      renderAIStatus(await window.AurionAI.checkStatus());
      feedback('Comprobación terminada. Revisa los requisitos que siguen pendientes.');
    } else if (action === 'analyze-ai') {
      if (!form.text.trim()) { renderAIResponse(null, 'Escribe un borrador antes de consultar al especialista.'); return; }
      if (!$('#assistantAiConsent')?.checked) { renderAIResponse(null, 'Marca la confirmación de envío para autorizar esta consulta. Aún no se ha enviado ningún dato.'); return; }
      const includeContext = !!$('#assistantAiIncludeContext')?.checked;
      $('#assistantAiConsent').checked = false; // confirmación de un solo uso
      let contextText = '';
      if (includeContext) {
        const promptContext = window.ArchiveAssistantCore.buildPromptContext({ data: window.ARCHIVE_DATA, chapterId: form.chapterId, title: form.title, text: form.text, mode: form.mode, contextRecords: window.ARCHIVE_CANON_CONTEXT?.records || [], contextNote: window.ARCHIVE_CANON_CONTEXT?.note || '' });
        const marker = '\nBORRADOR DEL AUTOR:\n';
        const markerIndex = promptContext.lastIndexOf(marker);
        contextText = markerIndex >= 0 ? promptContext.slice(0, markerIndex) + '\nBORRADOR DEL AUTOR: [Enviado por separado]' : promptContext;
      }
      const chapter = { title: form.chapterTitle, book: form.bookName };
      renderAIProcessing();
      feedback('Verificando permisos, presupuesto y registro de consumo…');
      try {
        lastAIResponse = await window.AurionAI.review({ specialist: $('#assistantAiSpecialist')?.value || 'editorial', title: form.title, chapter, draft: form.text, context: contextText, consentDraft: true, consentContext: includeContext });
        renderAIResponse(lastAIResponse);
        feedback('Respuesta recibida como propuesta. Nada se ha incorporado al canon ni publicado.');
      } catch (error) {
        renderAIResponse(null, error?.message || 'No se pudo realizar la consulta.');
        feedback('Consulta detenida. No se ha modificado el borrador ni el canon.');
      }
    } else if (action === 'copy-ai-result') copyText(lastAIResponse?.review || '');
    else if (action === 'download-ai-result') {
      if (!lastAIResponse?.review) return;
      download('aurion-propuesta-ia.md', `# Propuesta de IA\n\n- Especialista: ${lastAIResponse.specialistName}\n- Proveedor: ${lastAIResponse.provider}\n- Modelo: ${lastAIResponse.model}\n- Generada: ${lastAIResponse.generatedAt}\n- Estado: No canónica; pendiente de revisión humana\n\n${lastAIResponse.review}`, 'text/markdown;charset=utf-8');
    } else if (action === 'save-ai-proposal') {
      if (!lastAIResponse?.review) return;
      const items = readAIProposals();
      items.unshift({ id: `ai-${Date.now()}`, title: getForm().title || 'Propuesta sin título', specialist: lastAIResponse.specialistName, review: lastAIResponse.review, provider: lastAIResponse.provider, model: lastAIResponse.model, savedAt: new Date().toISOString(), status: 'Propuesta · no canónica' });
      localStorage.setItem(AI_PROPOSALS_KEY, JSON.stringify(items.slice(0, 30)));
      renderAIProposals(); feedback('Propuesta guardada localmente. Sigue siendo un borrador y no altera ningún capítulo.');
    } else if (action === 'copy-saved-ai') {
      const item = readAIProposals().find(entry => entry.id === button.dataset.id);
      if (item) copyText(item.review);
    }
    else if (action === 'copy-context') copyText(window.ArchiveAssistantCore.buildPromptContext({ data: window.ARCHIVE_DATA, chapterId: form.chapterId, title: form.title, text: form.text, mode: form.mode, contextRecords: window.ARCHIVE_CANON_CONTEXT?.records || [], contextNote: window.ARCHIVE_CANON_CONTEXT?.note || '' }));
    else if (action === 'export-report') {
      if (!lastReport) { feedback('Ejecuta primero el análisis.'); return; }
      download('informe-preanalisis-editorial.md', createReportMarkdown(lastReport), 'text/markdown;charset=utf-8');
    } else if (action === 'load-draft') loadDraft(button.dataset.id);
    else if (action === 'delete-draft') {
      const next = readDrafts().filter(item => item.id !== button.dataset.id); writeDrafts(next); renderSavedDrafts(); feedback('Borrador eliminado de este dispositivo.');
    }
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-assistant-action]');
    if (!button) return;
    event.preventDefault(); handleAction(button.dataset.assistantAction, button);
  });
  document.addEventListener('input', event => { if (event.target?.id === 'assistantDraft' && $('#assistantAiConsent')) $('#assistantAiConsent').checked = false; });
  document.addEventListener('change', event => {
    if (event.target?.id === 'assistantChapter') updateChapterContext();
    if (event.target?.id === 'assistantAiSpecialist') {
      const info = window.AurionAI?.specialist(event.target.value);
      const host = $('#assistantAiSpecialistDescription'); if (host && info) host.textContent = info.description;
    }
    if (event.target?.matches?.('[data-ai-permission]')) {
      const key = event.target.dataset.aiPermission;
      if (window.AurionAI) window.AurionAI.savePreferences({ [key]: event.target.checked });
    }
  });

  window.ArchiveEditorialAssistant = {
    render,
    afterRender() {
      updateChapterContext(); renderReport(lastReport); renderSavedDrafts(); renderAIStatus(null); renderAIProposals();
      const prefs = window.AurionAI?.getPreferences?.() || {};
      document.querySelectorAll('[data-ai-permission]').forEach(input => { input.checked = !!prefs[input.dataset.aiPermission]; });
    },
    getLastReport: () => lastReport,
    getLastAIResponse: () => lastAIResponse
  };
})();
