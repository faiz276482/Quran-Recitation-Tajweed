"""One sound at a time, and Back out of the practise settings (review of PR #55, 2026-12-28). 1) What the user starts by hand (🔊 or ▶ on another card,
Practise, ⏹ on the card being read, another qari) ends the Quran duʿāʾ and Play all first: never two sounds, the choice is not cut off, nothing is
read over the practise page; Play all's own next one does not end it. 2) The phone's Back closes the practise settings (and a list open over them)
first, then practise; Done and Esc leave no extra entry behind; one Back returns from a link in them. The natural voice and all sound are faked."""
from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None;U=os.environ.get("T_URL") or "http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# every <audio> plays silently for __dur seconds of its own clock; the voice answers after 0.2 s
FAKE="""window.__dur=1.5;window.__m=new Map();(()=>{const P=HTMLMediaElement.prototype,S=e=>{if(!__m.has(e))__m.set(e,{p:true});return __m.get(e)},ev=(e,n)=>setTimeout(()=>e.dispatchEvent(new Event(n)),0);
Object.defineProperty(P,'paused',{get(){return S(this).p}});Object.defineProperty(P,'readyState',{get(){return 4}});Object.defineProperty(P,'duration',{get(){return __dur}});
P.play=function(){const s=S(this);if(s.p){s.p=false;ev(this,'play');ev(this,'playing');clearTimeout(s.t);if(!this.loop)s.t=setTimeout(()=>{s.p=true;ev(this,'pause');ev(this,'ended')},__dur*1000)}return Promise.resolve()};
P.pause=function(){const s=S(this);if(!s.p){s.p=true;clearTimeout(s.t);ev(this,'pause')}}})();
window.Worker=class{postMessage(m){const me=this;if(m.type==='init')setTimeout(()=>me.onmessage({data:{type:'ready'}}),50);if(m.type==='stop')me.k=(me.k||0)+1;
if(m.type==='say'){const k=me.k=(me.k||0)+1;setTimeout(()=>k===me.k&&me.onmessage({data:{type:'pcm',id:m.id,i:0,n:1,sr:16000,pcm:new Float32Array(16000)}}),200)}}addEventListener(){}terminate(){}}"""
# what sounds now, without the quiet keep-alive loop
SND="()=>[...__m].filter(([e,s])=>!s.p&&e.id!=='kaQuiet').length";ON="()=>[...document.querySelectorAll('.dsec .on[data-hsay],.dsec .on[data-dqplay]')].map(b=>b.closest('details').dataset.dk)"
ALL="()=>!!document.querySelector('#dPlayAll').dataset.on";BOX="()=>!!document.querySelector('.pop')";PT="()=>document.documentElement.classList.contains('pton')";ST="()=>JSON.stringify(history.state)"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);er=[];c=b.new_context(viewport={"width":390,"height":844},service_workers="block");g=c.new_page();g.on("pageerror",lambda e:er.append(str(e)[:300]));g.add_init_script(FAKE)
    g.goto(U+"#home");g.evaluate("localStorage.setItem('tts-voice-ar','\"piper\"');localStorage.setItem('tts-userec','false');localStorage.setItem('du-view','\"list\"')")
    def go(h):g.goto("about:blank");g.goto(U+h);g.wait_for_timeout(1500)
    def opn(k):g.evaluate("k=>{const d=document.querySelector(`details[data-dk=\"${k}\"]`);if(!d.open)d.querySelector('summary').click()}",k);g.wait_for_timeout(300)
    tap=lambda k,s:g.evaluate("([k,s])=>document.querySelector(`details[data-dk=\"${k}\"] ${s}`).click()",[k,s])
    keys=lambda:g.evaluate("[...document.querySelectorAll('.dsec details[data-dk]')].map(d=>d.dataset.dk)")
    # 1) one sound at a time
    go("#dua-s-sleep");g.evaluate("window.__dur=6");K=keys();q=next(k for k in K if k.startswith("q:"));a=next(k for k in K if not k.startswith("q:"));opn(q);opn(a)
    tap(q,"[data-dqplay]");g.wait_for_timeout(700);ok(g.evaluate(SND)==1 and g.evaluate(ON)==[q],"a Quran duʿāʾ plays")
    tap(a,'[data-hsay="ar"]');g.wait_for_timeout(900);ok(g.evaluate(SND)==1 and g.evaluate(ON)==[a],"🔊 on another duʿāʾ: only that one sounds")
    tap(q,"[data-dqplay]");g.wait_for_timeout(700);ok(g.evaluate(SND)==1 and g.evaluate(ON)==[q],"…and the other way round")
    tap(a,"[data-ptpractice]");g.wait_for_timeout(500);ok(g.evaluate(PT) and g.evaluate(SND)==0 and not g.is_visible("#floatP"),"Practise opens in silence");g.click("#ptExit")
    go("#dua-s-emosick");K=keys();g.click("#dPlayAll");g.wait_for_timeout(700);f=g.evaluate(ON);g.wait_for_function("f=>{const b=document.querySelector('.dsec .on[data-hsay]');return b&&b.closest('details').dataset.dk!==f}",arg=f[0],timeout=15000)
    ok(g.evaluate(ALL),"Play all goes on to its own next one");g.evaluate("window.__dur=6");opn(K[-1]);tap(K[-1],'[data-hsay="ar"]');g.wait_for_timeout(700);ok(not g.evaluate(ALL) and g.evaluate(ON)==[K[-1]],"🔊 on another card: it plays, Play all has ended")
    g.wait_for_timeout(2500);ok(g.evaluate(ON)==[K[-1]] and g.evaluate(SND)==1,"…and is not cut off");tap(K[-1],'[data-hsay="ar"]')
    g.click("#dPlayAll");g.wait_for_timeout(700);tap(g.evaluate(ON)[0],"[data-ptpractice]");g.wait_for_timeout(2500);ok(g.evaluate(PT) and g.evaluate(SND)==0 and g.evaluate(ON)==[] and not g.evaluate(ALL),"Practise during Play all: nothing is read over it");g.click("#ptExit");g.wait_for_timeout(400)
    g.click("#dPlayAll");g.wait_for_timeout(700);tap(g.evaluate(ON)[0],".on[data-hsay]");g.wait_for_timeout(1500);ok(not g.evaluate(ALL) and g.evaluate(SND)==0,"⏹ on the card being read ends Play all")
    # no Arabic voice ever chosen: Play all waits at the first voice question, then plays that duʿāʾ and the rest
    Q="()=>document.querySelectorAll('[data-hvdl=\"piper\"]').length";g.evaluate("localStorage.removeItem('tts-voice-ar')")
    go("#dua-s-emosick");K=keys();g.click("#dPlayAll");g.wait_for_timeout(3500);ok(g.evaluate(Q)==1 and g.evaluate(ALL) and g.evaluate(SND)==0 and g.locator('[data-hvdl="piper"]').is_visible() and g.evaluate("(()=>{const r=document.querySelector('[data-hvdl=piper]').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})()"),"Play all without a chosen voice waits at the first question, in view")
    g.click('[data-hvdl="piper"]');g.wait_for_timeout(700);f=g.evaluate(ON);ok(f==[K[0]] and g.evaluate(ALL) and g.evaluate(SND)==1,"…the voice is chosen: that duʿāʾ plays");g.wait_for_function("f=>{const b=document.querySelector('.dsec .on[data-hsay]');return b&&b.closest('details').dataset.dk!==f}",arg=f[0],timeout=15000);ok(g.evaluate(ALL) and g.evaluate(Q)==0,"…and the rest follows");g.click("#dPlayAll")
    # 2) Back and the practise settings
    go("#dua-s-emosick");k=keys()[0];opn(k);s0=g.evaluate(ST);h0=g.evaluate("location.hash")
    def prac():tap(k,"[data-ptpractice]");g.wait_for_timeout(300)
    def gear():g.click("#ptGear");g.wait_for_timeout(300)
    def back():g.go_back();g.wait_for_timeout(400)
    prac();gear();back();ok(not g.evaluate(BOX) and g.evaluate(PT),"Back closes the settings, practise stays");back();ok(not g.evaluate(PT) and g.evaluate("location.hash")==h0 and g.evaluate(ST)==s0,"Back again: the same duʿāʾ")
    prac();gear();g.click("#csSheet .csdone");g.wait_for_timeout(300);ok(g.evaluate(PT) and not g.evaluate(BOX),"Done: practise stays");back();ok(not g.evaluate(PT) and g.evaluate(ST)==s0,"…then one Back closes practise")
    prac();gear();g.keyboard.press("Escape");g.wait_for_timeout(300);ok(g.evaluate(PT) and "ptb" not in g.evaluate(ST),"Esc leaves no extra entry")
    gear();g.evaluate("popUp('pickSheet','x','<p>x</p>')");back();ok(not g.evaluate(BOX) and g.evaluate(PT),"a list open over the settings: Back leaves no box behind");g.click("#ptExit");g.wait_for_timeout(400);ok(g.evaluate(ST)==s0,"Exit: both entries are gone")
    prac();gear();g.evaluate("document.querySelector('#csSheet a[href=\"#sources\"]').click()");g.wait_for_timeout(600);ok(g.evaluate("location.hash")=="#sources" and not g.evaluate(BOX) and not g.evaluate(PT),"a link in the settings opens its page")
    back();ok(g.evaluate("location.hash")==h0 and g.evaluate(ST)==s0,"…and one Back returns to the duʿāʾ");print("errors",er);b.close()
