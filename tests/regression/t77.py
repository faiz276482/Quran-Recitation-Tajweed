from playwright.sync_api import sync_playwright
import os,tempfile
EP=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EP);pg=b.new_page(viewport={'width':390,'height':844});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto('http://localhost:8099/#hadith-malik-1499');pg.wait_for_timeout(3500)
    a=pg.locator('article.hd.now').first
    print(a.locator('.hdtr[data-tl=en] a.reflink').all_text_contents(),[x[:90] for x in a.locator('.hdai').all_text_contents() if '📖' in x])
    pg.goto('http://localhost:8099/#hadith-bukhari-2356');pg.wait_for_timeout(3500)
    a=pg.locator('article.hd.now').first
    print(a.locator('.hdtr[data-tl=ur] a.reflink').all_text_contents(),[x[:60] for x in a.locator('.hdai').all_text_contents() if '📖' in x]);print(err);b.close()
