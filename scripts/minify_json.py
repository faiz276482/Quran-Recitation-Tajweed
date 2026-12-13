#!/usr/bin/env python3
"""Build step: squeeze the readable JSON of the source tree into compact JSON inside site/ (same data, fewer bytes).
Handles the constants/script blocks listed in format_src_json.py plus the extra data files copied from static/."""
import glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from jsonfmt import compact
from format_src_json import CONSTS, SCRIPTS

ROOT = os.path.join(os.path.dirname(__file__), "..")
dec = json.JSONDecoder()

def squeeze(path):
    s = open(path, encoding="utf-8").read()
    n = 0
    for name in CONSTS:
        for m in list(re.finditer(r'(?m)^[ \t]*const ' + name + r'=', s))[::-1]:
            old, end = dec.raw_decode(s, m.end())
            new = compact(old)
            assert json.loads(new) == old, name
            s = s[:m.end()] + new + s[end:]; n += 1
    for sid in SCRIPTS:
        for m in list(re.finditer(r'<script type="application/json" id="%s">' % sid, s))[::-1]:
            old, end = dec.raw_decode(s, m.end())
            new = compact(old)
            assert json.loads(new) == old, sid
            s = s[:m.end()] + new + s[end:]; n += 1
    open(path, "w", encoding="utf-8").write(s)
    return n

def main():
    total = 0
    for f in ("index.html", os.path.join("js", "app.js")):
        p = os.path.join(ROOT, "site", f)
        if os.path.exists(p):
            total += squeeze(p)
    files = 0
    for p in glob.glob(os.path.join(ROOT, "site", "data", "hadith-extra", "*.json")) + glob.glob(os.path.join(ROOT, "site", "data", "hadith-ai-ur", "*.json")) + glob.glob(os.path.join(ROOT, "site", "data", "hadith-ar", "*.json")):
        old = json.load(open(p, encoding="utf-8"))
        open(p, "w", encoding="utf-8").write(compact(old)); files += 1
    print("minified", total, "blocks and", files, "data files")

if __name__ == "__main__":
    main()
