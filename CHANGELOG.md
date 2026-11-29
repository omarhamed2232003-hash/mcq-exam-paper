# Changelog

## 0.5.4

- README's library example did not run as written: it used `keyCsv` and
  `subjectLabel` without importing them and referenced an undefined `bank`. Fixed
  and executed against the test fixture — pool, paper, html, key, csv and label
  all produce output.

## 0.5.3

- README completed for a reviewer who has never seen the repository: a link to
  CONTRIBUTING.md with the one rule that matters for that project, and, in the
  kit, an explicit "what it does not do" section (it does not prove the content
  is right, it ships no server-side key, it does not fix mixed-direction text, and
  a subject teacher's signature is a separate step nobody has done yet).

## 0.5.2

- `STATUS.md`: a short page saying where the repository actually stands — what
  was verified and how, who has reviewed it, what is not verified, and what is
  waiting on a decision. It exists so the README review is a two-minute read
  instead of a reconstruction from the changelog and the findings files. Linked
  from the top of the README.
- `test/docs-truth.test.js` now also fails if the version on that page and the
  version in `package.json` disagree.

## 0.5.1

- `test/docs-truth.test.js`: the suite now fails if any document outside the
  changelog and the review findings states a test count. A count written into
  prose goes stale the next time a test is added, and a stale number in a release
  checklist is a claim nobody rechecks.
- RELEASE_CHECKLIST.md: the test-count line no longer carries a number; it says
  `npm test` passes and that the CI log is the authority.

## 0.5.0

- Fixed: `--subject physics` printed the raw key "physics" on the cover and in
  the page header, so an Arabic paper was half English. Known subject keys now
  print their Arabic label (فيزياء، كيمياء، أحياء، رياضيات) and an unknown value
  is shown as given. `subjectLabel` is exported for the same mapping.
- Verified visually: a 20-question physics paper built from the real bank and
  printed to PDF, cover and two-column pages checked as images.
- Tests 29/29.
## 0.4.5

- README: a short "Part of a set" section naming the three sibling tools.
## 0.4.4

- README documents `filterQuestions` in the library example, and
  `test/readme-covers-api.test.js` fails if an export is missing from the README.
## 0.4.3

- `test/docs-links.test.js`: every relative link in the documentation must point
  at a file that exists. Tests 25/25.
## 0.4.2

- Tests 24/24: the CLI error paths (no arguments, missing `--out`, unreadable
  bank, filters that match nothing) and the success line.
## 0.4.1

- `--version` and `--help` on the CLI; `--help` exits 0.
- `CONTRIBUTING.md`: changing the output means opening the printed page, and
  reproducibility by seed is not negotiable.
- CI matrix now runs Node 20, 22 and 24. Tests 19/19.
## 0.4.0

- `--instructions "..."` replaces the default cover-page instruction text, so a
  paper can carry its own rules without editing the HTML afterwards. The text is
  escaped like every other field.
- Tests 17/17: the custom text, the escaping, the CLI flag and the default.
## 0.3.2

- `RELEASE_CHECKLIST.md`: what has to happen before the first tag, split into
  before, at, and after, with the repository-specific gates underneath.
- `docs/RELEASE_NOTES_DRAFT.md`: draft first-release notes for Omar to read
  next to the README, including a plain "what it does not do" section. Draft
  only: nothing is tagged or published.
## 0.3.1

- README consistency: an Install section, a License section, and a line saying
  CI runs the suite on Node 20 and 22. No code change.
## 0.3.0

- `--key-csv path.csv` writes the answer key as CSV (`number,id,answers`) from
  the same build as the paper, so the key cannot drift from the questions.
- `keyCsv(paper)` is exported for library use. A multi-answer question keeps all
  its correct options in one cell, separated by a semicolon, so a spreadsheet
  keeps one row per question instead of unnamed extra columns.
- Tests: 13/13 (was 10), covering the header and one row per question, the
  multi-answer cell, and the CLI writing the file.
## 0.2.1

- Document the mixed Arabic/Latin direction limit in the README instead of
  shipping a heuristic that reordered some stems. Unicode isolate marks in the
  bank text pass through for authors who need them.
## 0.2.0

- Add an optional cover page (`--cover`): title, subject, instructions and
  name/class/date lines, on its own printed page.
- Add a two-column layout (`--columns 2`) for print.
- Building a paper from filters that match nothing now fails with a clear error
  instead of producing an empty sheet.
## 0.1.0

- First release: `buildPaper` (seeded, reproducible selection with option
  shuffling), `answerKey`, and `renderPaper` for a printable RTL HTML page with
  the key on its own page.
- CLI `mcq-exam-paper` with count, seed, subject, title and key flags.
