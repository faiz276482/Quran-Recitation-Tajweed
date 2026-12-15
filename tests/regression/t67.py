import os
from playwright.sync_api import sync_playwright
import json
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","static","data","hadith-ar")+os.sep
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
tests=[("abudawud","907"),("abudawud","4290"),("ibnmajah","1928"),("malik","470"),("nasai","125"),("tirmidhi","391"),("tirmidhi","391.2")]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#home"); pg.wait_for_timeout(1500); pg.evaluate("localStorage.removeItem('hadith-tr')")
    for k,n in tests:
        pg.goto(f"http://localhost:8099/#hadith-{k}-{n}"); pg.wait_for_timeout(3500)
        c=pg.locator(f"article.hd:has([data-hbm='{k}|{n}'])").first
        exp=json.load(open(R+k+".json"))[n]
        got=c.locator(".hdar").first.text_content() if c.locator(".hdar").count() else ""
        ok(got==exp,f"{k} {n}: Arabic equals data file ({len(got)} chars)")
        ok("no Arabic for this entry" in c.inner_text(),f"{k} {n}: note")
        ok(c.locator("button[data-ptpractice]").count()==1 and c.locator("a[href*='dorar.net/hadith/search']").count()>=1,f"{k} {n}: practise + Dorar")
    pg.goto("http://localhost:8099/#hadith-bukhari-5710"); pg.wait_for_timeout(3500)
    c=pg.locator("article.hd:has([data-hbm='bukhari|5710'])").first
    ok(c.locator(".hdar").count()==0 and "no text" in c.inner_text().lower(),"bukhari 5710 still missing note")
    pg.goto("http://localhost:8099/#hadith-abudawud-906"); pg.wait_for_timeout(3000)
    ok(pg.locator("article.hd:has([data-hbm='abudawud|906']) .hdai:has-text('no Arabic')").count()==0,"abudawud 906 untouched")
    print("errors",errs)
