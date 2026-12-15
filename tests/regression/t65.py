import os
from playwright.sync_api import sync_playwright
import json
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
bk=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","static","data","hadith-ai-ur","bukhari.json")))
ns=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","static","data","hadith-ai-ur","nasai.json")))
tests=[("bukhari",sorted(bk,key=float)[0]),("bukhari",sorted(bk,key=float)[-1]),("nasai",sorted(ns,key=float)[0]),("nasai",sorted(ns,key=float)[500]),("nasai",sorted(ns,key=float)[-1])]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#home"); pg.wait_for_timeout(1500)
    pg.evaluate("localStorage.removeItem('hadith-tr')")
    for k,n in tests:
        pg.goto(f"http://localhost:8099/#hadith-{k}-{n}"); pg.wait_for_timeout(3500)
        c=pg.locator(f"article.hd:has([data-hbm='{k}|{n}'])").first
        ai=c.locator(".hdtr.ur[data-ai='1']")
        t=c.inner_text()
        ok(ai.count()==1,f"{k} {n}: AI Urdu para")
        ok("Urdu translated from the Arabic by AI" in c.text_content(),f"{k} {n}: label")
        ok("Check it on Google" in t,f"{k} {n}: google row")
        if ai.count(): print("   ",ai.first.inner_text()[:90].replace("\n"," "))
    # a bukhari with dataset urdu
    pg.goto("http://localhost:8099/#hadith-bukhari-1"); pg.wait_for_timeout(3500)
    c=pg.locator("article.hd:has([data-hbm='bukhari|1'])").first
    ok(c.locator(".hdtr.ur[data-ai]").count()==0 and c.locator(".hdtr.ur").count()==1,"bukhari 1 dataset Urdu, no AI marker")
    print("errors",errs)
