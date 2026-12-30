# at-Targhīb wa-t-Tarhīb: second pass (AI, every entry read against the Arabic)

Started 2026-12-30. `python3 show.py 005` prints a batch with its Arabic; `python3 fix.py corrections.txt` puts corrections in; `python3 check.py` looks for what a program can see.

## Read entry by entry

| Batch | Entries | Changed (meaning or missing words) |
|---|---|---|
| 001 | 1-39 | 1 (Urdu “seal” could be read as “dower”), 16, 30 (ﷺ missing in the English), 25 (the name Ma‘n read as the word “man”) |
| 002 | 40-71 | 59 (it is the heaven that was covered with greatness, not the angel), 61 (added word put in brackets), 70 (“Listen!” missing) |
| 003 | 72-130 | 72, 77, 112, 115 (added words put in brackets), 75, 79, 95 (note), 107 |
| 004 | 131-201 | 138, 186, 143 and 157 (Urdu wording), 152, 164, 177 (al-Mundhirī's “that is, its scent” was missing) |
| 005 | 202-259 | 204, 207, 228 (added words put in brackets); 204, 207, 226, 238 (Musa, Isa, Jibril, Dawud, Maryam, as in the other batches) |
| 006 | 260-307 | 264 (the question is put to the man in the coffin, not said about him; Urdu), 295, 296, 298, 300, 302 (literal Urdu) |
| 017 | 915-962 | 925 (brackets), 931 (the Quran informs his family, not him), 933 (Urdu: “the inner part” of the night missing), 959 (order of morning and evening), 962 (Urdu “before You” missing; note) |
| 018 | 963-998 | 963 (“and”, not “or”), 985 (note), 993 (“and please him” missing) |
| 019 | 999-1039 | 1001 (“suffice Me with four rak‘ahs”), 1006, 1010, 1013, 1022 (Urdu wording), 1025, 1026, 1031, 1033 (added word put in brackets) |
| 020 | 1040-1093 | 1040 (“that is, worn away” missing), 1044 (“led astray from Friday”), 1091, 1093 (“Listen!” missing) |
| 021 | 1094-1146 | 1098 (brackets), 1130 (“Listen!” missing), 1140 (Urdu “what”, not “who”), 1144 (note) |

**Not read yet: batches 007-016, 022-107.**

## Checked by program in all 5,772 entries

- “It is narrated” (رُوي, al-Mundhirī's sign of a weak chain) stands in English and Urdu for all 715 entries that have it. It stood wrongly in 75, 138, 186, 289, 290: corrected.
- The signs ﷺ and “may Allah be pleased with …”: the same in the Arabic, English and Urdu (corrected 16, 30, 3062; left as they are, read and found right: 356, 1796, 2437.2, 3404, 3917, 4624).
- Numbers 3, 40, 50, 60, 70, 100, 1,000: none missing or changed.
- “Listen!” (ألا) was missing in the English of 875, 1659, 2008, 3457, 3859, 3953, 4273, 4278, 4495, 4673, 4675, 5111: added.
- Names: batches 001-005 wrote Hurayrah, ad-Darda, Husayn …; the other 102 write Hurairah, al-Darda, Husain. Now one spelling everywhere (also Quraish, al-Baihaqi).
- **Literal Urdu (owner, 2026-12-30):** “the Face of Allah” is اللہ کا چہرہ everywhere, as the later batches already had it. Changed: 1, 9, 10, 32, 53, 57, 58, 59, 177, 375, 376, 414, 560, 1159, 3431, 3438. Also made literal: 8 (“for your faces”), 27 (“his eyes overcame him”), 149 (“send blessings on him”). The English of 3431 and 3438 still says “for the sake of Allah” where the Arabic has “for the Face of Allah”.
- Notes added: 1360, 1416. 3640: the same Urdu word as in 1.

## For the scholar (new)

- 95: “fighters” (غزاة) may be a misprint for “bare”; compare with another edition.
- 1001: the Arabic says “suffice Me at the beginning of the day with four rak‘ahs”; it now stands so in both languages. Does it need a note?
- 1044: “Allah led those before us astray from Friday” (أضل): is the wording right as it stands?
- 1144: the narrator: ‘Umar or Ibn ‘Umar?
