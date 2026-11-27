import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPaper, answerKey, keyCsv } from '../src/paper.js';

const cli = fileURLToPath(new URL('../bin/mcq-exam-paper.js', import.meta.url));
const fixture = fileURLToPath(new URL('./fixtures/bank.json', import.meta.url));
const bank = JSON.parse(readFileSync(fixture, 'utf8'));

test('the CSV key carries one row per question plus a header', () => {
  const paper = buildPaper(bank, { count: 5, seed: 'csv-seed' });
  const lines = keyCsv(paper).trimEnd().split('\n');
  assert.equal(lines[0], 'number,id,answers');
  assert.equal(lines.length, paper.questions.length + 1);
  const rows = answerKey(paper);
  lines.slice(1).forEach((line, index) => {
    const [number, id, answers] = line.split(',');
    assert.equal(Number(number), rows[index].number);
    assert.equal(id, rows[index].id);
    assert.equal(answers, rows[index].answers.join(';'));
  });
});

test('multi-answer questions keep all their options in one cell', () => {
  const multiBank = {
    questions: [{
      id: 'm-1', type: 'multi', stem: 'اختر كل ما ينطبق', options: ['أ', 'ب', 'ج', 'د'],
      answerIndices: [0, 2], explanation: 'أ و ج صحيحتان.',
    }],
  };
  const paper = buildPaper(multiBank, { count: 1, seed: 'x' });
  assert.match(keyCsv(paper), /^number,id,answers\n1,m-1,1;3\n$/);
});

test('the CLI writes the CSV key next to the paper', () => {
  const dir = mkdtempSync(join(tmpdir(), 'exam-key-'));
  const html = join(dir, 'paper.html');
  const csv = join(dir, 'key.csv');
  const result = spawnSync(process.execPath, [cli, fixture, '--out', html, '--count', '4', '--seed', 'k', '--key-csv', csv], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /answer key/);
  const rows = readFileSync(csv, 'utf8').trimEnd().split('\n');
  assert.equal(rows.length, 5);
  assert.equal(rows[0], 'number,id,answers');
});
