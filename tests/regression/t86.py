from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={'width':390,'height':844})
    pg.goto('http://localhost:8099/#hadith-bukhari-2624');pg.wait_for_selector('article.hd.now',timeout=60000);pg.wait_for_timeout(2500)
    a=pg.locator('article.hd.now');print(a.evaluate('e=>[...e.children].slice(0,3).map(x=>x.className+" | "+x.innerText.slice(0,160))'));print('hdgrd',a.locator('.hdgrd').count());b.close()
