from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#hadith-malik-1199"); pg.wait_for_selector(".hd",timeout=90000); pg.wait_for_timeout(2500)
    c=pg.locator("article.hd",has_text="Muwaṭṭaʾ 1199 ").first; t=c.inner_text()
    ok(c.locator(".hdtr[data-tl=ur]:not([data-ai])").count()==0,"placeholder not shown as dataset Urdu translation")
    ok(c.locator("details.hdaid[data-ail=ur] .hdtr.ur[data-ai]").count()==1 and not c.locator("details.hdaid").evaluate("e=>e.open"),"placeholder replaced by AI Urdu inside a closed AI block")
    ok("Urdu translated from the Arabic by AI" in c.text_content() and c.locator(".hdnoar").count()==0,"AI label shown, no missing-Urdu note")
    ok(c.locator(".hdtr[data-tl=en]").count()==1,"English still shown")
    print("errors",errs)
