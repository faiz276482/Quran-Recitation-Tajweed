"""☀️🌙 The light / dark switch in the Home ⚙: whole app, kept after a reload, back to the phone's choice, no flash, nothing saved until touched."""
import os
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
BG="getComputedStyle(document.body).backgroundColor"; L,D="rgb(247, 243, 234)","rgb(18, 20, 19)"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    for phone,first,other in (("light",L,D),("dark",D,L)):
        c=b.new_context(viewport={"width":390,"height":844},color_scheme=phone,service_workers="block"); c.route(lambda u:not u.startswith(U),lambda r:r.abort()); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
        bar=lambda:g.evaluate("[...document.querySelectorAll('meta[name=theme-color]')].map(m=>m.content)")
        g.goto(U+"#home"); g.wait_for_timeout(1500); bars=bar(); g.click("#hmCfg"); g.wait_for_selector("#thIn",state="attached")
        ok(g.evaluate(BG)==first and g.is_checked("#thIn")==(phone=="dark") and "same as the phone" in g.inner_text("#thT") and g.is_hidden("#thAuto") and g.evaluate("localStorage.getItem('theme')") is None,f"phone {phone}: the app follows it, nothing saved")
        r=g.evaluate("(()=>{const a=document.querySelector('.thsw').getBoundingClientRect(),b=document.querySelector('#hmSheet .hmbox').getBoundingClientRect();return Math.abs(a.left+a.width/2-b.left-b.width/2)})()"); ok(r<2,"the switch is in the middle")
        g.click(".thsw"); g.wait_for_timeout(600); new="light" if phone=="dark" else "dark"
        ok(g.evaluate(BG)==other and new.title() in g.inner_text("#thT") and g.is_visible("#thAuto") and len(set(bar()))==1,f"…one tap: {new}, the phone's top bar too"); g.screenshot(path=f"/tmp/th-{new}.png")
        g.reload(wait_until="commit"); g.wait_for_selector("body"); ok(g.evaluate("getComputedStyle(document.documentElement).colorScheme")==new,"…kept after a reload, before the first page shows"); g.wait_for_timeout(1500)
        for h in ("#quran","#surah-2-255","#hadith","#dua","#namaz","#planner","#storage"):
            g.evaluate("h=>{location.hash=h}",h); g.wait_for_timeout(500)
            if g.evaluate(BG)!=other: ok(False,h+" did not change")
        ok(True,"…on every main page"); g.evaluate("location.hash='#home'"); g.wait_for_timeout(500); g.click("#hmCfg"); g.click("#thAuto"); g.wait_for_timeout(300)
        ok(g.evaluate(BG)==first and bar()==bars and g.evaluate("localStorage.getItem('theme')") is None,"Same as the phone: back to following it")
        g.emulate_media(color_scheme=new); ok(g.evaluate(BG)==other,"…and it changes when the phone does")
        g.evaluate("localStorage.setItem('theme','{bad')"); g.reload(); g.wait_for_timeout(800); ok(g.evaluate(BG)==other,"a broken saved value is ignored"); c.close()
    ok(not errs,f"no page errors {errs[:2]}"); b.close()
