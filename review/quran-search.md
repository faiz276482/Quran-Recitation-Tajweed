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
