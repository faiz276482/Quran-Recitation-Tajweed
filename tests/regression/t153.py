"""A duʿāʾ, a hadith and a Quran duʿāʾ play in the bottom player (owner, 2026-12-28): seek bar, pause / resume, stop, and the words light up,
also in the practise sheet. The last two āyāt of al-Baqarah show both āyāt; the three Quls and al-Kāfirūn stand as one block each; every guide's
main page has a share button (its link and a picture of the page)."""
from playwright.sync_api import sync_playwright
import os,io,wave,struct,math,re
EXE=os.environ.get("CHROME_EXE") or None;U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
def tone(sec):
    f=io.BytesIO();w=wave.open(f,"wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(8000);w.writeframes(b"".join(struct.pack("<h",int(6000*math.sin(i*.35))) for i in range(int(8000*sec))));w.close();return f.getvalue()
FP="()=>({show:!document.getElementById('floatP').classList.contains('hide'),lbl:document.getElementById('fpLbl').textContent,btn:document.getElementById('fpPause').title,seek:!document.getElementById('fpSeek').classList.contains('off'),t:document.getElementById('fpT').textContent,bar:!!document.getElementById('dFocusBar')&&getComputedStyle(document.getElementById('dFocusBar')).display!=='none',w:!!CSS.highlights.get('rdw'),z:+getComputedStyle(document.getElementById('floatP')).zIndex})"
CEN="(()=>{const f=document.getElementById('floatP').getBoundingClientRect(),p=document.getElementById('fpPause').getBoundingClientRect(),v=id=>document.getElementById(id).checkVisibility({visibilityProperty:true});return [Math.round(f.left+f.width/2-(p.left+p.width/2)),v('fpSpdB'),v('fpSlpB')]})()"
# the phone's voice: a fake that "speaks" 15 letters a second and says when it starts and ends
VOICE="""(()=>{const S=window.speechSynthesis,q=[];let cur=null;window.__said=[];window.SpeechSynthesisUtterance=function(t){this.text=t};   // the fake voices are plain objects, which a real utterance refuses
 const run=()=>{if(cur||!q.length)return;cur=q.shift();window.__said.push(cur.text);const u=cur;u.onstart&&u.onstart({});u._t=setTimeout(()=>{cur=null;u.onend&&u.onend({});run()},Math.max(300,u.text.length/15*1000))};
 S.speak=u=>{q.push(u);run()};S.cancel=()=>{q.length=0;if(cur){clearTimeout(cur._t);const u=cur;cur=null;u.onerror&&u.onerror({error:'interrupted'})}};
 S.getVoices=()=>[{lang:'ar-SA',name:'A',voiceURI:'A',localService:true},{lang:'en-US',name:'E',voiceURI:'E',localService:true},{lang:'ur-PK',name:'U',voiceURI:'U',localService:true}]})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--autoplay-policy=no-user-gesture-required"]);errs=[]
    c=b.new_context(viewport={"width":390,"height":844},service_workers="block");g=c.new_page();g.on("pageerror",lambda e:errs.append(str(e)))
    body=tone(6)
    def h(r):
        u=r.request.url
        if u.startswith(U) or re.search(r"jsdelivr|githubusercontent",u):return r.continue_()
        if re.search(r"everyayah|islamic\.network",u):return r.fulfill(status=200,body=body,content_type="audio/wav",headers={"access-control-allow-origin":"*"})
        return r.abort()
    c.route("**/*",h);c.add_init_script(VOICE);c.add_init_script("window.__h={};const M=navigator.mediaSession,h0=M.setActionHandler.bind(M);M.setActionHandler=(k,f)=>{__h[k]=f;h0(k,f)}")
    LOCK="[navigator.mediaSession.metadata&&navigator.mediaSession.metadata.title,navigator.mediaSession.playbackState]"
    g.goto(U+"#home");g.evaluate("localStorage.setItem('tts-voice-ar','\"\"');localStorage.setItem('tts-userec','false')")
    go=lambda h,w=1800:(g.goto("about:blank"),g.goto(U+h),g.wait_for_timeout(w))
    # the last two āyāt of al-Baqarah, before sleep
    go("#dua-s-sleep/q:baqarah_end2");n=g.evaluate("document.querySelectorAll('[data-dq=\"baqarah_end2\"] .nzar').length");ok(n==2,f"Before Sleep: the last two āyāt of al-Baqarah show both āyāt ({n})")
    # a Quran duʿāʾ in the player: seek bar, pause, resume, stop
    g.click('[data-dq="baqarah_end2"] [data-dqplay]');g.wait_for_timeout(2500);s=g.evaluate(FP)
    ok(s["show"] and s["seek"] and s["btn"]=="Pause" and "285" in s["lbl"] and not s["bar"],f"the qari: the bottom player with its seek bar and the āyah, no second bar {s}")
    k=g.evaluate(CEN);ok(abs(k[0])<=2 and k[1] and k[2] and g.inner_text("#fpSlp [data-m='-1']")=="1 āyah",f"the qari: speed and the sleep timer (“1 āyah”), Pause in the middle {k}")
    g.wait_for_timeout(5000);ok("286" in g.evaluate(FP)["lbl"],"the next āyah: the player says 286 "+g.evaluate(FP)["lbl"])
    g.click("#fpPause");g.wait_for_timeout(400);ok(g.evaluate(FP)["btn"]=="Resume","Pause");a=g.evaluate(FP)["t"];g.wait_for_timeout(1200);ok(g.evaluate(FP)["t"]==a,"…really paused")
    g.click("#fpPause");g.wait_for_timeout(1200);ok(g.evaluate(FP)["btn"]=="Pause","Resume")
    # the qari's seek bar is not checked here: this test's fake server cannot answer part of a file, so the browser cannot jump in it (the phone's voice is checked below)
    g.click("#fpStop");g.wait_for_timeout(400);ok(not g.evaluate(FP)["show"] and "Qari" in g.inner_text('[data-dq="baqarah_end2"] [data-dqplay]'),"■ stops it and the card's button is back")
    # a duʿāʾ read by the phone's voice
    go("#dua-s-sleep/sl_bismika");g.click('.nzdk [data-hsay="ar"] >> nth=0');g.wait_for_timeout(1000);s=g.evaluate(FP)
    ok(s["show"] and s["seek"] and s["lbl"].startswith("Arabic") and s["w"],f"a duʿāʾ: the player, the seek bar and the word highlight {s}")
    g.click("#fpPause");g.wait_for_timeout(300);n=len(g.evaluate("window.__said"));g.wait_for_timeout(1200);ok(g.evaluate(FP)["btn"]=="Resume" and len(g.evaluate("window.__said"))==n,"Pause stops the voice")
    g.click("#fpPause");g.wait_for_timeout(500);ok(g.evaluate(FP)["btn"]=="Pause" and len(g.evaluate("window.__said"))>n,"Resume reads on")
    first=g.evaluate("window.__said[0]");g.evaluate("()=>{const r=document.getElementById('fpRange');r.value=700;r.dispatchEvent(new Event('input'));r.dispatchEvent(new Event('change'))}");g.wait_for_timeout(300)
    ok(len(g.evaluate("window.__said.at(-1)"))<len(first),"the seek bar jumps in the phone's voice: it reads on from a later word")
    L=g.evaluate(LOCK);ok(L[0] and L[0].startswith("Arabic") and L[1]=="playing",f"the lock screen shows the duʿāʾ, not the Quran reader {L}")
    g.evaluate("__h.pause()");g.wait_for_timeout(300);ok(g.evaluate(FP)["btn"]=="Resume" and g.evaluate(LOCK)[1]=="paused","the lock screen's Pause pauses it")
    g.evaluate("__h.play()");g.wait_for_timeout(300);ok(g.evaluate(FP)["btn"]=="Pause" and g.evaluate(LOCK)[1]=="playing","…and Play goes on")
    h0=g.evaluate("location.hash");g.evaluate("__h.previoustrack()");g.wait_for_timeout(300);ok(g.evaluate("location.hash")==h0 and g.evaluate(FP)["show"],"back starts the duʿāʾ again and never moves the reader")
    g.evaluate("__h.stop()");g.wait_for_timeout(2300);ok(not g.evaluate(FP)["show"] and g.evaluate(LOCK)==[None,"none"],"the lock screen's ■ stops it, and the card leaves the notifications")
    # a player that cannot change speed (the natural Arabic voice) has no speed button
    g.evaluate("(()=>{window.__m={duration:9,currentTime:0,paused:false,hold(){this.paused=true},go(){this.paused=false}};fpOwn({m:__m,stop:()=>fpFree(__m),lbl:()=>'test',noRate:1})})()");g.wait_for_timeout(300)
    k=g.evaluate(CEN);ok(g.evaluate(FP)["show"] and not k[1] and k[2] and abs(k[0])<=2,f"a player that cannot change speed keeps the button's place: Pause in the middle {k}");g.click("#fpPause");ok(g.evaluate("__m.paused"),"…its Pause");g.click("#fpStop");g.wait_for_timeout(300);ok(g.is_visible("#fpSpdB") or not g.evaluate(FP)["show"],"…and ■")
    # 🌙 the sleep timer for a duʿāʾ (owner, 2026-12-28): “This one” stops at its end; minutes stop at the end of the one being read
    go("#dua-s-sleep/sl_bismika");g.click('.nzdk [data-hsay="ar"] >> nth=0');g.wait_for_timeout(600);g.click("#fpSlpB");ok(g.inner_text("#fpSlp [data-m='-1']")=="This one","a duʿāʾ: the sleep timer offers “This one”")
    g.click("#fpSlp [data-m='-1']");ok("This one" in g.inner_text("#fpSlpB"),"…and shows it on its button");g.wait_for_timeout(5000)
    ok(not g.evaluate(FP)["show"] and "Sleep timer" in g.inner_text("body") and not g.evaluate("SLP.one"),"…the duʿāʾ ends, the timer says it stopped and is off again")
    g.evaluate("localStorage.setItem('du-view','\"list\"')");go("#dua-s-sleep");n0=g.evaluate("(window.__said||[]).length");g.click("#dPlayAll");g.wait_for_timeout(1500)
    g.click("#fpSlpB");ok(g.inner_text("#fpSlp [data-m='-1']")=="1 āyah","Play all, a Quran duʿāʾ: the timer offers “1 āyah”");g.click("#fpSlp [data-m='15']");g.evaluate("SLP.at=Date.now()-1");g.wait_for_timeout(9000)
    ok("Play all" in g.inner_text("#dPlayAll") and not g.evaluate(FP)["show"],"…its time is up: it stops at the end of the āyah, and Play all stops too")
    g.evaluate("localStorage.setItem('du-view','\"cards\"')");go("#dua-s-sleep/sl_bismika")
    # practise sheet: Listen first lights the words on the sheet, under the player
    g.click('.nzdk [data-ptpractice] >> nth=0');g.wait_for_timeout(600);g.click("#ptListen");g.wait_for_timeout(1000);s=g.evaluate(FP)
    on=g.evaluate("(()=>{const h=CSS.highlights.get('rdp');if(!h)return false;for(const r of h)return document.getElementById('ptText').contains(r.startContainer);return false})()")
    ok(s["show"] and s["seek"] and s["z"]>70 and on,f"practise: Listen first lights the words on the sheet, the player stands over it {s}")
    g.click("#fpStop");g.click("#ptClose")
    # a hadith in the practise sheet
    go("#hadith-bukhari-1",3500);g.click("article.hd [data-ptpractice] >> nth=0");g.wait_for_timeout(600);g.click("#ptListen");g.wait_for_timeout(1500);s=g.evaluate(FP)
    ok(s["show"] and s["seek"],f"hadith practise: the player and its seek bar {s}");g.click("#fpStop")
    # the three Quls and al-Kāfirūn: one block each
    go("#dua-s-sleep/q:quls");q=g.evaluate("(()=>{const d=document.querySelector('[data-dq=\"quls\"]');return [d.querySelectorAll('.nzar').length,d.querySelectorAll('.nzay').length,d.querySelectorAll('.nztl').length]})()");ok(q==[3,15,3],f"three Quls: Arabic, transliteration and meaning, one block for each sūrah {q}")
    go("#dua-s-sleep/q:kafirun");q=g.evaluate("(()=>{const d=document.querySelector('[data-dq=\"kafirun\"]');return [d.querySelectorAll('.nzar').length,d.querySelectorAll('.nzay').length,d.querySelectorAll('.dqs').length]})()");ok(q==[1,6,1],f"al-Kāfirūn as one block {q}")
    g.click('[data-dq="kafirun"] [data-dqplay]');g.wait_for_timeout(2500);ok(g.evaluate("!!document.querySelector('[data-dq=\"kafirun\"] .nzay.rdcOn')"),"the qari's highlight follows the āyah inside the block");g.click("#fpStop")
    # share a guide
    for gd in ["guides","pillars","ramguide","hajjguide","prayers","bidah","shirk","virasat","purify"]:
        go("#dua-s-"+gd,1200)
        if not g.locator(f'[data-gdshare="{gd}"]').count():ok(False,"no share button on "+gd);continue
        g.click(f'[data-gdshare="{gd}"]');g.wait_for_timeout(2500);t=g.evaluate("(()=>{const s=document.querySelector('.shw pre');return [s&&s.textContent,!!document.querySelector('#shPic img')]})()")
        ok(t[0] and ("#dua-s-"+gd) in t[0] and t[1],f"{gd}: Share gives the page's link and its picture")
    g.screenshot(path="/tmp/t153.png")
    # the natural Arabic voice, faked: a worker that answers with silent parts (owner's screenshot, 2026-12-28: patchy tint, player off centre), light and dark
    WK="""window.Worker=class{postMessage(m){const me=this;if(m.type==='init')setTimeout(()=>me.onmessage&&me.onmessage({data:{type:'ready'}}),50);
     if(m.type==='say'){const n=m.chunks.length;m.chunks.forEach((t,i)=>setTimeout(()=>{const sr=16000,pcm=new Float32Array(Math.round(sr*Math.max(1,t.length/12)));me.onmessage&&me.onmessage({data:{type:'pcm',id:m.id,i,n,pcm,sr}})},80*(i+1)))}}terminate(){}}"""
    SHOT=os.environ.get("SHOT")
    for scheme in("light","dark"):
        c2=b.new_context(viewport={"width":390,"height":844},service_workers="block",color_scheme=scheme);g=c2.new_page();g.on("pageerror",lambda e:errs.append(str(e)))
        c2.route("**/*",h);c2.add_init_script(WK);c2.add_init_script("window.__media=[];const P0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!__media.includes(this))__media.push(this);return P0.call(this)}");g.goto(U+"#home");g.evaluate("localStorage.setItem('tts-voice-ar','\"piper\"');localStorage.setItem('tts-userec','false')")
        if scheme=="dark":g.evaluate("localStorage.setItem('play-rate','1.25')")   # a saved speed applies from the start
        go("#hadith-bukhari-1",4000);g.wait_for_selector("article.hd.now",timeout=60000);g.wait_for_timeout(600)
        g.click("article.hd.now [data-ptpractice]");g.wait_for_timeout(400);g.click("#ptListen");g.wait_for_timeout(2500)
        R=g.evaluate("(()=>{const p=document.getElementById('ptText'),h=CSS.highlights.get('rdp');let on=false;if(h)for(const r of h)on=p.contains(r.startContainer);return {on,rdc:!!CSS.highlights.get('rdc'),rdw:!!CSS.highlights.get('rdw'),bg:getComputedStyle(p).backgroundColor}})()")
        ok(R["on"] and not R["rdc"] and not R["rdw"] and R["bg"] in("rgba(0, 0, 0, 0)","transparent"),f"{scheme}, practise with the natural voice: no tint behind the words, only the word being read is marked {R}")
        op=g.evaluate("(()=>{const h=CSS.highlights.get('rdp');let w=null;if(h)for(const r of h)w=r.startContainer.parentElement.closest('.pw');return w&&getComputedStyle(w).opacity})()")
        ok(op=="1",f"{scheme}: the word being read is not dimmed (opacity {op})")
        k=g.evaluate(CEN);ok(abs(k[0])<=2 and k[1] and k[2],f"{scheme}: the natural voice has speed and the sleep timer, Pause in the middle {k}")
        if SHOT:g.screenshot(path=SHOT+f"-practise-natural-{scheme}.png")
        # a jump back after scrolling down: the word comes back below the page's own header
        g.evaluate("(()=>{let e=document.getElementById('ptText');while(e&&!(getComputedStyle(e).overflowY.match(/auto|scroll/)&&e.scrollHeight>e.clientHeight))e=e.parentElement;window.__sc=e;if(e)e.scrollTop=e.scrollHeight})()")
        g.evaluate("()=>{const r=document.getElementById('fpRange');r.value=0;r.dispatchEvent(new Event('input'));r.dispatchEvent(new Event('change'))}");g.wait_for_timeout(1500)
        W=g.evaluate("(()=>{const h=CSS.highlights.get('rdp');let r=null;if(h)for(const x of h)r=x.getBoundingClientRect();const hd=document.querySelector('#ptSheet .lkhd').getBoundingClientRect();return r&&[Math.round(r.top),Math.round(hd.bottom)]})()")
        ok(W and W[0]>=W[1],f"{scheme}: after a jump back the word is below the sticky header {W}")
        # speed (owner, 2026-12-28): the same <audio> plays faster, its pitch kept, from where it was
        V="(()=>{const a=__media.filter(m=>/^blob:/.test(m.src)&&m.id!=='kaQuiet').pop();return a&&[a.playbackRate,a.preservesPitch,+a.currentTime.toFixed(1),a.paused]})()"
        g.wait_for_timeout(1500);a0=g.evaluate(V);g.click("#fpSpdB");g.click("#fpSpd [data-r='1.5']");g.wait_for_timeout(300);a1=g.evaluate(V)
        ok(a0 and a0[0]==(1.25 if scheme=="dark" else 1),f"{scheme}: the saved speed from the start {a0}")
        ok(a1 and a1[0]==1.5 and a1[1] and a1[2]>=a0[2] and not a1[3],f"{scheme}: 1.5× mid-part, the pitch kept, going on from the same place {a0} → {a1}")
        D=g.evaluate("(()=>{const t=document.getElementById('fpD').textContent.split(':');return +t[0]*60+ +t[1]})()")
        def jump(fr):
            g.evaluate("v=>{const r=document.getElementById('fpRange');r.value=v;r.dispatchEvent(new Event('input'));r.dispatchEvent(new Event('change'))}",int(fr*1000));g.wait_for_timeout(700)
            t=g.evaluate("(()=>{const t=document.getElementById('fpT').textContent.split(':');return +t[0]*60+ +t[1]})()");return t
        for fr in(.7,.15,.17):
            t=jump(fr);ok(abs(t-fr*D)<=3,f"{scheme}: a jump to {int(fr*100)}% lands there ({t} s of {D} s)")
        g.click("#fpPause");t=jump(.5);g.wait_for_timeout(800);p=g.evaluate(V);ok(p[3] and g.evaluate(FP)["btn"]=="Resume" and abs(t-.5*D)<=3,f"{scheme}: a jump while paused stays paused, at the new place {p}")
        g.click("#fpPause");g.wait_for_timeout(800);ok(not g.evaluate(V)[3] and g.evaluate(V)[0]==1.5,"…Resume goes on, at the speed chosen")
        g.click("#fpSpdB");g.click("#fpSpd [data-r='1']")
        g.click("#ptExit");g.wait_for_timeout(400)
        # the same voice on the hadith card: one soft tint behind the whole text
        g.click("article.hd.now [data-hsay=ar]");g.wait_for_timeout(2500)
        R=g.evaluate("(()=>({box:!!document.querySelector('article.hd.now .hdar.rdcOn'),rdc:!!CSS.highlights.get('rdc'),rdw:!!CSS.highlights.get('rdw')}))()")
        ok(R["box"] and not R["rdc"] and R["rdw"],f"{scheme}, hadith card with the natural voice: one tint behind the text, the moving word on it {R}")
        if SHOT:g.screenshot(path=SHOT+f"-hadith-natural-{scheme}.png")
        g.click("#fpStop");c2.close()
    # review of 6741ae2: a slow natural voice (its first part comes after 2.5 s)
    WKD=WK.replace("80*(i+1)","2500+80*i")
    MED="window.__media=[];window.__clickAt=0;addEventListener('click',()=>{__clickAt=performance.now()},true);const P0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!__media.includes(this))__media.push(this);(this.__plays=this.__plays||[]).push(performance.now());if(window.__deny&&/^blob:/.test(this.src)&&this.src!==window.__silent)return Promise.reject(new DOMException('denied','NotAllowedError'));return P0.call(this)}"
    c2=b.new_context(viewport={"width":390,"height":844},service_workers="block");g=c2.new_page();g.on("pageerror",lambda e:errs.append(str(e)))
    c2.route("**/*",h);c2.add_init_script(WKD);c2.add_init_script(MED);g.goto(U+"#home");g.evaluate("localStorage.setItem('tts-voice-ar','\"piper\"');localStorage.setItem('tts-userec','false');localStorage.setItem('du-view','\"list\"')")
    # 1. Play all: the sleep timer and the quiet loop live through the wait between two duʿāʾ
    go("#dua-s-emosick");g.click("#dPlayAll");g.wait_for_timeout(3500);g.click("#fpSlpB");g.click("#fpSlp [data-m='15']")
    DK="((document.querySelector('.dsec [data-hsay=\"ar\"].on')||{closest:()=>null}).closest('details')||{dataset:{}}).dataset.dk||null"
    PL="!!__media.filter(m=>/^blob:/.test(m.src)&&m.id!=='kaQuiet'&&m.src!==piperUnlock.u).some(m=>!m.paused)"
    first=g.evaluate(DK);g.wait_for_timeout(3000);g.evaluate("()=>{const r=document.getElementById('fpRange');r.value=r.max;r.dispatchEvent(new Event('input'));r.dispatchEvent(new Event('change'))}")
    smp=[];sw=None
    for _ in range(80):
        g.wait_for_timeout(250);k=g.evaluate(f"[{DK},SLP.at>0,!!KA.el&&!KA.el.paused,{PL}]");smp.append(k)
        if k[0] and k[0]!=first and k[3]:sw=k;break
    gapn=sum(1 for k in smp if not k[3])
    ok(first and sw and gapn>=6 and all(k[1] and k[2] for k in smp),f"Play all with a slow voice: the 15-minute timer and the quiet loop live through the {gapn*0.25:.1f} s wait into the next duʿāʾ {first} → {sw} {[k for k in smp if not (k[1] and k[2])][:2]}")
    g.evaluate("SLP.at=Date.now()-1");g.wait_for_timeout(16000);ok("Play all" in g.inner_text("#dPlayAll") and "Sleep timer" in g.inner_text("body"),"…and it still stops when its time is up")
    # 2. the natural voice's <audio> is started inside the tap (iPhones), and a refused play is shown, not hidden
    go("#dua-s-emosick");g.evaluate("window.__media=[]");g.click("#dPlayAll");g.wait_for_timeout(300)
    t=g.evaluate("(()=>{const a=__media.find(m=>/^blob:/.test(m.src)&&m.id!=='kaQuiet');return a&&a.__plays[0]-__clickAt})()");ok(t is not None and t<150,f"the natural voice's sound is started in the tap itself, before its first part is made ({t} ms)")
    g.click("#dPlayAll");g.wait_for_timeout(300);g.evaluate("window.__silent=piperUnlock.u;window.__deny=1");g.click("#dPlayAll");g.wait_for_timeout(4000)
    ok(g.evaluate(FP)["btn"]=="Resume" and "Tap play again" in g.inner_text("body"),f"the phone refuses to play: the player shows paused and says so {g.evaluate(FP)}")
    g.evaluate("window.__deny=0");g.click("#fpPause");g.wait_for_timeout(800);ok(g.evaluate(FP)["btn"]=="Pause" and g.evaluate("!__media.filter(m=>/^blob:/.test(m.src)&&m.id!=='kaQuiet').pop().paused"),"…one tap on ▶ plays")
    # 3. a pause that is not ours (a call, another app): seen at once, and one tap goes on
    g.evaluate("__media.filter(m=>/^blob:/.test(m.src)&&m.id!=='kaQuiet').pop().pause()");g.wait_for_timeout(600)
    ok(g.evaluate(FP)["btn"]=="Resume" and g.evaluate("navigator.mediaSession.playbackState")=="paused","the phone pauses the sound: player and lock screen show it paused")
    g.click("#fpPause");g.wait_for_timeout(600);ok(g.evaluate(FP)["btn"]=="Pause" and g.evaluate("!__media.filter(m=>/^blob:/.test(m.src)&&m.id!=='kaQuiet').pop().paused"),"…one tap goes on")
    g.evaluate("(()=>{const a=__media.filter(m=>/^blob:/.test(m.src)&&m.id!=='kaQuiet').pop();a.pause();setTimeout(()=>a.play(),300)})()");g.wait_for_timeout(900);ok(g.evaluate(FP)["btn"]=="Pause","…and when the phone goes on by itself after a call, it shows playing again")
    # 4. the time is up between two duʿāʾ of Play all: the next one does not start
    go("#dua-s-emosick");g.click("#dPlayAll");g.wait_for_timeout(3500);g.click("#fpSlpB");g.click("#fpSlp [data-m='15']");g.evaluate("()=>{const r=document.getElementById('fpRange');r.value=r.max;r.dispatchEvent(new Event('input'));r.dispatchEvent(new Event('change'))}")
    g.wait_for_function("!document.querySelector('.dsec [data-hsay=\"ar\"].on')",polling=50,timeout=30000);g.evaluate("SLP.at=Date.now()-1");g.wait_for_timeout(4500)
    ok("Play all" in g.inner_text("#dPlayAll") and not g.evaluate(PL) and not g.evaluate(DK),"the sleep timer's time is up between two duʿāʾ: the next one does not start");g.evaluate("(()=>{const p=document.getElementById('dPlayAll');if(!p.dataset.on)p.click()})()");g.wait_for_timeout(3500)
    g.click("#fpStop");c2.close()
    ok(not errs,"no page errors "+str(errs[:2]))
