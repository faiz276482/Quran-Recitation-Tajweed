from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={'width':390,'height':844});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)))
    for h in ['#hadith-ibnmajah-171','#hadith-ibnmajah-3917','#hadith-ibnmajah-1271','#hadith-ibnmajah-694']:
        pg.goto('http://localhost:8099/'+h);pg.wait_for_timeout(2500)
        n=h.split('-')[-1];el=pg.query_selector('#hd-'+n)
        if not el: print(h,'no card');continue
        w=el.query_selector('p.hdsn');tag=el.query_selector('.hdgr, .hdtag, .hdd')
        print(h,'| warn:',(w.inner_text()[:230] if w else None))
    print('errors',err);b.close()
