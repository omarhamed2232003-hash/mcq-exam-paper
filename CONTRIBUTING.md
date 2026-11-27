# Contributing

A paper builder, not a typesetting engine. Changes should keep the output printable and reproducible from a seed.

## Running things

```bash
npm test
node bin/mcq-exam-paper.js bank.json --out paper.html --count 10 --seed demo
```

## Changing the output

1. Change `src/html.js` or `src/paper.js`, add a test, then **open the printed page**. Layout changes need eyes: render the HTML, print to PDF or screenshot it, and check the cover page, the columns and the key page.
2. Keep reproducibility: the same seed and the same bank must give the same paper, the same option order and the same key. A test enforces this.
3. Escape every field that comes from the bank. Question text is untrusted input.

## Rules

- No dependencies.
- No grading, no student data, no storage.
- No bidi heuristic. The limit is documented in the README; do not "solve" it with a guess that reorders some stems worse.
