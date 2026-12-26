from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
INIT="window.__sh=null;navigator.share=async d=>{window.__sh=d};"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={'width':390,'height':844});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.add_init_script(INIT)
    for r,lang in (('bukhari-2624','en'),):
        pg.goto('http://localhost:8099/#hadith-'+r);pg.wait_for_selector('article.hd.now',timeout=60000);pg.wait_for_timeout(2500)
        art=pg.locator('article.hd.now');d=art.locator('details.hdaid')
        print(r,'details',d.count(),'open?',d.first.evaluate('e=>e.open'),'ai text visible?',art.locator('.hdtr[data-ai]').first.is_visible())
        art.locator('[data-hshare]').click();pg.locator('#csSheet [data-shgo]').click();pg.wait_for_timeout(500);t=pg.evaluate('window.__sh&&window.__sh.text')
        print(' SHARE closed:',repr(t[-330:]))
        ai_txt=art.locator('.hdtr[data-ai]').first.evaluate('e=>e.textContent')[:30]
        print(' ai text leaked:',ai_txt in t)
        pg.evaluate('window.__sh=null');d.first.locator('summary').click();pg.wait_for_timeout(300)
        print(' after click visible:',art.locator('.hdtr[data-ai]').first.is_visible(),'play btn',d.first.locator('[data-hsay]').count())
        art.locator('[data-hshare]').click();pg.locator('#csSheet [data-shgo]').click();pg.wait_for_timeout(500);t=pg.evaluate('window.__sh&&window.__sh.text')
        print(' SHARE open:',repr(t[-520:]));print(' ai text in:',ai_txt in t)
    print('errors',errs);b.close()
