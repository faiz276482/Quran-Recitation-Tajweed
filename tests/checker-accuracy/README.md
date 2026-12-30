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

### 2026-12-30 (v15.3.1), Strict, Standard

| | Before | Now |
|---|---|---|
| Learners: mistakes found / right words marked wrong / same verdict as people | 57.2 % / 13.6 % / 83.1 % | 66.2 % / 13.8 % / 83.9 % |
| al-ʿAfāsī / al-Ḥuṣarī / al-Qaḥṭānī: words right | 97.5 / 98.0 / 87.8 % | 97.5 / 98.0 / 88.1 % |
| Planted mistakes marked on the exact word | 85 of 88 | 85 of 88 |
| Readers judged right: words red or amber | 52.7 % | 53.7 % |

Learners: 14 clear nūns that passed are now marked (all real), 3 missing qalqalahs too (real by `people`, counted as false alarms by `right`), one slightly short ghunnah now passes. Strict off was not run again.

## Rule by rule, `qdat` learners, 2026-12-30 (Standard, one pass; Python copy of the pipeline, not the browser)

| What people heard | Marked before | Marked after |
|---|---|---|
| No qalqalah on the last ب (58) | 0 | 46 (Strict off 44) |
| Qalqalah there (100) | 0 | 0 |
| Clear nūn in أنت (47) | 17 | 43 (Strict off 41) |
| Clear nūn held with a nasal sound (46) | 2 | 2 (the model hears ikhfāʾ) |
| Ikhfāʾ right (65) | 0 | 0 |
| Ghunnah of إنّك left out (28) / a little short (12) / right (118) | 27 / 3 / 1 | 27 / 1 / 1 |

Words of the three qaris marked wrong: 7, 3, 45 before and after (Strict). `right` in `set.json` does NOT count a missing qalqalah on the last word, so the words now marked for it (rightly, per `people`) lower “same verdict as people”: judge it by `people`.

## Credits

`clips/` are unchanged copies (only packed as FLAC, new file names, no personal details) from:
[QDAT bench](https://huggingface.co/datasets/obadx/qdat_bench) (obadx, Apache-2.0) and
[Quranic Audio Dataset](https://huggingface.co/datasets/RetaSy/quranic_audio_dataset) (its authors, 2024, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
