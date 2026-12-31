"""second pass: puts corrections into the batch files.  python3 fix.py corrections.txt
corrections.txt: "#number", then pairs of lines "- old text" / "+ new text" (old must stand once in that entry); "+ N: ..." without "-" adds a note."""
import glob, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); S = {f: open(f, encoding="utf-8").read() for f in glob.glob(D + "/[0-9]*.txt")}
n = old = None
for l in open(sys.argv[1], encoding="utf-8").read().split("\n"):
    if l.startswith("#"): n, old = l[1:].strip(), None
    elif l.startswith("- "): old = l[2:]
    elif l.startswith("+ "):
        f, m = next((f, m) for f, s in S.items() for m in [re.search(r"^#%s\n.*?(?=^#|\Z)" % re.escape(n), s, re.S | re.M)] if m); b = m[0]
        if old is None:
            assert l.startswith("+ N: ") and "\nN: " not in b, (n, "has a note already"); b = b.rstrip("\n") + "\n" + l[2:] + "\n"
        else:
            assert b.count(old) == 1, (n, b.count(old), old); b = b.replace(old, l[2:])
        S[f] = S[f][:m.start()] + b + S[f][m.end():]; old = None
for f, s in S.items(): open(f, "w", encoding="utf-8").write(s)
