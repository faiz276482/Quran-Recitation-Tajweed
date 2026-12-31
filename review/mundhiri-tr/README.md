# at-Targhīb wa-t-Tarhīb: AI translation in progress

Batches `NNN.txt` of `#number`, `E:`, `U:`, `N:` lines, written by AI from the Arabic in `static/data/hadith-lib/mundhiri.json` only (never from al-Albānī's text or a
published translation). `python3 scripts/make_hadith_own_tr.py mundhiri review/mundhiri-tr/*.txt --part` puts them into the app's file.
Next batch: `python3 review/mundhiri-tr/next.py [words]` prints the Arabic of the first hadith without a translation.

Rules: keep the Companion's name; no word that is not in the Arabic (a needed one in brackets); an unclear or ambiguous word gets an `N:` note;
**the Urdu is literal (owner, 2026-12-30)**: what the Arabic says, not its explanation (وجه الله = اللہ کا چہرہ, never اللہ کی رضا); an explanation goes in brackets or in `N:`;
Quran words are translated as part of the text; after every mention of the Prophet (نبی) comes `ﷺ` in both languages, also in added brackets and where the Arabic has none
(owner, 2026-12-30); the app shows it as "(peace and blessings be upon him)" in English and ﷺ in Urdu. The same after his name Muhammad / محمد, also in testimonies,
blessings and oaths. Not after "O Prophet" / "O Muhammad", not for other prophets or angels (they get "peace be upon him" / علیہ السلام, also where the Arabic prints ﷺ), not inside a Quran verse, and "Prophet" not in the exact words of a duʿāʾ.
Then a second pass reads every entry against the Arabic: `second-pass.md` lists what was read and changed.
