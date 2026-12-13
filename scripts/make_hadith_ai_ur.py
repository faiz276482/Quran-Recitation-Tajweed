#!/usr/bin/env python3
"""Merge AI-written Urdu translations into static/data/hadith-ai-ur/<book>.json = {"<hadith number>": [urdu, translator's note]}.

Inputs are the translators' output files (list of {id: "<book>-<number>", ur, unsure}) and optional critic files
(list of {id, fixed_ur}) whose corrected Urdu replaces the original.  Usage:
  python3 scripts/make_hadith_ai_ur.py out1.json out2.json ... [--fix critA.json critB.json ...]
Only hadith whose Urdu is missing in hadith-api are translated; the Urdu is written from the Arabic alone (see the Sources page)."""
import json, os, sys
from collections import defaultdict

def main(argv):
    outs, fixes = [], []
    cur = outs
    for a in argv:
        if a == "--fix":
            cur = fixes
        else:
            cur.append(a)
    rows = {}
    for f in outs:
        for r in json.load(open(f, encoding="utf-8")):
            rows[r["id"]] = [r["ur"].strip(), (r.get("unsure") or "").strip()]
    for f in fixes:
        for r in json.load(open(f, encoding="utf-8")):
            assert r["id"] in rows, r["id"]
            if r.get("fixed_ur"):
                rows[r["id"]][0] = r["fixed_ur"].strip()
    books = defaultdict(dict)
    for i, v in rows.items():
        b, n = i.split("-", 1)
        books[b][n] = v
    d = os.path.join(os.path.dirname(__file__), "..", "static", "data", "hadith-ai-ur")
    os.makedirs(d, exist_ok=True)
    sys.path.insert(0, os.path.dirname(__file__))
    from jsonfmt import pretty
    for b, m in books.items():
        m = dict(sorted(m.items(), key=lambda kv: float(kv[0])))
        open(os.path.join(d, b + ".json"), "w", encoding="utf-8").write(pretty(m) + "\n")
        print(b, len(m))

if __name__ == "__main__":
    main(sys.argv[1:])
