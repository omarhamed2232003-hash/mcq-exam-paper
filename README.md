# mcq-exam-paper

**Where this stands:** [STATUS.md](STATUS.md) — what is verified, who reviewed it, and what is not verified yet.

Turn a multiple-choice question bank into a printable exam paper and answer key. Zero dependencies, one HTML file out.

It reads the bank format used by [thanaweya-mcq-kit](https://github.com/omarhamed2232003-hash/thanaweya-mcq-kit) (`questions[]` with `options`, `answerIndex` or `answerIndices`), and it does not depend on that package: the file is plain JSON, and this tool has its own selection code.

## Install

```bash
git clone https://github.com/omarhamed2232003-hash/mcq-exam-paper.git
cd mcq-exam-paper
npm test
```

No dependencies, no build step. Node 20 or newer.

## Why a seed

A paper is reproducible. The same bank, seed and options produce the same questions in the same order. That matters in practice:

- a lost paper can be regenerated exactly;
- two teachers can print the same exam from the same seed;
- a student cannot claim the paper changed after they saw it;
- the answer key always matches the paper it was generated with, because both come from one build.

The seed is printed on the paper, so any copy can be traced back to its build.

## Use

```bash
node bin/mcq-exam-paper.js bank.json --out exam.html --count 20 --seed "midterm-1" --title "اختبار نصف الفصل" --subject physics
```

| Flag | Meaning |
|---|---|
| `--out` | where to write the HTML (required) |
| `--count` | how many questions (default 20; capped by the bank, and the CLI says when it was capped) |
| `--seed` | any text; the same seed rebuilds the same paper |
| `--subject` | keep one subject only |
| `--title` | page title, printed at the top |
| `--columns` | `2` for a two-column paper (default 1) |
| `--cover` | add a cover page with the title, instructions and name/class/date lines |
| `--instructions "..."` | replace the default instruction text on the cover page |
| `--no-key` | leave the answer key off (for handing out the paper) |
| `--key-csv path.csv` | also write the key as CSV (`number,id,answers`) for a spreadsheet or a grader |

As a library:

```js
import { readFileSync } from 'node:fs';
import { buildPaper, answerKey, filterQuestions, keyCsv } from 'mcq-exam-paper';
import { renderPaper, subjectLabel } from 'mcq-exam-paper/html';

const bank = JSON.parse(readFileSync('bank.json', 'utf8'));

const pool = filterQuestions(bank.questions, { subjects: ['physics'] });   // the pool buildPaper would use
const paper = buildPaper(bank, { count: 20, seed: 'midterm-1', filters: { subjects: ['physics'] } });
const html = renderPaper(paper, { title: 'اختبار نصف الفصل', showKey: true });
const key = answerKey(paper); // [{ number, id, answers: [1, 2] }]
const csv = keyCsv(paper);    // "number,id,answers\n1,phy-1,1\n..."
subjectLabel('physics');      // 'فيزياء', the label the paper prints
```

## What the output looks like

One self-contained HTML file, `dir="rtl"`, with print CSS: questions in order, options lettered أ ب ج د, the answer key in a table at the end, and the key starting on a new page when printed. Open it in a browser and print to PDF, or hand the file to a student. No fonts, scripts or network requests are included.

The paper never carries the explanation: the key lists the answer letters and the question id, so the id can be looked up in the bank. Explanations belong on the teacher's copy.

## Limits

- It selects by a seeded shuffle. It does not balance difficulty, guarantee topic coverage, or avoid the same question appearing in two papers built with different seeds. If you need a blueprint, that is a different tool.
- Mixed Arabic and Latin inside one stem (for example "(g = 10 م/ث²)") can reorder on the printed page: the parentheses and the "=" are direction-neutral, so the browser may move them. Keep a formula in its own option, or wrap it in Unicode isolate marks (U+2066 … U+2069) in the bank text; those characters pass straight through to the page. I tried a heuristic that isolated Latin runs automatically and dropped it: it made some stems worse, so the tool does not pretend to solve bidi for you.
- Print layout is CSS, not a typesetting engine. Check the printed page for your own font and margins before handing it out; a long stem can still split across a page boundary in some browsers.
- It does not check whether an answer is correct. Run `mcq-bank-lint` on the bank first, or use the bank's own tests.
- No student data, no scores, no storage. This makes a paper; grading is the engine's job, not this tool's.

## Tests

```bash
npm test
```

A multi-answer question lists all its correct options in one CSV cell, separated by a semicolon, so a spreadsheet keeps one row per question.

Covers reproducibility by seed, that the key points at the same option text as the bank under shuffling, filter behaviour, count capping, and HTML escaping of question text.

CI runs the same suite on Node 20 and 22 (`.github/workflows/test.yml`).

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md). A layout or selection change needs a test that would fail if the paper stopped being reproducible from the same seed, since that is the one promise this tool makes.

## Part of a set

Four small tools that share one question-bank format:

- [thanaweya-mcq-kit](https://github.com/omarhamed2232003-hash/thanaweya-mcq-kit) — the engine and the sample bank.
- [mcq-bank-lint](https://github.com/omarhamed2232003-hash/mcq-bank-lint) — audits each key against its own explanation; run it before printing.
- [mcq-bank-diff](https://github.com/omarhamed2232003-hash/mcq-bank-diff) — what changed between two versions of a bank.

`docs/PIPELINE.md` in the engine repository shows how they compose.

## License

MIT. The code was written for this repository; it carries no copied question content and no personal data.
