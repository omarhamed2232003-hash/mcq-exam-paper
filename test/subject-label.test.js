import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPaper } from '../src/paper.js';
import { renderPaper, subjectLabel } from '../src/html.js';

const bank = {
  questions: Array.from({ length: 3 }, (_, index) => ({
    id: `q${index + 1}`, subject: 'physics', stem: `س${index + 1}`,
    options: ['أ', 'ب', 'ج', 'د'], answerIndex: 0, explanation: 'لأن', difficulty: 'easy',
  })),
};

test('known subject keys get an Arabic label', () => {
  assert.equal(subjectLabel('physics'), 'فيزياء');
  assert.equal(subjectLabel('math'), 'رياضيات');
});

test('an unknown subject is shown as given, not swallowed', () => {
  assert.equal(subjectLabel('geology'), 'geology');
  assert.equal(subjectLabel(''), '');
});

test('the paper prints the Arabic label instead of the key', () => {
  const paper = buildPaper(bank, { count: 3, seed: 's' });
  const html = renderPaper(paper, { title: 'اختبار', subject: 'physics', cover: true });
  assert.match(html, /<p class="subject">فيزياء<\/p>/);
  assert.doesNotMatch(html, /<p class="subject">physics<\/p>/);
});
