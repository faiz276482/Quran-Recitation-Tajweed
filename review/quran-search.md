# ✨ Find an āyah by its meaning — notes and test results

Page `#quran-search` (linked from the Quran list). Same worker (`js-hsearch`), model (multilingual-e5-small) and 🎯 score as the
smart hadith search; its own index `static/data/quran-emb/<QSS_V>/`, built by `scripts/make_quran_emb.py`.

## Index (`20261221b`, 11 MB; `20261221` used Maududi's Urdu)

- Four meaning vectors per āyah (6,236): Arabic (the app's own data, marks removed), Saheeh International, Muhammad Junagarhi's
  Urdu (the app's Urdu translation since 2026-12-21, the Ahl-e-Hadith's), and the English
  al-Mukhtaṣar tafsīr (spa5k/tafsir_api, `en-tafsir-al-mukhtasar`; 6,231 entries: 2:3, 4:176, 14:52, 37:182, 42:53 are
  explained together with a neighbour and have no tafsīr vector).
- Keyword index, links, `ur-words.txt` (Roman Urdu) from the Arabic and the two translations only — the tafsīr is never counted
  as words “in” the āyah.
- Score as in the hadith search: closeness = best language + 0.1 × keyword share − short-text penalty.

## Test set (`review/quran-search-set.json`, 160 searches)

70 English (close to the translation's wording), 15 Urdu, 15 Roman Urdu, 10 Arabic (word runs cut by program from the app's
data), and 50 “essence” searches that describe an āyah in other words (“saving one life is like saving all of humanity”).
Run: `scripts`-free — open `#quran-search` under Playwright and call `qssTest(q, k)` (exposed only when `navigator.webdriver`).

| Set | n | first | top 3 | top 10 |
|---|---|---|---|---|
| English | 70 | 62 | 65 | 68 |
| Urdu | 15 | 13 | 13 | 15 |
| Roman Urdu | 15 | 11 | 11 | 14 |
| Arabic | 10 | 10 | 10 | 10 |
| Essence (other words) | 50 | 26 | 29 | 32 |
| **All** | **160** | **122** | **128** | **139** |

🎯 when the right āyah is first: 87 ≥ 75, 15 at 50–74, 20 below 50 (of 122). When the first result is wrong: 8 ≥ 75, 10 at
50–74, 20 below 50 (of 38).

## With Junagarhi's Urdu (`20261221b`)

Same 160 searches: first 120, top 3 130, top 10 136 (English 61 / 65 / 67, Urdu 13 / 13 / 14, Roman Urdu 11 / 13 / 14, Arabic 10 / 10 / 10,
essence 25 / 29 / 31) — about the same as with Maududi (122 / 128 / 139). The test searches were written before the switch.

## Tried and dropped

- **Keyword weight**: 0.1 (as for hadith) was best — 0.07 gave 123/131/139 (no real change), 0.05 119/126/141, 0.02 79,
  0 (meaning only) 63 first.
- **Mixing the average of the four languages** into the closeness ((best + 0.5 × average) / 1.5): +5 first on meaning alone,
  but 122 / 129 / 138 with the keywords (no gain); removed.
- **A window vector** (English of the āyah with the one before and after): no gain on meaning alone.
- Known weak spot: “essence” searches with no shared wording (26 / 50 first). The tafsīr vector alone does best on them
  (26 / 35 / 37 meaning-only) but worse on everything else. A larger model (e5-base) did not help the hadith search; not tried here.
- Example of the keyword part hurting: “say he is Allah the one, Allah the eternal” — 112:1 has the closest meaning, but
  “say / Allah / one” are stop words, so only “eternal” counts, which 112:1 lacks (it is in 112:2), and 112:1 falls to 99.

## Test 2 (2026-12-21): 600 āyāt + 100 made-up claims

Set: `review/quran-search-set-700.json`. 600 random āyāt (seed 600, English ≥ 60 chars, none from the first set), each searched
with a short paraphrase written from Saheeh International's English (400 English, 100 Urdu script, 100 Roman Urdu), plus 100 claims
that are NOT in the Qurʾān (well-known hadith or sayings wrongly said to be Qurʾān, and everyday sentences; 60 EN, 20 UR, 20 RU).
Index `20261221b`, kww 0.1.

| | n | first | top 3 | top 10 | top 20 |
|---|---|---|---|---|---|
| English | 400 | 345 | 380 | 393 | 396 |
| Urdu | 100 | 92 | 98 | 100 | 100 |
| Roman Urdu | 100 | 87 | 96 | 98 | 99 |
| All | 600 | 524 (87 %) | 574 (96 %) | 591 (98.5 %) | 595 |

- Counting the āyah before/after as a hit: 526 / 576 / 593.
- 12 of the 76 misses lose only to an āyah with (almost) the same Arabic (e.g. 26:164 = 26:127, 37:119 = 37:108, 2:47 = 2:122,
  18:72 = 18:75): first-or-same-text = 536 (89 %). Most other misses are stories told in several sūrahs (Mūsā and the magicians,
  Ibrāhīm and the idols, Lūṭ's wife).
- 5 not in the top 20 (4:37, 4:91, 30:5, 83:32, 84:23): short paraphrases of common phrases.
- Caveat: the paraphrases were written from the same English translation that is in the index, so English is easier than real use.

🎯 of the top result:

| | ≥75 very close | 50–74 close | 25–49 related | <25 far |
|---|---|---|---|---|
| Real searches (right āyah first, 524) | 336 | 96 | 75 | 17 |
| Made-up claims (100) | 7 | 11 | 30 | 52 |

A made-up claim can still score high when a real āyah is on the same subject: “marriage is half of the religion” → 4:25 (99),
“God helps those who help themselves” → 21:43 (99), “جمعہ کا دن سب سے بہتر دن ہے” → 62:9 (99), “safai nisf imaan hai” → 4:135 (90).
So 🎯 says the topic is near, never that the Qurʾān says it; the page already tells the reader to read the āyah before quoting it.

### Built in (index 20261221c)

- **Same words = one card:** `same.bin` (scripts/make_quran_emb.py `write_same`: 60 nearest by the Arabic vector, kept when the
  Arabic without marks has difflib ratio ≥ 0.85; 1,139 pairs) groups āyāt in the worker like the hadith “also in” groups; the
  card lists the others (`qssAlso`). In the app on the 600 set: first 524 → **536**, top 3 574 → 578, top 10 591 (an āyah counts
  as found when it is the card or listed on it). 0.80 gave 537 but more loose groups; 0.90 gave 534.
- **Stricter 🎯 for āyāt** (`QSS_PM = [0.03, 0.04]`, hadith keeps [0, 0.05]); changes only the number shown, not the order.
  Swept on this set (so it may look a little better here than in real use):

| 🎯 ≥ 75 / ≥ 50 / ≥ 25 | Real, right āyah first (536) | Made-up (100) |
|---|---|---|
| old scale | 345 / 442 / 518 | 7 / 18 / 48 |
| new scale | 325 / 429 / 510 | 1 / 7 / 27 |

  The one made-up claim still ≥ 75: “marriage is half of the religion” → 4:25 (shares “marry” and “half”, and the meaning is near).

## Typed Arabic (2026-12-21, index 20261221d)

Owner's report: “الرَّحْمٰنِ الرَّحِيمِ” (all of 1:3) came 3rd at 🎯 47 %. Causes: the score is by meaning only and those two words
are also in 1:1, 27:30, 41:2, 2:163; the 📜 word-for-word check needed 3 words; and the Arabic vectors were built from the Uthmani
text with ٱ (alif waṣla) while a keyboard types ا.

- **ar.txt** (`write_artxt`): each āyah's Arabic skeleton (marks and every alif form dropped, ى ئ ی → ي, ؤ → و, ة ہ ۃ → ه, ک → ك, hamza
  dropped; `skel()` = the worker's `arSkel()`). A search equal to an āyah's skeleton = **Exact āyah** (first, 🎯 100 %); an āyah that holds
  it word for word (2 words or more) comes next (🎯 ≥ 90, “📜 Your Arabic is in it word for word”). Not for Urdu (letters Arabic never
  uses: ٹ ڈ ڑ ں ھ ے گ پ چ ژ): 0 of the 20 made-up Urdu claims got a match.
- **ar.bin** re-embedded with ٱ → ا. Arabic vector alone, 300 typed Arabic searches (4–8 words of a random āyah, marks off, ٱ → ا;
  114 with one word left out): first 101 → **128**, top 3 117 → 154, top 10 138 → 177.

In the app (test set `review/quran-search-set-ar300.json`):

| | first | top 3 | top 10 |
|---|---|---|---|
| 300 typed Arabic, before (9.0.0) | 280 | 296 | 298 |
| after | **286** | 296 | 298 |
| 600 meaning searches (EN / UR / Roman Urdu), before | 536 | 578 | 591 |
| after | **539** | 578 | 591 |

The 9 Arabic searches still not first are phrases found in several āyāt (e.g. “فينبئكم بما كنتم تعملون”), all in the top 13.
Made-up claims at 🎯 ≥ 75: 2 of 100 (was 1; “the first thing created was the pen” → 41:21 at 75).
