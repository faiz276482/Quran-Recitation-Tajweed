from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.set_default_timeout(15000)
    pg.add_init_script("window.__sh=null;navigator.share=d=>{window.__sh=d;return Promise.resolve()};")
    for k,exp in (("taawwudh",True),("wudu_after",False),("sb_ilm",True)):
        pg.goto(f"http://localhost:8099/#dua-{k}"); pg.wait_for_timeout(2500)
        n=pg.locator(f"#dli-{k} .nzgq").count(); print(k,"caution rows",n)
        ok((n>=1)==exp,f"{k}: caution {'shown' if exp else 'absent'}")
        if exp and n:
            a=[x.get_attribute("href") for x in pg.locator(".nzgq a").all()]; print("  ",[h[:60] for h in a])
    # share note on a flagged hadith card
    pg.goto("http://localhost:8099/#hadith-nasai-36"); pg.wait_for_timeout(4000)
    c=pg.locator("article.hd:has([data-hbm='nasai|36'])").first
    c.locator("[data-hshare]").click();pg.locator("#csSheet [data-shgo]").click(); pg.wait_for_timeout(800)
    sh=pg.evaluate("window.__sh"); print("share text has warning:", bool(sh and "Check this grade" in sh["text"]))
    pg.goto("http://localhost:8099/#hadith-tirmidhi-391"); pg.wait_for_timeout(4000)
    c=pg.locator("article.hd:has([data-hbm='tirmidhi|391'])").first
    c.locator("[data-hshare]").click();pg.locator("#csSheet [data-shgo]").click(); pg.wait_for_timeout(800)
    sh=pg.evaluate("window.__sh"); print("share text has ⓘ added-Arabic note:", bool(sh and "no Arabic for this entry" in sh["text"]))
    print("errors",errs)
