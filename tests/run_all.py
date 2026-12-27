#!/usr/bin/env python3
"""Run every tests/regression/t<N>.py (Playwright, Python) and print a summary.

Serve the built site first:   cd site && python3 -m http.server 8099
Then:                         python3 tests/run_all.py [t38 t100 ...]   (no names = all)

Only a part:   --touched [--base <commit>]   the tests that use the functions changed since main (committed or not)
               --page mushaf                 the tests that open a page (names: tests/MAP.md)
               --list                        with either: print them, run nothing
--jobs 2       two tests at once (a test that fails is run again alone, so a busy phone or computer does not count as a bug)
--map runs everything and measures again which test uses which function (tests/map.json, tests/MAP.md): do it at each full regression.
--map t142     only adds (or measures again) these tests: do it for every new test.

Env: CHROME_EXE = path to a Chromium / chrome-headless-shell (default: Playwright's own).
An older script that only prints what it sees has its right output saved in regression/expected/<name>.txt; any other output = FAIL.
After a change made on purpose, read the difference, then save the new output:  python3 tests/run_all.py --save t73
A script passes when it prints no line starting with FAIL and exits 0; `errors [...]` lines list page errors.
"""
from concurrent.futures import ThreadPoolExecutor
import difflib, subprocess, glob, json, re, tempfile, time, sys, os
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "regression")
sys.path.insert(0, os.path.dirname(here)); import test_map
A = sys.argv[1:]; opt = lambda n: A.pop(A.index(n) + 1) if n in A and A.index(n) + 1 < len(A) else None
SAVE, DOMAP, base, pg = "--save" in A, "--map" in A, opt("--base"), opt("--page")
JOBS = int(opt("--jobs") or 1)
if "--touched" in A or pg:
    core = []; why = test_map.touched(base, core) if "--touched" in A else {t: "page " + pg for t in test_map.page(pg)}
    if "--touched" in A and any(f and re.match(r"src/workers/(checker|imam|mel|phonemes|levenshtein|fuzzysearch)|src/js/checker/(engine|microphone|recorder)", f) for f in test_map.changed(base)): print("🎙 The recitation checker changed: OFFER the owner the special test tests/checker-accuracy/ (never run it unasked)")
    for t, w in why.items(): print(f"{t}  ← {w}")
    print(len(why), "of", len(test_map.scripts()), "tests", flush=True)
    if core: print("⚠ These changed functions run on every page. If you changed what they do, run everything:\n   " + "\n   ".join(core), flush=True)
    if "--list" in A or not why: sys.exit(0)
    A += list(why)
want = {a if a.endswith(".py") else a + ".py" for a in A if not a.startswith("--")}
files = sorted(glob.glob(os.path.join(here, "t[0-9]*.py")), key=lambda f: int(re.match(r"t(\d+)", os.path.basename(f)).group(1)))
files = [f for f in files if not want or os.path.basename(f) in want]
res, cov, tmp = [], {}, tempfile.mkdtemp()
def run(f, tmo=420):
    o = os.path.join(tmp, os.path.basename(f) + ".json"); cmd = [sys.executable, os.path.join(os.path.dirname(here), "cover.py"), f, o] if DOMAP else [sys.executable, f]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=tmo, cwd=here)
    if DOMAP and os.path.exists(o): cov[os.path.basename(f)[:-3]] = json.load(open(o, encoding="utf8")); os.remove(o)
    return r
again = []
def one(f, last=True):
    t0 = time.time()
    try:
        r = run(f)
        out, rc = r.stdout + r.stderr, r.returncode
        exp = os.path.join(here, "expected", os.path.basename(f)[:-3] + ".txt")
        if SAVE and rc == 0 and not re.search(r"^(PASS|FAIL)", out, re.M):
            open(exp, "w", encoding="utf8").write(r.stdout)
        if os.path.exists(exp):
            a, b = open(exp, encoding="utf8").read().splitlines(), r.stdout.splitlines()
            d = [l for l in difflib.unified_diff(a, b, "saved", "now", lineterm="", n=0) if not l.startswith(("---", "+++", "@@"))]
            out += "\n" + ("\n".join("FAIL output changed: " + l for l in d[:12]) if d else "PASS prints exactly the saved output")
        elif rc == 0 and not re.search(r"^(PASS|FAIL)", out, re.M):
            out += "\nFAIL this script checks nothing: add ok(…) lines, or save its output with --save"
    except subprocess.TimeoutExpired as e:
        out = (e.stdout.decode() if isinstance(e.stdout, bytes) else (e.stdout or "")); rc = "TIMEOUT"
    p = len(re.findall(r"^PASS", out, re.M)); fl = len(re.findall(r"^FAIL", out, re.M)); pe = re.findall(r"errors (\[.*\])", out)
    if (rc != 0 or fl) and not last: return again.append(f)
    print(f"{os.path.basename(f)}: rc={rc} pass={p} fail={fl} pageerrors={pe[-1][:150] if pe else '-'} ({time.time()-t0:.0f}s)", flush=True)
    for l in out.splitlines():
        if l.startswith("FAIL") or "Traceback" in l or "Error" in l[:40]: print("   ", l[:230], flush=True)
    res.append((f, rc, p, fl))
with ThreadPoolExecutor(JOBS) as X: list(X.map(lambda f: one(f, JOBS == 1), files))
for f in again: one(f)
if DOMAP:
    s = os.path.join(tmp, "start.py"); open(s, "w").write("from playwright.sync_api import sync_playwright\nimport os\nwith sync_playwright() as p:\n    b=p.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None)\n    for h in ('#home','#home'):\n        g=b.new_page(); g.goto('http://localhost:8099/'+h); g.wait_for_timeout(3000)\n    b.close()\n")
    run(s); (test_map.merge if want else test_map.write)({t: c for t, c in cov.items() if t != "start"}, set(cov.get("start", [])))
bad = [os.path.basename(r[0]) for r in res if r[1] != 0 or r[3]]
print("TOTAL files", len(res), "pass", sum(r[2] for r in res), "fail", sum(r[3] for r in res), "problem files", bad, flush=True)
sys.exit(1 if bad else 0)
