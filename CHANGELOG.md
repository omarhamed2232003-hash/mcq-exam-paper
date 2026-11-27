# Changelog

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
