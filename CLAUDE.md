# CLAUDE.md — working notes for this repository

Tajweed Reader: a single-file Quran / hadith / duʿāʾ / prayer web app (PWA), hosted on Netlify at
https://quran-recitation-tajweed.netlify.app/ . Owner: Faiz. Read this whole file before changing anything.

## Non-negotiable content rules

1. **Never type Quran, hadith or duʿāʾ Arabic by hand.** Changing even one letter of the Quran is a sin the owner
   will not accept. Arabic always comes from the data by program (the Quran data, the hadith-api dataset,
   the `nz-adhkar` JSON) and is verified against its source. No hand-typed Arabic headings or decorations either.
   (The splash Bismillah is Unicode U+FDFD drawn by a font; its text alternative is filled from Sūrah 1 at build time.)
2. **Cite everything.** Every statement needs one of: an āyah (sūrah:āyah), a hadith checked against the dataset
   (with its gradings), or an explicit label — “(scholars’ ruling)”, “(Companions’ practice)”, or
   “not in this app’s hadith data”. Contemporary fatwas are cited by IslamQA number / volume:page.
3. **School: Ahl-e-Hadith (Salafi).** Only authentic duʿāʾ in the main lists; weak ones go under “ⓘ Left out” with
   their gradings. Where al-Albānī and Zubair ʿAlī Zaʾī (or other graders) disagree, show “scholars differ” with both.
   Where scholars differ on a ruling, offer the views with who held them.
4. **Zakat** follows Shaykh Dil Muhammad Salafi, *Zakāt ke Masāʾil* (4 parts, YouTube playlist
   PLUodWv3jwTVV9wJbHuyKJUI1yaYuQ9KUA; part video IDs in `ZK_DMV`). Default niṣāb rule: gold only by its own weight
   (87.48 g pure); silver + cash + trade goods together against the silver niṣāb; debts deducted. Ibn ʿUthaymīn’s and
   Ibn Bāz’s views stay as options. Citations like `part 3 (22:57)` are auto-linked to the video at that second. Part 1 (importance, pillar, benefits) is cited with seconds in the Reference tab’s “The basics” (timed from a local Whisper transcript, since its YouTube subtitle file has one untimed block).
5. **Quran transliteration** is pending the teacher’s review — don’t rewrite it.
6. **No bundled audio.** Duʿāʾ/hadith are read by the Piper natural voice (if chosen) or the phone’s TTS; āyāt play the
   chosen qari from EveryAyah / Islamic Network.

## Working style the owner expects

- Replies short and direct (he reads on a phone).
- **Do not run the full regression suite after every change — ask first** (it costs a lot). Quick checks of the
  changed part are fine.
- Every change must also update the in-app **Sources & credits** page (`id="sources"`) (and the mirrored list in README.md) when it adds a source,
  model, scholar or data set, and the 🧪 Experimental note (`id="hzExp"`) for recitation-checker changes.

## Layout & build

- `src/index.html` — the entire app (≈13 MB: markup, CSS, JS and inline data). Edit this, never `site/`.
- `static/` — copied verbatim into `site/` (sw.js, manifest, icons, bismillah.svg, robots.txt, llms.txt, _headers,
  Google verification file, `data/pt-lex.json`). Manifest name: “Quran Tajweed Recitation”.
- `LICENSE` (Apache-2.0) + `NOTICE` (required credit for this project and third-party works) live at the repo root; keep NOTICE in step with Sources & credits.
- `sh scripts/build.sh` → `site/` (split into index.html + css/ + js/app.js + data/surahs/N.json, version stamp,
  splash Bismillah fill, ~188 pre-rendered pages + sitemap). Needs python3 + node. Commit `site/`.
- Netlify publishes `site/` (see `netlify.toml`); `site/_redirects` proxies `/api/dorar` → dorar.net.
- Make big edits with small Python scripts that assert each `old` string occurs exactly once, then replace.
  Keep a backup before large changes.

## Code map (search these names in src/index.html)

- **Reader:** `SUR`, `AY` (=`TEXTS[SUR]`), `cur`, `show(i)`, `setView('ayah'|'full')`, `trText(i)`, `toAr(n)`,
  `SURAHS` (names), `loadSurah(n)` (added by split.py). Full view: `.fa` per āyah, `mark(i)`.
- **Duʿāʾ data:** `<script type="application/json" id="nz-adhkar">` → key → `{ar, ref, grades[], tr, en, ur, title}`;
  `nzd()`, `nzDhikr(k)`, `dCard(k,sec)`, `dTitle(k)`.
- **Sections:** `DSEC` = `[{id, tab, t, em, about, items, weak, cnt, tt, links}]` (tab 0 main, 1 other, 3 Feelings,
  9 hidden guides). `q:<id>` items → `DQ[id]` Quran cards (`dQuranCard`).
- **Guides:** `renderGuide(G, open)` with `PRAYERS`, `HAJJ`, `RAMADAN`, `GIVE`, `BIDAH`, `SHIRK`; `PIL` via
  `renderPillars`. `dSection(id)` dispatches. Keep the tab-9 DSEC search lists in sync.
- **Hadith:** `hCard`, `renderHadith`, routes `#hadith-<book>-<n>`; `refLinks(el)` turns “al-Bukhārī 1403” into links.
- **Recitation checker:** inline workers `js-worker` / `js-hear`; `MODELS` (std int8 / high fp32), `chkQ()`,
  `micOpts()` (raw mic by default), `mkResampler()`; hifz practice `HZ`, `hzStart/hzStop`, mode switch `.mswitch`; a recording stops at 10 āyāt / ~60 words, then
  `hzAskContinue` offers to carry on (`HZ.next` remembers the next āyah).
- **Checker controls are ONE shared piece — reuse it, never copy it.** Three modes use it: Āyah by āyah (`send`, `CHKRE.ay`),
  Full surah / hifz (`hzJudgeAll` → `hzRunJudge`, `CHKRE.hz`, `HZ.lastRun`) and the Practise sheet for duʿāʾ/hadith
  (`ptRun`, `CHKRE.pt`, `PT.last`). Pieces: `chkCtlHTML(kind)` (Checker + Passes + ↻ Re-check; static pages hold an empty
  `<div class="chkctl" data-kind="…">` filled by `chkCtlFill`), `chkPasses()` (`chk-passes`: 2 = Double run default, 1 = One go),
  `CHKRUN` + `chkBegin` / `jovHide` / `chkStopNow` (one overlay `#jov` with ■ Stop checking; stopping = `engStop('stopped')`
  which terminates the worker, because Pyodide can't be interrupted), `CHKRE[kind]` (re-run the saved recording), `chkSet(q)`
  (change accuracy). In the worker: `judgeMany` / `check` / `ptcheck` all honour `passes`; ONE `relisten()` routine re-hears
  each wrong word with its neighbours (gold “unsure” if that listen is right). A new check mode must plug into these.
- **Practise sheet for duʿāʾ / hadith** (`PT`, `ptOpen` / `ptStart` / `ptTick` / `ptStop`, `ptSayWord`): live follow-along while the user recites
  a text, then a final check. Worker messages `ptprep` (load text), `ptfollow` (live cursor), `ptcheck` (final judge); Python `pt_prep`,
  `pt_follow`, `pt_check`, `pt_lex`, `to_words`; the word lexicon is `static/data/pt-lex.json` (copied to `site/data/`; cached for offline).
  Follow guard: a far-ahead word counts only if at least half of the words before it matched; coverage is capped at 6 words a second.
  “Hear this word” (`ptSayWord`) reads only the tapped word. Hint text uses class `ptpeek`. The re-listen / predicted cursor are NOT applied to
  the live follower (`ptTick`), only to the final check.
- **Microphone:** `getMic()` / `MIC` pick the input; `BT_RE` spots Bluetooth / narrow-band mics and falls back to the built-in one;
  `micInfo()` + `micWarn()` print the input line and warning; `hzDiag` / `ptDiag` show the diagnostics line (rate, level, mic). Raw mic by default.
- **Hifz details:** “Keep the text visible” is per session; empty-result cases show a plain message (not an error). Checker edit distance is bit-parallel.
  Single-āyah reader highlight timing is read from each recording.
- **Recording waits for the checker.** Every mode awaits `engineReady()` before opening the mic (Āyah by āyah via `recWait` in the `#mic` click handler; hifz `hzStart`; Practise `ptStart`). Never start recording while the model is still loading.
- **Practise this word** (`winCheck` in the worker; `clipRec`, `drillToggle`, `drillShow`, `drillCancel`; `hzDrill` / `ayDrill` /
  `ptDrill`): records the word alone, with one neighbour or with both and keeps the stretch whose length best matches what was heard.
- **Offline (installed app only):** `isPWA()`; `offQuran()` fetches all 114 `/data/surahs/N.json` + `pt-lex.json` in the background,
  `offHadith()` fetches every hadith section (ara + eng/urd, ~70 MB, opt-in button `#offH` inside the collapsed `<details id="offD">` of the menu card `#offl`; the card also states what works offline, `#offOK`), `offStat` /
  `offRefresh` show what is saved. The service worker caches what the page fetches: `data-v1` (surahs/lex, by pathname) and
  `hadith-v1` (jsDelivr hadith-api section files, by URL, cache-first). Browser tabs never auto-download; the card is hidden there.
- **Dorar & warnings:** `nzDorarURL(k)`, `NZ_DIFF` (“⚖ Scholars differ” notes, English only, reporting what Dorar shows), `nzRefHTML`:
  Qurʾān-only sources show no Dorar link and no warning; a cited hadith outside the dataset gets “No hadith reference found… verify at Dorar”.
  Muslim numbers: `MUSLIM_MAP` (ʿAbd al-Bāqī → dataset) + `MUSLIM_PICK` (per duʿāʾ) + `MUSLIM_PROSE`, via `refHref`.
- **Playback focus:** `dFocus` (numbered duʿāʾ lists) and `pFocus` (everything else; follows `TTS.btn`/`DQP.btn`).
- **Share:** `shareIt` / `shareSheet` (Web Share API with a fallback menu); buttons `#shareApp`, `#shareB`,
  `[data-dshare]`, `[data-hshare]`.
- **Tools views (`#toolView`, route `toolRoute()` in `route()`):** `#tasbih` (`renderTasbih`; dhikr cards with a count have a "Count it in the Tasbīḥ counter" link to `#tasbih/<key>/<count>`, which preselects it and sets the target; state in `tsb`; digital (tally-counter body, 7-segment `tsbSeg` display) or full-screen counter; the chosen dhikr is always shown above the counter (`tsbDhikr`, with its Share / play buttons at the top); drag the grip under the dhikr box (`.tsbgrip`, saved as `tsb.dh` px, like a text area) to show more text without changing the font size — the counter body takes the height left; full-screen has Undo / Target / Reset / Reset total; vibration is 40 ms per tap with a Test button in ⚙; ✎ target, ↶ undo history, ↻ reset, header ↻ resets total; dhikr picked from DSEC `dhikr`/`praises`/`after` via `tsbList`, shown with `nzDhikr`), `#hijri` (`renderHijri`, `hjOf`/`hjToG` use the browser's Umm al-Qurā calendar + the `nz-set.hijri` ±2-day adjustment; Arabic month/weekday names come from `Intl`, never typed) and `#ramadan-calendar` (`renderRamCal`; linked from the Ramaḍān guide). `ramInfo()` gives days until Ramaḍān (or its day N) for the user's place (`nzPlace()`); the home banner `#ramBanBox` and the guide banner use it (no badge on the tile: the banner already says it), and with no place set they fall back to the plain design. `occasion()` (Hijri date at the place) swaps the banner for “Ramaḍān Mubārak — day N”, “ʿĪd Mubārak” (1–3 Shawwāl), the first ten days of Dhū l-Ḥijjah (9 = ʿArafah) and “ʿĪd al-Aḍḥā Mubārak (Bakrīd)” (10–13, tashrīq); Greeting text is transliteration + cites only, no hand-typed Arabic. The Namaz page and the calendar share ids, so `toolRoute` empties whichever view is not shown.
- **Customize home:** the home screen is ONE flat grid `#hmGrid` (3 columns) holding menu tiles (`a.mt`) and full-width blocks (`data-hs`: today, prayers, banner, offline, install, share, report, coffee, backup), so a banner can sit between any two tiles. ⚙ (`#hmCfg`, top right) opens a sheet (`hmOpen`: a 📍 Fetch my location button (`homeLocate`; the only way to switch the widgets on from the home screen when no place is set), one list, drag ⠿ / ▲▼, tick to show/hide, Reset) and its button “Drag items on the home screen” starts `hmEdit(true)` (drag tiles and blocks in place, ✕/＋ hide/show). Saved in localStorage `home-cfg` = `{o:[keys in order],h:[hidden keys]}`; keys are `t:<href>` for tiles and `s:<name>` for blocks (`weather` in `h` hides the weather inside the date card); it travels with Backup. `homeApply()` (called from `ramHome()` on every home visit) reorders the DOM and adds `.hmx`.
  **Owner's rules:** (1) anything added to the home screen in a LATER update goes where the user's arrangement says “new”: a new TILE right after their last tile, a new block (banner / card) directly below the tiles, after the last tile (`hmOrder`; `hmSeenInit` saves the order the first time it appears) so a layout never shifts after an update. The items that launched with the feature (`HM_LAUNCH`: date/weather, prayers, banner, Tasbīḥ, Hijri) take the built-in order for everyone: the top three are the Ramaḍān/ʿĪd banner, the date/weather card and today's prayers; then the tiles; then the other cards (Reset in ⚙ restores this). (2) Items new to a user get a small “NEW” tag (`.hmnw`) until they open/tap it once (`home-seen` = `{k:[known keys],n:[still tagged]}`, `hmMarkSeen`). A brand-new visitor (localStorage holds only the app's start-up keys `HM_FRESH`) knows everything, so NO tags; a returning pre-feature user knows only `HM_BASE` (the items of the live site). **When you add a home tile or block: give it `class="mt"` (tile) or `data-hs="name"` + an entry in `HM_SEC` (block); do NOT add it to `HM_BASE` or `HM_LAUNCH`; and add any new start-up localStorage key to `HM_FRESH`.**
- **Home widgets & attendance:** `#tdBox` (date, Hijri via `hjOf`/`hjAr`, place name, ⚙-hideable weather from Open-Meteo forecast via `wxGet`, cached in `wx-cache`, 📍 button `homeLocate` = phone location, clears `nz-place`) and `#pwBox` (today's five prayers: locked until the time, tap to mark, progress bar, History → `#namaz-att`). Both stay EMPTY until `nzPlace()` exists (owner's rule: no location = hidden). `homeWidgets()` runs from `ramHome()`; a 30 s timer unlocks prayers. Attendance lives in localStorage `nz-att` = `{ 'YYYY-MM-DD': [fajr,dhuhr,asr,maghrib,isha] }` (day = the place's calendar day); Namaz tab `att` = `renderAtt`/`attDraw` (streaks, 30-day %, past days editable).
- **Namaz place & events:** `nzPlace()` = searched city (`nz-place`: name, lat, lon, tz from Open-Meteo geocoding via `nzPlaceBind`) or the phone's own location; `nzDay(off)` gives the place's calendar day for adhan-js (it reads y/m/d), `nzT` prints in the place's time zone. "Other times" = sunset, first third, midnight, last third (`nzNight`: sunset→Fajr, or →sunrise via `nz-set.night`); **no Imsāk row on purpose** (IslamQA 12602). The service worker caches the adhan-js script so times work offline.
- **Back from reference links:** tapping a `a.reflink` (Quran āyah or hadith) records the origin (hash, scroll, opened `<details>`) in `RB`; on the target page a “← Back to <page>” pill (`#rbPill`) returns there and restores scroll and sections, and the browser's Back button does the same (`rbUpdate`, `rbRestore`). The stack clears when the user goes somewhere unrelated.
- **Quran reference links:** `refLinks(el)` also runs `quranLinks(el)`: any valid `sūrah:āyah` (e.g. `al-Baqarah 2:187`, `98:5`, `3:190–200`) becomes a link to `#surah-N-A`. It skips times (prayer-time tables, AM/PM, "at / until 4:46"), video seconds (`part 3 (12:04)`), numbers with a leading zero and hadith volume:page cites (`QV_RE`, `QV_SKIP`, `QV_TIMEW`). Tafsīr text is linked after it loads (`tfOpen`). Call `refLinks` on any new view that shows citations.
- **Ramaḍān dars links:** `RM_DMV` = the four YouTube IDs of Shaykh Abdullah Abdur Rasheed Madani’s “Ramaḍān ke Aḥkām o Masāʾil”; text like `(Shaykh Madanī, dars 2 (21:15))` in `RAMADAN` points becomes a link to that second (`darsLinks`, run from `renderGuide`; `quranLinks` skips `dars N (…)` like `part N (…)`). Times past 60 min are written as `61:09`. The Shaykh gave few hadith numbers: show a number or grading only if checked in the hadith data; otherwise his ruling is a “scholars’ ruling”. Panel `RMDM` sits under the guide header; credit is in Sources, README and NOTICE.
- **Reminders (notifications, all opt-in, local — no server):** card `#ntCard` on the Namaz page (`ntCardHTML`/`ntBind`), settings in localStorage `nt-cfg` (every kind defaults OFF: five prayers, sunrise, āyah of the day, duʿāʾ of the day; lead 0/5/10/15 min), `ntAsk` asks once in the installed app (`nt-ask`, in `HM_FRESH`). `ntPlan` builds the next ~36 h; `ntArm` uses `showTrigger` where supported, else page timers, plus a catch-up when the app opens (`nt-shown` dedupes; tags dedupe too) and `periodicSync` `nt-refresh` where Chrome allows it — the plan is saved in Cache `nt-v1` for `static/sw.js` (`periodicsync`, `notificationclick`). A web app cannot wake itself at an exact time when closed; say so, never promise it. Ayah = a random āyah of the whole Qurʾān (or `FAMOUS` if the user picks “a famous āyah”), duʿāʾ = random from the `NT_DUA_SEC` sections; `ntPick` draws once per day with `Math.random` and keeps it in `nt-pick` so re-arming does not change it. Arabic always from the data. `NT` is block-scoped: tests read the plan from the cache. **Adhan sound** (opt-in, `snd` in `nt-cfg`, `ntSndHTML`/`ntSndBind`): the online list `NT_SND` (ONLY freely licensed files — CC0 / CC BY / CC BY-SA on Wikimedia Commons, each transcribed to confirm it is a full adhān; filtered by `canPlayType`, so Safari without Ogg shows only the MP3; credited in Sources/README/NOTICE; nothing bundled — never add an unlicensed source) is downloaded when chosen, or the user picks their own file (≤15 MB); ONE sound is kept in Cache `adhan-v1` (`/__adhan/cur`, meta in `nt-snd`). `ntMaybeSound` plays it through `<audio>` only when a prayer reminder with lead 0 fires on time while the page is visible (a web notification cannot carry a sound — say so); a bar `#ntPlayBar` has ■ Stop.
- **Zakat:** `_renderZakat`, state in localStorage `zk2`; tabs wealth / live / crops / ref.
- **Storage:** `store.get/set` (localStorage, JSON).
- **Routes:** `#home`, `#quran`, `#surah-N[-A]`, `#hadith…`, `#dua`, `#dua-s-<id>[/<item>]`, `#dua-<key>`, `#namaz`,
  `#namaz-pray`, `#namaz-after`, `#zakat`, `#qibla`, `#tasbih`, `#hijri`, `#ramadan-calendar`, `#sources`. Pre-rendered pretty URLs (`/dua/<id>/`,
  `/quran/N/`, `/namaz/…`, `/zakat-calculator/` …) load the app and jump to the matching hash.
- **Service worker** (`static/sw.js`): network-first for pages, data cached by pathname (no `?v=`), hadith-api files cache-first
  (`hadith-v1`), fonts stale-while-revalidate; `/api/` and qari audio always network. `VERSION` is stamped by bump_version.py.

## Gotchas

- Inside JS double-quoted strings use single-quoted HTML attributes (`<a href='…'>`) — a double quote breaks the script.
- Many globals (`TTS`, `DQP`, `PF`, `HZ`, `PT`) are block-scoped consts: Playwright `evaluate` can’t see them; many functions
  (`ptRun`, `offRefresh`, …) are not global either — drive the UI by clicking, or call the few global ones (`ask`, `engineReady`, `show`, `fullEnsure`).
- `imam.py` (HisnLabs engine) is embedded in `src/index.html` and patched in two places (`_run` clamps its range; `_check_words`
  turns an aligner failure into a plain message). Keep these if the library is updated.
- Never push or raise / edit / close a PR unless the owner says so in that turn; stop at a local commit and ask.
- The hadith-api Muslim numbering uses `arabicnumber`.
- YouTube auto-captions garble numbers: the Shaykh’s “Abū Dāwūd 1391” is Abū Dāwūd 1573 in the data.

## Testing

```sh
cd site && python3 -m http.server 8099 &
# then Playwright (python) against http://localhost:8099/#route, viewport 390×844
```
Stub `speechSynthesis.speak` and `HTMLMediaElement.prototype.play` to test playback UI. Check for `pageerror`s.
