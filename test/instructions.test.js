import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildPaper } from '../src/paper.js';
import { renderPaper } from '../src/html.js';

const bank = {
  questions: Array.from({ length: 5 }, (_, index) => ({
    id: `q${index + 1}`,
    subject: 'physics',
    stem: `سؤال ${index + 1}`,
    options: ['أ', 'ب', 'ج', 'د'],
    answerIndex: index % 4,
    explanation: 'لأن',
    difficulty: 'easy',
  })),
};

test('a custom instruction replaces the default cover text', () => {
  const paper = buildPaper(bank, { count: 5, seed: 's1' });
  const html = renderPaper(paper, { title: 'اختبار', cover: true, instructions: 'ممنوع استخدام الآلة الحاسبة.' });
  assert.match(html, /ممنوع استخدام الآلة الحاسبة\./);
  assert.doesNotMatch(html, /أجب عن جميع الأسئلة/);
});

test('the instruction is escaped, not injected', () => {
  const paper = buildPaper(bank, { count: 5, seed: 's1' });
  const html = renderPaper(paper, { title: 'اختبار', cover: true, instructions: '<script>alert(1)</script>' });
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>alert/);
});

test('the CLI passes --instructions through', () => {
  const dir = mkdtempSync(join(tmpdir(), 'exam-paper-'));
  const bankPath = join(dir, 'bank.json');
  const outPath = join(dir, 'paper.html');
  writeFileSync(bankPath, JSON.stringify(bank));
  execFileSync(process.execPath, ['bin/mcq-exam-paper.js', bankPath, '--out', outPath, '--count', '3', '--cover', '--instructions', 'اكتب اسمك بوضوح.'], { encoding: 'utf8' });
  assert.match(readFileSync(outPath, 'utf8'), /اكتب اسمك بوضوح\./);
});

test('without the flag the default instruction stays', () => {
  const paper = buildPaper(bank, { count: 5, seed: 's1' });
  const html = renderPaper(paper, { title: 'اختبار', cover: true });
  assert.match(html, /أجب عن جميع الأسئلة/);
});
