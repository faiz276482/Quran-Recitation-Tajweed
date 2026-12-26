from playwright.sync_api import sync_playwright
import re
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
def n(t):
    m=re.search(r"Hadith: (\d+) of (\d+) files",t); return int(m.group(2)) if m else None
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); ctx=b.new_context(viewport={"width":390,"height":844}); errs=[]
    ctx.add_init_script("const mm=window.matchMedia.bind(window);window.matchMedia=q=>q.includes('display-mode: standalone')?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:mm(q);")
    pg=ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#home"); pg.wait_for_selector("#offl:not(.hide)",timeout=60000); pg.wait_for_timeout(4000)
    pg.evaluate("document.getElementById('offl').open=document.getElementById('offD').open=true")
    ok(pg.is_checked("#offUr"),"Urdu box ticked by default (Urdu shown)")
    t1=pg.inner_text("#offS"); s1=pg.inner_text("#offHS"); print(t1,"|",s1)
    ok("115 MB" in s1 and "Urdu" in s1,"summary says 115 MB with Urdu")
    pg.click("#offUr"); pg.wait_for_timeout(800)
    t2=pg.inner_text("#offS"); s2=pg.inner_text("#offHS"); print(t2,"|",s2)
    ok("72 MB" in s2 and "115" not in s2,"unticked: 72 MB, Arabic+English")
    ok(n(t1) and n(t2) and n(t2)<n(t1),"file count drops without Urdu (%s -> %s)"%(n(t1),n(t2)))
    ok(pg.evaluate("JSON.parse(localStorage.getItem('hadith-off')).ur")==False,"choice saved")
    pg.reload(); pg.wait_for_selector("#offl:not(.hide)",timeout=60000); pg.wait_for_timeout(4000)
    ok(not pg.is_checked("#offUr"),"choice kept after reload")
    ok(pg.evaluate("JSON.parse(localStorage.getItem('hadith-tr')||'{}').ur!==false"),"reading toggle untouched")
    print("errors:",errs)
