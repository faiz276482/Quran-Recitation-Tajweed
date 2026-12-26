# Āyah by āyah as swipe cards (reader/ayah-cards.js), and a settings sheet that looks different from the page at night
import os,time
from playwright.sync_api import sync_playwright
U="http://localhost:8099/";ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROME_EXE") or None);c=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True);g=c.new_page();er=[];g.on("pageerror",lambda e:er.append(str(e)[:200]))
    d=c.new_cdp_session(g);N="+document.querySelector('#num').textContent"
    def swipe(x0,x1,y=420):
        P=lambda x:[{"x":x,"y":y}];d.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":P(x0)})
        for k in range(1,11):d.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":P(x0+(x1-x0)*k/10)});time.sleep(.016)
        d.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]});g.wait_for_timeout(1200)
    TOP="e=>[...e.children].filter(x=>x.offsetHeight&&!x.matches('.acn')).map(x=>[x.innerText.trim().split(/\\s+/).join(' '),x.offsetTop-e.children[0].offsetTop])"
    g.goto(U+"#surah-67-2");g.wait_for_timeout(2500)
    pic=g.eval_on_selector("#ayNext>div",TOP);swipe(330,60);ok(g.evaluate(N)==3,"swipe left: the next āyah");real=g.eval_on_selector("#card",TOP)
    ok(len(pic)>5 and pic==real,"the picture beside the card is the āyah that then opens: same words, same heights "+str([a for a,z in zip(pic,real) if a!=z][:2]))
    swipe(60,330);ok(g.evaluate(N)==2,"swipe right: the āyah before");ok(abs(g.evaluate("document.querySelector('#card').getBoundingClientRect().left")-18)<2,"the card stands in the middle again")
    ok(g.evaluate("new Set([...document.querySelectorAll('#ayRail [id]')].map(e=>e.id)).size===document.querySelectorAll('#ayRail [id]').length"),"no id is there twice")
    g.click("#blindT",force=True);g.wait_for_timeout(300);ok(g.evaluate("[...document.querySelectorAll('.ayp')].every(e=>e.classList.contains('blind'))"),"Hide text hides the cards beside it too");g.click("#blindT",force=True)
    Z=lambda q:g.eval_on_selector(q,"e=>[+(e.getBoundingClientRect().width/e.offsetWidth).toFixed(2),+(+getComputedStyle(e).opacity).toFixed(2)]")
    ok(Z("#card")==[1,1] and Z("#ayNext>.card")[0]<.9 and Z("#ayPrev>.card")[1]<.65,f"the card in the middle is full size and bright, the others smaller and faded {Z('#ayNext>.card')}")
    g.evaluate("()=>{const r=document.querySelector('#ayRail');r.style.scrollSnapType='none';r.scrollBy({left:120,behavior:'instant'})}");g.wait_for_timeout(60);m=Z("#card");ok(.86<m[0]<1 and .55<m[1]<1,f"it changes with the finger, halfway {m}");g.evaluate("()=>{const r=document.querySelector('#ayRail');r.scrollBy({left:-120,behavior:'instant'});r.style.scrollSnapType=''}");g.wait_for_timeout(300)
    g.evaluate("show(0)");g.wait_for_timeout(300);swipe(60,330);ok(g.evaluate(N)==1 and g.evaluate("document.querySelector('#ayPrev').hidden"),"nothing before the first āyah")
    g.evaluate("show(29)");g.wait_for_timeout(300);swipe(330,60);ok(g.evaluate(N)==30,"nothing after the last āyah")
    g.click("#nextA");g.wait_for_timeout(1500);ok("68" in g.evaluate("location.hash"),"Next under the last card opens the next sūrah")
    g.goto(U+"#surah-112-1");g.wait_for_timeout(1500);g.evaluate("setView('full')");g.wait_for_timeout(400);ok(not g.is_visible("#ayRail"),"no cards in Full sūrah");g.evaluate("setView('ayah')");g.wait_for_timeout(500);ok(abs(g.evaluate("document.querySelector('#card').getBoundingClientRect().left")-18)<2,"back in the middle")
    ok(g.evaluate("document.documentElement.scrollWidth")==390,"no sideways scroll of the page")
    g.emulate_media(color_scheme="dark");g.evaluate("scrollTo(0,0)");g.click("#readSet");g.wait_for_timeout(300)
    ok(g.evaluate("getComputedStyle(document.querySelector('#csSheet .cs')).backgroundColor!==getComputedStyle(document.body).backgroundColor && getComputedStyle(document.querySelector('#csSheet .cs')).backgroundColor!==getComputedStyle(document.querySelector('#card')).backgroundColor"),"at night the settings sheet has its own colour")
    ok(er==[],"no page errors "+str(er[:2]));b.close()
