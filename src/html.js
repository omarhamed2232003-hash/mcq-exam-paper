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
export function renderPaper(paper, options = {}) {
  const {
    title = 'ورقة أسئلة',
    subject = '',
    showKey = true,
    keyOnNewPage = true,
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
    .key th, .key td { border: 1px solid #999; padding: .3rem .5rem; text-align: center; }
    .key .id { font-family: monospace; font-size: .8rem; direction: ltr; }
    .new-page { break-before: page; }
    @media print { body { margin: 0; max-width: none; } }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(title)}</h1>
    <p class="meta">${subject ? `${escapeHtml(subject)} · ` : ''}عدد الأسئلة: ${paper.questions.length} · بذرة الورقة: <span dir="ltr">${paper.seed}</span></p>
  </header>
  <main>
${questionBlocks}
  </main>${key}
</body>
</html>
`;
}
