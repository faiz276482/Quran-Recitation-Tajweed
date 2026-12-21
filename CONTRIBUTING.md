# Contributing to Tajweed Reader

Jazākumullāhu khayran for wanting to help. Anyone may suggest a change. **Only the maintainer (Faiz Alam, @faiz276482) reviews and
merges pull requests**: nothing reaches `main` or the live site without his approval, and he may ask a scholar to check
religious content first.

## Ways to help

- **Report a mistake** (Quran text, a hadith reference or grading, a duʿāʾ, a ruling, a translation, a bug): open an
  [issue](https://github.com/faiz276482/Quran-Recitation-Tajweed/issues). Give the page or hadith number, what is wrong,
  and your source.
- **Suggest a feature**: open an issue first, so we can agree on it before you write code.
- **Send a fix**: fork the repository, make your change on a branch, and open a pull request against `main`.

## Content rules (these are not negotiable)

1. **Never type Quran, hadith or duʿāʾ Arabic by hand.** Arabic always comes from the data by program (the Quran data, the
   hadith-api dataset, the `nz-adhkar` JSON) and is checked against its source. A change of even one letter of the Quran
   will not be accepted. No hand-typed Arabic headings or decorations either.
2. **Cite everything.** Every statement needs an āyah (sūrah:āyah), a hadith checked against the dataset with its gradings, or
   a clear label: “(scholars’ ruling)”, “(Companions’ practice)” or “not in this app’s hadith data”. Contemporary fatwas are
   cited by IslamQA number or volume:page.
3. **School: Ahl-e-Hadith (Salafi).** Only authentic duʿāʾ go in the main lists; weak ones go under “ⓘ Left out” with their
   gradings. Where graders differ (e.g. al-Albānī and Zubair ʿAlī Zaʾī), show both — never pick a side silently.
4. **Do not rewrite the Quran transliteration**; it is waiting for the teacher’s review.
5. **No bundled audio**, and only freely licensed sources. A new source, model, scholar or data set must be credited on the
   in-app **Sources & credits** page, in `README.md` and in `NOTICE`.
6. AI-written text (translations, notes) must stay labelled 🤖 and must never be presented as scholarly.

## Working on the code

- The whole app is **`src/index.html`**. Edit it there, never in `site/`.
- Build with `sh scripts/build.sh` (needs `python3` and `node`), then commit `src/` **and** the rebuilt `site/`.
- Read [`CLAUDE.md`](CLAUDE.md) first: it is the map of the code (names to search for, data files, gotchas).
- Test locally:
  ```sh
  cd site && python3 -m http.server 8099
  # open http://localhost:8099/ (a phone-sized window, 390×844, is how most people use it)
  ```
- Regression tests (Playwright for Python) are in `tests/regression/`; run the ones for what you changed, e.g.
  `python3 tests/run_all.py t106`. If you change wording or layout on purpose, update the test in the same pull request.

## Pull requests

- One topic per pull request, with a short description of **what** changed and **why**, and how you tested it
  (a screenshot helps for anything visible).
- A pull request that changes the app adds a release note at the top of `RELEASES` in `src/index.html`
  (version X.Y.Z: X = a new change in the app's UI or functionality, Y = a minor feature, Z = a bug fix). The maintainer
  may change the number or wording when merging. Docs- or tests-only pull requests need no note.
- Pull requests are reviewed by the maintainer only; he may ask for changes, edit, or decline. Please be patient.

## Licence

By contributing you agree that your contribution is released under the project's [Apache License 2.0](LICENSE). The Quran,
hadith and duʿāʾ texts, translations and third-party data keep their own licences (see `NOTICE` and `licenses/`); do not
add material whose licence does not allow it.

## Conduct

Be respectful and kind, as befits work on the Book of Allah and the Sunnah. Disagree with evidence, not with people.
