"""🕋 The Ḥajj & ʿUmrah guide ↔ Ḥajj savings / ʿUmrah savings."""
import os,json
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"; OUT=os.environ.get("SHOTS","/tmp")
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    def ctx(at,seed=None):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block")
        c.route(lambda u:not u.startswith(U) and "adhan" not in u,lambda r:r.abort())
        c.add_init_script("const S="+json.dumps({"rel-seen":"99.0.0",**(seed or {})})+";for(const k in S)if(localStorage.getItem(k)===null)localStorage.setItem(k,JSON.stringify(S[k]))")
        g=c.new_page(); g.set_default_timeout(8000); g.on("pageerror",lambda e:errs.append(str(e))); g.goto(U+at); g.wait_for_timeout(500); return g
    at=lambda g:g.evaluate("location.hash"); H="#dua-s-hajjguide"
    for k,h,n in (("hj","#planner-hajj","Ḥajj"),("um","#planner-umrah","ʿUmrah")):
        g=ctx(H); g.click(f"#duaView a[href='{h}']"); g.wait_for_selector("#hjC"); ok(at(g)==h,f"guide (opened directly) → {n} savings")
        guide=H+("/umrah" if k=="um" else ""); a=g.locator(f"#toolView a[href='{guide}']"); ok(a.count()==1 and n+" guide" in a.inner_text(),f"new {n} goal: the form links the guide")
        g.wait_for_selector("#rbPill"); ok("Ḥajj" in g.inner_text("#rbPill"),"back pill to the guide"); g.click("#rbPill"); g.wait_for_timeout(400); ok(at(g)==H,"back on the guide"); g.screenshot(path=f"{OUT}/hjl-guide.png")
        g.click(f"#duaView a[href='{h}']"); g.wait_for_selector("#hjC"); g.screenshot(path=f"{OUT}/hjl-{k}.png"); g.click(f"#toolView a[href='{guide}']"); g.wait_for_timeout(500); ok(at(g)==guide and g.is_visible("#duaView"),f"{n} savings → guide"); g.context.close()
    g=ctx(H,{"planner":{"n":1,"m":"","ask":"","f":{},"t":[],"d":{},"hj":{"y":1450,"c":400000,"cur":"₹","l":[["2026-12-01",100000]],"t":0}}})
    t=g.inner_text("#duaView a[href='#planner-hajj']"); ok("1,00,000" in t and "4,00,000" in t,"with a goal, the guide shows the progress: "+t.replace("\n"," "))
    print("errors",errs)
