# Release notes — draft for Omar to read

**Status: DRAFT. Not published. Nothing is tagged.**

## What this is

A tool that turns a multiple-choice question bank into a printable exam paper and answer key, reproducibly from a seed. The same seed and the same bank give the same paper, the same option order and the same key, so a paper can be reprinted exactly.

## What is in it

- **Seeded selection** — pick by subject, chapter, difficulty or count, with options shuffled deterministically.
- **Printable RTL HTML** — print CSS, an optional cover page (title, subject, instructions, name/class/date lines), and an optional two-column layout.
- **Answer key** — on its own page, and as CSV (`number,id,answers`) built from the same paper so it cannot drift. A multi-answer question keeps all its correct options in one cell.
- **A clear failure** — filters that match nothing stop with an error instead of printing an empty sheet.

## What it does not do

- **No difficulty blueprint.** It does not balance difficulty, guarantee topic coverage, or stop the same question appearing in two papers built from different seeds.
- **No bidi solving.** Mixed Arabic and Latin in one stem can reorder on the page; keep a formula in its own option or wrap it in Unicode isolate marks. A heuristic was tried and removed because it made some stems worse.
- **No typesetting.** Layout is CSS. Check the printed page with your own font and margins; a long stem can still split across a page break.
- **No grading and no student data.** It makes a paper; grading belongs to the quiz engine.
- **No correctness check.** Run `mcq-bank-lint` on the bank first.

## Use

```bash
npm install --save-dev mcq-exam-paper
npx mcq-exam-paper bank.json --count 25 --seed 42 --title "اختبار" > paper.html
```

MIT licensed. Node 20 or newer, no dependencies.

## For the published body

The limits are the interesting part for a teacher: they say what they can trust the paper to be (reproducible, complete key) and what they must check themselves (layout, bidi, correctness).
