#!/usr/bin/env python3
"""Rewrite the hand-maintained JSON blocks of src/index.html in readable form (idempotent).
The build (scripts/minify_json.py) compacts them again in site/.  The big generated Quran data (SEGS, IPK,
TZ, TR, ...) is left alone: it is machine output, not something anyone reads or edits."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from jsonfmt import pretty

SRC = os.path.join(os.path.dirname(__file__), "..", "src", "index.html")
CONSTS = ["PIL", "PRAYERS", "RAMADAN", "SHIRK", "BIDAH", "HAJJ", "HBOOKS", "MUSLIM_MAP", "QM", "HB_ENFIX"]
SCRIPTS = ["nz-adhkar", "surahs"]
dec = json.JSONDecoder()

def main():
    s = open(SRC, encoding="utf-8").read()
    for name in CONSTS:
        ms = list(re.finditer(r'(?m)^[ \t]*const ' + name + r'=', s))
        assert len(ms) == 1, name
        m = ms[0]
        if name == "HB_ENFIX" and s[m.end():m.end() + 6] == "{malik":
            # first run: JS-style keys -> real JSON keys
            j = s.index("};\n", m.end())
            body = s[m.end() + len("{malik:"):j]
            mk, bk = body.split(",bukhari:", 1)
            old, end = {"malik": json.loads(mk), "bukhari": json.loads(bk)}, j + 1
        else:
            old, end = dec.raw_decode(s, m.end())
        new = pretty(old)
        assert json.loads(new) == old, name
        s = s[:m.end()] + new + s[end:]
    for sid in SCRIPTS:
        m = re.search(r'<script type="application/json" id="%s">' % sid, s)
        old, end = dec.raw_decode(s, m.end())
        new = pretty(old)
        assert json.loads(new) == old, sid
        s = s[:m.end()] + new + s[end:]
    open(SRC, "w", encoding="utf-8").write(s)
    print("formatted", len(CONSTS), "constants and", len(SCRIPTS), "script blocks")

if __name__ == "__main__":
    main()
