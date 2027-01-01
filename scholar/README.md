# Questions for a scholar: the page

A small web page where invited scholars check the app's AI translations, one book at a time. For every hadith they mark
**Correct**, **Needs improvement** or **Wrong**, separately for the English and the Urdu, and may write a comment on each. The same questions, with the same numbers, stand in
`review/scholar-pdf/questions-for-a-scholar.pdf`; only C106-C113, E207-E574 and the random sample are not in it. (The PDF also shows the older text of ten hadith corrected on 2027-01-01, see below.) A book is shown 25 questions at a time.

- Each scholar has a personal link, made by the owner on `/owner`. No account, no password.
- **English, Urdu or both:** asked when a scholar opens a book for the first time, remembered on that phone for every book, and changed with the switch at the top of a book. The Arabic always shows. A question without the chosen language says so, stays closed and is not counted.
- **Two votes:** a question answered in English still waits for its Urdu, and the other way round: what is closed for the others, the names, the numbers, the filters and "Next question" all go by language.
- **Everything stands in both languages** (owner, 2027-01-01): every English text of the page, buttons, counts and messages included, has its Urdu beside or under it. `test/page.py` lists any that has none.
- **Gradings are pills** (owner, 2027-01-01), one for each scholar, in English and Urdu (`public/grades.js`). The words are those of the data. Only a plain grade has a colour; a grade of the chain only, a mawqūf or maqṭūʿ one, and an Arabic wording that says more than its short English are neutral and shown in full.
- Answers are saved at once and are still there after a refresh or on another phone (same link). Without internet they wait in the browser and are sent later.
- Answers are shared: a question someone has answered is closed for the others and shows the mark and the name. They can open it, read it and add their own view. Nobody can change another scholar's answer.
- Without a valid link the questions can be read, but nothing can be marked and no answers are shown.

It is separate from the app and from `server/` (jamāʿat times): its own Cloudflare Worker, `scholar-review`, with its own D1 database. It is not part of `site/`.

## What is stored

| Stored | Why |
|---|---|
| The name the owner typed, whether the scholar allows the app to name them | shown to the other scholars; the app names a scholar only with their consent |
| Each answer: question and language, mark, comment, time | the review itself |
| Counters of one day: changes per scholar, wrong owner passwords per network (scrambled) | against misuse |

The language is part of the question's key in `answer.q`: `C1:en`, `A1/3591:ur`. So the table did not have to change. A key without a language comes from a page that was opened before
English and Urdu had their own vote, and counts for both; `G` is the general comment. The owner's download gives the question as `q` and the language as `l`.

No contact details, no location, no request logs. The links are worked out from `SECRET` and are not stored.
Whoever has a link can answer in that name: if one gets out, press **New link** on `/owner`, and the old one stops working.

## First setup

From this folder, signed in to the owner's Cloudflare account:

```sh
npm install
npx wrangler d1 create scholar-review          # put the database_id it prints into wrangler.toml
npx wrangler d1 execute scholar-review --remote --file schema.sql
npx wrangler deploy
npx wrangler secret put SECRET                 # a long random text; changing it later ends every link
npx wrangler secret put ADMIN_KEY              # the owner's password for /owner, at least 12 characters
```

The two secrets never go into the repository or a chat. Later changes: `npx wrangler deploy`.

## The questions

`public/data/*.json` is written by the same script as the PDF (from the repository's main folder):

```sh
python3 review/scholar-pdf/make_pdf.py <hadith-api folder> --page scholar/public/data
```

`python3 review/scholar-pdf/make_sample.py <hadith-api folder>` then draws the **random sample** (F1-F300: 300 AI-translated hadith without a question; not in the PDF) and writes `plan.json`,
the numbers of AI translations in each book that the first screen shows with the plan: doubtful places first, then the sample, then a whole book if it shows many mistakes.

`unfold.py` (done once) then made every doubtful hadith stand open: the long list under E206 became E207-E574, so there were 917 questions on 1,139 hadith.

On 2027-01-01, by hand and without running a script, after al-Adab al-Mufrad had been compared with a published translation (`review/adab-ai-translation.md`):

- **C106-C113** were added at the end of al-Adab al-Mufrad: 925 questions on 1,147 hadith. They are not in the PDF, and `make_pdf.py` does not know them.
- Ten hadith show the corrected text or translator's note: 40, 572, 583, 652, 695, 953, 958, 1163, 1238 and, in the sample, 269. Their question numbers did not change.

**Do not run any of them again once a scholar has answered:** answers belong to question numbers, and the numbers could move. (`make_pdf.py --page` would also drop the sample from `books.json`.)

`public/notes/<book>.json` holds the Urdu of the translator's notes, by the English text of the note: made on 2027-01-01 by AI from the English note beside the Arabic, and read a second time. A note that is changed or added needs its Urdu there, and a new kind of grading its words in `grades.js`: `npm test` names what is missing (the page then shows the English alone, never a guess).

`public/langs.json` names the questions that have a translation in one language only (for the numbers on the first screen). After a change of `public/data`: `node langs.mjs`; `npm test` says when it no longer fits.

## Tests

`npm test` attacks the real service with a fresh local database (without `npm install` it uses `test/local.mjs`, the same service on Node's own SQLite). `python3 test/page.py` (Playwright) plays two scholars and the owner on a phone-sized screen.
Neither touches the live service. **Never put test data in the live database.**
