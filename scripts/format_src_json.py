#!/usr/bin/env python3
"""Rewrite the hand-maintained JSON of src/ in readable form (idempotent).
The build (scripts/minify_json.py) compacts them again in site/.  The big generated Quran data (SEGS, IPK,
TZ, TR, ...) is left alone: it is machine output, not something anyone reads or edits."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from jsonfmt import pretty
import source

SRC = source.SRC
CONSTS = ["PIL", "PRAYERS", "RAMADAN", "SHIRK", "BIDAH", "HAJJ", "FAMILY", "FAITH", "SEERAH", "MEDICINE", "HBOOKS", "MUSLIM_MAP", "QM", "HB_ENFIX"]
SCRIPTS = ["nz-adhkar", "surahs"]                      # their ids in the page (used by minify_json.py)
JSON_FILES = ["data/adhkar.json", "data/surahs.json"]   # the same two in src/
dec = json.JSONDecoder()

def main():
    files = {p: open(os.path.join(SRC, p), encoding="utf-8").read() for p in source.parts() if p.endswith(".js")}
    for name in CONSTS:
        hits = [(p, m) for p, s in files.items() for m in re.finditer(r'(?m)^[ \t]*const ' + name + r'=', s)]
        assert len(hits) == 1, name
        p, m = hits[0]; s = files[p]
        old, end = dec.raw_decode(s, m.end())
        new = pretty(old)
        assert json.loads(new) == old, name
        files[p] = s[:m.end()] + new + s[end:]
    for p in JSON_FILES:
        old = json.load(open(os.path.join(SRC, p), encoding="utf-8"))
        files[p] = pretty(old) + "\n"
        assert json.loads(files[p]) == old, p
    for p, s in files.items():
        with open(os.path.join(SRC, p), "w", encoding="utf-8") as f:
            f.write(s)
    print("formatted", len(CONSTS), "constants and", len(JSON_FILES), "JSON files")

if __name__ == "__main__":
    main()
