#!/usr/bin/env python3
"""The app's source, joined: src/index.html with every {{include path}} replaced by the file src/<path>.
The parts are plain pieces of ONE page, not ES modules: they share one scope and run in the order index.html lists them.
Other scripts call read(); `python3 scripts/source.py OUT.html` writes the joined page (handy for searching or comparing)."""
import os, re, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
TMP = os.path.join(tempfile.gettempdir(), "tajweed-build"); os.makedirs(TMP, exist_ok=True)   # scratch folder of the build
INC = re.compile(r"\{\{include ([\w./-]+)\}\}")

def _file(rel):
    with open(os.path.join(SRC, rel), encoding="utf-8") as f:
        return f.read()

def parts():
    """paths of the included files, in page order"""
    return INC.findall(_file("index.html"))

def read():
    P = parts()
    have = {os.path.relpath(os.path.join(d, f), SRC).replace(os.sep, "/") for d, _, fs in os.walk(SRC) for f in fs if not f.startswith(".")} - {"index.html"}
    twice = sorted({p for p in P if P.count(p) > 1 and not p.startswith("html/")})   # html/ = pieces of markup shared by several pages
    assert not twice, "included twice: %s" % twice
    assert have == set(P), "in src/ but not included in index.html, or the reverse: %s" % sorted(have ^ set(P))
    def one(m):
        t = _file(m[1])
        assert t.endswith("\n"), m[1] + " must end with a newline"
        assert not INC.search(t), m[1] + ": includes do not nest"
        return t[:-1]   # the newline after the marker belongs to index.html
    return INC.sub(one, _file("index.html"))

if __name__ == "__main__":
    with open(sys.argv[1], "w", encoding="utf-8") as f:
        f.write(read())
