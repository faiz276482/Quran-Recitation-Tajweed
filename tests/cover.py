"""Run one regression script and note which functions of src/js/ it really used (Chrome's own counter).
   python3 tests/cover.py <script> <out.json>          used by  run_all.py --map ; the script itself runs unchanged."""
import glob, json, os, re, runpy, sys
from playwright.sync_api import Browser, BrowserContext, Page
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def parts():
    """[(start in site/js/app.js, src file)]: build.sh joins the parts in the order of src/index.html"""
    app = open(os.path.join(ROOT, "site/js/app.js"), encoding="utf8").read(); out = []
    for f in re.findall(r"\{\{include (js/\S+\.js)\}\}", open(os.path.join(ROOT, "src/index.html"), encoding="utf8").read()):
        s = open(os.path.join(ROOT, "src", f), encoding="utf8").read().strip()
        for n in (400, 120, 60):
            i = app.find(s[:n])
            if i >= 0: out.append((i, f)); break
    # V8 counts UTF-16 units
    big = [m.start() for m in re.finditer("[\U00010000-\U0010ffff]", app)]
    import bisect
    return sorted((i + bisect.bisect_left(big, i), f) for i, f in out)

P = parts(); used, live = set(), {}
def note(pg):
    try: r = live[pg].send("Profiler.takePreciseCoverage")["result"]
    except Exception: return
    import bisect
    for s in r:
        if "/js/app.js" not in s["url"]: continue
        for fn in s["functions"]:
            g = fn["ranges"][0]
            if not g["count"] or (g["startOffset"] == 0): continue
            k = bisect.bisect_right(P, (g["startOffset"], "~")) - 1
            if k >= 0: used.add(P[k][1] + "|" + (fn["functionName"] or "").split(".")[-1])
def watch(pg):
    try:
        c = pg.context.new_cdp_session(pg); c.send("Profiler.enable"); c.send("Profiler.startPreciseCoverage", {"callCount": True, "detailed": False}); live[pg] = c
    except Exception: pass
    return pg
def wrap(cls, name, before=None, after=None):
    o = getattr(cls, name)
    def f(self, *a, **k):
        if before: before(self)
        r = o(self, *a, **k)
        return after(r) if after else r
    setattr(cls, name, f)
everything = lambda _=None: [note(p) for p in list(live)]
wrap(BrowserContext, "new_page", after=watch); wrap(Browser, "new_page", after=watch)
wrap(Page, "goto", before=note); wrap(Page, "reload", before=note); wrap(Page, "close", before=note)
wrap(BrowserContext, "close", before=everything); wrap(Browser, "close", before=everything)
from playwright.sync_api._context_manager import PlaywrightContextManager as M
wrap2 = M.__exit__
def ex(self, *a): everything(); return wrap2(self, *a)
M.__exit__ = ex
script, out = sys.argv[1:3]; sys.argv = [script]; sys.path.insert(0, os.path.dirname(os.path.abspath(script)))
try: runpy.run_path(script, run_name="__main__")
finally: json.dump(sorted(used), open(out, "w", encoding="utf8"), ensure_ascii=False)
