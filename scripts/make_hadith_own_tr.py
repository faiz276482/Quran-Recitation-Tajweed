#!/usr/bin/env python3
"""AI-written English and Urdu of a book in static/data/hadith-lib (first: al-Adab al-Mufrad): <book>-tr.json = {"<number>": [english, urdu, translator's note]}.
Written from this app's Arabic alone by AI; a second AI pass read every entry against the Arabic and its corrections replaced the first text (2026-12-29).
The English leaves out the chain of narrators, the Urdu keeps it. Numbers a scholar should look at: review/adab-ai-translation.md.
Input: text files of "#number", "E: …", "U: …", "N: …" lines.  Usage: python3 scripts/make_hadith_own_tr.py adab batch1.txt batch2.txt …
--part: a book that is not finished yet (at-Targhīb wa-t-Tarhīb: review/mundhiri-tr/*.txt); what is missing is only counted."""
import json, os, sys

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "static", "data", "hadith-lib")
def long(t, ur):
    """short signs of the batch files written out: ﷺ, and ~h ~e ~t ~p = may Allah be pleased with him / her / them both / them"""
    for k, e, u in (("ﷺ", "(may Allah bless him and grant him peace)", "صلی اللہ علیہ وسلم"), ("~h", "(may Allah be pleased with him)", "رضی اللہ عنہ"), ("~e", "(may Allah be pleased with her)", "رضی اللہ عنہا"),
                    ("~t", "(may Allah be pleased with them both)", "رضی اللہ عنہما"), ("~p", "(may Allah be pleased with them)", "رضی اللہ عنہم")): t = t.replace(k, u if ur else e)
    assert "~" not in t, t
    return t


part = "--part" in sys.argv; sys.argv = [x for x in sys.argv if x != "--part"]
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
            R[n]["EUN".index(l[0])] = long(l[2:].strip(), l[0] == "U")
want = ["%g" % h[0] for h in json.load(open(os.path.join(D, book + ".json"), encoding="utf-8"))["h"]]
assert set(R) <= set(want) and all(R[n][0] and R[n][1] for n in R) and (part or len(R) == len(want)), set(R) - set(want)
if part: print("to do:", len(want) - len(R)); want = [n for n in want if n in R]
json.dump({n: R[n] if R[n][2] else R[n][:2] for n in want}, open(os.path.join(D, book + "-tr.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(book, len(want), "with a note:", sum(1 for n in want if R[n][2]))
