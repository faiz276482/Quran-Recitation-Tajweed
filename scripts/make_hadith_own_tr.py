#!/usr/bin/env python3
"""AI-written English and Urdu of a book in static/data/hadith-lib (first: al-Adab al-Mufrad): <book>-tr.json = {"<number>": [english, urdu, translator's note]}.
Written from this app's Arabic alone by AI; a second AI pass read every entry against the Arabic and its corrections replaced the first text (2026-12-29).
The English leaves out the chain of narrators, the Urdu keeps it. Numbers a scholar should look at: review/adab-ai-translation.md.
Input: text files of "#number", "E: …", "U: …", "N: …" lines.  Usage: python3 scripts/make_hadith_own_tr.py adab batch1.txt batch2.txt …"""
import json, os, sys

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "static", "data", "hadith-lib")
book, R = sys.argv[1], {}
for f in sys.argv[2:]:
    n = None
    for l in open(f, encoding="utf-8"):
        l = l.rstrip("\n")
        if l.startswith("#"):
            n = l[1:].strip()
            assert n not in R, ("twice", n)
            R[n] = ["", "", ""]
        elif l:
            R[n]["EUN".index(l[0])] = l[2:].strip()
want = ["%g" % h[0] for h in json.load(open(os.path.join(D, book + ".json"), encoding="utf-8"))["h"]]
assert sorted(want) == sorted(R) and all(R[n][0] and R[n][1] for n in want), set(want) ^ set(R)
json.dump({n: R[n] if R[n][2] else R[n][:2] for n in want}, open(os.path.join(D, book + "-tr.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(book, len(want), "with a note:", sum(1 for n in want if R[n][2]))
