from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    for h in ('namaz-after','namaz-pray','dua','namaz'):
        pg.goto('http://localhost:8099/#'+h);pg.wait_for_timeout(3000)
        t=pg.evaluate('document.body.textContent');i=t.find('and it is a time when')
        print(h,'->',repr(t[max(0,i-120):i+260]) if i>=0 else 'no section desc')
    print(errs);b.close()
