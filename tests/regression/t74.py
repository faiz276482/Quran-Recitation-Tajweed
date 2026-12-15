from playwright.sync_api import sync_playwright
import os,tempfile
EP=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EP);pg=b.new_page(viewport={'width':390,'height':844})
    for r in ('bukhari-4549','malik-1405'):
        pg.goto('http://localhost:8099/#hadith-'+r);pg.wait_for_timeout(3000)
        print(r,pg.locator('article.hd.now').count(),pg.locator('article.hd').count())
        a=pg.locator('article.hd.now').first
        print(a.inner_text()[:900] if a.count() else pg.locator('article.hd').first.inner_text()[:300])
    b.close()
