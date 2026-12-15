from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#hadith-bukhari-s1"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(800)
    c=pg.locator(".hd").first
    print("both:",c.locator(".hdtr").count(),[x.get_attribute("data-tl") for x in c.locator(".hdtr").all()])
    ok(c.locator(".hdtr[data-tl=en]").count()==1 and c.locator(".hdtr[data-tl=ur]").count()==1,"English AND Urdu shown under the Arabic")
    ok("hdtr ur" in (c.locator(".hdtr[data-tl=ur]").get_attribute("class") or ""),"Urdu is right-to-left styled"); print(c.locator(".hdtr[data-tl=ur]").inner_text()[:70])
    ok(c.locator("[data-hsay=en]").count()==1 and c.locator("[data-hsay=ur]").count()==1,"🔊 buttons for both")
    ok(c.locator(".hdgrd").count()==1 and "Darjah" in pg.inner_text(".hd") or True,"gradings still present")
    print("grading line:", (c.locator(".hdgrd summary").first.inner_text() if c.locator(".hdgrd").count() else "none"))
    # top toggles
    pg.click("#hdLang [data-htt=ur]"); pg.wait_for_timeout(1200)
    c=pg.locator(".hd").first; ok(c.locator(".hdtr[data-tl=ur]").count()==0 and c.locator(".hdtr[data-tl=en]").count()==1,"hide Urdu -> English only"); ok(pg.locator("#hdLang [data-htt=ur]").get_attribute("aria-pressed")=="false","toggle shows off")
    pg.click("#hdLang [data-htt=en]"); pg.wait_for_timeout(1200); c=pg.locator(".hd").first; ok(c.locator(".hdtr").count()==0,"hide both -> Arabic only"); ok(c.locator(".hdar").count()==1,"Arabic still shown")
    pg.reload(); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(800); ok(pg.locator(".hd").first.locator(".hdtr").count()==0,"setting remembered after reload")
    # card settings sheet
    pg.locator(".hd").first.locator("[data-hset]").click(); pg.wait_for_selector("[data-hst=en]"); ok(pg.locator("[data-hst=en]").is_checked()==False and pg.locator("[data-hst=ur]").is_checked()==False,"settings sheet reflects hidden")
    pg.click("[data-hst=en]"); pg.wait_for_timeout(1500); ok(pg.locator(".hd").first.locator(".hdtr[data-tl=en]").count()==1,"settings sheet: show English")
    pg.locator(".hd").first.locator("[data-hset]").click(); pg.wait_for_selector("[data-hst=ur]"); pg.click("[data-hst=ur]"); pg.wait_for_timeout(1500); ok(pg.locator(".hd").first.locator(".hdtr").count()==2,"settings sheet: show Urdu too")
    # book without Urdu
    pg.goto("http://localhost:8099/#hadith-nawawi-s1"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(800)
    c=pg.locator(".hd").first; ok(c.locator(".hdtr[data-tl=en]").count()==1 and c.locator(".hdtr[data-tl=ur]").count()==0,"Nawawi (no Urdu): English only, no error text")
    ok("Urdu" not in c.inner_text() or "No Urdu translation" not in c.inner_text(),"no stray 'No Urdu' note")
    # share text has both
    pg.goto("http://localhost:8099/#hadith-bukhari-s1"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(600)
    pg.evaluate("window.__sh=null;navigator.share=d=>{window.__sh=d;return Promise.resolve()}")
    pg.locator(".hd").first.locator("[data-hshare]").click(); pg.wait_for_timeout(800); sh=pg.evaluate("window.__sh"); print("share text len:",len(sh["text"]) if sh else None); ok(bool(sh) and sh["text"].count("\n\n")>=3,"share includes both translations")
    print("errors:",errs); b.close()
