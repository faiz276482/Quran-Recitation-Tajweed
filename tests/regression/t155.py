"""What is read stays in sight inside a card that scrolls by itself (owner, 2026-12-28: “in the last two āyāt of al-Baqarah it does not scroll to
the next āyah”): duʿāʾ cards and hadith cards in card view, the same in list view, the Quls block, a long hadith read by the phone's voice, and the
practise page. The word being read must be inside the visible part of its box and above the player."""
from playwright.sync_api import sync_playwright
import os,io,wave,struct,math,re
EXE=os.environ.get("CHROME_EXE") or None;U=os.environ.get("T_URL") or "http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
def tone(sec):
    f=io.BytesIO();w=wave.open(f,"wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(8000);w.writeframes(b"".join(struct.pack("<h",int(6000*math.sin(i*.35))) for i in range(int(8000*sec))));w.close();return f.getvalue()
VOICE="""(()=>{window.SpeechSynthesisUtterance=function(t){this.text=t};const S=window.speechSynthesis,q=[];let cur=null;
 const run=()=>{if(cur||!q.length)return;cur=q.shift();const u=cur;setTimeout(()=>{u.onstart&&u.onstart({})},0);u._t=setTimeout(()=>{cur=null;u.onend&&u.onend({});run()},Math.max(300,u.text.length/14*1000))};
 S.speak=u=>{q.push(u);run()};S.cancel=()=>{q.length=0;if(cur){clearTimeout(cur._t);const u=cur;cur=null;u.onerror&&u.onerror({error:'interrupted'})}};
 S.getVoices=()=>[{lang:'ar-SA',name:'A',voiceURI:'A',localService:true}]})()"""
# where the word being read is, and the part of the screen where it can be seen (its scrolling box, above the player)
SEEN="""()=>{const h=CSS.highlights.get('rdw')||CSS.highlights.get('rdp');let r=null,n=null;if(h)for(const x of h){r=x.getBoundingClientRect();n=x.startContainer.parentElement}
 const box=document.querySelector('.rdcOn');if(!r&&box){r=box.getBoundingClientRect();n=box}if(!r)return null;
 let s=n;while(s&&s!==document.body){const o=getComputedStyle(s).overflowY;if((o==='auto'||o==='scroll')&&s.scrollHeight>s.clientHeight+2)break;s=s.parentElement}
 const b=s&&s!==document.body?s.getBoundingClientRect():{top:0,bottom:innerHeight},f=document.getElementById('floatP'),fp=f.classList.contains('hide')?innerHeight:f.getBoundingClientRect().top;
 return {w:[Math.round(r.top),Math.round(r.bottom)],top:Math.round(b.top),bot:Math.round(Math.min(b.bottom,fp)),inner:!!(s&&s!==document.body),txt:(n.closest('.nzay,.nzar,.hdar,#ptText')||n).className||n.id}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--autoplay-policy=no-user-gesture-required"]);errs=[]
    def page(ls,sec=6):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block");g=c.new_page();g.on("pageerror",lambda e:errs.append(str(e)))
        body=tone(sec)
        def h(r):
            u=r.request.url
            if u.startswith(U) or re.search(r"jsdelivr|githubusercontent",u):return r.continue_()
            if re.search(r"everyayah|islamic\.network",u):return r.fulfill(status=200,body=body,content_type="audio/wav",headers={"access-control-allow-origin":"*"})
            return r.abort()
        c.route("**/*",h);c.add_init_script(VOICE);g.goto(U+"#home");g.evaluate("o=>{localStorage.clear();for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]))}",{"tts-voice-ar":"","tts-userec":False,**ls});return g
    def go(g,h,w=1800):g.goto("about:blank");g.goto(U+h);g.wait_for_timeout(w)
    # a new āyah or part that starts below is brought up by a smooth scroll, which takes a moment: one look out of sight is that moment,
    # two in a row (0.4 s apart) is a fault
    def watch(g,name,n=10,every=700,need=None):
        bad=[];seen=[];inner=False;last=False
        for _ in range(n):
            g.wait_for_timeout(every);s=g.evaluate(SEEN)
            if not s:continue
            inner=inner or s["inner"];seen.append(s["txt"]+":"+str(s["w"][0]))
            out=lambda s:s["w"][1]<s["top"]-2 or s["w"][0]>s["bot"]+2
            if out(s):
                g.wait_for_timeout(400);s2=g.evaluate(SEEN)
                if s2 and out(s2):bad.append([s,s2])
        ok(seen and not bad and (need is None or inner==need),f"{name}: the part being read stays in sight ({len(seen)} looks{', inside its card' if inner else ''}) {bad[:2]}")
    # cards: the last two āyāt of al-Baqarah, 285 then the long 286
    for view in("cards","list"):
        g=page({"du-view":view});go(g,"#dua-s-sleep/q:baqarah_end2" if view=="cards" else "#dua-s-sleep")
        if view=="list":g.evaluate("(()=>{const d=document.querySelector('details[data-dk=\"q:baqarah_end2\"]');d.querySelector('summary').click()})()");g.wait_for_timeout(1200)
        g.evaluate("document.querySelector('[data-dq=\"baqarah_end2\"] [data-dqplay]').scrollIntoView({block:'center'})");g.click('[data-dq="baqarah_end2"] [data-dqplay]')
        watch(g,f"{view}: al-Baqarah 285 and 286, words moving through the long 286",n=16,need=view=="cards")
        r=g.evaluate("(()=>{const e=document.querySelectorAll('[data-dq=\"baqarah_end2\"] .nzar')[1].getBoundingClientRect();return [Math.round(e.top),innerHeight]})()");ok(r[0]<r[1]-100,f"{view}: when 286 starts it has come up into view {r}")
        g.click("#fpStop");g.context.close()
    # the Quls block
    g=page({"du-view":"cards"},sec=1.5);go(g,"#dua-s-sleep/q:quls");g.click('[data-dq="quls"] [data-dqplay]');watch(g,"the three Quls, one block each",n=24,every=800,need=True);g.click("#fpStop");g.context.close()
    # a long hadith read by the phone's voice, in card view and in the list
    for view in("cards","list"):
        g=page({"hd-view":view});go(g,"#hadith-bukhari-7",6000);g.wait_for_selector("article.hd.now",timeout=60000);g.wait_for_timeout(800)
        g.evaluate("document.querySelector('article.hd.now [data-hsay=\"ar\"]').click()");watch(g,f"{view}: the long hadith al-Bukhārī 7",n=14,every=1500,need=(True if view=="cards" else None));g.click("#fpStop");g.context.close()
    # practise: Listen first on a long duʿāʾ
    g=page({"du-view":"cards"});go(g,"#hadith-bukhari-7",6000);g.wait_for_selector("article.hd.now",timeout=60000);g.wait_for_timeout(800);g.evaluate("document.querySelector('article.hd.now [data-ptpractice]').click()");g.wait_for_timeout(500);g.click("#ptListen")
    watch(g,"practise: Listen first on the long hadith",n=12,every=1500);g.screenshot(path="/tmp/t155.png");g.click("#fpStop");g.context.close()
    ok(not errs,"no page errors "+str(errs[:2]))
