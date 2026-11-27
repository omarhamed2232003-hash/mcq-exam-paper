import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'paper-cli-'));
const run = (...args) => execFileSync(process.execPath, ['bin/mcq-exam-paper.js', ...args], { encoding: 'utf8', stdio: 'pipe' });

const bankPath = join(dir, 'bank.json');
writeFileSync(bankPath, JSON.stringify({
  questions: Array.from({ length: 4 }, (_, index) => ({
    id: `q${index + 1}`, subject: 'physics', stem: `س${index + 1}`,
    options: ['أ', 'ب', 'ج', 'د'], answerIndex: 0, explanation: 'لأن', difficulty: 'easy',
  })),
}));

test('no arguments prints the usage and exits 2', () => {
  assert.throws(() => run(), (error) => error.status === 2 && /usage: mcq-exam-paper/.test(error.stderr));
});

test('a missing --out is a usage error', () => {
  assert.throws(() => run(bankPath), (error) => error.status === 2 && /usage:/.test(error.stderr));
});

test('an unreadable bank exits 2', () => {
  assert.throws(() => run(join(dir, 'nope.json'), '--out', join(dir, 'x.html')),
    (error) => error.status === 2 && /could not read/.test(error.stderr));
});

test('filters that match nothing exit 1 with a clear message', () => {
  assert.throws(() => run(bankPath, '--out', join(dir, 'x.html'), '--subject', 'chemistry'),
    (error) => error.status === 1 && /cannot build the paper/.test(error.stderr));
});

test('a paper is written and the count is reported', () => {
  const out = join(dir, 'paper.html');
  const stdout = run(bankPath, '--out', out, '--count', '2', '--seed', 'x');
  assert.match(stdout, /wrote .*2 questions, seed \d+/);
});
