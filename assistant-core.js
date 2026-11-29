/*
 * AURION V2.5V · Núcleo de preanálisis editorial local.
 * No genera canon ni sustituye un modelo de IA. Solo identifica coincidencias
 * léxicas, repeticiones exactas y señales que requieren revisión humana.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.ArchiveAssistantCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STOPWORDS = new Set((
    'para como desde hasta entre sobre tras ante bajo contra durante mediante ' +
    'este esta estos estas ese esa esos esas aquel aquella aquellos aquellas ' +
    'porque aunque mientras donde cuando quien quienes cual cuales cuyo cuya ' +
    'con sin del las los una uno unas unos por sus nuestro nuestra nuestros ' +
    'nuestras vuestro vuestra muy mas más tambien también solo sólo puede pueden ' +
    'debe deben debe ser sido fueron será serán tiene tienen habia había hay ' +
    'fue son era eran es al el la lo y o u e a en que se su si no ya cada ' +
    'todo toda todos todas otro otra otros otras mismo misma mismos mismas'
  ).split(/\s+/));

  const normalize = value => String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

  const tokenize = value => normalize(value)
    .split(/\s+/)
    .filter(token => token.length >= 4 && !STOPWORDS.has(token));

  const uniqueTokens = value => new Set(tokenize(value));

  function splitParagraphs(text) {
    return String(text ?? '').replace(/\r/g, '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
  }

  function splitSentences(text) {
    return String(text ?? '').replace(/\r/g, ' ').split(/(?<=[.!?])\s+|\n+/).map(x => x.trim()).filter(Boolean);
  }

  function similarity(a, b) {
    const A = uniqueTokens(a);
    const B = uniqueTokens(b);
    if (!A.size || !B.size) return { score: 0, shared: [] };
    const shared = [...A].filter(word => B.has(word));
    const union = new Set([...A, ...B]).size;
    return { score: shared.length / union, containment: shared.length / Math.min(A.size, B.size), shared };
  }

  function makeCorpus(data, contextRecords = []) {
    if (!data || !Array.isArray(data.books)) throw new TypeError('No se recibió ARCHIVE_DATA válido.');
    const rows = [];
    for (const book of data.books) {
      for (const chapter of (book.chapters || [])) {
        rows.push({
          id: chapter.id,
          type: 'Capítulo',
          title: chapter.title,
          book: `Libro ${book.number} · ${book.name}`,
          status: chapter.status || 'Pendiente',
          text: [chapter.title, chapter.brief, chapter.objective, ...(chapter.questions || []), ...(chapter.tags || [])].join(' '),
          excerpt: chapter.brief || chapter.objective || ''
        });
      }
    }
    for (const character of (data.characters || [])) {
      rows.push({
        id: character.id,
        type: 'Personaje / entidad',
        title: character.name,
        book: 'Índice de identidades',
        status: character.status || 'Pendiente',
        text: [character.name, character.role, character.description, ...(character.facts || []), ...(character.relations || [])].join(' '),
        excerpt: character.description || ''
      });
    }
    for (let i = 0; i < (data.powers || []).length; i++) {
      const power = data.powers[i];
      rows.push({
        id: `power-${i + 1}`,
        type: 'Habilidad / técnica',
        title: power.name,
        book: 'Catálogo de habilidades',
        status: power.status || 'Pendiente',
        text: [power.name, power.type, power.detail].join(' '),
        excerpt: power.detail || ''
      });
    }
    for (let i = 0; i < (data.timeline || []).length; i++) {
      const event = data.timeline[i];
      rows.push({
        id: `timeline-${i + 1}`,
        type: 'Acontecimiento',
        title: event.label,
        book: 'Cronología general',
        status: event.status || 'Pendiente',
        text: [event.label, event.period, event.note].join(' '),
        excerpt: event.note || ''
      });
    }
    for (const record of (Array.isArray(contextRecords) ? contextRecords : [])) {
      rows.push({
        id: record.id, type: record.type || 'Registro de continuidad', title: record.title || 'Registro sin título',
        book: record.book || 'Base de continuidad', status: record.status || 'Pendiente',
        text: [record.title, record.content, ...(record.keywords || [])].join(' '), excerpt: record.content || ''
      });
    }
    return rows;
  }

  function analyze({ text, data, chapterId = '', title = '', contextRecords = [] }) {
    const source = String(text ?? '').trim();
    const paragraphs = splitParagraphs(source);
    const sentences = splitSentences(source);
    const corpus = makeCorpus(data, contextRecords);
    const selectedChapter = corpus.find(row => row.id === chapterId) || null;
    const words = source ? source.split(/\s+/).filter(Boolean) : [];
    const normalizedSentences = sentences.map(normalize).filter(Boolean);
    const sentenceCounts = new Map();
    for (const sentence of normalizedSentences) sentenceCounts.set(sentence, (sentenceCounts.get(sentence) || 0) + 1);
    const repeatedSentences = [...sentenceCounts.entries()]
      .filter(([, count]) => count > 1)
      .map(([sentence, count]) => ({ sentence, count }));

    const candidateRows = corpus
      .filter(row => row.id !== chapterId)
      .map(row => {
        const match = similarity(source, row.text);
        return { ...row, score: match.score, containment: match.containment, shared: match.shared };
      })
      .filter(row => row.shared.length >= 3 && row.containment >= 0.14)
      .sort((a, b) => b.score - a.score || b.containment - a.containment)
      .slice(0, 8);

    const warnings = [];
    if (!source) warnings.push({ level: 'error', code: 'EMPTY', message: 'Escribe o pega un borrador antes de analizarlo.' });
    if (source && words.length < 40) warnings.push({ level: 'info', code: 'SHORT', message: 'El texto es breve. El análisis de solapamientos puede ser poco representativo.' });
    if (repeatedSentences.length) warnings.push({ level: 'warning', code: 'REPEATED_SENTENCES', message: `Se detectaron ${repeatedSentences.length} oración(es) repetida(s) literalmente dentro del borrador.` });
    if (candidateRows.some(row => row.containment >= 0.55)) warnings.push({ level: 'warning', code: 'OVERLAP', message: 'Hay coincidencias léxicas altas con registros existentes. Revisa si se repite información o si conviene añadir una referencia interna.' });
    if (source && !/(fuente|referencia|bibliograf|https?:\/\/|\[ref[:\s])/i.test(source)) warnings.push({ level: 'info', code: 'NO_SOURCE_MARKER', message: 'No se reconoce una referencia o fuente visible en el borrador. Verifica la trazabilidad de los datos antes de confirmarlos.' });
    if (source && /\b(siempre|nunca|todos|todas|ninguno|ninguna|imposible|inmutable|absolutamente)\b/i.test(source)) warnings.push({ level: 'info', code: 'ABSOLUTE_LANGUAGE', message: 'Hay expresiones absolutas. Comprueba que sus límites estén respaldados por el canon.' });
    const longSentences = sentences.filter(sentence => sentence.split(/\s+/).length > 42);
    if (longSentences.length) warnings.push({ level: 'info', code: 'LONG_SENTENCES', message: `${longSentences.length} oración(es) superan las 42 palabras; revisa su legibilidad.` });

    return {
      engine: 'preanalysis-local-v1',
      analyzedAt: new Date().toISOString(),
      title: String(title || '').trim(),
      chapter: selectedChapter ? { id: selectedChapter.id, title: selectedChapter.title, book: selectedChapter.book, status: selectedChapter.status } : null,
      metrics: {
        words: words.length,
        paragraphs: paragraphs.length,
        sentences: sentences.length,
        uniqueTerms: uniqueTokens(source).size,
        matchingRecords: candidateRows.length,
        repeatedSentences: repeatedSentences.length,
        longSentences: longSentences.length
      },
      repeatedSentences,
      matches: candidateRows,
      warnings,
      limitations: [
        'Este resultado es un preanálisis léxico local, no una respuesta generada por un modelo de IA.',
        'Una coincidencia de palabras no demuestra duplicación conceptual ni contradicción.',
        'La ausencia de coincidencias no demuestra que un dato sea correcto o canónico.',
        'El estado del canon no se modifica automáticamente; toda aprobación corresponde al propietario.'
      ]
    };
  }

  function buildPromptContext({ data, chapterId = '', title = '', text = '', mode = 'editorial', contextRecords = [], contextNote = '' }) {
    const corpus = makeCorpus(data, contextRecords);
    const chapter = corpus.find(row => row.id === chapterId) || null;
    const nearby = corpus
      .filter(row => row.id !== chapterId)
      .map(row => ({ row, match: similarity(text, row.text) }))
      .filter(item => item.match.shared.length >= 2)
      .sort((a, b) => b.match.score - a.match.score)
      .slice(0, 6)
      .map(({ row }) => ({ id: row.id, type: row.type, title: row.title, book: row.book, status: row.status, excerpt: row.excerpt }));

    return [
      'CONTEXTO DE TRABAJO · KYOKKŌSHIN — ARCHIVO DEL EQUILIBRIO',
      `Modo solicitado: ${mode}`,
      `Capítulo destino: ${chapter ? `${chapter.title} (${chapter.book})` : 'No seleccionado'}`,
      `Título del borrador: ${title || 'Sin título'}`,
      contextNote ? `Nota de continuidad: ${contextNote}` : '',
      '',
      'REGLAS OBLIGATORIAS:',
      '1. No inventes datos del canon ni completes vacíos mediante suposiciones.',
      '2. Distingue Confirmado, Pendiente, Interpretativo, Propuesta, Histórico y Descartado.',
      '3. No cambies nombres, fechas, cifras, relaciones ni límites ya establecidos.',
      '4. Detecta repeticiones, posibles contradicciones y conceptos no respaldados; cita los registros internos pertinentes.',
      '5. Propón cambios editables y explica por qué. No apruebes ni publiques contenido.',
      '6. Si falta evidencia, formula una pregunta o marca el dato como pendiente.',
      '7. Conserva el significado y la voz del autor al corregir estilo.',
      '',
      'REGISTROS RELACIONADOS LOCALIZADOS (coincidencia léxica; verificar antes de usar):',
      JSON.stringify(nearby, null, 2),
      '',
      'BORRADOR DEL AUTOR:',
      String(text || '(sin texto)')
    ].join('\n');
  }

  return { version: '1.0.0-prototype', normalize, tokenize, similarity, splitParagraphs, makeCorpus, analyze, buildPromptContext };
});
