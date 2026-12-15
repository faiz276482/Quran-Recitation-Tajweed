from playwright.sync_api import sync_playwright
import os,tempfile
EP=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EP);pg=b.new_page(viewport={'width':390,'height':844})
    for r in ('bukhari-4549','malik-1405'):
        pg.goto('http://localhost:8099/#hadith-'+r);pg.wait_for_timeout(3000)
        a=pg.locator('article.hd.now').first
        for t in a.locator('.hdtr').all():print(r,t.get_attribute('data-tl'),t.get_attribute('data-ai'),t.inner_text()[:60].replace('\n',' '))
        print([x[:80] for x in a.locator('.hdai').all_text_contents()])
    b.close()
