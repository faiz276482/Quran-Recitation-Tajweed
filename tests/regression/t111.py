from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# Tasbīḥ ⚙ Settings has the audio choices (voices + qari), shared with the duʿāʾ pages, in both counter styles.
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(U+"#tasbih"); pg.wait_for_timeout(2000); pg.click('[data-tsb="set"]'); pg.wait_for_timeout(300)
    pg.click('#tsbSh [data-dset]'); pg.wait_for_timeout(300)
    sel=pg.evaluate("[...document.querySelectorAll('#csSheet select')].map(s=>s.dataset.csv||(s.hasAttribute('data-csq')?'qari':'?'))")
    ok(sel==["ar","ur","en","qari"],"Tasbīḥ settings show the Arabic / Urdu / English voice and the qari "+str(sel))
    v=pg.evaluate("document.querySelectorAll('#csSheet [data-csq] option')[2].value"); pg.select_option('#csSheet [data-csq]',v); pg.wait_for_timeout(200)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('fatiha-rec'))")==v,"changing the qari here saves it for the whole app")
    pg.click('#csSheet .csdone'); pg.click('#tsbSh [data-tsb="mode"][data-m="full"]'); pg.wait_for_timeout(300); pg.click('#tsbSh [data-tsb="close"].play') if pg.locator('#tsbSh [data-tsb="close"].play').count() else None; pg.wait_for_timeout(300)
    pg.click('.tsbfsb [data-tsb="set"]'); pg.wait_for_timeout(300)
    pg.click("#tsbSh [data-dset]"); pg.wait_for_timeout(200); ok(pg.locator("#csSheet select[data-csv]").count()==3,"…and in full-screen mode too")
    print("errors",errs); ok(not errs,"no page errors"); b.close()
