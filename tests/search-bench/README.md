# Search bench (internal, never in `site/`)

Runs the app's real search worker and page code in Node on the saved searches, so a change to the order, the score or Roman Urdu
can be measured before it ships. About 4 minutes the first time (the meaning of each search is then kept in `$BENCH/emb.json`).

`BENCH` = a scratch folder outside the repo with `npm i onnxruntime-web`, `model/model.onnx` + `model/tokenizer.json` (the revision
named in `src/workers/hadith-search-worker.js`) and `ed/<ara|eng|urd>-<book>.json` (hadith-api editions).

    cd tests/search-bench
    python3 sets.py; python3 quote.py; python3 typo.py          # sets.json (1,511 + Roman Urdu + made-up), quote.json, ru.json
    SETS=sets.json node run.mjs <repo> out.json [strict]        # strict = both options ticked
    node final.mjs <repo> out.json                              # first / top 3 / top 10, with the page's own order rule
    node gold.mjs <repo>                                        # everyday Roman Urdu words
    node quran.mjs <repo>                                       # the Roman Urdu searches of the Qurʾān search

The hadith order is `src/workers/hadith-search-order.js` (`lib.mjs` puts it behind the worker, as the page does). Its test searches with their results:
`review/hadith-search-results-order.json`.

`reported.json` = searches the owner reported, with the hadith that was meant. Add every new report there; `sets.py` puts them in
the same run as the 1,511, in their own row (“RU reported”), so the old numbers stay comparable.

Run it on the version before and the version after, and compare.
