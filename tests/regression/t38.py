from playwright.sync_api import sync_playwright
import json
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# Kolkata, 10 Dec 2026, 15:30 IST (Dhuhr 11:30 and Asr 14:32 have begun; Maghrib 16:53 not yet) -> Dhuhr's time has passed, Asr is running
FAKE="(()=>{const R=Date;const off=R.UTC(2026,11,10,10,0)-R.now();globalThis.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off)}static now(){return R.now()+off}}})()"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE)
    c=b.new_context(viewport={"width":390,"height":844},locale="en-GB",timezone_id="Asia/Kolkata"); c.add_init_script(FAKE)
    pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    # ---- 1. the Fajr / Maghrib dua ----
    pg.goto(U+"#namaz-after"); pg.wait_for_timeout(2500)
    t=pg.inner_text("#nzBody") if pg.locator("#nzBody").count() else pg.inner_text("body")
    ok("After Fajr and Maghrib" in t or "after Fajr and after Maghrib" in t,"dua card on After prayer page")
    ok("Abū Dāwūd 5079" in t,"cites Abū Dāwūd 5079"); ok("Zubair" in t and "Albani" in t,"both gradings shown (Albani Daif / Zubair Hasan)")
    ok("Scholars differ" in t,"⚖ Scholars differ note")
    ok("×7" in t,"×7 shown")
    ar=pg.evaluate("(()=>{const e=[...document.querySelectorAll('.nzdh,.ar,[lang=ar],.nzar')].map(x=>x.textContent);return e.find(x=>x.includes('أَجِرْنِي'))||''})()")
    print("arabic on page:",ar[:60])
    # ---- 2. tasbih link -> back pill, scroll to chosen ----
    link=pg.locator("a.nzcl[href^='#tasbih/af_ajirni']"); ok(link.count()==1,"Count-it link for the new dua")
    link.scroll_into_view_if_needed(); y0=pg.evaluate("scrollY"); link.click(); pg.wait_for_timeout(1200)
    ok(pg.evaluate("location.hash")=="#tasbih","opened tasbih"); pill=pg.locator("#rbPill"); ok(pill.count()==1,"Back pill shown on tasbih: "+(pill.inner_text() if pill.count() else ""))
    pg.click("[data-tsb=list]"); pg.wait_for_timeout(500)
    inview=pg.evaluate("""(()=>{const on=document.querySelector('#tsbSh .tsbit.on'),sh=document.querySelector('#tsbSh .tsbsh');if(!on||!sh)return 'none';const a=on.getBoundingClientRect(),r=sh.getBoundingClientRect();return a.top>=r.top-2&&a.bottom<=r.bottom+2})()""")
    ok(inview is True,"picker list scrolled to the chosen dhikr: "+str(inview)); pg.click("#tsbSh button[data-tsb=close]")
    pg.click("#rbPill"); pg.wait_for_timeout(1200)
    ok(pg.evaluate("location.hash")=="#namaz-after","Back returns to the dua page"); ok(abs(pg.evaluate("scrollY")-y0)<80,f"scroll restored ({y0} -> {pg.evaluate('scrollY')})")
    # ---- 3. qada ----
    pg.evaluate("localStorage.setItem('qibla-loc',JSON.stringify([22.57,88.36,1]));localStorage.removeItem('nz-att')")
    pg.goto(U+"#home"); pg.reload(); pg.wait_for_selector("#pwBox .pwc",timeout=15000); pg.wait_for_timeout(1500)
    cls=lambda:pg.evaluate("[...document.querySelectorAll('#pwBox .pwc')].map(e=>e.className.replace('pwc ',''))")
    print("start:",cls())
    ok(cls()[0].startswith("open") and cls()[2].startswith("open") and "lock" in cls()[3],"Fajr/Dhuhr/Asr started, Maghrib locked")
    pwc=lambda i:pg.locator("#pwBox .pwc").nth(i)
    pwc(1).click(); pg.wait_for_timeout(600); print("Dhuhr single tap:",cls(),"|",pg.inner_text("#pwBox .pwm"))
    ok("qada" in cls()[1] and pwc(1).inner_text().startswith("Q"),"single tap after time passed = qaḍāʾ (Q)")
    pwc(0).dblclick(); pg.wait_for_timeout(600); print("Fajr double tap:",cls())
    ok(cls()[0].startswith("done"),"double tap = prayed on time (✓)")
    pwc(2).click(); pg.wait_for_timeout(600); print("Asr (time running) single tap:",cls())
    ok(cls()[2].startswith("done") or "cur" in cls()[2] and "done" in cls()[2],"Asr is still running: one tap = on time, instantly")
    pwc(1).dblclick(); pg.wait_for_timeout(600); ok(cls()[1].startswith("done"),"double tap upgrades qaḍāʾ to on time")
    pwc(1).click(); pg.wait_for_timeout(600); ok("done" not in cls()[1] and "qada" not in cls()[1],"single tap on a marked prayer undoes it")
    pwc(1).click(); pg.wait_for_timeout(600)
    print("footer:",pg.inner_text("#pwBox .pwf"))
    ok("qaḍāʾ" in pg.inner_text("#pwBox .pwf"),"footer shows qaḍāʾ count")
    # history + streak: yesterday: 4 on time + isha qada via history circles
    pg.goto(U+"#namaz-att"); pg.wait_for_selector(".atr",timeout=10000); pg.wait_for_timeout(800)
    row=pg.locator(".atr").first
    for j in range(5):
        row.locator("button").nth(j).dblclick() if j<4 else row.locator("button").nth(j).click(); pg.wait_for_timeout(450)
    print("history row:",row.inner_text().replace("\n"," "))
    ok("qaḍāʾ" in row.inner_text() and row.locator("button.qada").count()==1 and row.locator("button.done").count()==4,"history: 4 on time + 1 qaḍāʾ shown")
    # today full too: Fajr done, Dhuhr qada, Asr done  -> need five; mark maghrib/isha not possible (locked). streak counts yesterday only
    st=pg.evaluate("[...document.querySelectorAll('.atst b')].map(e=>e.textContent)"); print("streak/best/pct:",st)
    ok(st[0]=="1" and st[1]=="1","qaḍāʾ day still counts for the streak (1/1)")
    print("errors:",errs); b.close()
