from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    for bk,n in (('nasai','99'),('abudawud','483'),('ibnmajah','171')):
        pg.goto(f'http://localhost:8099/#hadith-{bk}-{n}');pg.wait_for_timeout(4500)
        id='hd-'+n
        print('==',bk,n,pg.evaluate("id=>{const a=document.getElementById(id);return [...a.querySelectorAll('p.hdsn')].map(x=>x.textContent)}",id))
    # button opens dorar box
    pg.goto('http://localhost:8099/#hadith-nasai-99');pg.wait_for_timeout(4500)
    pg.evaluate("document.getElementById('hd-99').querySelector('p.hdsn').scrollIntoView()")
    pg.click('#hd-99 .hdsn + p button[data-hdr]');pg.wait_for_timeout(800)
    print('dorar box opened:',pg.evaluate("!!document.getElementById('hd-99').querySelector('.drbox')"))
    print(errs);b.close()
