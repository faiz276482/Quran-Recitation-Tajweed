"""Continue reading + khatm plan (#khatm), “✓ Read up to here” in the three views, Muṣḥaf → 📖 Meaning and back to the same āyah."""
import os,json,datetime as D
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    def ctx(day="2027-01-04"):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block",has_touch=True,is_mobile=True,timezone_id="Asia/Kolkata"); c.route(lambda u:not u.startswith(U),lambda r:r.abort()); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
        g.clock.install(time=D.datetime.fromisoformat(day+"T10:00:00+05:30")); g.goto(U+"#home"); g.wait_for_timeout(1200); return g
    ls=lambda g,k:g.evaluate("k=>JSON.parse(localStorage.getItem(k))",k); note=lambda g:g.inner_text("#audNote") if g.query_selector("#audNote") else ""
    def day(g,d): g.clock.set_system_time(D.datetime.fromisoformat(d+"T10:00:00+05:30")); g.evaluate("location.hash='#home'"); g.wait_for_timeout(200); g.evaluate("location.hash='#khatm'"); g.wait_for_timeout(300)
    g=ctx()
    ks=g.evaluate("[...document.querySelectorAll('#hmGrid>*')].map(hmKey).filter(Boolean)"); ok(ks.index("s:khatm")==ks.index("s:prayers")+1,"home card sits right under today’s prayers")
    ok("Start a khatm plan" in g.inner_text("#khBox") and "Continue" not in g.inner_text("#khBox"),"new visitor: only “Start a khatm plan”")
    # continue reading
    g.goto(U+"#surah-18-10"); g.wait_for_timeout(1500); g.evaluate("location.hash='#home'"); g.wait_for_timeout(1500); ok(not ls(g,"last-read"),"a quick look is not saved")
    g.evaluate("location.hash='#surah-36-3'"); g.wait_for_timeout(1500); g.click("#nextA"); g.wait_for_timeout(6500); g.evaluate("location.hash='#home'"); g.wait_for_timeout(500); ok("36:4 · page 440" in g.inner_text("#khBox"),"after a while the place is on home: "+g.inner_text("#khBox .lkr").replace("\n"," "))
    g.click("#khBox .lkr"); g.wait_for_timeout(900); ok(g.inner_text("#num")=="4" and "surah-36-4" in g.url,"tap goes back to 36:4")
    ok(g.locator("[data-khg]").count()==0,"no “Read up to here” without a plan")
    for v,i in (("mus","27"),("full","70")):
        g.click(f"#vt [data-v={v}]"); g.wait_for_timeout(1500)
        g.evaluate(f"location.hash='#surah-36-{i}'"); g.wait_for_timeout(6500); L=ls(g,"last-read"); ok(L["s"]==36 and (L["a"]==13 if v=="mus" else abs(L["a"]-70)<=1),f"{v}: place saved {L['s']}:{L['a']}")
        g.evaluate("location.hash='#home'"); g.wait_for_timeout(400); g.click("#khBox .lkr"); g.wait_for_timeout(1500)
        ok(g.evaluate("view")==v if v=="x" else g.is_visible("#musView" if v=="mus" else "#fa69"),f"{v}: opens again in the same view")
    # form
    g.click("#vt [data-v=ayah]"); g.evaluate("location.hash='#khatm'"); g.wait_for_timeout(400); t=g.inner_text("#khSum"); ok("30 days" in t and "20 pages" in t,"one month by default: "+t)
    g.fill("#khDate","2027-01-05"); g.dispatch_event("#khDate","change"); ok(g.is_disabled("#khStart") and "less than 3 days" in g.inner_text("#khSum"),"two days are refused")
    g.fill("#khDate","2027-01-06"); g.dispatch_event("#khDate","change"); ok(g.is_enabled("#khStart") and "faster than seven days" in g.inner_text("#khSum"),"three days: allowed, with the hadith note")
    g.click("[data-khk=juz]"); ok("2 Feb 2027" in g.inner_text("#khSum") or "Feb 2, 2027" in g.inner_text("#khSum"),"juz a day: "+g.inner_text("#khSum"))
    g.fill("#khPer","11"); g.dispatch_event("#khPer","change"); ok(g.is_disabled("#khStart"),"11 juz a day refused")
    g.click("[data-khk=ram]"); ok(g.is_visible("#nzLocB"),"Ramaḍān asks for a place first"); g.click("#khNoRam")
    ok(g.locator(".khwhy a.reflink").count()>=5,"evidence links open the hadith")
    # finish-by-date plan, five prayers
    g.fill("#khDate","2027-02-02"); g.dispatch_event("#khDate","change"); g.check("#khFive"); g.click("#khStart"); g.wait_for_timeout(300); t=g.inner_text("#khToday"); ok("ages 1–21" in t and "2:141" in t and g.locator(".khfive li").count()==5,"day 1: pages 1–21, up to 2:141, five parts")
    g.fill("#khTo","21"); g.click("#khToB"); g.wait_for_timeout(200); ok("done" in g.inner_text("#khToday") and ls(g,"khatm")["g"]==148,"printed muṣḥaf page 21 = 2:141")
    g.click("#khUn"); g.wait_for_timeout(200); ok(ls(g,"khatm")["g"]==0,"undo")
    # reader buttons: page end, āyah, section end
    g.evaluate("location.hash='#surah-2-1'"); g.wait_for_timeout(1500); g.click("#khAy button"); g.wait_for_timeout(300); ok(ls(g,"khatm")["g"]==8 and "2:1" in note(g) and g.get_attribute("#khAy button","aria-pressed")=="true","Āyah by āyah: up to 2:1")
    g.click("#vt [data-v=full]"); g.wait_for_timeout(800); g.click("#fa3 [data-khg]"); g.wait_for_timeout(200); ok(ls(g,"khatm")["g"]==11,"Full surah: ✓ on āyah 4")
    t=g.inner_text("#fullList .khline"); g.click("#fullList .khline"); g.wait_for_timeout(200); ok("end of section 1 (āyah 7)" in t and ls(g,"khatm")["g"]==14,"section end: "+t)
    g.click("#vt [data-v=mus]"); g.wait_for_timeout(2500); g.evaluate("location.hash='#surah-2-20'"); g.wait_for_timeout(2500); t=g.inner_text("#musKh"); g.click("#musKh button"); g.wait_for_timeout(200); ok("end of page 4 (āyah 24)" in t and ls(g,"khatm")["g"]==31,"Muṣḥaf page end: "+t); g.screenshot(path="/tmp/kh-mus.png")
    g.click("#ma19"); g.wait_for_timeout(200); g.screenshot(path="/tmp/kh-tap.png"); g.click("#musFabs [data-khg]"); g.wait_for_timeout(200); ok("Go back?" in g.inner_text("#csSheet") and ls(g,"khatm")["g"]==31,"going back asks first"); g.click("#csSheet [data-ok]"); g.wait_for_timeout(200); ok(ls(g,"khatm")["g"]==27,"Muṣḥaf: any tapped āyah (2:20)")
    # Meaning and back
    y=g.evaluate("scrollY"); g.click("#musMean"); g.wait_for_timeout(1200); ok(g.inner_text("#num")=="20" and g.is_visible("#en") and "āyah 20" in g.inner_text("#rbPill"),"📖 Meaning opens 2:20 with "+g.inner_text("#rbPill")); g.screenshot(path="/tmp/kh-mean.png")
    g.click("#nextA"); g.wait_for_timeout(300)
    def back(n): 
        g.wait_for_timeout(2500); r=g.evaluate("(()=>{const e=document.getElementById('ma19');if(!e)return null;const q=e.getBoundingClientRect();return [q.top,q.bottom]})()"); ok(g.is_visible("#musView") and r and r[1]>0 and r[0]<844 and g.locator("#ma19.sel").count()==1 and not g.query_selector("#rbPill"),f"{n}: same āyah, selected, on screen {r}")
    g.click("#rbPill"); back("pill"); g.click("#musMean"); g.wait_for_timeout(1000); g.go_back(); back("phone’s Back")
    ok(ls(g,"view")=="mus","the Muṣḥaf stays the chosen view")
    g.click("#musMean"); g.wait_for_timeout(1000); g.click("#vt [data-v=mus]"); g.wait_for_timeout(1500); ok(not g.query_selector("#rbPill"),"choosing the Muṣḥaf tab removes the pill")
    # big jump
    g.evaluate("location.hash='#surah-36-1'"); g.wait_for_timeout(2500); g.click("#musKh button"); g.wait_for_timeout(200); ok("Count all of it" in g.inner_text("#csSheet"),"a big jump asks first"); g.click("#csSheet .row2 [data-csx]"); ok(ls(g,"khatm")["g"]==27,"…and changes nothing when closed")
    # missed days are shared; date passed
    day(g,"2027-01-14"); t=g.inner_text("#khBody"); ok("behind the first plan" in t and "20 days left" in t,"10 days later: behind, 20 days left"); L=g.inner_text("#khToday p"); ok("of 30" in L or "of 31" in L,"bigger part: "+L)
    g.evaluate("location.hash='#home'"); g.wait_for_timeout(300); g.screenshot(path="/tmp/kh-home.png"); day(g,"2027-01-14"); g.screenshot(path="/tmp/kh-page.png",full_page=True)
    day(g,"2027-02-10"); ok("finish date has passed" in g.inner_text("#khToday"),"finish date passed: choose a new one"); g.click("#khToday [data-khe]"); ok(g.is_visible("#khStart") and "read up to" in g.inner_text(".khform"),"new date keeps the place"); g.screenshot(path="/tmp/kh-form.png",full_page=True); g.click("#khCancel")
    # finish
    g.fill("#khTo","604"); g.click("#khToB"); g.click("#csSheet [data-ok]"); g.wait_for_timeout(300); K=ls(g,"khatm"); ok(K.get("fin")==1 and len(K["done"])==1 and "alḥamdu lillāh" in note(g),"page 604 completes the khatm"); g.evaluate("location.hash='#home'"); g.wait_for_timeout(300); ok("Khatm complete" in g.inner_text("#khBox"),"home says so")
    # juz plan targets + every day adds up, by the app's own functions
    r=g.evaluate("""()=>{const o={};for(const [n,K] of [["date",{k:"date",end:"2027-02-02"}],["pages",{k:"pages",per:4}],["juz",{k:"juz",per:1}],["juz3",{k:"juz",per:3}],["short",{k:"pages",per:1}]]){Object.assign(K,{st:"2027-01-04",g0:0,g:0,log:{}});let d=new Date(2027,0,4,12),n1=0,bad=0;
      while(K.g<6236&&n1<700){const s=khDate(d),r=khPlan(K,s),f=khFive(r);if(!(r.tg>K.g)||f[4].to!==r.tg||f.some((x,i)=>x.to<(i?f[i-1].to:r.base)))bad++;if(n==="juz"&&r.tg!==khJuzEnd(n1+1))bad++;K.g=r.tg;K.log[s]=K.g;d.setDate(d.getDate()+1);n1++}o[n]=[n1,K.g,bad]}
      let rt=0;for(let p=1;p<=604;p++)if(khPg(khEnd(p))!==p||khPage(khEnd(p))!==p)rt++;o.rt=rt;return o}"""); ok(r=={"date":[30,6236,0],"pages":[151,6236,0],"juz":[30,6236,0],"juz3":[10,6236,0],"short":[604,6236,0],"rt":0},f"every plan ends exactly at 114:6, no day empty {r}")
    # Ramaḍān plan with a place
    g=ctx("2027-01-04"); g.evaluate("localStorage.setItem('nz-place',JSON.stringify({name:'Kolkata',lat:22.57,lon:88.36,tz:'Asia/Kolkata'}))"); g.reload(); g.wait_for_timeout(800); g.evaluate("location.hash='#khatm'"); g.wait_for_timeout(300); g.click("[data-khk=ram]"); t=g.inner_text("#khSum"); g.click("#khStart"); K=ls(g,"khatm"); ok("29 days" in t and K["st"][:7]=="2027-02" and "Starts" in g.inner_text("#khToday"),f"Ramaḍān: {K['st']} → {K['end']}")
    day(g,K["st"]); ok("ages 1–21" in g.inner_text("#khToday"),"it starts on 1 Ramaḍān")
    day(g,"2027-03-07"); g.click("#khBody [data-khe]"); g.click("[data-khk=ram]"); t=g.inner_text("#khSum"); ok("2028" in t,"too late this year → next Ramaḍān: "+t[:60])
    # reminder text; storage; settings row
    n=g.evaluate("[khNote(0),khNote(1)]"); ok(n[0] and "page" in n[0]["body"] and n[0]["url"]=="#khatm","reminder names today’s part: "+n[0]["body"]); ok(g.evaluate("!ntCfg().khOn"),"reminder is off at first")
    g.evaluate("location.hash='#storage'"); g.wait_for_timeout(1500); ok("Khatm plan" in g.text_content("#toolView"),"Storage lists it on its own")
    ok(not errs,f"no page errors {errs}")
