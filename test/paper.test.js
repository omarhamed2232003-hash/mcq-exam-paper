import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPaper, answerKey } from '../src/paper.js';
import { renderPaper } from '../src/html.js';

const bank = JSON.parse(readFileSync(fileURLToPath(new URL('./fixtures/bank.json', import.meta.url)), 'utf8'));
const byId = new Map(bank.questions.map((question) => [question.id, question]));

const correctTexts = (question) => {
  const indices = question.type === 'multi' ? question.answerIndices : [question.answerIndex];
  return indices.map((index) => question.options[index]).sort();
};

test('the same seed builds the same paper', () => {
  const first = buildPaper(bank, { count: 4, seed: 'exam-1' });
  const second = buildPaper(bank, { count: 4, seed: 'exam-1' });
  assert.deepEqual(first.questions, second.questions);
});

test('a different seed changes the paper', () => {
  const first = buildPaper(bank, { count: 6, seed: 'exam-1' });
  const second = buildPaper(bank, { count: 6, seed: 'exam-2' });
  assert.notDeepEqual(first.questions.map((q) => q.id), second.questions.map((q) => q.id));
});

test('the key points at the same option text as the bank', () => {
  for (const seed of ['a', 'b', 'c', 'd']) {
    const paper = buildPaper(bank, { count: 6, seed, shuffleOptions: true });
    for (const question of paper.questions) {
      const source = byId.get(question.id);
      const fromPaper = question.correct.map((index) => question.options[index]).sort();
      assert.deepEqual(fromPaper, correctTexts(source), `${question.id} under seed ${seed}`);
    }
  }
});

test('count is capped by the pool and reported as truncated', () => {
  const paper = buildPaper(bank, { count: 50, seed: 'x' });
  assert.equal(paper.questions.length, bank.questions.length);
  assert.equal(paper.truncated, true);
});

test('filters narrow the pool', () => {
  const paper = buildPaper(bank, { count: 10, seed: 'x', filters: { subjects: ['chemistry'] } });
  assert.equal(paper.questions.length, 2);
  paper.questions.forEach((question) => assert.equal(byId.get(question.id).subject, 'chemistry'));
});

test('numbers are sequential and the key uses one-based letters', () => {
  const paper = buildPaper(bank, { count: 6, seed: 'y' });
  assert.deepEqual(paper.questions.map((question) => question.number), [1, 2, 3, 4, 5, 6]);
  answerKey(paper).forEach((row, index) => {
    assert.equal(row.number, index + 1);
    row.answers.forEach((answer) => assert.ok(answer >= 1 && answer <= 8));
  });
});

test('rendering escapes question text and marks multi questions', () => {
  const unsafe = {
    questions: [{
      id: 'xss-1',
      type: 'single',
      subject: 'physics',
      grade: '3',
      chapter: 'units',
      difficulty: 'easy',
      stem: 'اقرأ <script>alert(1)</script> ثم أجب',
      options: ['أ < ب', 'ب', 'ج', 'د'],
      answerIndex: 0,
      explanation: 'لا شيء.',
    }],
  };
  const unsafeHtml = renderPaper(buildPaper(unsafe, { count: 1, seed: 'z' }));
  assert.ok(!unsafeHtml.includes('<script>alert(1)</script>'), 'a script tag from a stem must never reach the page');
  assert.ok(unsafeHtml.includes('&lt;script&gt;'), 'the tag must appear as escaped text');
  assert.ok(unsafeHtml.includes('أ &lt; ب'), 'option text must be escaped too');

  const paper = buildPaper(bank, { count: 6, seed: 'z' });
  const html = renderPaper(paper, { title: 'اختبار', subject: 'فيزياء' });
  assert.match(html, /dir="rtl"/);
  const multi = paper.questions.find((question) => question.type === 'multi');
  if (multi) assert.match(html, /اختر كل ما ينطبق/);
  assert.match(html, /مفتاح الإجابة/);
});

test('the key can be left off', () => {
  const paper = buildPaper(bank, { count: 3, seed: 'q' });
  const html = renderPaper(paper, { showKey: false });
  assert.ok(!html.includes('مفتاح الإجابة'));
});

test('a cover page and two columns are opt-in and escaped', () => {
  const paper = buildPaper(bank, { count: 4, seed: 'cover' });
  const plain = renderPaper(paper, { title: 'اختبار' });
  assert.ok(!plain.includes('class="cover'));
  assert.match(plain, /<body class="one-column">/);

  const fancy = renderPaper(paper, { title: 'اختبار <الفيزياء>', columns: 2, cover: true });
  assert.ok(fancy.includes('class="cover'));
  assert.match(fancy, /<body class="two-columns">/);
  assert.ok(fancy.includes('الاسم:'), 'the cover carries the student fields');
  assert.ok(fancy.includes('&lt;الفيزياء&gt;'), 'the cover title is escaped too');
});

test('a filter that matches nothing fails loudly', () => {
  assert.throws(() => buildPaper(bank, { count: 5, filters: { subjects: ['فيزياء'] } }), /no questions match/);
});
