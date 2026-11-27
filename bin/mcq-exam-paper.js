#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { buildPaper } from '../src/paper.js';
import { renderPaper } from '../src/html.js';

const usage = 'usage: mcq-exam-paper <bank.json> --out paper.html [--count 20] [--seed text] [--subject physics] [--title "..."] [--no-key]';

const [, , file, ...rest] = process.argv;
if (!file || file.startsWith('--')) {
  console.error(usage);
  process.exit(2);
}

const value = (name) => {
  const index = rest.indexOf(name);
  return index === -1 ? undefined : rest[index + 1];
};

const count = value('--count');
const out = value('--out');
if (!out) {
  console.error(usage);
  process.exit(2);
}

let bank;
try {
  bank = JSON.parse(readFileSync(file, 'utf8'));
} catch (error) {
  console.error(`could not read ${file}: ${error.message}`);
  process.exit(2);
}

const paper = buildPaper(bank, {
  count: count === undefined ? 20 : Number(count),
  seed: value('--seed') ?? 'paper-seed',
  filters: value('--subject') ? { subjects: value('--subject') } : {},
});

const html = renderPaper(paper, {
  title: value('--title') ?? 'ورقة أسئلة',
  subject: value('--subject') ?? '',
  showKey: !rest.includes('--no-key'),
});

writeFileSync(out, html);
console.log(`wrote ${out}: ${paper.questions.length} questions, seed ${paper.seed}${paper.truncated ? ' (bank smaller than requested count)' : ''}`);
