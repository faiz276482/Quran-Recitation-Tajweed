# al-Adab al-Mufrad: the AI translation (2026-12-29)

English and Urdu of all 1,343 reports were written by AI from the Arabic in `static/data/hadith-lib/adab.json` (no vowel marks there), and read a second time by AI against the Arabic: 157 entries were corrected. For 8 hadith the meaning was compared with the English on tohed.com: the same. No scholar has read it.

Please look at these first. The two readings found the Arabic unclear, or it can be read in two ways (most cards say so in the translator's note):

40, 46, 69, 75, 88, 93, 120, 125, 139, 142, 156, 166, 173, 211, 234, 240, 267, 283, 299, 305, 309, 327, 343, 354, 359, 369, 396, 397, 405, 407, 413, 414, 437, 438, 446, 478, 491, 496, 501, 528, 533, 546, 560, 561, 572, 583, 590, 606, 641, 642, 645, 647, 652, 662, 695, 699, 764, 768, 781, 788, 826, 829, 877, 902, 904, 909, 915, 918, 941, 953, 954, 958, 963, 964, 970, 978, 980, 984, 1022, 1024, 1026, 1029, 1039, 1070, 1084, 1109, 1118, 1126, 1133, 1135, 1136, 1137, 1163, 1170, 1184, 1192, 1238, 1244, 1253, 1259, 1267, 1275

- 2: this text has Abdullah ibn ʿUmar; other books usually give the report from Abdullah ibn ʿAmr. Kept as it stands.
- 635: the numbers in the report add up to 97, not 100, in this text.
- The spelling of three narrators' names was chosen by the AI and not looked up: 283 (Rubayyiʿa), 904 (Asīd), 1060 (Nudhayr).

## Compared with a published English translation (2027-01-01)

Owner's wish: the English translation of the whole book that stands on kalamullah.com (PDF, 176 pages, same numbers) as a reference. It was used to find mistakes only: nothing of its
wording is in the app, and the PDF is not in this repo. Every difference in meaning was settled from the Arabic.

- **Compared:** 1,235 numbers. **Not compared:** 496-508, 716-745, 944 and 945 (the PDF says itself that pages are missing), 263, 477, 585 and 586, 37 numbers where it only says "same as …",
  262 (another report stands there), 348 (it gives 348.2) and 270.2.
- **Corrected in our text, 13:** English and Urdu 99, 360, 513, 572, 583; English 248, 269, 1182; Urdu 144, 695, 862, 958, 1163. The worst was 695 in Urdu, where an extra "not" turned the sense round.
- **Translator's note added or widened, 26:** 32, 40, 92, 94, 163, 183, 218, 341, 364, 402, 490, 512, 572, 583, 652, 747, 785, 906, 953, 958, 967, 1020, 1021, 1101, 1238, 1270.
- **The Arabic supports ours:** in 233 places the book is freer, follows another wording or is mistaken.
- **Please decide, a scholar:** 546 (the last words: "the one who loved him for it" or "the one whom he loved for Him"), 1163 ("a cloth was between his skin and the couch" or "there was no cloth between them").
  Our text was left as it is; the cards name both readings.

### The hadith that could not be compared

Owner's wish: the scholars' page shows the corrected text, and of the hadith not compared the doubtful ones go there as questions. 88 cards (87 numbers, one of them in two
parts) had no question yet. Each was read again, Urdu and English beside the Arabic: nothing was plainly wrong, 80 are clear, 8 are doubtful and are now questions C106-C113:
477, 501.2, 504, 646, 718, 722, 731, 732 (not in the list above, which `make_pdf.py` numbers from). Judged clear although the card names a second reading: 719 (at-Tirmidhī 2252 has the
name Ubayy), 720 (same words in 906, compared), 945 (the King, as in al-Bukhārī 3043), 169 (same words in 168, compared), 226 (same words in 220, compared).

The search index (`20261231d`) was not made again: these are a few words in 13 hadith, and a new index makes every phone download it again. They go in with the next one.
