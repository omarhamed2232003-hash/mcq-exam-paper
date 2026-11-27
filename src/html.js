/** Render a paper as a printable, right-to-left HTML page. */

const escapeHtml = (text) => String(text ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح'];

/**
 * @param {object} paper from buildPaper
 * @param {object} options { title, subject, showKey, keyOnNewPage }
 */
/** Arabic labels for the subject keys the banks use, so a paper is not half English. */
const SUBJECT_LABELS = { physics: 'فيزياء', chemistry: 'كيمياء', biology: 'أحياء', math: 'رياضيات' };

/** A subject key becomes its Arabic label; anything else is shown as given. */
export const subjectLabel = (subject) => SUBJECT_LABELS[subject] ?? subject;

export function renderPaper(paper, options = {}) {
  const {
    title = 'ورقة أسئلة',
    subject = '',
    showKey = true,
    keyOnNewPage = true,
    columns = 1,
    cover = false,
    instructions = 'أجب عن جميع الأسئلة. اختر الإجابة الصحيحة، وللأسئلة التي يظهر بجانبها (اختر كل ما ينطبق) اختر كل الإجابات الصحيحة.',
  } = options;

  const questionBlocks = paper.questions.map((question) => {
    const options = question.options.map((option, index) => `      <li><span class="letter">${LETTERS[index] ?? index + 1})</span> ${escapeHtml(option)}</li>`).join('\n');
    const hint = question.type === 'multi' ? '<span class="hint">(اختر كل ما ينطبق)</span>' : '';
    return `  <article class="question">
    <p class="stem"><span class="number">${question.number}.</span> ${escapeHtml(question.stem)} ${hint}</p>
    <ol class="options">
${options}
    </ol>
  </article>`;
  }).join('\n');

  const keyRows = paper.questions.map((question) => `      <tr><td>${question.number}</td><td>${question.correct.map((index) => LETTERS[index] ?? index + 1).join('، ')}</td><td class="id">${escapeHtml(question.id)}</td></tr>`).join('\n');

  const coverBlock = cover ? `  <section class="cover new-page">
    <h1>${escapeHtml(title)}</h1>
    ${subject ? `<p class="subject">${escapeHtml(subjectLabel(subject))}</p>` : ''}
    <p class="instructions">${escapeHtml(instructions)}</p>
    <ul class="fields">
      <li>الاسم: ..............................................</li>
      <li>الصف: ..............................................</li>
      <li>التاريخ: ..............................................</li>
      <li>عدد الأسئلة: ${paper.questions.length}</li>
    </ul>
  </section>
` : '';

  const key = showKey ? `
  <section class="key${keyOnNewPage ? ' new-page' : ''}">
    <h2>مفتاح الإجابة</h2>
    <table>
      <thead><tr><th>السؤال</th><th>الإجابة</th><th>المعرّف</th></tr></thead>
      <tbody>
${keyRows}
      </tbody>
    </table>
  </section>` : '';

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: "Segoe UI", Tahoma, sans-serif; line-height: 1.9; margin: 2rem auto; max-width: 46rem; color: #111; }
    header { border-bottom: 2px solid #111; margin-bottom: 1.5rem; padding-bottom: .5rem; }
    h1 { font-size: 1.5rem; margin: 0 0 .25rem; }
    .meta { color: #444; font-size: .9rem; }
    .question { margin-bottom: 1.1rem; break-inside: avoid; }
    .stem { margin: 0 0 .25rem; font-weight: 600; }
    .number { font-weight: 700; }
    .hint { font-weight: 400; color: #555; font-size: .85rem; }
    .options { list-style: none; margin: 0; padding: 0; }
    .options li { margin: .1rem 0; }
    .letter { color: #555; }
    .key { margin-top: 2rem; }
    .key table { border-collapse: collapse; width: 100%; }
    .key th, .key td { border: 1px solid #999; padding: .35rem .5rem; text-align: center; }
    .key td { font-size: 1.05rem; font-weight: 600; }
    .key .id { font-family: monospace; font-size: .8rem; direction: ltr; }
    .new-page { break-before: page; }
    .cover { padding-top: 3rem; }
    .cover + header { break-before: page; }
    @media print { .cover { padding-top: 0; min-height: 90vh; } }
    .cover h1 { font-size: 2rem; }
    .cover .subject { color: #333; font-size: 1.1rem; }
    .cover .instructions { margin: 1.5rem 0; color: #222; }
    .cover .fields { list-style: none; padding: 0; }
    .cover .fields li { margin: .8rem 0; }
    .two-columns main { column-count: 2; column-gap: 2rem; }
    .two-columns .question { break-inside: avoid; }
    @media print { .two-columns main { column-count: 2; } }
    @media print { body { margin: 0; max-width: none; } }
  </style>
</head>
<body class="${columns === 2 ? 'two-columns' : 'one-column'}">
${coverBlock}  <header>
    <h1>${escapeHtml(title)}</h1>
    <p class="meta">${subject ? `${escapeHtml(subjectLabel(subject))} · ` : ''}عدد الأسئلة: ${paper.questions.length} · بذرة الورقة: <span dir="ltr">${paper.seed}</span></p>
  </header>
  <main>
${questionBlocks}
  </main>${key}
</body>
</html>
`;
}
