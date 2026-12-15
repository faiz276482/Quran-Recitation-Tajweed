import os
from playwright.sync_api import sync_playwright
import json
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","static","data","hadith-ar","muslim.json")
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
d=json.load(open(R));print(list(d))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.set_default_timeout(15000)
    pg.goto("http://localhost:8099/#home"); pg.wait_for_timeout(1500)
    for sec,ns in ((36,["5114","5115"]),):
        pg.goto(f"http://localhost:8099/#hadith-muslim-s{sec}"); pg.wait_for_timeout(5000)
        for n in ns:
            c=pg.locator(f"article.hd:has([data-hbm='muslim|{n}'])").first
            if not c.count(): ok(False,f"muslim {n}: card not found in section {sec}");continue
            got=c.locator(".hdar").first.text_content() if c.locator(".hdar").count() else ""
            ok(got==d[n],f"muslim {n}: Arabic equals data file ({len(got)})")
            ok("no Arabic for this entry" in c.text_content(),f"muslim {n}: note")
    print("errors",errs)
