"""Playback in the background, 🌙 sleep timer, ⤓ Save audio (section / whole sūrah, other qari's audio, Storage). A tone stands in for every recording."""
import os,io,re,time,wave,struct,math
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
def tone(sec):
    f=io.BytesIO(); w=wave.open(f,"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000); w.writeframes(b"".join(struct.pack("<h",int(6000*math.sin(i*.35))) for i in range(int(8000*sec)))); w.close(); return f.getvalue()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--autoplay-policy=no-user-gesture-required"]); errs=[]
    def page(rule=None,sec=1.0,ls=None):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.req=[]; g.rule=rule; body=tone(sec)
        def h(r):
            u=r.request.url
            if u.startswith(U): return r.continue_()
            if not re.search(r"everyayah|islamic\.network",u): return r.abort()
            g.req.append(u); a=(g.rule and g.rule(u)) or "ok"
            if a=="404": return r.fulfill(status=404,headers={"access-control-allow-origin":"*"})
            if a=="hang": return None
            r.fulfill(status=200,body=body,content_type="audio/wav",headers={"access-control-allow-origin":"*"})
        c.route("**/*",h); g.goto(U+"#home"); g.evaluate("o=>{for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]))}",ls or {}); g.reload(); g.wait_for_timeout(300)
        g.evaluate("window.__t=[];['playing','ended'].forEach(e=>au.addEventListener(e,()=>__t.push([e,((au.srcOf||{}).u||'').slice(-10,-4),performance.now()])))"); return g
    go=lambda g,h,v="ayah":(g.goto(U+h),g.wait_for_timeout(600),g.click(f'#vt button[data-v="{v}"]'),g.wait_for_timeout(400)); T=lambda g,s:g.inner_text(s).strip(); note=lambda g:g.evaluate("(document.getElementById('audNote')||{textContent:''}).textContent")
    names=lambda g:[x[1] for x in g.evaluate("__t") if x[0]=="playing"]
    # background: the page is “hidden”, no animation frame ever runs, and the internet goes away after the āyāt ahead are fetched
    for v in ("full","mus"):
        g=page(); go(g,"#surah-113",v); g.evaluate("fullFrom.value=2"); g.click("#fullPlay") if v=="full" else g.evaluate("fullPlay.click()"); g.wait_for_timeout(700)
        g.evaluate("Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});window.requestAnimationFrame=()=>0;document.dispatchEvent(new Event('visibilitychange'))"); g.wait_for_timeout(4300)
        E=g.evaluate("__t"); gaps=[round(E[i+1][2]-E[i][2]) for i in range(len(E)-1) if E[i][0]=="ended"]; ok(names(g)==["113002","113003","113004","113005"] and max(gaps)<250,f"{v}: hidden page plays on to the end, gaps {gaps} ms")
        ok(g.evaluate("KA.el&&KA.el.loop&&KA.el.duration>10"),"…with the quiet sound that keeps the page awake"); g.wait_for_timeout(2500); ok(g.evaluate("!KA.el&&!navigator.mediaSession.metadata&&!au.getAttribute('src')"),"…which stops afterwards, and the card leaves the notifications"); g.close()
    g=page(sec=1.5); go(g,"#surah-113","full"); g.evaluate("fullFrom.value=2"); g.click("#fullPlay"); g.wait_for_timeout(900); g.rule=lambda u:"404"; g.wait_for_timeout(2900); ok(names(g)[:3]==["113002","113003","113004"],"internet lost: the two āyāt ahead still play "+str(names(g))); g.close()
    # a WHOLE collection in the background: a group twice, a single āyah twice, sūrahs, each with its Bismillāh, to the end
    h=page(sec=.5,ls={"collections":[{"id":"c","name":"Night","items":[{"u":"g","g":1,"name":"G","r":2,"items":[{"u":"a","s":112,"r":1}]},{"u":"b","s":2,"a":255,"r":2},{"u":"d","s":113,"r":1},{"u":"e","s":114,"r":1}]}]})
    h.evaluate("""window.__c=[];const P=HTMLMediaElement.prototype,p=P.play;P.play=function(){if(!this.__w&&this.id!=='kaQuiet'){this.__w=1;['playing','ended'].forEach(e=>this.addEventListener(e,()=>__c.push([e,((this.srcOf||{}).u||'').slice(-10,-4),performance.now()])))}return p.call(this)};cpStart(JSON.parse(localStorage.collections)[0],0)"""); h.wait_for_timeout(300)
    h.evaluate("Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});window.requestAnimationFrame=()=>0;document.dispatchEvent(new Event('visibilitychange'))"); h.wait_for_timeout(18000)
    E=h.evaluate("__c"); s=lambda n,k:[f"{n:03d}{i:03d}" for i in range(1,k+1)]; B=["001001"]; want=(B+s(112,4))*2+B+["002255"]*2+B+s(113,5)+B+s(114,6); got=[x[1] for x in E if x[0]=="playing"]; gaps=[round(E[i+1][2]-E[i][2]) for i in range(len(E)-1) if E[i][0]=="ended"]
    ok(got==want,f"a whole collection plays on in the background: {len(got)} of {len(want)} recordings, in order"); ok(max(gaps)<400,f"…with no long silence between sūrahs (longest {max(gaps)} ms)"); h.close()
    g=page(sec=2); go(g,"#surah-113","full"); g.evaluate("fullFrom.value=2"); g.click("#fullPlay"); g.wait_for_timeout(600); m=g.evaluate("[navigator.mediaSession.metadata.title,navigator.mediaSession.metadata.artist,navigator.mediaSession.playbackState]"); ok(m[0]=="Al-Falaq 113:2" and "ʿAfāsī" in m[1] and m[2]=="playing",f"lock screen: {m}"); g.evaluate("msStep(1)"); g.wait_for_timeout(400); ok(names(g)[-1]=="113003","lock screen: next āyah")
    # pause / resume with the in-memory copy
    g.click("#fpPause"); g.wait_for_timeout(200); t=g.evaluate("au.currentTime"); g.click("#fpPause"); g.wait_for_timeout(200); ok(t>0 and g.evaluate("au.currentTime")>=t,"pause and resume keep the place"); 
    # sleep timer
    g.click("#fpSlpB"); ok(g.is_visible("#fpSlp") and not g.is_visible("#fpSpd"),"🌙 opens its choices"); g.screenshot(path="/tmp/slp.png"); g.click("#fpSlp [data-m='15']"); ok("15 min" in T(g,"#fpSlpB"),"button shows the time left"); g.evaluate("SLP.at=Date.now()-1"); n=len(names(g)); g.wait_for_timeout(2600); ok(len(names(g))==n and not g.is_visible("#floatP") and "Sleep timer" in note(g) and g.evaluate("SLP.at")==0,"time is up: the āyah is finished, then it stops"); g.close()
    g=page(sec=.8); go(g,"#surah-113","full"); g.evaluate("fullFrom.value=2"); g.click("#fullPlay"); g.wait_for_timeout(300); g.click("#fpSlpB"); g.click("#fpSlp [data-m='-1']"); g.wait_for_timeout(2500); ok(names(g)==["113002"],"after 1 āyah"); g.evaluate("fullFrom.value=3"); g.click("#fullPlay"); g.wait_for_timeout(2200); ok(names(g)[1:3]==["113003","113004"],"next time it plays normally again"); g.click("#fpStop"); g.close()
    # save audio
    g=page(sec=.6); go(g,"#surah-2-1"); g.click("#surT"); g.wait_for_timeout(200); ok(T(g,"#intro [data-qd]")=="⤓ Save audio","button on the sūrah page"); (g.evaluate("document.getElementById('intro').open=true"),g.click("#intro [data-qd]")); R=g.locator("#qdL .csr"); ok(R.count()==41 and "Whole sūrah" in R.first.inner_text() and "āyāt 1–7" in R.nth(1).inner_text(),"al-Baqarah: whole sūrah + 40 sections"); g.screenshot(path="/tmp/qd1.png")
    g.click("#qdL [data-qs='0']"); g.wait_for_timeout(1200); ok(len([u for u in g.req if "everyayah" in u])==7 and "Delete" in R.nth(1).inner_text() and "Saved" in T(g,"#qdM"),"section 1: 7 āyāt saved"); g.screenshot(path="/tmp/qd2.png"); g.click("#qdSheet .csdone"); ok("1 of 40 sections" in T(g,"#intro [data-qd]"),"…and the page says so: "+T(g,"#intro [data-qd]"))
    g.rule=lambda u:"404"; g.reload(); g.wait_for_timeout(800); g.evaluate("window.__t=[];au.addEventListener('playing',()=>__t.push(['playing',((au.srcOf||{}).u||'').slice(-10,-4),0]))"); g.click('#vt button[data-v="full"]'); g.evaluate("fullFrom.value=2"); g.wait_for_timeout(300); g.click("#fullPlay"); g.wait_for_timeout(2400); ok(names(g)[:3]==["002002","002003","002004"],"no server answers: the saved section plays "+str(names(g)[:3])); g.click("#fpStop")
    # stop midway, failure
    g.rule=lambda u:"hang" if "002012" in u else "ok"; g.evaluate("document.getElementById('intro').open=false"); g.click('#vt button[data-v="ayah"]'); (g.evaluate("document.getElementById('intro').open=true"),g.click("#intro [data-qd]")); g.click("#qdL [data-qs='1']"); g.wait_for_timeout(700); g.click("#qdL [data-qs=stop]"); ok("stay saved" in T(g,"#dlAsk"),"■ Stop asks and says what stays"); g.click("#dlAsk [data-ok]"); g.wait_for_timeout(500); n=g.evaluate("caches.open('qari-v1').then(c=>c.keys()).then(k=>k.length)"); ok(T(g,"#qdM")=="Stopped." and n==7,f"stopped: the unfinished section is removed ({n} files left)")
    g.rule=lambda u:"404" if "002010" in u or "/17.mp3" in u else "ok"; g.click("#qdL [data-qs='1']"); g.wait_for_timeout(900); ok("āyah 10" in T(g,"#qdM") and "Not saved" in T(g,"#qdM"),"a missing āyah: "+T(g,"#qdM")); g.rule=None; g.click("#qdSheet .csdone")
    # another qari
    g.evaluate("rec.value='Husary_128kbps';rec.dispatchEvent(new Event('change'))"); ok(T(g,"#intro [data-qd]")=="⤓ Save audio","another qari: not saved yet"); (g.evaluate("document.getElementById('intro').open=true"),g.click("#intro [data-qd]")); ok("Other qaris on this phone" in T(g,"#qdO") and "ʿAfāsī" in T(g,"#qdO"),"the sheet lists the other qari’s audio"); g.click("#qdL [data-qs='0']"); g.wait_for_timeout(300); t=T(g,"#dlAsk"); ok("already has" in t and "Keep both" in t and "Delete the old audio" in t,"asks: keep both or delete the old audio"); g.screenshot(path="/tmp/qd3.png")
    I=lambda:g.evaluate("Object.keys(qdIx())"); g.click("#dlAsk [data-k=both]"); g.wait_for_timeout(1200); ok(len(I())==2,"keep both"); g.click("#qdL [data-qs='1']"); g.wait_for_timeout(900); ok(not g.query_selector("#dlAsk") and g.evaluate("Object.keys(qdIx()['Husary_128kbps|2']).length")==2,"…not asked again for this qari"); g.click("#qdSheet .csdone")
    g.evaluate("rec.value='Hudhaify_128kbps';rec.dispatchEvent(new Event('change'))"); (g.evaluate("document.getElementById('intro').open=true"),g.click("#intro [data-qd]")); g.click("#qdL [data-qs='0']"); g.click("#dlAsk [data-k=del]"); g.wait_for_timeout(1800); n=g.evaluate("caches.open('qari-v1').then(c=>c.keys()).then(k=>k.length)"); ok(I()==["Hudhaify_128kbps|2"] and n==7,f"delete the old audio: only the new qari is left ({n} files)"); g.click("#qdSheet .csdone")
    # Storage
    g.evaluate("location.hash='#storage'"); g.wait_for_timeout(1200); g.wait_for_selector("[data-stg='qari']"); g.evaluate("document.querySelector(\"[data-stg='qari']\").open=true"); t=T(g,"[data-stg=qari]"); ok("Al-Baqarah (1 of 40 sections)" in t and "Ḥudhayfī" in t or "udhaif" in t.lower() or "Al-Baqarah (1 of 40" in t,"Storage lists it"); g.locator("[data-stg=qari]").screenshot(path="/tmp/qd4.png"); g.click("[data-stg=qari] [data-qdst]"); ok(g.is_visible("#qdSheet"),"…and opens the same sheet"); g.click("#qdSheet .csdone")
    g.click("[data-stdel=qari]"); g.click("#csSheet [data-ok]"); g.wait_for_timeout(700); ok(I()==[] and "Download again" in T(g,"[data-stg=qari]"),"deleted there; Download again is offered"); g.click("[data-stdl=qari]"); g.wait_for_timeout(1800); ok(I()==["Hudhaify_128kbps|2"],"…and brings it back")
    ok(not any(k.startswith("qari-") for k in g.evaluate("Object.keys(bkData())")),"a backup does not claim saved audio"); g.close()
    ok(not errs,f"no page errors {errs[:3]}")
