#!/usr/bin/env python3
"""Run every tests/regression/t<N>.py (Playwright, Python) and print a summary.

Serve the built site first:   cd site && python3 -m http.server 8099
Then:                         python3 tests/run_all.py [t38 t100 ...]   (no names = all)

Env: CHROME_EXE = path to a Chromium / chrome-headless-shell (default: Playwright's own).
A script passes when it prints no line starting with FAIL and exits 0; `errors [...]` lines list page errors.
"""
import subprocess, glob, re, time, sys, os
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "regression")
want = {a if a.endswith(".py") else a + ".py" for a in sys.argv[1:]}
files = sorted(glob.glob(os.path.join(here, "t[0-9]*.py")), key=lambda f: int(re.match(r"t(\d+)", os.path.basename(f)).group(1)))
files = [f for f in files if not want or os.path.basename(f) in want]
res = []
for f in files:
    t0 = time.time()
    try:
        r = subprocess.run([sys.executable, f], capture_output=True, text=True, timeout=420, cwd=here)
        out, rc = r.stdout + r.stderr, r.returncode
    except subprocess.TimeoutExpired as e:
        out = (e.stdout.decode() if isinstance(e.stdout, bytes) else (e.stdout or "")); rc = "TIMEOUT"
    p = len(re.findall(r"^PASS", out, re.M)); fl = len(re.findall(r"^FAIL", out, re.M)); pe = re.findall(r"errors (\[.*\])", out)
    print(f"{os.path.basename(f)}: rc={rc} pass={p} fail={fl} pageerrors={pe[-1][:150] if pe else '-'} ({time.time()-t0:.0f}s)", flush=True)
    for l in out.splitlines():
        if l.startswith("FAIL") or "Traceback" in l or "Error" in l[:40]: print("   ", l[:230], flush=True)
    res.append((f, rc, p, fl))
bad = [os.path.basename(r[0]) for r in res if r[1] != 0 or r[3]]
print("TOTAL files", len(res), "pass", sum(r[2] for r in res), "fail", sum(r[3] for r in res), "problem files", bad, flush=True)
sys.exit(1 if bad else 0)
