from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#namaz-after"); pg.wait_for_timeout(2500)
    t=pg.inner_text("#nzBody"); i=t.index("Pray for the believers too"); print(t[i:i+700].replace("\n"," | "))
    print("link:",pg.locator("a[href='#dua-s-ummah']").count(),"| muslim link:",pg.locator("#nzBody a.reflink:has-text('Muslim 2732')").count())
    print("errors:",errs); b.close()
