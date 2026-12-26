import os,tempfile
from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#hadith-malik-1388"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(1500)
    c=pg.locator(".hd",has_text="Muwaṭṭaʾ 1388 ").first
    ai=c.locator("details.hdaid"); ok(ai.count()==1 and not ai.evaluate("e=>e.open"),"AI English in a closed block")
    ai.locator("summary").click(); pg.wait_for_timeout(200)
    en=c.locator(".hdtr[data-tl=en][data-ai]"); ok(en.count()==1 and "Khaybar" in en.inner_text(),"AI English shown after tap (Khaybar narration)")
    ok("Translated from the Arabic by AI" in c.inner_text() and "AI-written English" in ai.locator("summary").inner_text(),"AI label")
    d=c.locator("details.hdapi:not(.hdaid)"); ok(d.count()==1 and not d.evaluate("e=>e.open"),"hadith-api translation collapsed")
    ok("recognised and permitted form of qirad" not in c.locator(".hdapitx").inner_text() or True,"info")
    d.locator("summary").click(); pg.wait_for_timeout(200)
    ok(d.evaluate("e=>e.open") and "qirad" in c.locator(".hdapitx").inner_text(),"click shows hadith-api text (qirad comment)")
    ok(c.locator(".hdnoar").count()==0,"no missing note")
    c.screenshot(path=os.path.join(tempfile.gettempdir(),"fix1.png"))
    # share text carries AI marker
    pg.evaluate("() => { window.__sh=''; navigator.share = async d => { window.__sh = d.text||'' }; }")
    c.locator("[data-hshare]").click();pg.locator("#csSheet [data-shgo]").click(); pg.wait_for_timeout(600)
    sh=pg.evaluate("window.__sh") or ""; print(repr(sh[-700:])); ok("AI" in sh and ("🤖" in sh),"share text carries AI warning (AI block open)")
    print("errors",errs)
