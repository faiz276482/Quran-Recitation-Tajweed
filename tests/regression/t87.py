from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    for h in ('namaz-pray/19','dua-s-salah/sb_jannah'):
        pg.goto('http://localhost:8099/#'+h);pg.wait_for_timeout(3500)
        t=pg.evaluate('document.body.textContent');i=t.find('answered')
        print(h,'->',repr(t[max(0,i-200):i+420]) if i>=0 else 'NOT FOUND')
        print(' links to 593/3499:',pg.evaluate("[...document.querySelectorAll('a.reflink')].filter(a=>/Tirmidh/.test(a.textContent)&&/593|3499/.test(a.textContent)).map(a=>a.textContent+' -> '+a.getAttribute('href'))"))
    print(errs);b.close()
