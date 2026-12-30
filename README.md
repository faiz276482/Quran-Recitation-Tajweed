# Quran Tajweed Reader

A free, ad-free web app (PWA) for reading the whole Quran with colour-coded tajweed, checking your recitation from memory, and learning daily worship with authentic, referenced sources.

**Live:** https://quran-recitation-tajweed.netlify.app/

## What it does

- **Quran** — all 114 sūrahs in Madani (Uthmani) or Indo-Pak script, colour-coded tajweed, transliteration, English and Urdu meanings, tafsīr, and recitation by 12+ qāris with word highlighting.
- **Recite from memory** — two checks that run on your phone: *After each āyah* (every word marked with tajweed notes) or *Live, word by word* (hifz practice). Standard (23 MB) or High-accuracy (83 MB) checker; recordings never leave the device. The same controls work in **Āyah by āyah**, **Full surah** (hifz) and the **Practise** sheet on duʿāʾ and hadith cards: **■ Stop checking**, **Passes** (*One go* or *Double run* — a second listen to wrong words with their neighbours), **↻ Re-check last recording** (try the same recording on Standard vs High accuracy), and **🎯 Practise this word** to say a wrong word again and get it judged on its own.
- **Hadith** — al-Bukhārī, Muslim, Abū Dāwūd, at-Tirmidhī, an-Nasāʾī, Ibn Mājah and more, with gradings, read-aloud, bookmarks and notes.
- **Duʿāʾ & Dhikr** — morning/evening adhkār, daily duʿāʾ, Feelings, Names of Allah. Only authentic duʿāʾ; weak ones are listed separately with their gradings.
- **Namaz** — prayer times, step-by-step how to pray (al-Albānī’s *Ṣifat Ṣalāt an-Nabī*), joining late (masbūq), adhkār after prayer, and the other prayers (janāzah, ʿĪd, eclipse, istisqāʾ, Sunnah prayers).
- **Guides** — Pillars of Islam, Ḥajj & ʿUmrah, Ramaḍān & ʿĪd, Bidʿah & Shirk.
- **Reminders** (opt-in, on your phone only — no server) — notifications for prayer times, sunrise, a random āyah of the day and a random duʿāʾ of the day, each chosen separately under Namaz → 🔔 Reminders. A web app can't wake itself at an exact time once closed, so they are most reliable while the app is open or recently used.
- **Zakat calculator** — gold by karat, silver by purity, cash, business, debts, livestock, crops, honey and rikāz; follows Shaykh Dil Muhammad Salafi’s *Zakāt ke Masāʾil* lessons, with other scholars’ views as options.
- **🗓️ Deen & Duniya planner** (`#planner`): plan the day around the five prayers, with your own tasks, repeats, one-tap fasts, sunnah suggestions with their hadith and scholars, a month with both calendars, reminders and Add to Google Calendar
- **📖 Continue reading and khatm plan** (`#khatm`): home takes you back to where you stopped; finish the Quran by a date, by pages or juz a day, or in Ramaḍān, with “✓ Read up to here” in every reading view
- **🧠 Hifz revision plan** (`#hifz-plan`): what to revise today from what you know by heart, fed by the recitation checker
- **🔊 Audio with the screen off**, 🌙 sleep timer, ⤓ save your qari’s recitation by section or sūrah
- **🕋 Qaḍāʾ prayers and missed fasts counters** (Namaz → Attendance; Ramaḍān guide), **🎓 scholars’ search** (Google, Salafi / Ahl-e-Hadith sites only)
- **📍 Mosque Finder** (`#mosque-finder`): masjids near you or any city from the app’s own list (~125,000 worldwide), nearest first, usable offline, with directions; jamāʿat times shared by worshippers (confirmed when 3 people agree, replaced when 5 do, marked when contested, never guessed; our own service in `server/`), or noted only for yourself, with a countdown to the next one.
- **Qibla compass**, bookmarks, collections, backup/restore, share buttons, installable.
- **📖 Muṣḥaf view** (third reader mode): the surah on real Madani muṣḥaf pages (page breaks from Tanzil metadata via quran-meta), Arabic only, framed and ruled like a printed page; right-to-left page turns with a real page curl (StPageFlip), two pages or one; page bookmarks and #page-N links; tajweed colour key; qari and / or translation playback with focus (the āyah stays marked during its translation); script, qari, what Listen plays, focus, colours and text size in its settings. Every reader view also has text-size controls.
- **📣 What’s new**: the version number (X.Y.Z) sits beside ⚙ on the home screen; tap it for the release notes of every version, newest first. After an update it opens once by itself.
- **🗄️ Storage & data** page (home banner, `#storage`): see how much each download takes (recitation checker models, natural voice, smart-search model and index, saved hadith, Quran files, adhan sound), download or delete each, delete one kind of your data (bookmarks, history, scores…), backup / import, and reset the whole app.
- **Offline** — once installed, the app, the duʿāʾ and the guides work without internet; the whole Quran text saves itself in the background after the first visit, and hadith can be saved from the menu (**📥 Use offline** → a collapsed **Hadith for offline** section with the Save button: Arabic + English about 72 MB, or about 115 MB with the Urdu translation too — your choice). The card lists what already works without internet. A **↻ Resync hadith** button re-checks every saved hadith file for a newer copy (corrections, gradings, AI translations); when something may have changed, the section shows a **“resync available”** badge. Audio, tafsīr, Dorar and the first download of the checker still need internet. This is offered only in the installed app, not in a browser tab.

The app follows the Ahl-e-Hadith (Salafi) approach: every statement cites an āyah, a hadith (with its gradings), or is labelled as a scholars’ ruling. Quran, hadith and duʿāʾ Arabic is copied by program from the source data — never typed by hand.

What comes next: [ROADMAP.md](ROADMAP.md).

## Repository layout

```
src/                ← THE source of truth: the whole app
  index.html        ← the page's markup, with one {{include path}} line per part, in running order
  js/               ← the code by feature: app, audio, checker, collections, dua, guides, hadith, home, mosques, prayer, reader, search, tools
  data/             ← Quran text, tajweed, translations, duʿāʾ, guides, hadith book lists
  workers/          ← recitation checker, voice and search workers
  css/              ← styles
static/             ← files copied as-is into the site: service worker, manifest, icons, robots, _headers, llms.txt, data/pt-lex.json…
scripts/
  build.sh          ← full build: src/ + static/  →  site/
  source.py         ← joins src/index.html and its parts into one page
  split.py          ← splits that page into site/index.html, css/, js/ and data/surahs/N.json
  bump_version.py   ← stamps a new version (cache-busting + service-worker update)
  prerender.py      ← one real page per section (/dua/morning/, /quran/36/ …) + sitemap.xml, for search engines
  extract.py        ← helper for prerender.py (reads the duʿāʾ sections and Quran-duʿāʾ data)
site/               ← the built website — this is what Netlify publishes
licenses/           ← third-party licence texts
LICENSE             ← Apache-2.0 licence for this project's own work
NOTICE              ← required credit: this project + third-party works
netlify.toml        ← Netlify settings (publish folder)
CLAUDE.md           ← working notes and rules for AI coding assistants (and humans)
```

## Build

Needs **Python 3** and **Node.js** (any recent version).

```sh
sh scripts/build.sh
```

This regenerates `site/` from `src/` and `static/` (about 2 seconds). Commit `site/` together with your source changes.

To try it locally:

```sh
cd site && python3 -m http.server 8099
# open http://localhost:8099
```

## Deploy (Netlify + GitHub)

`netlify.toml` tells Netlify to publish the committed `site/` folder with no build step, so every push to `main` goes live automatically.

**Link the existing Netlify site (keeps the same URL):**

1. Push this repository to GitHub.
2. In Netlify, open the site → **Project configuration → Build & deploy → Continuous deployment → Repository → Link repository**.
3. Choose **GitHub**, authorise the Netlify GitHub App for this repository, and pick it.
4. Branch: `main`. Build command: *leave empty*. Publish directory: `site` (both are already set by `netlify.toml`).
5. Deploy. From now on: edit `src/` → `sh scripts/build.sh` → commit → push.

`site/_redirects` holds the `/api/dorar` relay (Netlify proxies the Dorar hadith-search API), and `site/_headers` sets caching — both work the same with Git deploys.

If the site address ever changes, update `U` in `scripts/prerender.py`, the URLs in `static/` (`robots.txt`, `llms.txt`, `manifest.webmanifest`) and the canonical/OG tags in `src/index.html`, then rebuild. Re-verify the new address in Google Search Console.

## Sources & credits

With gratitude to everyone whose work makes this app possible. This is the same list the app shows under **Sources & credits**; may Allah reward them all.

Everything this app shows or uses, and where it comes from. The Quran text is copied from its source by program and checked against it; nothing in it is typed by hand.

### Quran text

- **Madani (Uthmani) Arabic text:** [Tanzil Project](https://tanzil.net/), used unchanged (the copy bundled with quran-transcript).

- **Indo-Pak text and font:** [QuranWBW](https://quranwbw.com/) by Ayman Siddiqui & R. Siddiqua (Madinah version 9.6.1, checked against the King Fahd Complex Nastaleeq muṣḥaf).

- **Tajweed colours:** tajweed-marked text from the [@kmaslesa/tajweed](https://www.npmjs.com/package/@kmaslesa/tajweed) package (Kenan Maslesa), mapped onto the Tanzil text; rules it leaves uncoloured are filled in by this app's own rule code.

- **Meanings of the stop signs in the IndoPak script:** the list from al-Sajāwandī’s system printed in [The Glorious Qurʾān, Darul Ihsan (Durban)](https://www.darulihsan.com/masjidposters/ram/THE%20GLORIOUS%20QURAN15.pdf), in our own words; the ۵ sign from the list of signs on [Mohaddis Forum](https://forum.mohaddis.com/threads/12999/); the margin sign, small sīn, imālah, ishmām and tas-hīl from [learnquran.uk](https://learnquran.uk/blog/quran-symbols/) (which uses the notes at the end of the Madinah muṣḥaf).
- **Surah names, juz, ḥizb, rukūʿ and sajdah positions, and the page breaks of the 604-page Madani muṣḥaf (📖 Muṣḥaf view):** [Tanzil Quran metadata](https://tanzil.net/docs/quran_metadata).

### Transliteration

- **Colour-coded transliteration:** generated from the Arabic by the [quran-transcript](https://github.com/obadx/quran-transcript) tajweed engine (MIT).

- **Optional Tanzil transliteration:** [Tanzil.net](https://tanzil.net/trans/en.transliteration) (CC BY 4.0), via the [quran-json](https://www.npmjs.com/package/quran-json) package.

### Meanings

- **English:** Saheeh International (Umm Muhammad, Amatullah Bantley, Mary Kennedy), via [Tanzil translations](https://tanzil.net/trans/).

- **Urdu:** Maulana Muhammad Junagarhi (the translation used by the Ahl-e-Hadith, also in Tafsīr Aḥsan al-Bayān and the King Fahd Complex’s Urdu Qurʾān), Tanzil’s text via [fawazahmed0/quran-api](https://github.com/fawazahmed0/quran-api); built into the app, so it works offline. Fateh Muhammad Jalandhry’s translation (Tanzil’s text, same source; `scripts/make_ur_jalandhry.py`) is an option in Settings → Urdu translation, loaded per sūrah when chosen. Letters stored as Arabic presentation forms were converted to the standard letters; the wording is unchanged.

### Tafsīr & history (under each āyah)

- From [spa5k/tafsir_api](https://github.com/spa5k/tafsir_api) (MIT; texts as published on quran.com), loaded only when you open a section: **Tafsīr Ibn Kathīr** (abridged English / Urdu), **al-Mukhtaṣar** (Tafsir Center for Quranic Studies, English), **Tafsīr as-Saʿdī** (Urdu), and **Asbāb an-Nuzūl** by al-Wāḥidī (English). Al-Wāḥidī’s reports are ungraded and some are weak — the app says so where they appear.

### Smart hadith search

- **Search model:** [multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small) by Liang Wang et al. (Microsoft, MIT), as the ONNX export [Xenova/multilingual-e5-small](https://huggingface.co/Xenova/multilingual-e5-small) (8-bit), run on your phone with ONNX Runtime Web; downloaded from Hugging Face the first time you search, then kept on your phone. It turns words into “meaning vectors” and only ranks hadith numbers (together with a plain keyword match, so a remembered word such as “smiling” counts too); it writes no text.
- **Index:** built by this app (`scripts/make_hadith_emb.py`) from the hadith-api Arabic, English and Urdu with the app’s corrections applied (filled Arabic, fixed narrator names, wrong English left out) and the app’s reviewed 🤖 AI translations where the source has none or a wrong one, and from al-Adab al-Mufrad (OpenITI Arabic with the app’s 🤖 English and Urdu; that part of the index follows its CC BY-NC-SA 4.0 terms). Results are the app’s normal hadith cards with their gradings, and are possible matches only. The index also marks entries that only give another chain for the hadith before them (listed under it), and has a second word list from the hadith text without the chain of narrators (option “Ignore narrator names”). Smart search has its own page (`#hadith-search`) with a search history kept on the phone.

- **Qurʾān search index** (✨ Find an āyah by its meaning): built by this app (`scripts/make_quran_emb.py`) with the same model from the app’s own Qurʾān text, the Saheeh International English and Muhammad Junagarhi’s Urdu (both via Tanzil), and the English **al-Mukhtaṣar fī Tafsīr al-Qurʾān** (Tafsir Center for Quranic Studies, from [spa5k/tafsir_api](https://github.com/spa5k/tafsir_api), MIT), so an āyah can be found by its topic too. Only meaning vectors and a word list are stored; the cards show the app’s own Qurʾān text and translations.

### Audio

- **Hadith read-aloud** — Arabic: the Piper voice “Kareem” (ar_JO, medium; [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices), MIT; trained on [arabicttstrain](https://github.com/AliMokhammad/arabicttstrain)), run on your phone with the espeak-ng phonemizer ([piper-wasm](https://www.npmjs.com/package/@diffusionstudio/piper-wasm)) and ONNX Runtime Web. Urdu/English, and Arabic if you prefer: your phone’s own text-to-speech voices (Web Speech API). All of these are machine voices, not recordings, and can mispronounce words; no openly licensed per-hadith audio was found. Only the copy sent to the voice adds vowel marks to “ṣallā llāhu ʿalayhi wa-sallam” / “raḍiya llāhu ʿanhu” and the long ā of “Allāh”; the text you read is unchanged.

- **Muṣḥaf page turns:** [StPageFlip](https://github.com/Nodlik/StPageFlip) (page-flip 2.0.7, Nodlik, MIT), bundled with the app and loaded when the 📖 Muṣḥaf view opens.
- **Prayer times:** calculated on your phone with [adhan-js](https://github.com/batoulapps/adhan-js) (Batoul Apps, MIT), loaded from jsDelivr. The method follows your time zone (Karachi 18°/18° for India and Pakistan, Umm al-Qurā for Saudi Arabia, and so on) and can be changed; ʿAṣr uses the standard time (shadow equal to the object) followed by the Ahl-e-Hadees. Hijri date from your browser’s Umm al-Qurā calendar, adjustable by ±2 days for local moon sighting.
- **City search (Namaz → Other city):** the city name you type is looked up with the free [Open-Meteo geocoding API](https://open-meteo.com/en/docs/geocoding-api) (place data from GeoNames, CC BY 4.0) for its coordinates and time zone; your own location is not sent by the search.
- **Home date, weather & prayer attendance:** shown only once a place is set. Weather (temperature, conditions) from the free [Open-Meteo forecast API](https://open-meteo.com/en/docs) (CC BY 4.0) using the place's coordinates rounded to ~1 km, cached 30 min and hideable; prayer times are calculated on the phone; attendance marks stay on the phone (in Backup). Prayer at fixed times: an-Nisāʾ 4:103. After a prayer's time has passed, one tap marks it as qaḍāʾ (prayed late) and a double tap as prayed on time; qaḍāʾ keeps the streak and shows as “Q” in the history (al-Bukhārī 597, Muslim 684).
- **Night times, sunset and Imsāk:** at-Tirmidhī 149, Abū Dāwūd 393 (first third); Muslim 612 (midnight); al-Bukhārī 1145, Muslim 758 (last third); al-Bukhārī 1954 (sunset); al-Baqarah 2:187, al-Bukhārī 1919 and IslamQA 12602 (no “Imsāk” margin); al-Bukhārī 597, Muslim 684, Abū Dāwūd 442 (a missed farḍ prayer is prayed when remembered, even in the no-voluntary-prayer times). Night = sunset to Fajr by default; sunrise can be chosen.
- **Hijri dates & Ramaḍān calendar:** the browser’s built-in Umm al-Qurā calendar (adjustable ±2 days); months begin by sighting (al-Bukhārī 1909); Laylat al-Qadr (al-Bukhārī 2017). Home greeting banner on ʿĪd al-Fiṭr, the first ten days of Dhū l-Ḥijjah and ʿĪd al-Aḍḥā: Companions’ greeting “Taqabbala llāhu minnā wa minkum” (Companions’ practice; Ibn Ḥajar, *Fatḥ al-Bārī*, ḥasan chain; IslamQA 49021), al-Bukhārī 969, Muslim 1141.
- **Khatm plan, hifz revision plan:** finishing the Quran in no less than three days (Abū Dāwūd 1394), and note for less than seven (al-Bukhārī 5054); looking after what you memorised (al-Bukhārī 5031, 5032, 5033); constant deeds (al-Bukhārī 6465); one degree for every āyah known (Ibn Mājah 3780). How a day’s part is worked out, and the days between two revisions, are this app’s own way to plan, not from a text.
- **Prayers and fasts to make up:** prayers slept through or forgotten: al-Bukhārī 596, 597, Muslim 684; period: al-Bukhārī 321, Muslim 335; prayers left on purpose: an-Nisāʾ 4:103, [IslamQA 111783](https://islamqa.info/en/answers/111783), voluntary prayers completing the obligatory ones: Abū Dāwūd 866, Ibn Mājah 1426, the twelve Sunnah rakʿahs: Muslim 728, at-Tirmidhī 415, Hūd 11:114; fasts: al-Baqarah 2:185, Muslim 335; the rulings are in the Ramaḍān guide (never fasted without an excuse: [IslamQA 147624](https://islamqa.info/en/answers/147624), [IslamQA 197247](https://islamqa.info/en/answers/197247); ill for years: [IslamQA 37761](https://islamqa.info/en/answers/37761), [IslamQA 106496](https://islamqa.info/en/answers/106496); delayed without an excuse: Shaykh Madanī, dars 4).
- **Guide Life of the Prophet ﷺ (Sīrah):** written for this app from the Qurʾān, the hadith data above and a few hadith of other books (Musnad of Aḥmad, al-Adab al-Mufrad, al-Ḥākim, al-Bayhaqī …). Every number and grading was checked in that data, or on the page linked beside it ([Dorar](https://dorar.net/), [Tohed](https://en.tohed.com/), [surahquran.com](https://surahquran.com/), [Shamela](https://shamela.ws/)). Which stories are weak or false, and the dates scholars differ on: [Shaykh Zubair ʿAlī Zaʾī, Shaykh Muḥammad Munīr Qamar, Abū l-Asjad Ṣiddīq Raḍā and Ḥāfiẓ Muḥammad Anwar Zāhid at tohed.com](https://en.tohed.com/), [IslamQA 147601](https://islamqa.info/en/answers/147601), [IslamQA 27224](https://islamqa.info/en/answers/27224), [Islamweb 190579](https://g1.islamweb.net/en/printfatwa.php?id=190579). The years of the battles: [IslamQA 11575](https://islamqa.info/en/answers/11575). Stories that are not proven: Muḥammad al-ʿAwshan, *Mā shāʿa wa lam yathbut fī s-sīrah an-nabawiyyah*.
- **Guide Islamic medicine:** written for this app from the Qurʾān, the hadith data above and a few hadith of other books (Musnad of Aḥmad, al-Adab al-Mufrad, al-Ḥākim, al-Bayhaqī …). Every number and grading was checked in that data, or on the page linked beside it ([Dorar](https://dorar.net/), [Tohed](https://en.tohed.com/), [surahquran.com](https://surahquran.com/), [Shamela](https://shamela.ws/)). Rulings and explanations: [Shaykh Ghulām Muṣṭafā Ẓahīr Amanpūrī](https://en.tohed.com/threads/prophetic-medicine.293/), Shaykh Mubashir Aḥmad Rabbānī, Fatāwā ʿUlamāʾ-e-Ḥadīth and others at [tohed.com](https://en.tohed.com/), [IslamQA.info](https://islamqa.info/en) and [Islamweb](https://www.islamweb.net/en/) (numbers beside them). The health warnings (⚠️) are from the NHS, the U.S. FDA, NCCIH and MedlinePlus, the California Department of Public Health, the American Academy of Ophthalmology, the WHO, WebMD and a review in Heliyon (2024), each linked where it stands. The guide gives no doses and does not replace a doctor.
- **Guides Purification, Pillars of Īmān, Tawbah & major sins, Inheritance, Janāzah, Nikāḥ and A new baby:** written for this app from the Qurʾān and the hadith data above; every number and grading was checked in that data. Rulings that are not the wording of a hadith name the scholar: Ahl-e-Hadith scholars first (Shaykh Mubashir Aḥmad Rabbānī, Shaykh Ghulām Muṣṭafā Ẓahīr Amanpūrī and others, read at [tohed.com](https://en.tohed.com/)), then [IslamQA.info](https://islamqa.info/en) (numbers beside them); the mother’s share beside the father and a husband or wife, and two or more brothers bringing her to 1/6, also from Shaykh Ibn Bāz’s lessons on ar-Raḥbiyyah ([binbaz.org.sa](https://binbaz.org.sa/audios/377)).
- **🎓 What the scholars say:** opens a Google search kept to IslamQA.info, Shaykh Ibn Bāz (binbaz.org.sa), Shaykh Ibn ʿUthaymīn (binothaimeen.net), the Permanent Committee (alifta.gov.sa) and Muḥaddis Fatwā (urdufatwa.com). The app copies nothing from them.
- **Tasbīḥ counter:** saved on your phone; dhikr come from the app’s own lists.

- **How to pray & adhkār after prayer:** the method of Shaykh al-Albānī’s *Ṣifat Ṣalāt an-Nabī*. Every Arabic dhikr is copied by program, unchanged, from the hadith that narrates it in the hadith-api dataset (al-Bukhārī, Muslim, Abū Dāwūd, at-Tirmidhī), with its grading from the same dataset; the hadith numbers cited were checked against the dataset’s text. The English and Urdu meanings are this app’s own translations. Morning & evening adhkār: the wording of Ḥiṣn al-Muslim (Saʿīd al-Qaḥṭānī), copied by program, each checked against its narration in the hadith data with that narration’s grading shown; four weak or disputed ones are left out and listed on the page. Duʿāʾ audio is not bundled: the Arabic is read by the natural voice when available, otherwise by your phone’s default voice, and Quranic āyāt play the qari you choose. The colour-coded transliteration of the duʿāʾ is generated by this app’s own rules from the vowelled Arabic (madd, ghunnah, qalqalah, idghām, iqlāb, heavy letters) and was reviewed by hand; audio is the natural Arabic voice or your phone’s voices.

- **Mosque Finder:** open places data of the [Overture Maps Foundation](https://overturemaps.org) (April 2026; Meta, Microsoft and others, CDLA-Permissive-2.0; Foursquare, © 2024 Foursquare Labs, Inc., Apache-2.0), from the copy by [do-me on Hugging Face](https://huggingface.co/datasets/do-me/overture-places), filtered to masjids by `scripts/make_mosques.py` (dargāhs, shrines, imāmbārgāhs and madrasas left out). No location is sent to a map service. Jamāʿat times are added and confirmed by worshippers through this app’s own service (`server/`, Cloudflare Workers + D1; adhan-js, MIT, and tz-lookup, CC0), or noted only on the phone.
- **Qibla:** great-circle direction from your phone’s location to the Kaʿbah (21.4225° N, 39.8262° E), shown on your phone’s own compass sensor; nothing is sent anywhere. Phone compasses can be off by several degrees, which the page explains.

- **Reading highlight:** while audio plays, the words being read are highlighted by your browser (CSS Custom Highlight API) without changing the text; for recordings the word timing is estimated from word length, so it can run slightly ahead or behind.

- **Recitation:** [EveryAyah.com](https://everyayah.com/) — Mishary al-ʿAfāsī, ʿAbd ar-Raḥmān as-Sudais, Saʿūd ash-Shuraim, Māhir al-Muʿayqilī, ʿAlī al-Ḥudhayfī, Muḥammad Ayyūb, Maḥmūd Khalīl al-Ḥuṣarī (murattal and muʿallim), Muḥammad Ṣiddīq al-Minshāwī (murattal and mujawwad), ʿAbd al-Bāsiṭ ʿAbd aṣ-Ṣamad and Abū Bakr ash-Shāṭirī. Backup source: the [Islamic Network / AlQuran Cloud](https://alquran.cloud/) audio CDN.

- **Translation audio:** English read by Ibrahim Walk; Urdu read by Shamshad Ali Khan (his recording reads Fateh Muhammad Jalandhry’s translation, so its wording differs from the Junagarhi text on screen; no recording of Junagarhi’s translation was found) — via EveryAyah.com and Islamic Network.
- **Saved audio and playing in the background:** ⤓ Save audio keeps the files of EveryAyah.com (or the Islamic Network) on your phone, unchanged, for your own listening; nothing is bundled with the app. A silent sound made on your phone keeps the page awake between two āyāt.

### Recitation checker

- **Speech model:** [HisnLabs tajweed-v2](https://huggingface.co/HisnLabs/tajweed-v2) and its correction logic from [HisnLabs/tajweed](https://github.com/HisnLabs/tajweed) (Apache-2.0). A 20.6-million-parameter model trained from the larger (600-million-parameter) [muaalem](https://huggingface.co/obadx/muaalem-model-v3_2) model, downloaded from Hugging Face the first time you use it and then kept on your phone. Its makers note most of its training audio is adult male professional reciters, so other voices may be checked less accurately.

- **Checker quality** (choose under “Checker”): **Standard** — the model’s 8-bit (int8) file, 23 MB, faster; **High accuracy** — the same model’s full-precision (FP32) file, 83 MB, slower and needs more memory. With the engine that runs it, the first download is about 78 MB (Standard) or 138 MB (High accuracy). If the high-accuracy file can’t download or start, the app switches back to Standard and says so.

- **Two ways to check:** **After each āyah** — recite one āyah, then every word is marked with tajweed notes; **Live, word by word** (Hifz practice) — words are revealed as you recite, checked every 1.5–2 seconds, up to 10 āyāt (about 60 words) per recording.

- **While and after checking:** **■ Stop checking** ends a check that is taking long and keeps your recording; **Passes** is *One go* (one pass, faster) or *Double run* (the default: a second listen to each āyah, then each wrong word is heard again with the word before and after it, and shown as “unsure” in gold if that listen sounds right); **↻ Re-check last recording** runs the saved recording again with the Checker and Passes now chosen, so Standard and High accuracy can be compared; **🎯 Practise this word** records you saying a wrong word (alone, or with its neighbours) and judges just that stretch. The same controls are in Āyah by āyah, Full surah and the Practise sheet for duʿāʾ and hadith.

- **Microphone:** recorded raw — the phone’s call filters (noise suppression, echo cancellation, automatic volume) are off unless you tick “Noise filter”, because they can fade long madd, ghunnah and soft word endings. If a phone won’t record at 16 kHz, the app converts the audio with an anti-aliasing filter.

- **Tajweed rules engine:** [quran-transcript](https://github.com/obadx/quran-transcript) (MIT).

- **Runs in your browser with:** [Pyodide](https://pyodide.org/) (MPL-2.0) and [ONNX Runtime Web](https://onnxruntime.ai/) (MIT); the audio front end is a port of the [faster-whisper](https://github.com/SYSTRAN/faster-whisper) feature extractor (MIT). Your recordings never leave your phone.

### Hadith

- **Hadith library** — Ṣaḥīḥ al-Bukhārī, Ṣaḥīḥ Muslim, Sunan Abī Dāwūd, Jāmiʿ at-Tirmidhī, Sunan an-Nasāʾī, Sunan Ibn Mājah, Muwaṭṭaʾ Mālik and three Forty-Hadith collections, in Arabic with English and Urdu shown together (show or hide either, in the top bar or a card's ⚙): [hadith-api](https://github.com/fawazahmed0/hadith-api) by Fawaz Ahmed (public domain), served by [jsDelivr](https://www.jsdelivr.com/). Book and hadith numbers follow that dataset. Muslim 1–92 is Imam Muslim’s introduction (al-Muqaddimah); the dataset has no Arabic text for most of its entries, so only their translation is shown. For 107 Muwaṭṭaʾ entries (and al-Bukhārī 2624) whose English in the dataset is missing or belongs to another passage (found by comparing each Arabic text with Sunnah.com’s entry; Sunnah.com text is not used), the app shows an English translation written by AI (Claude) from the Arabic, labelled as such and not scholarly; the dataset’s own English stays behind a “Show hadith-api translation” button. Likewise, for the 2,719 entries that have Arabic but no Urdu in the dataset (an-Nasāʾī 1,809, al-Bukhārī 564, Muwaṭṭaʾ 255, at-Tirmidhī 56, Muslim 23, Ibn Mājah 11, Abū Dāwūd 1), the app shows an Urdu translation written by AI (Claude) from the Arabic only (a second AI pass checked every one of them against the Arabic; 230 of the 2,373 al-Bukhārī and an-Nasāʾī entries needed corrections, mostly added words that are not in the Arabic, wrong honorifics and mixed-up speakers); Qurʾān verse numbers the AI added to a translation are listed in a 📖 note with links, labelled 🤖 with the translator’s note and Google links to verify it; it is not scholarly. For 90 entries whose Arabic is empty in hadith-api (at-Tirmidhī 70, Muwaṭṭaʾ 7, Muslim 2, Ibn Mājah 5, an-Nasāʾī 4, Abū Dāwūd 2) the Arabic is copied by program from the [hadith-json](https://github.com/AhmedBaset/hadith-json) dataset by AhmedBaset (a scrape of Sunnah.com; its licence is not stated), matched by book and hadith number (checked on the ~30,000 entries both have), and labelled as added. Entries with no Arabic anywhere (the rest of the missing ones, e.g. Muwaṭṭaʾ 1389) get a note and Google searches. Per its maintainer, the Arabic text is mostly from Sunnah.com, the Urdu from UrduPoint / Hamariweb and the gradings from al-Maktaba (and zubairalizai.com for Zubair ʿAlī Zaʾī); the English translators are not stated. The dataset’s gradings were extracted by program and have known mistakes ([hadith-api issue #32](https://github.com/fawazahmed0/hadith-api/issues/32); also #139, #65): every Abū Dāwūd, at-Tirmidhī, an-Nasāʾī and Ibn Mājah card carries a caution, and in an-Nasāʾī the 127 hadith where a reader’s comparison with Turath found al-Albānī’s grade different show it with a ⚠ warning. Duʿāʾ cards showing such grades carry the same caution, and Share adds a card’s warning notes. Every doubtful card (those grades, AI-written or missing translations, corrected narrator names) also gives Google links and a “Search on Dorar” link (not possible where the dataset has no Arabic). A few narrator names in the dataset’s English that contradict the Arabic chain (al-Bukhārī 1984 and 2056, Muslim 355; hadith-api issue #155) are corrected from the Arabic, with a ✎ note. The dataset’s chapter files also leave out 311 al-Bukhārī hadith (e.g. 299, 300); they are copied unchanged from the full dataset and shown in their chapter. The 90 hadith whose Arabic was scraped in from hadith-json (numbers as in the app): at-Tirmidhī (70): 391, 391.2, 455, 458, 945, 1205, 1208, 1209, 1225, 1255, 1258, 1301, 1317, 1322, 1365, 1395, 1420, 1438, 1465, 1471, 1477, 1480, 1484, 1491, 1492, 1497, 1498, 1500, 1515, 1522, 1526, 1537, 1553, 1554, 1558, 1560, 1561, 1561.2, 1562, 1565, 1579, 1599, 1617, 1618, 1637, 1705, 1709, 1711, 1756, 1757, 1767, 1770, 1781, 1794, 1820, 1825, 1851, 1858, 1884, 1884.2, 2129, 2392, 2787.2, 2855.2, 3367, 3368, 3717, 3758, 3759, 3799 · Muwaṭṭaʾ Mālik (7): 470, 522, 694, 1054, 1389, 1597, 1762 · Ṣaḥīḥ Muslim (2): 5114, 5115 · Sunan Ibn Mājah (5): 1928, 1929, 1955, 2490, 2497 · an-Nasāʾī (4): 125, 1368, 1369, 1372 · Abū Dāwūd (2): 907, 4290.
- **al-Adab al-Mufrad** — the Arabic text and al-Albānī’s grade of every hadith come from the [OpenITI corpus](https://openiti.org/) (Romanov, Savant, Miller and others; [doi 10.5281/zenodo.3082463](https://doi.org/10.5281/zenodo.3082463)), text 0256Bukhari.AdabMufrad.Shamela0012991, licence [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/); this app’s file of it (`/data/hadith-lib/adab.json`) has the same licence and is not covered by the app’s own Apache 2.0 licence, so nobody may use it commercially. Copied by program; only page marks, the names of poetic metres and two stray words at a page break were left out. The numbers are Muḥammad Fuʾād ʿAbd al-Bāqī’s. Every hadith was compared by program with the copy in hadith-json (nothing was taken from it but where its 57 chapters begin), and 30 grades with tohed.com and islamicurdubooks.com: 29 the same; hadith 763 is ṣaḥīḥ here and ṣaḥīḥ li-ghayrihi there. The English chapter names are this app’s own. No published translation is free to copy, so the 🤖 English and Urdu (`/data/hadith-lib/adab-tr.json`) were written by AI from this Arabic alone; a second AI pass read all 1,343 reports against the Arabic and corrected 157. No scholar has checked them. The English leaves out the chain of narrators, and doubtful places have a translator’s note. They carry the same CC BY-NC-SA 4.0 licence. For 8 hadith the meaning was compared with tohed.com, where the cards link to a published translation.
- **at-Targhīb wa-t-Tarhīb** — al-Mundhirī’s Arabic comes from the OpenITI corpus (same source and licence as al-Adab al-Mufrad), text 0656IbnCabdQawiMundhiri.TarghibWaTarhib.Shamela0006847; the app’s files of it (`/data/hadith-lib/mundhiri.json`, `mundhiri-tr.json`) carry CC BY-NC-SA 4.0, not the app’s Apache 2.0 licence, so nobody may use them commercially. Copied by program; only page marks were left out. The 🤖 English and Urdu are written by AI from this Arabic alone, and no scholar has checked them.
- **al-Jāmiʿ aṣ-Ṣaghīr** — as-Suyūṭī’s Arabic, with his additions, comes from the OpenITI corpus (same source and licence), text 0911Suyuti.FathKabir.JK009274 (al-Fatḥ al-Kabīr, joined by Yūsuf an-Nabhānī); the app’s files `suyuti.json` and `suyuti-tr.json` carry CC BY-NC-SA 4.0. Copied by program (`scripts/make_hadith_suyuti.py`); 1,641 letters that the corpus had broken were put back from the code that still stood there. The meaning of the source letters is as-Suyūṭī’s own, read in al-Munāwī’s at-Taysīr. al-Albānī’s grade and number were matched by wording and Companion with the Shamela copy (dataset AuthenticIlm/Shamela4_Full_DB); his notes are not in the app. The 🤖 English and Urdu are written by AI from this Arabic alone, are not finished, and no scholar has checked them.
- **al-Albānī’s numbers and grades** — al-Albānī’s number and short grade (Ṣaḥīḥ and Ḍaʿīf at-Targhīb, Ṣaḥīḥ al-Jāmiʿ, aṣ-Ṣaḥīḥah) were matched to the hadith by program: the same wording, the same Companion and, outside at-Targhīb, our book named as a source. For the matching the Shamela copies of these books were read (dataset AuthenticIlm/Shamela4_Full_DB). Their texts are protected: the app holds only numbers, grades of a few words and page links to tohed.com and shamela.ws. About 70 matches were read by eye; a mistake is possible, so open the link to check.
- **Where the hadith data comes from** — [hadith-api](https://github.com/fawazahmed0/hadith-api) (Fawaz Ahmed, public domain; per its maintainer Arabic mostly from Sunnah.com, Urdu from UrduPoint / Hamariweb, grades from al-Maktaba and zubairalizai.com); [hadith-json](https://github.com/AhmedBaset/hadith-json) (AhmedBaset, a scrape of Sunnah.com, licence not stated) used to cross-check hadith-api and to fill 90 Arabic texts; Sunnah.com (its translations are not used; it is cross-checked by program: the grade it shows for 18,410 hadith is compared with hadith-api’s and a card shows both only where they contradict, and 82 an-Nasāʾī Arabic texts empty everywhere else are taken from it, 28 more confirmed — see `scripts/make_hadith_sunnah.py`); the hadith-api reports #32 (reporter’s Turath comparison), #139, #65, #140, #155, #88, #39 that led to fixes or cautions; Dorar.net (verdict search and links); Google (search links only); Claude by Anthropic (AI English and Urdu translations, labelled, not scholarly).

- **Darjah tags:** the grades recorded in the same dataset from al-Albānī, Zubair ʿAlī Zaʾī, Shuʿayb al-Arnaʾūṭ, Aḥmad Shākir, Bashshār ʿAwwād, Abū Ghuddah, Muḥammad Fuʾād ʿAbd al-Bāqī, Muḥammad Muḥyī ad-Dīn ʿAbd al-Ḥamīd (Sunan) and Salīm al-Hilālī (Muwaṭṭaʾ). The tag shows the scholar you choose (al-Albānī by default); every grading is listed under “All gradings”. Bukhari and Muslim are tagged Ṣaḥīḥ as collections accepted by the scholars, except al-Bukhārī’s muʿallaq reports and Muslim’s introduction, which is labelled “Introduction (Muqaddimah)” because Imam Muslim did not hold the reports in it to the Ṣaḥīḥ’s conditions.

- **ⓘ grade explanations:** written for this app in plain words, following the standard definitions of the science of hadith (muṣṭalaḥ al-ḥadīth).

- **Look-up in al-Albānī’s books** (Ṣaḥīḥ at-Targhīb wa t-Tarhīb, Ṣaḥīḥ al-Jāmiʿ aṣ-Ṣaghīr, Silsilat al-Aḥādīth aṣ-Ṣaḥīḥah) — their texts are protected, so the app holds nothing of them. Your Arabic words go to the hadith API of [al-Durar as-Saniyyah](https://dorar.net/) (الدرر السنية), limited to that one book, and its answer is shown unchanged with al-Albānī’s number and grade, and never saved. Links to a translation go to [tohed.com](https://tohed.com/); nothing is copied from there.
- **“🔎 Dorar” verdicts:** the official hadith-encyclopedia API of [al-Durar as-Saniyyah](https://dorar.net/) (dorar.net), supervised by Shaykh ʿAlawī bin ʿAbd al-Qādir as-Saqqāf. Requests pass through this site’s Netlify relay (/api/dorar) and the verdicts are shown unchanged, with the name of the scholar who gave each one.
- **Shamela grade checks:** [al-Maktaba ash-Shamela](https://shamela.ws/) (shamela.ws; its robots.txt welcomes crawlers) hosts al-Albānī’s Ṣaḥīḥ / Ḍaʿīf Sunan an-Nasāʾī, Sunan Abī Dāwūd and Ḍaʿīf Sunan at-Tirmidhī. Their printed grades were read by program (searched by the hadith’s own wording, polite one-request-a-second) to check disputed gradings; only the grade and the book are kept, no text from those books is bundled. Used for an-Nasāʾī, Abū Dāwūd and at-Tirmidhī.
- **Ibn Mājah grade checks:** an Arabic edition of Sunan Ibn Mājah that prints al-Albānī’s ruling before each hadith, on [archive.org (item sunan-ibn-majah_202202)](https://archive.org/details/sunan-ibn-majah_202202), uploader’s licence CC BY-NC-ND 4.0. Its pages were read as images and each hadith was identified by its chain and wording against hadith-api before its printed ruling was used; only the grade is kept, nothing from the book is bundled (14 Ibn Mājah hadith, and al-Albānī’s grade shown on 2 more where hadith-api has none).
- **an-Nasāʾī grade checks (second edition):** the same uploader’s Arabic edition of Sunan an-Nasāʾī printing al-Albānī’s ruling before each hadith, on [archive.org (item sunan-nasai_202202)](https://archive.org/details/sunan-nasai_202202), licence CC BY-NC-ND 4.0; read as page images, only the grade is kept, nothing is bundled (an-Nasāʾī 1801, 4018, 5644 and a “scholars differ” note on 3915).

- **“🌐 Google” links: open a Google search, with “English translation” or “اردو ترجمہ” added, for the hadith’s own Arabic words (the chain of narrators is left out); when the dataset has no Arabic for an entry, the translation’s first words and the reference are searched instead. The results are other websites, not checked by this app.

### How the religious content was checked

- **Surah histories, Sunnah times, Famous āyāt and after-prayer section:** written for this app. Every narration names its collection; gradings were checked in December 2026 against al-Albānī’s and Zubair ʿAlī Zaʾī’s rulings as shown on [sunnah.com](https://sunnah.com/), [tohed.com](https://en.tohed.com/) and [IslamQA](https://islamqa.info/). Where they differ, the app says “scholars differ”; narrations both consider weak are either removed or labelled weak.

- **Left out on purpose:** popular practices without an authentic basis — Yā-Sīn as “the heart of the Quran”, al-Wāqiʿah every night against poverty, Ad-Dukhān on Friday night, the end of al-Ḥashr morning and evening, and the “five surahs after the five prayers” list.

- **Tafsīr:** only tafsīrs that explain the Quran by the Quran, authentic hadith and the sayings of the Ṣaḥābah — the method of the Salaf followed by Ahl al-Ḥadīth — were included (Ibn Kathīr, as-Saʿdī, al-Mukhtaṣar), plus al-Wāḥidī for occasions of revelation, with a warning on his ungraded reports. Left out of the same dataset on purpose, because of differences in creed or method: Fī Ẓilāl al-Qurʾān (Sayyid Quṭb), Bayān ul-Qurʾān (Dr Isrār Aḥmad), Maʿārif ul-Qurʾān (Mufti Muḥammad Shafīʿ), Tazkīr ul-Qurʾān (Waḥīduddīn Khān) and the Sufi commentaries of al-Qushayrī, at-Tustarī, Kashf al-Asrār and al-Kāshānī.

- **Tajweed colour-coding** is a teaching aid; the scholars at [IslamQA (no. 95430)](https://islamqa.info/en/answers/95430) found nothing wrong with colour-coded tajweed, while stressing that it does not replace learning from a teacher.

- If you find an error, please [report it on GitHub](https://github.com/faiz276482/Quran-Recitation-Tajweed/issues) so it can be corrected. Allah knows best.

### Guides & other pages

- **Pillars of Islam, How to pray (and the other prayers: janāzah, ʿĪd, eclipse, istisqāʾ, the Sunnah prayers), Ḥajj & ʿUmrah, Ramaḍān & ʿĪd, Bidʿah & Shirk, Feelings:** written for this app. Every statement cites an āyah or a hadith from the hadith-api dataset with that hadith’s gradings; a ruling not stated in a text names the scholar or fatwa it follows — [IslamQA](https://islamqa.info/) answer numbers, the Permanent Committee by volume/page, Ibn Bāz ([binbaz.org.sa](https://binbaz.org.sa/)), Ibn ʿUthaymīn, [IslamWeb](https://www.islamweb.net/en/) fatwa numbers, and Ahl-e-Ḥadīth fatāwā (Fatāwā ʿUlamāʾ-e-Ḥadīth, Fatāwā Shaykh al-Ḥadīth Mubārakpūrī, Fatāwā ad-Dīn al-Khāliṣ, via [tohed.com](https://en.tohed.com/)); reports outside the app’s data (al-Muwaṭṭaʾ, ad-Dārimī 99) are named with their source and grading, or marked “(Companions’ practice)” / “not in this app’s hadith data”. All Arabic — āyāt, hadith and duʿāʾ — is copied by program from the Quran and hadith data, never typed by hand. Where al-Albānī and Zubair ʿAlī Zaʾī differ, the app shows “scholars differ” with both gradings (for example Abū Dāwūd 2789 on not cutting hair and nails before the sacrifice).

- **Names of Allah:** 76 names copied from the āyāt where Allah describes Himself by them and 13 from authentic hadith, shown in the hadith’s own words with its reference. The well-known list of 99 (at-Tirmidhī 3507) is weak by the gradings shown on the page; the remaining names on that list are listed there without references, with what the scholars said about it.

- **Ramaḍān & ʿĪd — lessons:** many rulings link to the minute where Shaikh Abdullah Abdur Rasheed Madani (Tanti Bagh Ahle Hadith Masjid; Al-Bayaan Academy) teaches them in “Ramaḍān ke Aḥkām o Masāʾil” (4 lessons, Urdu, February 2025, [YouTube playlist](https://youtube.com/playlist?list=PLUodWv3jwTVVn9YdVJxoXKhn8AYLxUoO0)). Transcribed locally with Whisper only to find the minute; the transcript is not published and no audio is stored. His words are his own rulings (scholars’ ruling); a hadith number or grading is added only after checking the hadith data.
- **Adhan sounds (optional reminders):** freely licensed recordings from Wikimedia Commons — [Call to prayer — Aaqib Azeez](https://commons.wikimedia.org/wiki/File:The_Adhan_-_Muslim_Call_to_Prayer_-_Aaqib_Azeez.mp3) (Atcovi, [CC0](https://creativecommons.org/publicdomain/zero/1.0/)); [Prophet’s Mosque, Madīnah — ejaz215](https://commons.wikimedia.org/wiki/File:33937_ejaz215_call-to-prayer-from-the-prophet-s-mo.ogg) (ejaz215 (via Freesound), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)); [Adhan — Jarih](https://commons.wikimedia.org/wiki/File:Adhan_wiki.oga) (Jarih, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)); [Call to prayer — Isaacayodele32](https://commons.wikimedia.org/wiki/File:Call_to_prayer.ogg) (Isaacayodele32, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). Nothing is bundled: the chosen file is downloaded once to the user’s phone (Cache API), unchanged. A user’s own audio file stays on their phone.
- **Zakat calculator:** niṣāb of 87.48 g of gold or 612.36 g of silver (the common modern conversions of 20 mithqāl and 200 dirhams — a scholars’ ruling); gold is converted to pure (24K) by karat and silver by purity. Livestock tables from al-Bukhārī 1454 and Abū Dāwūd 1576, crops from al-Bukhārī 1483 and Muslim 979, honey (Abū Dāwūd 1600, Ibn Mājah 1824), rikāz (al-Bukhārī 1499) and a “what’s due on what” list, each with its evidence. Where the scholars differ, every view is offered with who held it and where: three ways of reaching the niṣāb — gold on its own and silver with cash (the default; Shaykh Dil Muhammad Salafi, Ustad at Jamia Salafiya Banaras, [“Zakāt ke Masāʾil”](https://www.youtube.com/playlist?list=PLUodWv3jwTVV9wJbHuyKJUI1yaYuQ9KUA) lessons at Masjid Ahle Hadees Tantibagh (YouTube: [part 1](https://youtu.be/LX8OsVWCUFs), [part 2](https://youtu.be/lo_Mvp6vrJk), [part 3](https://youtu.be/54r4doF75DE), [part 4](https://youtu.be/9bsB6MzOVTU)), parts 3–4; an-Nawawī, al-Majmūʿ 5/504), Ibn ʿUthaymīn’s (Majmūʿ al-Fatāwā 18/248; IslamQA 144734, 201807) and adding everything together (Ibn Bāz, binbaz.org.sa fatwa 1079; the Standing Committee 13/399) — and whether debts are deducted (deducted by default, following Shaykh Dil Muhammad Salafi; not deducted per Ibn Bāz, Majmūʿ Fatāwā 14/189 — IslamQA 120371, 22426). Other contemporary rulings are cited to their [IslamQA](https://islamqa.info/) answer numbers and the [dorar.net](https://www.dorar.net/) fiqh encyclopedia; rulings with no fatwa found are labelled “(scholars’ ruling)”. You type in the prices; nothing is fetched and nothing leaves your phone. The calculator as a whole follows these lessons, which cover the niṣāb, cash, trade goods, debts, salary, jewellery, gems, livestock and crops; each topic cites the lesson part and time. Times are from YouTube’s automatic captions.

- **Give (charities):** each charity’s registration and ratings are from its own website and the public registers named next to it (Charity Commission, IRS 501(c)(3), CharityWatch, Charity Navigator, Indian trust registration). This app has no tie to them and receives nothing; please check before giving.

### Fonts

- [Amiri Quran](https://fonts.google.com/specimen/Amiri+Quran) and [Amiri](https://fonts.google.com/specimen/Amiri) by Khaled Hosny, [Noto Nastaliq Urdu](https://fonts.google.com/noto/specimen/Noto+Nastaliq+Urdu), [Source Sans 3](https://fonts.google.com/specimen/Source+Sans+3) — all SIL Open Font License, via Google Fonts, except Amiri Quran, which is inside the app (licence: `licenses/AmiriQuran-OFL-1.1.txt`). Indo-Pak font from QuranWBW.

- **Opening screen Bismillah:** the Unicode Bismillah character (U+FDFD) as drawn by [Scheherazade New](https://software.sil.org/scheherazade/) (SIL International, SIL Open Font License), turned into an image so it shows instantly; screen readers read the Bismillah text from the Quran data.

### Other

- **Learn page:** details from each academy's own website (linked there), and Google Maps for the “near me” search.

- **Your data:** notes, bookmarks, settings, scores and the recitation checker are kept only on your phone (browser storage). The app works offline once installed (it is a PWA): the app itself, the duʿāʾ and the Quran text (in the installed app, all 114 surahs are saved in the background after your first visit) are kept on the phone, and in the installed app hadith can be saved from the menu (**📥 Use offline**). Audio, tafsīr, Dorar and the first download of the recitation checker need internet. Search-engine listing uses Google Search Console’s site verification only — there are no ads or trackers.

- **Hosting:** [Netlify](https://www.netlify.com/). App built with the help of Claude (Anthropic).

Jazākumullāhu khayran to everyone who made these resources freely available. If you spot an error, please report it so it can be corrected.

Each source keeps its own licence.

## Content review

Translations, transliteration and items marked “(scholars’ ruling)” are reviewed by the author’s teacher. Please report any mistake in the Quran text, a hadith reference or a ruling by opening an issue. To send a fix or suggest a feature, see [CONTRIBUTING.md](CONTRIBUTING.md); only the maintainer merges pull requests.

## License

Quran Tajweed Reader's own code and original content are open source under the [Apache License 2.0](LICENSE). You may use, copy, modify and share it freely, including commercially, as long as you:

- keep the [NOTICE](NOTICE) file and credit **Quran Tajweed Reader by Faiz Alam** with a link to this repository, and
- credit the third-party tools, models, fonts and data sets listed in [Sources & credits](#sources--credits) and keep their licences (texts in [`licenses/`](licenses/)).

The Quran, hadith and duʿāʾ texts, translations, tafsīr, models and fonts are **not** relicensed by this project. They remain under their authors' own terms; check each source before reuse (for example, Tanzil asks that its text be used unchanged and credited).
