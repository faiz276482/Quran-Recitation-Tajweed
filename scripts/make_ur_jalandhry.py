#!/usr/bin/env python3
"""static/data/ur-jalandhry/<surah>.json = Fateh Muhammad Jalandhry's Urdu translation, one list of āyāt per sūrah.

The app's Urdu translation is Muhammad Junagarhi's (TR.ur, built in). Jalandhry's is an OPTION (Settings → Urdu translation),
loaded per sūrah when chosen, because the Urdu translation recording (Shamshad Ali Khan) reads Jalandhry's wording.
Source: Tanzil's text via fawazahmed0/quran-api (editions/urd-fatehmuhammadja.json). Letters stored as Arabic presentation
forms are converted to the standard letters (NFKC on those code points only); the wording is unchanged.

Usage: python3 scripts/make_ur_jalandhry.py <urd-fatehmuhammadja.json>
  (https://raw.githubusercontent.com/fawazahmed0/quran-api/1/editions/urd-fatehmuhammadja.json)
"""
import json, os, sys, unicodedata
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "static", "data", "ur-jalandhry")


def fix(t):
    return "".join(unicodedata.normalize("NFKC", ch) if (0xFB50 <= ord(ch) <= 0xFDFF or 0xFE70 <= ord(ch) <= 0xFEFF) and ch not in "\ufd3e\ufd3f" else ch for ch in t).strip()


q = json.load(open(sys.argv[1], encoding="utf-8"))["quran"]
S = {}
for x in q: S.setdefault(x["chapter"], []).append(fix(x["text"]))
assert len(S) == 114 and sum(map(len, S.values())) == 6236
os.makedirs(OUT, exist_ok=True)
for s, v in S.items():
    json.dump(v, open(os.path.join(OUT, f"{s}.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("wrote", len(S), "files to", OUT)
