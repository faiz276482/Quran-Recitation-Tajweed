#!/usr/bin/env python3
"""Write static/data/hadith-extra/bukhari.json.

hadith-api's per-chapter ("sections") files leave out hadith that carry no book/hadith reference
(reference book 0 / hadith 0): 311 in al-Bukhari (e.g. 299, 300).  They exist in the full editions,
so we copy them here, unchanged, by program (Arabic, English, Urdu) and the app slots them into the
chapter whose number range contains them.  Run it again only if hadith-api changes.
Books: al-Bukhari (306 with text + 5 empty), an-Nasa'i (82, empty in the dataset but graded) and Muwatta (18, empty but graded).
Usage: python3 scripts/make_hadith_extra.py [dir with ara-/eng-/urd-<book>.json files, else downloaded]
"""
import json, os, sys, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
from jsonfmt import pretty
BASE = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/%s-%s.json"
def load(src, lang, book):
    f = os.path.join(src, f"{lang}-{book}.json") if src else None
    if f and os.path.exists(f):
        return json.load(open(f, encoding="utf-8"))["hadiths"]
    return json.load(urllib.request.urlopen(BASE % (lang, book), timeout=300))["hadiths"]
BOOKS = ["bukhari", "nasai", "malik"]
def one(src, book):
    ara, eng, urd = (load(src, l, book) for l in ("ara", "eng", "urd"))
    e = {h["hadithnumber"]: h for h in eng}; u = {h["hadithnumber"]: h for h in urd}
    out = {"ar": [], "en": [], "ur": []}
    for h in ara:
        if (h.get("reference") or {}).get("book") != 0:
            continue
        n = h["hadithnumber"]
        out["ar"].append({"hadithnumber": n, "arabicnumber": h.get("arabicnumber"), "text": h["text"], "grades": h.get("grades") or []})
        if n in e: out["en"].append({"hadithnumber": n, "arabicnumber": e[n].get("arabicnumber"), "text": e[n]["text"], "grades": e[n].get("grades") or []})
        if n in u: out["ur"].append({"hadithnumber": n, "arabicnumber": u[n].get("arabicnumber"), "text": u[n]["text"], "grades": u[n].get("grades") or []})
    dest = os.path.join(os.path.dirname(__file__), "..", "static", "data", "hadith-extra", f"{book}.json")
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest, "w", encoding="utf-8").write(pretty(out) + "\n")   # readable here; scripts/minify_json.py compacts it in site/
    print(book, {k: len(v) for k, v in out.items()}, os.path.getsize(dest), "bytes")
def main(src=None):
    for b in BOOKS:
        one(src, b)
if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else None)
