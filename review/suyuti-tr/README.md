# al-Jāmiʿ aṣ-Ṣaghīr with its additions: AI translation (all 106 batches written and read a second time beside the Arabic; points left for a scholar: second-pass.md)

Batches `NNN.txt` of `#number`, `E:`, `U:`, `N:` lines (one line each, `N:` only when needed), written by AI from the Arabic in
`static/data/hadith-lib/suyuti.json` only: never from al-Albānī's text, never from a published translation.
`python3 review/suyuti-tr/tool.py list | ar NNN | show NNN | check NNN`; `sh review/suyuti-tr/push.sh "message"` puts the batches into the app, builds, commits, pushes to PR #57's branch.

## Rules

1. **Literal** (owner, 2026-12-30), above all the Urdu: what the Arabic says, not its explanation (وجه الله = اللہ کا چہرہ, never اللہ کی رضا). A word that is not in the
   Arabic but is needed stands in (brackets). An explanation goes into `N:`.
2. **The text first, then the narrator** from the source line: `E: “…” From Anas ~h.` / `U: “…” انس ~h سے روایت ہے۔` Leave out the letters of the books; the app explains them.
   Several narrators: all of them. A Successor (مرسلا): `From al-Hasan, without naming a Companion (mursal).` / `حسن سے مرسل روایت ہے۔` No narrator in the source line: none.
   What as-Suyūṭī adds there about the wording (“and he added …”) is translated too. Descriptions (chapter كان, “He used to …”) stand without quotation marks: `He ﷺ used to …` / `آپ ﷺ …`.
3. Signs: `ﷺ`; after Companions `~h` him, `~e` her, `~t` both (also Ibn Umar, Ibn Abbas, Ibn Amr, Ibn az-Zubayr: father and son), `~p` them. Only for people who are certainly Companions.
   The same number of signs in both languages.
4. **ﷺ after every mention of the Prophet Muhammad**, by title or by name, in both languages, also where the Arabic has none. Not after “O Prophet” / “O Muhammad”, not in the exact words of
   a duʿāʾ or of a Quran verse. Other prophets and angels: “peace be upon him” / علیہ السلام, never ﷺ.
5. Allah's attributes as they stand (Hand, Face, laughs, descends …), nothing added, nothing explained away.
6. An unclear or ambiguous word, a likely misprint (the text is printed without vowel marks; words can be joined, e.g. لايراه), or a saying that a reader could misunderstand (killing, disbelief,
   “not of us”, women, illness): a short `N:` in plain English that says what is unclear, not a ruling. Do not guess silently and do not correct the Arabic.
7. English: plain words, names in simple letters without dots (Abu Hurairah, Aishah, Ibn Masud), curly quotes “ ” ‘ ’. No Arabic letters in `E:`, no Latin letters in `U:`; Urdu ی and ک, no vowel marks.
8. No Arabic of a hadith or verse is ever typed by hand, also not in `N:`; write a word in Latin letters there if it must be named.

Then every batch is read a second time against the Arabic by another reader; the log is `second-pass.md`.
