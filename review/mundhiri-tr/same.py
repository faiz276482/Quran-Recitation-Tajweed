"""=N in a draft (instead of E: / U:) copies the translation of number N of the same draft."""
import re, sys
p = sys.argv[1]
s = open(p, encoding="utf-8").read()
b = dict(re.findall(r"^#(\S+)\n(.*?)(?=^#|\Z)", s, re.S | re.M))
open(p, "w", encoding="utf-8").write(re.sub(r"^=(\S+)\n", lambda m: b[m[1]], s, flags=re.M))
