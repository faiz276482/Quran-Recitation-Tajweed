"""second pass: prints each entry of the given batches as Arabic (A), English, Urdu, note.  python3 show.py 001 [first] [last]"""
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); a, b = (float(x) for x in (sys.argv[2:4] + ["0", "1e9"][len(sys.argv) - 2:]))
H = {"%g" % h[0]: h for h in json.load(open(os.path.join(D, "../../static/data/hadith-lib/mundhiri.json"), encoding="utf-8"))["h"]}
for n, t in re.findall(r"^#(\S+)\n(.*?)(?=^#|\Z)", open(os.path.join(D, sys.argv[1] + ".txt"), encoding="utf-8").read(), re.S | re.M):
    if a <= float(n) <= b: print("#" + n, "\nA:", H[n][2].replace("صلى الله عليه وسلم", "ﷺ").replace("\n", " / ") + "\n" + t.strip())
