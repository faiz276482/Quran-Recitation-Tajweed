"""While something plays (owner, 2026-12-27): the player stands alone at the bottom, and what is being read is always in sight between the top and the player. Real clips (a tone), all three views, a long āyah, the translation."""
from playwright.sync_api import sync_playwright
import os,io,wave,struct,math,re
EXE=os.environ.get("CHROME_EXE") or None
U=os.environ.get("T151_URL") or "http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
def tone(sec):
    f=io.BytesIO(); w=wave.open(f,"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000); w.writeframes(b"".join(struct.pack("<h",int(6000*math.sin(i*.35))) for i in range(int(8000*sec)))); w.close(); return f.getvalue()
SEE="""()=>{const h=CSS.highlights.get('rdw'),o=document.querySelector('.rdcOn'),f=document.getElementById('floatP').getBoundingClientRect();let r=null;if(h)for(const x of h)r=x.getBoundingClientRect();
 const v=e=>e&&e.checkVisibility()&&e.getBoundingClientRect().width>0;return {w:r&&[r.top,r.bottom],o:o&&[o.getBoundingClientRect().top,o.getBoundingClientRect().bottom],p:v(document.getElementById('floatP'))?f.top:0,gap:innerHeight-f.bottom,btn:['#rdBar','.musbar','.rbpill','#totop','#tobot','#sk','#playB','#mic','#fullPlay'].filter(q=>v(document.querySelector(q)))}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--autoplay-policy=no-user-gesture-required"]); errs=[]
    def page(route,sec,ls):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
        def h(r):
            u=r.request.url
            if u.startswith(U): return r.continue_()
            if not re.search(r"everyayah|islamic\.network|alquran\.cloud",u) or "api.alquran" in u: return r.abort()
            r.fulfill(status=200,body=body,content_type="audio/wav",headers={"access-control-allow-origin":"*"})
        body=tone(sec); c.route("**/*",h); g.goto(U+"#home"); g.evaluate("o=>{for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]))}",ls); g.goto("about:blank"); g.goto(U+route); g.wait_for_timeout(1500); return g
    def watch(g,n,name,key="w"):
        bad=[];seen=set()
        for _ in range(n):
            g.wait_for_timeout(700); s=g.evaluate(SEE)
            if s["btn"]: bad.append(s["btn"])
            if s["p"] and s[key]:
                seen.add(round(s[key][0]))
                if key=="w" and (s["w"][0]<0 or s["w"][1]>s["p"]+2): bad.append(s)
        ok(seen and not bad,f"{name}: only the player, and the word being read is in sight ({len(seen)} places) {bad[:2]}")
    g=page("#surah-2-282",14,{"view":"ayah"}); ok("#rdBar" in g.evaluate(SEE)["btn"],"before playing the three buttons are there")
    g.click("#playB"); g.wait_for_timeout(900); watch(g,16,"Āyah by āyah, the longest āyah"); g.screenshot(path="/tmp/p1.png"); ok(12<=g.evaluate(SEE)["gap"]<70,"the player sits where the buttons were")
    g.click("#fpPause"); g.wait_for_timeout(300); ok(g.is_visible("#floatP") and not g.is_visible("#rdBar"),"paused: the player stays"); g.click("#fpPause"); g.wait_for_timeout(300)
    g.click("#fpStop"); g.wait_for_timeout(300); s=g.evaluate(SEE); ok("#rdBar" in s["btn"] and not s["p"],"■ brings the buttons back")
    g=page("#surah-2-282",14,{"view":"ayah","listen":"tr"}); g.evaluate("setLmode('tr')"); g.click("#playB"); g.wait_for_timeout(1200)
    r=[]
    for _ in range(14):
        g.wait_for_timeout(800); s=g.evaluate(SEE); t=g.evaluate("document.getElementById('fpRange').value/1000")
        if s["o"] and s["p"] and 0<t<.97: y=s["o"][0]+(s["o"][1]-s["o"][0])*t; r.append((round(t,2),0<=y<=s["p"],round(y)))
    ok(len(r)>5 and all(x[1] for x in r[1:]),f"a long translation is followed by time {[x for x in r if not x[1]]}")
    g=page("#surah-49",4,{"view":"full"}); g.click("#fullPlay"); g.wait_for_timeout(1500); watch(g,18,"Full sūrah"); g.screenshot(path="/tmp/p2.png")
    g=page("#surah-49",4,{"view":"mus"}); g.wait_for_timeout(1500); g.click("#musPlay"); g.wait_for_timeout(2500); watch(g,18,"Muṣḥaf"); g.screenshot(path="/tmp/p3.png")
    g=page("#surah-2-282",14,{"view":"ayah"}); g.click("#playB"); g.wait_for_timeout(1500); g.mouse.move(200,300); g.mouse.wheel(0,900); g.wait_for_timeout(200); y=g.evaluate("scrollY"); g.wait_for_timeout(2500); ok(abs(g.evaluate("scrollY")-y)<5,"the user's own scrolling is left alone for a few seconds"); g.wait_for_timeout(3000); s=g.evaluate(SEE); ok(s["w"] and s["w"][0]>=0 and s["w"][1]<=s["p"]+2,"then the reading comes back into sight")
    # the card in the phone's notifications goes away (owner, 2026-12-27: it stayed after the phone's own voice had finished)
    VOICE="""window.SpeechSynthesisUtterance=function(t){this.text=t};Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'ur-PK',name:'Urdu',localService:true}],addEventListener(){},cancel(){},pause(){},resume(){},speak(u){setTimeout(()=>{u.onstart&&u.onstart();setTimeout(()=>u.onend&&u.onend(),700)},20)}}})"""
    CARD="[!!navigator.mediaSession.metadata,!!KA.el,navigator.mediaSession.playbackState]"
    c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); g=c.new_page(); g.add_init_script(VOICE); g.on("pageerror",lambda e:errs.append(str(e))); g.goto(U+"#home"); g.evaluate("localStorage.setItem('view','\"ayah\"');localStorage.setItem('ur-au','\"tts\"');localStorage.setItem('lang','\"ur\"')"); g.goto("about:blank"); g.goto(U+"#surah-49-18"); g.wait_for_timeout(1500)
    g.evaluate("LANG='ur';setLmode('tr')"); g.click("#playB"); g.wait_for_timeout(300); s=g.evaluate(CARD); ok(s[0] and s[1] and s[2]=="playing" and "Translation" in g.inner_text("#fpLbl"),f"the phone's voice reads: the card shows {s}"); g.wait_for_timeout(6000); s=g.evaluate(CARD); ok(s==[False,False,"none"],f"it has finished: no card, no quiet sound left running {s}")
    g=page("#surah-49",3,{"view":"full"}); g.click("#fullPlay"); g.wait_for_timeout(1200); g.click("#fpPause"); g.wait_for_timeout(2500); s=g.evaluate(CARD); ok(s[0] and s[2]=="paused","paused: the card stays, to carry on from there"); g.click("#fpPause"); g.wait_for_timeout(500); ok(g.evaluate("document.getElementById('fpPause').title==='Pause'&&!document.getElementById('floatP').classList.contains('hide')"),"…and it carries on"); g.click("#fpStop"); g.wait_for_timeout(2200); s=g.evaluate(CARD); ok(s==[False,False,"none"],f"■: the card is gone {s}"); g.click("#fullPlay"); g.wait_for_timeout(1500); ok(g.evaluate("document.getElementById('fpPause').title==='Pause'&&!document.getElementById('floatP').classList.contains('hide')"),"and it can play again")
    # the clock and the bar of the card (served in parts, as a real server does: else a browser cannot jump in it)
    def rng(r):
        a=int((re.search(r"bytes=(\d+)",r.request.headers.get("range","")) or [0,0])[1]); r.fulfill(status=206,body=body[a:],content_type="audio/wav",headers={"access-control-allow-origin":"*","accept-ranges":"bytes","content-range":f"bytes {a}-{len(body)-1}/{len(body)}"})
    c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); body=tone(5); c.route(re.compile("everyayah|islamic.network"),rng)
    g.add_init_script("window.__p=[];window.__h={};const M=navigator.mediaSession,s=M.setPositionState.bind(M),h=M.setActionHandler.bind(M);M.setPositionState=x=>{__p.push(x?[x.duration,x.position,x.playbackRate,performance.now()]:null);s(x)};M.setActionHandler=(k,f)=>{__h[k]=f;h(k,f)}")
    g.goto(U+"#surah-2-3"); g.wait_for_timeout(1500); g.click("#playB"); g.wait_for_timeout(2000)
    NOW="(()=>{const [d,p,r,at]=__p[__p.length-1];return [d,p+(performance.now()-at)/1000*r,+document.getElementById('fpRange').value/1000*d,__p.length]})()"; s=g.evaluate(NOW); ok(abs(s[0]-5)<.1 and s[1]>1 and abs(s[1]-s[2])<.9 and s[3]<=4,f"the card's clock runs with the recitation {s}")
    g.evaluate("__h.seekto({seekTime:3.5})"); g.wait_for_timeout(400); s=g.evaluate(NOW); ok(s[1]>3.4 and s[2]>3.4,f"its bar can be dragged {s}"); g.wait_for_timeout(4500); ok(g.evaluate("__p[__p.length-1]")is None,"and it is cleared at the end")
    ok(not errs,"no page errors "+str(errs[:2]))
