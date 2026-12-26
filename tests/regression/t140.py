"""Swipe cards with their bottom bar (owner's design, 2026-12-26): hadith of a chapter, the steps of the prayer, duʿāʾ with and without a count."""
import os, json
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]; c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
    def go(h,w=".rlbar"): g.evaluate("h=>{location.hash=h}",h); g.wait_for_timeout(200); g.wait_for_selector(w); g.wait_for_timeout(700)
    mid=lambda:g.inner_text(".rlmid").replace("\n"," "); H=lambda:g.evaluate("location.hash"); at=lambda:int(g.evaluate("document.querySelector('.rail').dataset.at"))
    nxt=lambda d=1:(g.click(f".rlbar [data-rl='{d}']"),g.wait_for_timeout(900))
    seen=lambda:g.evaluate("(()=>{const r=document.querySelector('.rail'),l=r.children[+r.dataset.at].getBoundingClientRect(),n=document.querySelector('.rlbar').getBoundingClientRect();return [Math.abs(l.left+l.width/2-innerWidth/2)<3,l.bottom<=n.top+1,n.bottom<=innerHeight+1,document.documentElement.scrollHeight<=innerHeight+1]})()")
    g.goto(U+"#home"); g.wait_for_timeout(1200)
    # — hadith —
    go("#hadith-bukhari-s1"); ok(g.locator(".hdrail>li").count()==8 and mid()=="1 / 7 Go to a number" and all(seen()),"a chapter opens as cards: 1 / 7, the card and the bar fit the screen "+str(seen()))
    ok(g.locator(".hdrail .hd").count()==4,"this card and the next three are drawn, not all"); nxt(); ok(at()==1 and mid().startswith("2 / 7") and H()=="#hadith-bukhari-2","Next: hadith 2, and the address follows")
    nxt(-1); ok(H()=="#hadith-bukhari-1" and g.is_disabled(".rlbar [data-rl='-1']"),"Before: back to 1; nothing before the first chapter")
    g.evaluate("(()=>{const r=document.querySelector('.rail'),l=r.children[6];r.scrollTo(l.offsetLeft-r.offsetLeft-24,0)})()"); g.wait_for_timeout(600); ok(mid().startswith("7 / 7") and H()=="#hadith-bukhari-7","swiping does the same"); nxt(); ok("End" in mid() and "Belief" in g.inner_text(".hdend"),"after the last one: the end of the chapter, with the next one"); nxt(); g.wait_for_selector(".hdrail .hd"); g.wait_for_timeout(500); ok(H()=="#hadith-bukhari-s2" and mid().startswith("1 / "),"Next goes on to the next chapter"); nxt(-1); g.wait_for_timeout(900); ok(H()=="#hadith-bukhari-7" and mid().startswith("7 / 7"),"…and Before to the last hadith of the one before")
    g.click(".rlmid"); g.fill("#hdN","1909"); g.press("#hdN","Enter"); g.wait_for_timeout(300); g.wait_for_selector("#hd-1909"); g.wait_for_timeout(600); ok(H()=="#hadith-bukhari-1909" and g.query_selector("#csSheet") is None and all(seen()) and g.evaluate("document.querySelector('.rail').children[document.querySelector('.rail').dataset.at].querySelector('.hd').id")=="hd-1909","Go to a number: 1909")
    go("#hadith-muslim-4899"); ok("Muslim 1893" in g.inner_text("#hd-4899") and all(seen()),"a link to one hadith opens its card (Muslim 1893)")
    g.evaluate("document.querySelector('#hd-4899').parentNode.scrollTop=60"); g.click("#hd-4899 [data-hbm]"); g.wait_for_timeout(900); ok(g.evaluate("document.querySelector('#hd-4899').parentNode.scrollTop")==60 and g.get_attribute("#hd-4899 [data-hbm]","aria-pressed")=="true" and H()=="#hadith-muslim-4899","bookmarking keeps the card and the place in it")
    go("#hadith-malik-1388"); g.locator("#hd-1388 details.hdaid summary").click(timeout=5000); ok(g.evaluate("document.querySelector('#hd-1388 details.hdaid').open"),"a drop-down inside a card opens with a tap")
    ok(g.evaluate("[...document.querySelectorAll('.hdrail .hdar')].every(e=>e.textContent.trim().length>20&&!e.querySelector('*'))"),"the Arabic is the plain text of the data")
    # — the prayer —
    go("#namaz-pray/7"); ok(mid()=="7 / 20 Choose a step" and all(seen()),"prayer: step 7 of 20"); nxt(); ok(H()=="#namaz-pray/8","…Next"); g.locator("#namazView .rail>li").nth(7).locator("details.nzmore>summary").first.click(timeout=5000); ok(g.evaluate("!!document.querySelector('.rail details.nzmore[open]')"),"…“More duʿāʾ” opens with a tap"); g.click(".rlmid"); g.click("#csSheet a[href='#namaz-pray/20']"); g.wait_for_timeout(900); ok(mid().startswith("20 / 20") and g.query_selector("#csSheet") is None and g.is_disabled(".rlbar [data-rl='1']"),"…a step from the list; the last one has no Next")
    # — duʿāʾ —
    go("#dua-s-morning/me_subh100"); ok("0 / 100" in mid() and all(seen()) and not g.is_visible(".rail .nzcnt"),"counted duʿāʾ: the counter is at the bottom, once"); g.click(".rlmid"); g.click(".rlmid"); ok("2 / 100" in mid(),"two taps"); g.wait_for_timeout(300); g.reload(); g.wait_for_selector(".rlbar"); g.wait_for_timeout(700); ok("2 / 100" in mid(),"…kept for this morning"); g.click(".rlbar [data-nzr]"); ok("0 / 100" in mid(),"Reset"); g.click(".rlbar a"); g.wait_for_timeout(700); ok(H().startswith("#tasbih"),"Tasbīḥ opens with it")
    go("#dua-s-emohopeless/dif_rahmatak"); ok("0 / 1 " in mid()+" " and all(seen()),"a duʿāʾ said once: also a counter, 0 / 1"); g.click(".rlmid"); ok("1 / 1" in mid(),"said"); go("#dua-s-after/after2"); ok("0 / 1 " in mid()+" ","after the prayer: the same")
    big=lambda:g.evaluate("Math.max(...[...document.querySelectorAll('.rlbar>*,.rbpill,#rdBar button,#rdBar .rdc')].filter(e=>e.checkVisibility()).map(e=>e.getBoundingClientRect().height))/innerHeight")
    g.evaluate("document.querySelector('.rail a.reflink').click()"); g.wait_for_timeout(2500); ok(g.is_visible("#rbPill") and big()<=.1 and g.evaluate("(()=>{const a=document.querySelector('#rbPill').getBoundingClientRect(),b=document.querySelector('.rlbar>*').getBoundingClientRect();return Math.abs(a.top-b.top)<2&&a.right<=b.left})()"),"the back pill stands in the row of the bar; no button over 10 % of the screen")
    g.evaluate("location.hash='#surah-67-2'"); g.wait_for_timeout(1500); ok(big()<=.1,"the reader's buttons too")
    for w,h in ((320,568),(412,915),(844,390)):
        g.set_viewport_size({"width":w,"height":h}); go("#hadith-bukhari-3"); s=seen(); ok(s[0] and g.evaluate("document.documentElement.scrollWidth<=innerWidth"),f"{w}×{h}: card in the middle, no sideways scroll"); go("#home","#hmGrid")
    ok(not errs,f"no page errors {errs[:2]}"); b.close()
