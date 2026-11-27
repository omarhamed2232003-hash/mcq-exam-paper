#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { buildPaper, keyCsv } from '../src/paper.js';
import { renderPaper } from '../src/html.js';

const usage = 'usage: mcq-exam-paper <bank.json> --out paper.html [--count 20] [--seed text] [--subject physics] [--title "..."] [--columns 2] [--cover] [--instructions "..."] [--no-key] [--key-csv key.csv]';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
if (process.argv.includes('--version') || process.argv.includes('-v')) {
  console.log(pkg.version);
  process.exit(0);
}

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(usage);
  process.exit(0);
}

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

let paper;
try {
  paper = buildPaper(bank, {
    count: count === undefined ? 20 : Number(count),
    seed: value('--seed') ?? 'paper-seed',
    filters: value('--subject') ? { subjects: value('--subject') } : {},
  });
} catch (error) {
  console.error(`cannot build the paper: ${error.message}`);
  process.exit(1);
}

const html = renderPaper(paper, {
  title: value('--title') ?? 'ورقة أسئلة',
  subject: value('--subject') ?? '',
  showKey: !rest.includes('--no-key'),
  columns: Number(value('--columns') ?? 1) === 2 ? 2 : 1,
  cover: rest.includes('--cover'),
  ...(value('--instructions') === undefined ? {} : { instructions: value('--instructions') }),
});

writeFileSync(out, html);

const keyPath = value('--key-csv');
if (keyPath) writeFileSync(keyPath, keyCsv(paper));
console.log(`wrote ${out}: ${paper.questions.length} questions, seed ${paper.seed}${paper.truncated ? ' (bank smaller than requested count)' : ''}`);
if (keyPath) console.log(`wrote ${keyPath}: answer key for the same seed`);
