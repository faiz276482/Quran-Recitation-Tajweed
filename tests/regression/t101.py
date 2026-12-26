from playwright.sync_api import sync_playwright
import re
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.add_init_script("window.__sh=null;navigator.share=d=>{window.__sh=d;return Promise.resolve()};")
    for bk,n in [("nasai","99"),("nasai","3858"),("nasai","3915"),("nasai","278"),("ibnmajah","694"),("tirmidhi","28"),("nasai","36")]:
        pg.goto(f"http://localhost:8099/#hadith-{bk}-{n}"); pg.wait_for_selector("article.hd",timeout=90000); pg.wait_for_timeout(2500)
        c=pg.locator(f"article.hd:has([data-hbm='{bk}|{n}'])").first
        pg.evaluate("window.__sh=null"); c.locator("[data-hshare]").click();pg.locator("#csSheet [data-shgo]").click(); pg.wait_for_timeout(800)
        t=pg.evaluate("window.__sh")["text"]
        paras=[x.strip() for x in t.split("\n") if len(x.strip())>40]
        dup=[x for x in set(paras) if paras.count(x)>1]
        # every grading block shown on the card (hdsn / hdwarn) is in the text
        blocks=[x.strip() for x in c.evaluate("e=>[...e.querySelectorAll('p.hdsn,.hdwarn')].map(x=>x.textContent)")]
        miss=[x[:50] for x in blocks if x and x not in t]
        ok(not dup and not miss,f"{bk} {n}: no repeated paragraph {[d[:40] for d in dup]}, card blocks all present (missing {miss}); blocks={len(blocks)}")
    print("errors",errs)
