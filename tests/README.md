# Regression tests

Internal Playwright (Python) checks of the built app. **Not part of the site:** `scripts/build.sh` copies only `src/` and `static/`, and Netlify publishes only `site/`, so nothing in `tests/` is ever served.

## Run

```sh
sh scripts/build.sh                                  # build site/ first
cd site && python3 -m http.server 8099 &             # tests expect http://localhost:8099/
pip install playwright && playwright install chromium
python3 tests/run_all.py            # everything (about 25 min)
python3 tests/run_all.py t38 t100   # chosen scripts
python3 tests/run_all.py --touched  # only the tests of what changed since main (--list: show, don't run)
python3 tests/run_all.py --page dua # only the tests of one page; pages, graph and tables: MAP.md
python3 tests/run_all.py --map      # everything, and measure the map again (cover.py, test_map.py)
```

`CHROME_EXE=/path/to/chrome-headless-shell` uses a specific browser. Viewport is 390×844 (phone). Screenshots go to the OS temp folder.

`checker-accuracy/` is a special test with real recordings: **not run by any of these**; offer it when the checker changes (its README).

## Rules

- Each script prints `PASS …` / `FAIL …` and an `errors [...]` line (page errors must be empty). `run_all.py` fails on any `FAIL`, non-zero exit or timeout.
- Tests that read data files (`t65`, `t67`, `t68`) use `static/data/…`; `t91` uses `seed.json` (the URLs it pre-fills into the offline cache).
- Scripts are numbered in the order they were written; add the next free number. `t107` = 🗄️ Storage & data page (fake cache entries: sizes, delete part / group, delete one kind of data, backup, reset), `t100` = attendance % (mocked clock), `t101` = hadith Share text has no repeated warning, `t99` = new grade cards (sunnah.com / al-Albānī checks). `t102` = Quran reader (top bar + settings sheet, speed control, long-press tooltip, full-view note form, whole-āyah tint, adaptive trim). `t103` = collections (order, times per item, single āyah, drag, playback sequence, 📁 sheet). `t104` = Bismillāh before a surah (reader and collection; never doubled before surah 1, none before 9). `t106` = ✨ smart hadith search (Roman Urdu → Urdu line and search, needs internet the first time: downloads the ~135 MB search model; English / Urdu queries, results as hadith cards, Show 10 more, kept after a re-render, offline note). `t105` = collection groups + ＋ Add a surah search (create, move in/out, drag into/out of a group, reorder, repeat group, play order, āyah range / one āyah, confirm before delete). `t108` = duʿāʾ section bookmarks (☆ Bookmark this section, ★ Saved list, grid star, Home → Bookmarks, remove). `t109` = 📣 What’s new (version chip beside ⚙, board newest first, opens once per release for returning users). `t110` = 📖 Muṣḥaf view (Madani page breaks, two-page and one-page turns both ways, the One-page back turn, qari / translation playback with focus, settings) and the text-size controls of every reader view. `t111` = Tasbīḥ ⚙ Settings has the audio choices (voices + qari). `t113` = ✨ Find an āyah by its meaning (needs internet the first time: the shared ~135 MB search model; English / Roman Urdu / Arabic searches, āyah cards with Arabic + translations from the app's data, ▶ Listen, āyāt before / after, sūrah filter, history, ■ Stop, and the hadith search still working in the same worker). `t118` = shared parts (the audio panel is identical in āyah by āyah, full surah, Muṣḥaf and āyah search; a choice made on one shows on all; no second copy in the source). `t114` = Urdu Qurʾān translation settings (Junagarhi default / Jalandhry option, kept after reload; Urdu translation audio = recording or the phone's voice reading the text on screen; no Urdu voice → recording; the text is always tinted, the word moves only when the voice reads the words on screen, by time if the voice reports no words).
- `t115` = 📍 Mosque Finder (real area files around Old Delhi, then a fake list and fixed clock: order, no other server asked, jamāʿat times; `SHOT=/tmp/x` saves screenshots).
- `t117` = 👥 Shared jamāʿat times in Mosque Finder, against a fake of the service (tags, votes, 1 km check, caching, offline, Backup). The service itself: `cd server && npm install && npm test`.
- `t118` = shared parts (one audio panel everywhere; no second copy in the source), `t119` = the one loading look: each page and button with requests that never answer, and with “reduce motion” on.
- `t120` = every player with real sound (a tone from the test itself): order, repeat, pause while loading, failing servers, the phone's Urdu voice in the floating player.
- `t121`: ■ Stop on every download (asks first), ▶ Your recording and what the checker heard
- `t123`: 🎯 Practise this word in Full surah and the duʿāʾ sheet: words stay, old result goes, joining tip
- `t124`: two-finger pinch in the Muṣḥaf (both page-turn modes, real touch points), its own size, place kept, nothing cut, Arabic text size first in every ⚙
- `t125`: the Quran font is inside the app: every other site blocked, every Arabic letter on all three screens is still drawn with it
- `t126`: Continue reading, the khatm plan (every plan type, missed days, finish date passed, undo, reminder text), ✓ Read up to here in all three views, Muṣḥaf → 📖 Meaning and back
- `t127`: audio with the page hidden (a whole sūrah, a whole collection), lock screen, sleep timer, ⤓ Save audio and the other-qari question
- `t128`: qaḍāʾ prayers, missed fasts, hifz revision plan (gaps, results from the checker, words to practise)
- `t162`: 🗓️ planner, step 2: the Year tab, Ḥajj and ʿUmrah savings and their reminders, My week
- `t133`: 🗓️ Deen & Duniya planner: tasks around the prayers, repeats, leftovers, month, fasts, reminders, Google Calendar link and file
- `t132`: every in-app link goes back to where it came from (place and opened sections)
- `t130`: 🎓 scholars' search: only the allowed sites, by language; `t131`: room for the Netlify badge on every page and sheet
- `t153`: a duʿāʾ, a hadith and a Quran duʿāʾ in the bottom player (seek bar, pause, stop, word highlight, also in the practise sheet); both last āyāt of al-Baqarah; the Quls and al-Kāfirūn as one block; share a guide
- `t154`: the voice row shows the voice in use and the natural voice can be chosen (a failed download says so); practise: ✕ Exit, the phone's Back, back on the same duʿāʾ or hadith at the same place; practise ⚙ listening choices
- `t157`: one sound at a time (what is started by hand ends the Quran duʿāʾ and Play all); Play all waits at the voice question; the phone's Back closes the practise settings before practise
- `t158`: Read along in the Quran shows the tajweed colours, on the same words as the memory check; Live stays plain; results keep the colours; every āyah of the Qurʾān is cut into the same words
- `t159`: Namaz and Zakat among All Islamic guides: opened directly, ← back there, a share button on that tab only, the Cards / List switch clear of the line above it
- `t166`: al-Albānī’s number, grade and link on cards of the other books; at-Targhīb wa-t-Tarhīb: text letter by letter, grades, parts graded apart, notes, share
- `t168`: 🔊 Arabic in the books without vowel marks: the phone’s voice reads it, with a line that says so
- `t172`: 🕋 the Ḥajj & ʿUmrah guide and the Ḥajj / ʿUmrah savings pages link to each other
- `t171`: the duʿāʾ added from the new hadith books: card, link to the hadith, Companions' words named, what al-Albānī took back stays out
- `t170`: the duʿāʾ search: English in any spelling, Urdu, Roman Urdu, Arabic, the Quran duʿāʾ, sections; inside a section and in the Tasbīḥ list too
- `t169`: “Hadith for offline”: its size fits the files, what is left to save, “✓ saved”
- `t165`: look-up in al-Albānī’s three books on Dorar (stubbed): one book only, his words, more results, offline, no answer, nothing stored
- `t164`: al-Adab al-Mufrad: listed, 🤖 English and Urdu behind a tap with notes, loaded only when opened, grades with his own words, second reports, in the search index, share, bookmark, citations that open it
- `t156`: practise, From memory: the next word stays hidden until it is heard or Hint is tapped (its dashed line stays sharp), Hint before Recite too, Read along unchanged; light and dark
- `t155`: what is read stays in sight inside a card that scrolls by itself (al-Baqarah 285–286, the Quls, a long hadith, the practise page), cards and list
- Do not run the whole suite after every change (CLAUDE.md): run the scripts for what you touched.
- When a change alters wording or layout on purpose, update the assertion in the same commit; tests that pointed at removed behaviour are deleted, not left failing.

## Scripts that only print

34 older scripts (t39 … t98) print what they see. Their right output is saved in `regression/expected/<name>.txt` (taken 2026-12-24, when the live build
and the new one printed the same); `run_all.py` fails when it changes. After a change made on purpose, read the difference, then
`python3 tests/run_all.py --save t73`. A script that neither checks nor has a saved output fails.

`t122` runs the checker's Python directly: `pip install quran-transcript==0.7.1 xmltodict numpy pydantic` first.
