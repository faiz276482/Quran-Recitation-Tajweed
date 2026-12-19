# Archive: smart hadith search study, 2026-12-19 — NOT USED BY THE APP

Kept only in case the bigger-model idea is revisited. Nothing here is built, served or loaded: `build.sh` copies only `src/`
and `static/`, so this folder never reaches `site/` or Netlify. Do not move it into `static/`. The findings are written up in
`review/smart-hadith-search.md` (section “Bigger model study”): **e5-base gave the same accuracy as the small model the app
uses, at ~2× the download and index and ~3× the work per search, so the app keeps multilingual-e5-small.**

## What is here

| Path | What |
|---|---|
| `index-e5-base/` | the whole hadith corpus embedded with **multilingual-e5-base** (Xenova int8 ONNX; sha256 in `index.json`), same format as the app's index: `ar.bin` / `en.bin` / `ur.bin` = int8 × 768 per hadith (zero row = no text), `scale.json`, rows in the order of `ids.json` (= app index `20261219k`). Built from the corrected corpus with the same rules as `scripts/make_hadith_emb.py` (“passage: ” prefix, mean pooling, L2, marks stripped, Arabic/Urdu leading isnād cut, max 256 tokens). int8 vs float: cosine ≥ 0.9999. Took ~66 min on 2 CPUs. |
| `tests/sample500*.json` | which hadith each test search was written from (`[book, number]`, numbers as in the app index) |
| `tests/b1–b5.py`, `c1–c5.py`, `d1–d5.py` | the test searches (`Q` = 100 short descriptions in English per file, `SKIP` = chain-only/fragment; `b*.py` also hold `UR` = 50 Urdu ones). Test 1 = b (sample500.json), test 2 = c (sample500b.json), test 3 = d (sample500c.json) |
| `tests/roman.py` | 50 Roman Urdu searches (`RU`, keys = index into sample500.json) |
| `tests/fake20_modern.py`, `fake100_set1.py`, `fake100_set2.py` | claims no hadith in the app says. The 55 Urdu and Arabic-script ones used in the study (30 in set 1, 25 in set 2) are **not kept** (no hand-typed Arabic-script sayings attributed to the Prophet in the repo), so a rerun of the made-up sets will not give exactly the numbers below |
| `scripts/` | the study scripts as run: `emb_base.py` (builds the e5-base vectors), `eval_models.py` (runs every set for `small` or `base`; `KWW=0` turns the keyword part off), and the helpers it reads (`eval6.py`, `eval.py`, `evalall.py`, `final_eval.py`, `kw2.py`, `calib4.py`). They were written for a scratch folder (`/home/claude/work`) with `corpus.json` (make it with `python3 scripts/make_hadith_emb.py --corpus <hadith-api dir> corpus.json`), the model folders `model/` and `model-base/`, and the test files under `batches/`: adjust the paths before running |
| `eval_*_kw0.1.json`, `eval_*_kw0.json` | the raw results (keyword weight 0.1 as in the app, and meaning only) |

## Results (from the json files)

| | small: first / top 3 / top 10 | base: first / top 3 / top 10 |
|---|---|---|
| Test 1 (548) | 354 / 464 / 521 | 344 / 472 / 524 |
| Test 2 (473) | 287 / 391 / 439 | 290 / 381 / 441 |
| Test 3 (490) | 294 / 389 / 448 | 297 / 397 / 445 |
| Roman Urdu (50) | 29 / 42 / 48 | 31 / 42 / 47 |
| Made-up claims with a first result 🎯 ≥ 50 (20 / 100 / 100) | 0 / 25 / 41 | 2 / 23 / 40 |

Meaning only (no keyword part), top 10: tests 1–3 small 994 vs base 978; Roman Urdu small 17 vs base 26.

## If you want to try it in the app later

The query side needs the same model in the browser worker (`js-hsearch`, 768 dims instead of 384, no `token_type_ids` input),
the index files above in a new `static/data/hadith-emb/<version>/` folder together with the app's other index files
(`kw*`, `links.json`, `same.bin`, `chain.bin`, `len.bin`, `ur-words.txt`), and the 🎯 meaning scale re-tuned (it was set on
the small model). Rerun the tests above before shipping anything.
