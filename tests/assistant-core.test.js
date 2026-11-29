const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const Core = require('../assistant-core.js');

const project = path.resolve(__dirname, '..');
const dataSource = fs.readFileSync(path.join(project, 'data.js'), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(dataSource, sandbox, { filename: 'data.js' });
const data = sandbox.window.ARCHIVE_DATA;

test('la base conserva diez libros y cien capítulos', () => {
  assert.equal(data.books.length, 10);
  assert.equal(data.docs.length, 100);
  assert.ok(data.books.every(book => book.chapters.length === 10));
  assert.equal(new Set(data.docs.map(chapter => chapter.id)).size, 100);
});

test('el corpus integra capítulos, personajes, habilidades y cronología', () => {
  const corpus = Core.makeCorpus(data);
  assert.equal(corpus.filter(row => row.type === 'Capítulo').length, 100);
  assert.ok(corpus.some(row => row.title === 'Kyokkōshin'));
  assert.ok(corpus.some(row => row.title === 'Mimetismo'));
  assert.ok(corpus.some(row => row.type === 'Acontecimiento'));
});

test('el preanálisis detecta una oración repetida literalmente', () => {
  const sentence = 'El Fragmento del Equilibrio reúne las siete fuerzas primordiales.';
  const report = Core.analyze({ text: `${sentence}\n\n${sentence}`, data, chapterId: 'b2-c1', title: 'Prueba' });
  assert.equal(report.metrics.repeatedSentences, 1);
  assert.ok(report.warnings.some(item => item.code === 'REPEATED_SENTENCES'));
});

test('el preanálisis encuentra registros léxicamente relacionados', () => {
  const text = 'Los siete dioses primordiales combinaron voluntariamente sus poderes para crear el universo y originar la materia y la existencia.';
  const report = Core.analyze({ text, data, chapterId: 'b1-c3', title: 'Origen cosmológico' });
  assert.ok(report.matches.length > 0);
  assert.ok(report.matches.some(row => /siete dioses|universo|existencia/i.test(row.title)));
});

test('el contexto de IA contiene reglas de canon y no publica ni aprueba', () => {
  const prompt = Core.buildPromptContext({ data, chapterId: 'b1-c3', title: 'Borrador', text: 'Texto de prueba.' });
  assert.match(prompt, /No inventes datos del canon/);
  assert.match(prompt, /No apruebes ni publiques contenido/);
  assert.match(prompt, /BORRADOR DEL AUTOR/);
});

test('las entradas vacías no se presentan como contenido validado', () => {
  const report = Core.analyze({ text: '', data, chapterId: 'b1-c3' });
  assert.equal(report.metrics.words, 0);
  assert.ok(report.warnings.some(item => item.code === 'EMPTY'));
  assert.ok(report.limitations.length >= 3);
});

test('el corpus puede incorporar la síntesis de continuidad y sus estados', () => {
  const source = fs.readFileSync(path.join(project, 'canon-context-v2.js'), 'utf8');
  const contextSandbox = { window: {} };
  vm.runInNewContext(source, contextSandbox, { filename: 'canon-context-v2.js' });
  const context = contextSandbox.window.ARCHIVE_CANON_CONTEXT;
  assert.ok(context.records.length >= 25);
  assert.ok(context.records.some(row => row.title === 'Reino Celestial del Crepúsculo y el Equilibrio' && row.status === 'Confirmado'));
  assert.ok(context.records.some(row => row.title === 'Oblivion' && row.status === 'Confirmado'));
  assert.ok(context.records.some(row => row.title === 'Oblivion como encarnación del Caos' && row.status === 'Propuesta'));
  assert.ok(context.records.some(row => row.title === 'Cronología de Exotic Bat y el conflicto final' && row.status === 'Pendiente'));
});

test('el informe distingue el antecedente histórico del dato vigente', () => {
  const source = fs.readFileSync(path.join(project, 'canon-context-v2.js'), 'utf8');
  const contextSandbox = { window: {} };
  vm.runInNewContext(source, contextSandbox, { filename: 'canon-context-v2.js' });
  const context = contextSandbox.window.ARCHIVE_CANON_CONTEXT;
  const report = Core.analyze({
    text: 'El dominio vigente posee un radio de 271 metros y la amplificación es de 1,5 veces.',
    data, chapterId: 'b7-c1', contextRecords: context.records
  });
  assert.ok(report.matches.some(row => row.title === 'Radio anterior del dominio' && row.status === 'Histórico'));
  assert.ok(report.matches.some(row => row.title === 'Reino Celestial del Crepúsculo y el Equilibrio' && row.status === 'Confirmado'));
});
