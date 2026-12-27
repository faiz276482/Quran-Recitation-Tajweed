from playwright.sync_api import sync_playwright
import os,io,wave,struct,math,re,threading,time
EXE=os.environ.get("CHROME_EXE") or None
U=os.environ.get("T120_URL") or "http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
press=lambda g,q:g.click(q if g.is_visible(q) else "#fpPause" if q=="#playB" else "#fpStop")   # while something plays only the player is on the screen (owner, 2026-12-27)
# The players with REAL clips (a short tone stands in for every recording): pause, resume, slow and failing servers, order of play, repeat,
# and the phone's Urdu voice in the floating player (a stand-in voice that is really cut off by cancel(), like a phone's).
def tone(sec):
    f=io.BytesIO(); w=wave.open(f,"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000); w.writeframes(b"".join(struct.pack("<h",int(6000*math.sin(i*.35))) for i in range(int(8000*sec)))); w.close(); return f.getvalue()
CLIP={}
VOICE="""window.SpeechSynthesisUtterance=function(t){this.text=t};window.__said=[];window.__rate=[];(()=>{let cur=null,t=0;const S={getVoices:()=>[{lang:'ur-PK',name:'Urdu',localService:true,default:false}],addEventListener(){},onvoiceschanged:null,
 speak(u){window.__said.push(u.text);window.__rate.push(u.rate);cur=u;setTimeout(()=>{if(cur!==u)return;u.onstart&&u.onstart();t=setTimeout(()=>{if(cur!==u)return;cur=null;u.onend&&u.onend()},window.__VMS||900)},30)},
 cancel(){const u=cur;cur=null;clearTimeout(t);if(u)setTimeout(()=>u.onerror&&u.onerror({error:'canceled'}),0)}};Object.defineProperty(window,'speechSynthesis',{value:S,configurable:true})})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--autoplay-policy=no-user-gesture-required"]); errs=[]
    def page(rule=None,sec=0.7,ls=None):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.req=[]; g.rule=rule; body=CLIP.setdefault(sec,tone(sec))
        def h(r):
            u=r.request.url
            if u.startswith(U): return r.continue_()
            if not re.search(r"everyayah|islamic\.network|alquran\.cloud",u): return r.abort()
            g.req.append(u); a=(g.rule and g.rule(u,len(g.req))) or "ok"
            if a=="404": return r.fulfill(status=404,headers={"access-control-allow-origin":"*"})
            if a=="hang": return None
            if "api.alquran" in u: return r.fulfill(status=404)
            r.fulfill(status=200,body=body,content_type="audio/wav",headers={"access-control-allow-origin":"*","accept-ranges":"none"})
        c.route("**/*",h); g.add_init_script(VOICE); g.add_init_script("try{localStorage.setItem('gd-view',JSON.stringify('list'))}catch(e){}")
        g.goto(U+"#home"); g.evaluate("o=>{for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]))}",ls or {}); g.reload(); g.wait_for_timeout(300)
        g.evaluate("""()=>{window.__ev=[];const P=HTMLMediaElement.prototype;['playing','pause','ended'].forEach(e=>addEventListener(e,x=>x.target.id==='kaQuiet'||__ev.push([e,((x.target.srcOf||{}).u||x.target.src||'').split('/').slice(-2).join('/')]),true));const pl=P.play;P.play=function(){const me=this;if(!me.__l){me.__l=1;['playing','pause','ended'].forEach(e=>me.addEventListener(e,()=>{if(!me.isConnected&&me.id!=='kaQuiet')__ev.push([e,((me.srcOf||{}).u||me.src||'').split('/').slice(-2).join('/')])}))}return pl.call(me)}}""")
        return g
    go=lambda g,h,v="ayah":(g.goto(U+h),g.wait_for_timeout(500),g.click(f'#vt button[data-v="{v}"]'),g.wait_for_timeout(300))
    ev=lambda g,k="playing":[x[1] for x in g.evaluate("__ev") if x[0]==k]; T=lambda g,s:g.text_content(s).strip(); fp=lambda g:g.evaluate("!document.getElementById('floatP').classList.contains('hide')")
    # 1 the card: listen, pause, carry on, end
    g=page(sec=2); go(g,"#surah-112-2"); press(g,"#playB"); g.wait_for_timeout(900); press(g,"#playB"); g.wait_for_timeout(200); t=g.evaluate("au.currentTime"); n=len(g.req)
    ok(T(g,"#playB")=="▶ Listen" and T(g,"#fpPause")=="Resume" if fp(g) else T(g,"#playB")=="▶ Listen","card: pause"); press(g,"#playB"); g.wait_for_timeout(300)
    ok(g.evaluate("au.currentTime")>=t>0.3 and len(g.req)==n and "Pause" in T(g,"#playB"),"…and it carries on where it was, without loading again"); g.wait_for_timeout(1900); ok(T(g,"#playB")=="▶ Listen" and not fp(g),"…at the end the button is back and the player is gone")
    g.close()
    # 2 pause while it still loads
    g=page(rule=lambda u,n:"hang" if n==1 else "ok"); go(g,"#surah-112-2"); press(g,"#playB"); g.wait_for_timeout(500); press(g,"#playB"); g.wait_for_timeout(900)
    ok(len(set(g.req))==1 and not ev(g),"pause while loading: stays paused, no other server is started ("+str(len(set(g.req)))+" server)"); press(g,"#playB"); g.wait_for_timeout(500); ok(len(ev(g))==1,"…and Listen starts it again"); g.close()
    g=page(rule=lambda u,n:"hang" if "112003" in u else "ok"); go(g,"#surah-112","full"); g.fill("#fullFrom","3"); press(g,"#fullPlay"); g.wait_for_timeout(500); g.click("#fpStop"); g.wait_for_timeout(900)
    ok(not ev(g) and len(set(g.req))==1 and not fp(g),"Full surah: Stop while loading stops for good"); g.close()
    # 3 servers that fail
    g=page(rule=lambda u,n:"404" if "everyayah" in u else "ok"); go(g,"#surah-112-2"); press(g,"#playB"); g.wait_for_timeout(500); ok(len(ev(g))==1 and "6223" in ev(g)[0],"first server down: the second one plays"); g.close()
    HU={"fatiha-rec":"Husary_128kbps"}
    for h,v,btn in (("#surah-112-2","ayah","#playB"),("#surah-112","full","#fullPlay")):
        g=page(rule=lambda u,n:"404" if "alafasy" not in u else "ok",ls=HU); go(g,h,v); g.evaluate("fullFrom.value=2") if v=="full" else 0; g.click(btn); g.wait_for_timeout(700); m=g.evaluate("(document.getElementById('audNote')||{textContent:''}).textContent+audioMsg.textContent")
        ok(any("alafasy" in x for x in ev(g)) and "ʿAfāsī" in m,f"{v}: qari can't be loaded → al-ʿAfāsī plays and the app says so"); g.close()
        g=page(rule=lambda u,n:"404"); go(g,h,v); g.evaluate("fullFrom.value=2") if v=="full" else 0; g.click(btn); g.wait_for_timeout(900); m=g.evaluate("(document.getElementById('audNote')||{textContent:''}).textContent+audioMsg.textContent")
        ok("load" in m and T(g,"#playB")=="▶ Listen" and not fp(g),f"{v}: nothing loads → a clear message, the player closes ("+m[:50]+")"); g.close()
    # 4 order in Full surah and Muṣḥaf, with Bismillāh first
    for v in ("full","mus"):
        g=page(sec=0.5); go(g,"#surah-112",v)
        if v=="full": press(g,"#fullPlay")
        else: g.evaluate("document.querySelector('#musView [data-mp],#musView .play,#musView button')"); g.click("#musView >> text=/▶ Play/") if g.query_selector("#musView >> text=/▶ Play/") else g.evaluate("fullPlay.click()")
        g.wait_for_timeout(4200); L=[x.split("/")[-1][:6] for x in ev(g)]; ok(L==["001001","112001","112002","112003","112004"],f"{v}: Bismillāh, then every āyah once, in order {L}"); ok(not fp(g),"…and the player closes at the end"); g.close()
    # 5 repeat, and keep playing
    g=page(sec=0.4); go(g,"#surah-112-2"); g.evaluate("loop.checked=true"); press(g,"#playB"); g.wait_for_timeout(1900); n=len(ev(g)); ok(n>=3 and len(set(g.req))==1,f"Repeat the āyah: played {n} times"); g.evaluate("loop.checked=false"); g.wait_for_timeout(700); m=len(ev(g)); g.wait_for_timeout(700); ok(len(ev(g))==m,"…and stops when Repeat is off"); g.close()
    g=page(sec=0.4,ls={"contPlay":True}); go(g,"#surah-112-2"); press(g,"#playB"); g.wait_for_timeout(2600); L=[x.split("/")[-1][:6] for x in ev(g)]; ok(L==["112002","112003","112004"],f"Keep playing to the end of the surah {L}"); g.close()
    # 6 the phone's Urdu voice in the floating player
    V={"lang":"ur","ur-au":"tts","ut":"jg"}
    for v,btn in (("ayah","#playB"),("full","#fullPlay"),("mus",None)):
        g=page(sec=0.5,ls={**V,"lmode":"both"}); go(g,"#surah-112-2" if v=="ayah" else "#surah-112",v); g.evaluate("window.__VMS=2500;fullFrom.value=2")
        g.click(btn) if btn else g.evaluate("fullPlay.click()"); g.wait_for_timeout(1300); n=g.evaluate("__said.length")
        ok(n==1 and fp(g) and "Pause" in T(g,"#fpPause") and T(g,"#fpLbl").startswith("Translation · Āyah 2") and g.is_visible("#fpRange") and g.evaluate("+fpRange.value")>0,f"{v}: phone voice reads, with a moving seek bar → the player says Pause, “{T(g,'#fpLbl')}”")
        g.click("#fpPause"); g.wait_for_timeout(3000); ok(g.evaluate("__said.length")==1 and "Resume" in T(g,"#fpPause") and len(ev(g))==1,f"{v}: Pause really pauses it (nothing goes on by itself)")
        g.click("#fpPause"); g.wait_for_timeout(300); s=g.evaluate("__said"); ok(len(s)==2 and s[0].endswith(s[1]) and "Pause" in T(g,"#fpPause") and len(ev(g))==1,f"{v}: Resume carries on from the same place, the āyah does not start over")
        if v=="full":
            g.wait_for_timeout(3000); ok([x.split("/")[-1][:6] for x in ev(g)][:2]==["112002","112003"],"full: …and then the next āyah follows")
        g.click("#fpStop"); g.wait_for_timeout(300); n=g.evaluate("__said.length"); k=len(ev(g)); g.wait_for_timeout(2800); ok(not fp(g) and g.evaluate("__said.length")==n and len(ev(g))==k and T(g,"#playB")=="▶ Listen",f"{v}: Stop ends it and the buttons are back"); g.close()
    g=page(ls={**V,"lmode":"tr","play-rate":1.5}); go(g,"#surah-112-2"); g.evaluate("window.__VMS=2000"); press(g,"#playB"); g.wait_for_timeout(400); ok(abs(g.evaluate("__rate[0]")-1.425)<.01,"the player's speed works for the phone voice too"); g.click("#fpPause"); g.wait_for_timeout(200); press(g,"#playB"); g.wait_for_timeout(200); ok(g.evaluate("__said.length")==2 and "Pause" in T(g,"#fpPause"),"paused in the player: ▶ Listen on the card carries on too")
    g.click("#fpPause"); g.click("#nav button[data-i='2']"); g.wait_for_timeout(300); ok(not fp(g),"another āyah while paused: the player closes"); g.evaluate("setLmode('qari')"); press(g,"#playB"); g.wait_for_timeout(500); ok([x.split("/")[-1][:6] for x in ev(g)]==["112003"],"…and Listen plays the new āyah"); g.close()
    g=page(ls={**V,"lmode":"tr"}); go(g,"#surah-2-255"); g.evaluate("window.__VMS=60000"); press(g,"#playB"); g.wait_for_timeout(1500); full=g.evaluate("trText(254)[0].replace(/[()]/g,' ')"); pos=lambda:g.evaluate("+fpRange.value"); last=lambda:g.evaluate("__said[__said.length-1]")
    a=pos(); g.wait_for_timeout(1500); ok(0<a<pos(),"long āyah: the seek bar moves with the voice"); g.click("#fpSpdB"); g.wait_for_timeout(150); ok(g.is_visible("#fpSpd button[data-r='2']"),"tap 1×: the speed choices open"); a=pos(); g.click("#fpSpd button[data-r='2']"); g.wait_for_timeout(300)
    ok(abs(g.evaluate("__rate[__rate.length-1]")-1.9)<.01 and full.find(last())>20 and abs(pos()-a)<40,"…2× is used at once, from the same place"); g.evaluate("fpRange.value=600;fpRange.dispatchEvent(new Event('input'));fpRange.dispatchEvent(new Event('change'))"); g.wait_for_timeout(300); p1=full.find(last())/len(full); ok(.5<p1<.7 and abs(pos()-600)<40,f"drag the bar to 60 %: the voice reads from there ({p1:.2f})")
    g.click("#fpBack"); g.wait_for_timeout(200); p2=full.find(last())/len(full); g.click("#fpFwd"); g.wait_for_timeout(200); ok(p2<p1-.03 and full.find(last())/len(full)>p2,"↺5 and 5↻ jump back and forward"); n=g.evaluate("__said.length"); g.click("#fpPause"); g.click("#fpBack"); g.wait_for_timeout(300); a=pos(); ok(g.evaluate("__said.length")==n and fp(g),"seeking while paused stays silent"); g.click("#fpPause"); g.wait_for_timeout(200); ok(g.evaluate("__said.length")==n+1 and abs(pos()-a)<40,"…Resume reads from the new place")
    g.evaluate("window.__VMS=100;fpRange.value=950;fpRange.dispatchEvent(new Event('change'))"); g.wait_for_timeout(2500); ok(not fp(g) and T(g,"#playB")=="▶ Listen","…and it ends by itself"); g.close()
    # 7 recorded translation: pause / resume
    g=page(sec=2,ls={"lang":"en","lmode":"tr"}); go(g,"#surah-112-2"); press(g,"#playB"); g.wait_for_timeout(900); g.click("#fpPause"); g.wait_for_timeout(200); t=g.evaluate("fpPause.textContent"); n=len(ev(g)); press(g,"#playB"); g.wait_for_timeout(300); ok("Resume" in t and "Pause" in T(g,"#fpPause") and len(ev(g))==n+1,"recorded translation: pause in the player, carry on from the card"); g.close()
    # 8 a collection, and a duʿāʾ āyah
    g=page(sec=0.35,ls={"collections":[{"id":"c1","name":"Test","items":[{"u":"a","s":112,"a":2,"r":2},{"u":"b","s":114,"a":1,"e":2,"r":1}],"s":[]}]}); g.goto(U+"#quran"); g.wait_for_timeout(400); g.evaluate("[...document.querySelectorAll('.chips button')].find(b=>/Test/.test(b.textContent)).click()"); g.wait_for_timeout(300); g.click("#cpPlayB"); g.wait_for_timeout(5200)
    L=[x.split("/")[-1][:6] for x in ev(g)]; ok(L==["001001","112002","112002","001001","114001","114002"],f"collection: right order and repeats {L}"); ok("Finished" in T(g,"#cpMsg") and not fp(g),"…and it finishes"); g.close()
    def dua(rule): g=page(sec=0.35,rule=rule); g.goto(U+"#dua-s-pillars"); g.wait_for_timeout(500); g.click("#pil-shahadah summary"); g.wait_for_timeout(500); g.evaluate("document.querySelector('#pil-shahadah [data-dqplay]').click()"); g.wait_for_timeout(250); return g
    g=dua(lambda u,n:"404" if "everyayah" in u else "ok"); on=g.evaluate("document.querySelector('#pil-shahadah [data-dqplay]').textContent"); g.wait_for_timeout(1500); ok(len(ev(g))>=1 and "Stop" in on and "Stop" not in g.evaluate("document.querySelector('#pil-shahadah [data-dqplay]').textContent"),"āyah card in a guide: the second server is used when the first is down, and the button comes back"); g.close()
    g=dua(lambda u,n:"404"); g.wait_for_timeout(900); ok("load" in g.evaluate("(document.getElementById('audNote')||{textContent:''}).textContent") and "Stop" not in g.evaluate("document.querySelector('#pil-shahadah [data-dqplay]').textContent"),"…nothing loads: a message, not silence"); g.close()
    ok(not errs,"no page errors "+str(errs[:2])); b.close()
