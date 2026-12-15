from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844})
    pg.goto("http://localhost:8099/#namaz-after"); pg.wait_for_timeout(2500)
    print([ (a.get_attribute("href"),a.inner_text()[:40]) for a in pg.locator("#nzBody a:has-text('2:155')").all()])
    pg.goto("http://localhost:8099/#namaz-pray"); pg.wait_for_timeout(3000)
    pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); pg.wait_for_timeout(800)
    t=pg.inner_text("#nzBody"); print("count Innā lillāhi:",t.count("Innā lillāhi wa innā ilayhi"),"| suggestion:",t.count("this app’s suggestion"),"| tirmidhi note:",t.count("2572"))
    i=t.index("this app’s suggestion"); print(t[i-300:i+200].replace("\n"," | "))
    b.close()
