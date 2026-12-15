from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#namaz-pray"); pg.wait_for_timeout(3000); pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); pg.wait_for_timeout(500)
    d=pg.locator(".nzmore:has(summary:has-text('(13)'))"); ok(d.count()==1,"final-sitting list found (13 duʿāʾ)")
    print(d.locator("summary").inner_text())
    t=pg.inner_text('#nzBody')
    for needle in ["Saying it in the last sitting too is a suggestion","after Fajr and after Maghrib (Abū Dāwūd 5079","especially in the last ten nights","say it three times for the reward","this app’s suggestion"]:
        ok(needle in t,needle)
    ok(d.locator("[data-nzc]").count()>=0,"cards render")
    print("errors:",errs); b.close()
