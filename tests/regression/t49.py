from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#hadith-malik-1388"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(1500)
    c=pg.locator(".hd",has_text="Muwaṭṭaʾ 1388 ").first
    t=c.inner_text().replace("\n"," | "); print(t[-420:])
    ok(c.locator(".hdtr[data-tl=en]:not([data-ai])").count()==0 and c.locator("details.hdapi:not(.hdaid) summary").count()==1 and not c.locator("details.hdapi:not(.hdaid)").evaluate("e=>e.open"),"wrong hadith-api English only inside a closed button; AI English separate")
    ok(c.locator(".hdtr[data-tl=ur]").count()==1,"Urdu kept")
    tc=c.text_content(); ok("belongs to a different passage" in tc and "no Arabic" not in tc and "AI-written English" in tc,"note text")
    print([a.inner_text() for a in c.locator(".hdgs a").all()])
    pg.goto("http://localhost:8099/#hadith-malik-1"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(1000)
    ok(pg.locator(".hd",has_text="Muwaṭṭaʾ 1 ").first.locator(".hdtr[data-tl=en]").count()==1,"good entry keeps English")
    print("errors",errs)
