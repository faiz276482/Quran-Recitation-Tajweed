from playwright.sync_api import sync_playwright
import os,tempfile
EP=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EP);pg=b.new_page(viewport={'width':390,'height':844});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto('http://localhost:8099/#hadith-bukhari-1288');pg.wait_for_timeout(3500)
    a=pg.locator('article.hd.now').first
    print('urdu links',a.locator('.hdtr[data-tl=ur] a.reflink').all_text_contents())
    print('note links',[(x.inner_text(),x.get_attribute('href')) for x in a.locator('.hdai a.reflink').all()])
    pg.evaluate("document.querySelectorAll('article.hd.now details.hdaid').forEach(d=>d.open=true)");a.locator('.hdtr[data-tl=ur] a.reflink').nth(1).click();pg.wait_for_timeout(1200);print(pg.url)
    pg.goto('http://localhost:8099/#hadith-bukhari-1286');pg.wait_for_timeout(3500)
    a=pg.locator('article.hd.now').first;print('1286 note links',a.locator('.hdai a.reflink').all_text_contents())
    print(err);b.close()
