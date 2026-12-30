"""prints the next hadith without a translation, about argv[1] words of Arabic (default 2500)"""
import glob, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); m = int(sys.argv[1]) if len(sys.argv) > 1 else 2500
done = {l[1:].strip() for f in glob.glob(os.path.join(D, "[0-9]*.txt")) for l in open(f, encoding="utf-8") if l.startswith("#")}
H = json.load(open(os.path.join(D, "../../static/data/hadith-lib/mundhiri.json"), encoding="utf-8"))["h"]; w = 0
print("done", len(done), "of", len(H))
for h in H:
    if "%g" % h[0] in done: continue
    print("#%g" % h[0], h[2].replace("صلى الله عليه وسلم", "ﷺ").replace("\n", " / ")); w += len(h[2].split())
    if w > m: break
