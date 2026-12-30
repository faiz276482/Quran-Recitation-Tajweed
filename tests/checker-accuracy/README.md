# How good is the recitation checker? (special test)

Real recordings through the app's own checker. **Never part of the regression suite and never run by itself** (owner, 2026-12-27): it needs internet, about 80 MB and about 10 minutes.
When the checker itself is changed (`src/workers/`, its model, how a recording is prepared or sent), **offer** it to the owner and run it when he says yes.
Every result is kept as it comes (`~/.cache/checker-accuracy/runs/`), so `--save` after a run takes seconds and a stopped run goes on (owner, 2026-12-30); `--fresh` listens to everything again.

```sh
sh scripts/build.sh && python3 tests/checker-accuracy/run.py     # compare with expected.json and print the accuracy
```
Other ways to run it (some sets, Strict off, High, an older commit, `--save`): the top of `run.py`. `--save` only after the owner has accepted the new results.

## What is in it (`set.json`, 495 recordings)

| Set | What | Where the sound is |
|---|---|---|
| `qari-alafasy`, `qari-husary`, `qari-qahtani` | the same 36 āyāt by three qaris; the model never heard al-Qaḥṭānī in training | EveryAyah.com, downloaded when the test runs and compared by fingerprint (sha256). Not kept here: nobody gave leave to publish them again |
| `qdat` | 159 learners, the end of 5:109; people wrote down what each one said (`people`), `right` = the verdict on each word from that | `clips/` |
| `readers-correct`, `readers-in_correct` | 70 + 70 ordinary readers whose recording people judged right / not right as a whole | `clips/` |
| `drop`, `swap` | planted mistakes: in a qari's āyah one word is cut out, or replaced by another word of his | made from the qari files at the run (`cut`, `by_cut` = samples) |

`expected.json` = for each word 1 right, 2 unsure, 0 wrong, and the sounds the checker heard (Strict, Standard, two passes; `qdat` is judged the way “Practise this word” does it, in one pass).

## Results, 2026-12-27 (v15.0.0; the version before PR 49 gives the same, sound for sound)

| | Strict | Strict off |
|---|---|---|
| al-ʿAfāsī / al-Ḥuṣarī / al-Qaḥṭānī: words right | 97.5 % / 98.0 % / 87.8 % (High: 89.0 % for al-Qaḥṭānī) | – |
| Planted mistakes marked on the exact word | 85 of 88 (2 beside it, 1 missed) | – |
| Learners: same verdict as people | 83 % | 86 % |
| … their mistakes found / right words marked wrong | 57 % / 14 % | 51 % / 10 % |
| Readers judged right: words marked wrong | 51 % | 37 % |

People's whole-recording “right” lets small tajweed slips pass, so the last row is not all false alarms.

### 2026-12-30, Strict, Standard: v15.3.0 → qalqalah, ikhfāʾ → long madds and stops (v15.4.0)

| | 15.3.0 | step 1 | 15.4.0 |
|---|---|---|---|
| Learners, by the rules the app teaches: mistakes found | 56.4 % | 63.2 % | **76.1 %** |
| … right words marked wrong | 10.0 % | 10.0 % | 10.2 % |
| … same verdict | 83.8 % | 85.1 % | **87.3 %** |
| Learners, by `right` in set.json: found / wrongly marked / same verdict | 57.2 / 13.6 / 83.1 % | 66.2 / 13.8 / 83.9 % | 66.2 / 16.7 / 81.4 % |
| al-ʿAfāsī / al-Ḥuṣarī / al-Qaḥṭānī: words right | 97.5 / 98.0 / 87.8 % | 97.5 / 98.0 / 88.1 % | 98.1 / 98.5 / 88.7 % |
| Planted mistakes marked on the exact word | 85 of 88 | 85 of 88 | 86 of 88 |
| Readers judged right as a whole: words right | 134 of 283 | 131 | 126 |

`right` counts a munfaṣil held 2 and a missing qalqalah as right; the app teaches 4–5 counts and the bounce, so “by the rules the app teaches” turns those two into mistakes (from `people`). Strict off and High were not run.

Rule by rule (what people heard → marked now): munfaṣil held 2 or less 34 of 39 (held 4 or more: 0 of 102) · ghunnah left out 27 of 28 (right: 1 of 118) · clear nūn for ikhfāʾ 43 of 47 (right: 0 of 65) · no qalqalah 48 of 58 (right: 0 of 100). A clear nūn held with a nasal sound (46) is still heard as ikhfāʾ. Every learner reads 5:109, so muttaṣil, lāzim, iqlāb and idghām are tested only on qaris (nothing marked wrongly) and on made-up sounds.

The whole Qurʾān with made-up sounds (one-time study): all 6,236 āyāt read right = nothing marked; the usual mistake of each rule, up to 1,400 places each = all marked; 2,200 right stops at a stop sign = nothing marked (before: about 1 in 10).

## Credits

`clips/` are unchanged copies (only packed as FLAC, new file names, no personal details) from:
[QDAT bench](https://huggingface.co/datasets/obadx/qdat_bench) (obadx, Apache-2.0) and
[Quranic Audio Dataset](https://huggingface.co/datasets/RetaSy/quranic_audio_dataset) (its authors, 2024, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
