from playwright.sync_api import sync_playwright
import re
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.add_init_script("window.__sh=null;navigator.share=async d=>{window.__sh=d};")
    for r in ('bukhari-2624','nasai-4437','malik-524'):
        pg.goto('http://localhost:8099/#hadith-'+r);pg.wait_for_selector('article.hd.now',timeout=60000);pg.wait_for_timeout(2500)
        a=pg.locator('article.hd.now');a.locator('[data-hshare]').click();pg.locator('#csSheet [data-shgo]').click();pg.wait_for_timeout(400);t=pg.evaluate('window.__sh.text')
        i=t.find('🏷');print(r,'->',repr(t[i:i+330]) if i>=0 else 'NO GRADES LINE')
    print(errs);b.close()
