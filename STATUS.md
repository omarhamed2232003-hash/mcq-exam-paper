# Where this stands

As of 28 November 2026. Version 0.5.4. **No tag, no release, no visibility change.**

## Verified, and how

- The suite passes locally and in CI on Node 20, 22 and 24 (CI run 46084610877 on commit 43739652). The CI log carries the count.
- Reproducibility is tested: the same seed and the same bank produce byte-identical output, and a different seed produces a different paper.
- The answer-key CSV is generated from the same build as the paper, so the two cannot disagree about which option was printed.
- Printed output was rendered and read as images at each step: cover page, two-column layout, key table. Layout claims on this project are made from pixels, not from CSS.
- A filter that matches nothing produces a clear error rather than an empty paper.

## Reviewed by a person

- Written and checked by the author. No teacher has used it to set a real paper.

## Not verified

- Mixed Arabic/Latin direction is a known limit: an automatic isolation heuristic was tried and removed because it reordered some stems worse than doing nothing. The limitation is documented instead of hidden.
- It does not grade, store student data, or typeset a PDF; it prints HTML and a key.

## Cross-repo truth

The register row in the Central KB carries the same version, commit and CI run as this page. If they disagree, the repository is right.

## Pending decisions

- **Tag and release are gated on Omar's review of the README and the release notes.** Nothing is tagged; no GitHub Release exists; visibility is unchanged.
- No npm publish unless Omar asks for it. A tag is not a publish.

## What this page is not

It is not a release announcement and it is not a quality claim. It is the shortest honest answer to "where does this actually stand", written so the reviewer does not have to reconstruct it from the changelog and the findings files.
