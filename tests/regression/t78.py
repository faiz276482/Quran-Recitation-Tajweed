from playwright.sync_api import sync_playwright
import os,tempfile
EP=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EP);pg=b.new_page(viewport={'width':390,'height':844})
    for r in ('1287','1288'):
        pg.goto('http://localhost:8099/#hadith-bukhari-'+r);pg.wait_for_timeout(3500)
        a=pg.locator('article.hd.now').first
        print(r,a.locator('.hdtr[data-tl=ur] a.reflink').all_text_contents(),[x[:75] for x in a.locator('.hdai').all_text_contents() if '📖' in x])
    b.close()
