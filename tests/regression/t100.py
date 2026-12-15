from playwright.sync_api import sync_playwright
import json,datetime
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
U="http://localhost:8099/"
def run(utc,marks_today,label):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=EXE); ctx=b.new_context(viewport={"width":390,"height":844},timezone_id="Asia/Kolkata"); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.clock.install(time=datetime.datetime.fromisoformat(utc))
        pg.goto(U+"#home"); pg.wait_for_timeout(500)
        today=datetime.datetime.fromisoformat(utc)+datetime.timedelta(hours=5,minutes=30)
        att={}
        for i in range(1,11):
            d=(today-datetime.timedelta(days=i)).strftime("%Y-%m-%d"); att[d]=[1,1,1,1,1]
        if any(marks_today): att[today.strftime("%Y-%m-%d")]=marks_today
        pg.evaluate("(a)=>{localStorage.setItem('qibla-loc',JSON.stringify([22.57,88.36,1]));localStorage.setItem('nz-att',JSON.stringify(a))}",att)
        pg.goto(U+"#home"); pg.reload(); pg.wait_for_timeout(3000)
        pg.goto(U+"#namaz-att"); pg.wait_for_selector(".atst",timeout=20000); pg.wait_for_timeout(1500)
        st=pg.evaluate("[...document.querySelectorAll('.atst b')].map(e=>e.textContent)")
        card=pg.inner_text(".pwf").replace("\n"," ");bar=pg.evaluate("document.querySelector(\".pwbar i\").style.width");print(label,card,bar,st,[c for c in pg.evaluate("[...document.querySelectorAll('.pwc')].map(e=>e.className)")], errs)
        b.close(); return st[2]+"|"+card+"|"+bar,errs
F="2026-12-14T23:45:00Z"; D="2026-12-15T07:00:00Z"
def chk(utc,m,card,hist,msg):
    r,e=run(utc,m,msg); c=r.split("|")
    ok(f"({card}%)" in c[1] and c[2]==f"{card}%" and c[0]==hist and not e,f"{msg}: today card {card}%, history {hist} (got {r})")
chk(F,[0,0,0,0,0],0,"98%","Fajr started, not done")
chk(F,[1,0,0,0,0],100,"100%","Fajr done")
chk(D,[1,0,0,0,0],50,"98%","Dhuhr started, not done")
chk(D,[1,1,0,0,0],100,"100%","Dhuhr done")
chk(D,[2,1,0,0,0],100,"100%","Fajr qada, Dhuhr done")
chk(D,[0,0,0,0,0],0,"96%","Fajr and Dhuhr both missed")
