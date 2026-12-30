"""=N in a draft (instead of E: / U:) copies the translation of number N, of the same draft or of an earlier batch."""
import glob, os, re, sys
p = sys.argv[1]
s = open(p, encoding="utf-8").read()
old = "".join(open(f, encoding="utf-8").read().rstrip() + "\n" for f in sorted(glob.glob(os.path.dirname(os.path.abspath(__file__)) + "/[0-9]*.txt")))
b = {k: v.rstrip() + "\n" for k, v in re.findall(r"^#(\S+)\n(.*?)(?=^#|\Z)", old + s, re.S | re.M)}
open(p, "w", encoding="utf-8").write(re.sub(r"^=(\S+)\n", lambda m: b[m[1]], s, flags=re.M))
