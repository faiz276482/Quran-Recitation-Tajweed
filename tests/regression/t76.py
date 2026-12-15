from playwright.sync_api import sync_playwright
import os,tempfile
EP=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EP);pg=b.new_page(viewport={'width':390,'height':844})
    pg.goto('http://localhost:8099/#hadith-malik-1405');pg.wait_for_timeout(3500)
    a=pg.locator('article.hd.now').first
    print(a.locator('.hdtr[data-tl=en]').inner_text())
    print(a.locator('.hdtr[data-tl=en]').inner_html()[-300:])
    pg.goto('http://localhost:8099/#hadith-bukhari-4549');pg.wait_for_timeout(3500)
    a=pg.locator('article.hd.now').first
    print(a.locator('.hdtr[data-tl=ur] a.reflink').all_text_contents())
    b.close()
