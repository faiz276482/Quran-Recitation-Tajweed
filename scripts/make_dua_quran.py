#!/usr/bin/env python3
"""site/data/dua-quran.json = the text of the āyāt that stand as duʿāʾ (DQ in src/js/dua), for the duʿāʾ search only:
{"sūrah": {"āyah": [Arabic, English, Urdu, transliteration]}}. Copied by program from site/data/surahs/N.json (run by build.sh after split.py)."""
import glob, json, os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
out = {}
for p in glob.glob(R + "/src/js/**/*.js", recursive=True):
    for m in re.finditer(r'(?:"q"|\bq): ?(\[\[\d[\d, \[\]]*\]\])', open(p, encoding="utf8").read()):
        for s, *r in json.loads(m[1]):
            d = json.load(open(f"{R}/site/data/surahs/{s}.json", encoding="utf8"))
            a, b = (r + r)[:2] if r else (1, len(d["texts"]))
            for i in range(a, b + 1):
                out.setdefault(s, {})[i] = [d["texts"][i-1]["ar"], d["en"][i-1], d["ur"][i-1], d["engtr"][i-1]]
assert len(out) > 35
json.dump({s: dict(sorted(v.items())) for s, v in sorted(out.items())}, open(R + "/site/data/dua-quran.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
