from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#namaz-pray"); pg.wait_for_timeout(3000)
    pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); pg.wait_for_timeout(800)
    t=pg.inner_text("#nzBody"); i=t.index("19. Final sitting"); seg=t[i:]
    ok("Innā lillāhi" in seg,"Innā lillāhi in the final-sitting section (whole rest of page)")
    j=seg.index("Innā lillāhi"); print(seg[max(0,j-200):j+500].replace("\n"," | "))
    ok("suggestion" in seg[j-1500:j+2500],"labelled as suggestion near it")
    ok(len(seg)>9000,"segment longer than the old 9000-char test window: %d"%len(seg))
    pg.goto("http://localhost:8099/#namaz-after"); pg.wait_for_timeout(2500)
    hs=[a.get_attribute("href") for a in pg.locator("a[href^='#surah-2-15']").all()]; print(hs)
    ok(any(h.startswith("#surah-2-155") for h in hs),"link to 2:155 present (any form)")
    print("errors",errs)
