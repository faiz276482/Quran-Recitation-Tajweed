from playwright.sync_api import sync_playwright
import sys
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
cases=[a.split(':') for a in sys.argv[1:]]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    for bk,n in cases:
        pg.goto(f'http://localhost:8099/#hadith-{bk}-{n}');pg.wait_for_timeout(4500)
        id='hd-'+n.replace('.','_')
        r=pg.evaluate("""id=>{const a=document.getElementById(id);if(!a)return null;const q=s=>[...a.querySelectorAll(s)].map(x=>x.textContent.trim());
          const dj=a.querySelector('.djI');if(dj)dj.click();
          return {tag:q('.dj').join(' '),ar_note:q('p.hdai').filter(t=>/Arabic/.test(t)),warn:q('p.hdsn'),gr:q('.hdgr span'),info:q('.djx').join(' ').slice(0,500),arabic:(a.querySelector('.hdar')||{}).textContent?.slice(0,40)}}""",id)
        print('==',bk,n);print(r)
    print(errs);b.close()
