"""🕌 My masjid: chosen in Mosque Finder (⋯), first in its list, used by the planner; the planner's old choice is kept; one choice for both. Needs adhan-js (jsDelivr)."""
import os,json,datetime as D
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
KOL={"name":"Kolkata, India","lat":22.5626,"lon":88.363,"tz":"Asia/Kolkata"}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    def ctx(h,seed=None):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block",timezone_id="Asia/Kolkata")
        c.route(lambda u:not u.startswith(U) and "adhan" not in u,lambda r:r.abort())
        S={"nz-place":KOL,**(seed or {})}
        c.add_init_script("if(!localStorage.getItem('_s')){localStorage.setItem('_s','1');const S="+json.dumps(S)+";for(const k in S)localStorage.setItem(k,JSON.stringify(S[k]))}")
        g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.clock.install(time=D.datetime.fromisoformat("2026-12-28T09:00:00+05:30")); g.goto(U+h); return g
    ls=lambda g,k:g.evaluate("k=>JSON.parse(localStorage.getItem(k))",k)
    def go(g,h,sel): g.evaluate("h=>location.hash=h",h); g.wait_for_selector(sel,timeout=20000); g.wait_for_timeout(300)
    J={"m1":{"n":"My Masjid","la":22.553,"lo":88.366,"tz":"Asia/Kolkata","at":1798000000000,"t":{"dhuhr":"12:15"}}}
    g=ctx("#planner",{"mf-jam":J}); g.wait_for_selector(".dpp",timeout=20000)
    ok("Choose your masjid" in g.inner_text("#dpBody") and "Jamāʿat 12:15" not in g.inner_text("#dpBody"),"planner: none chosen, says how")
    go(g,"#mosque-finder","#mfList .mfc"); ok("tap ⋯ on its card" in g.inner_text("#mfList") and not g.query_selector(".mftg .my"),"Mosque Finder: hint, no masjid yet")
    i=g.get_attribute("#mfList .mfc >> nth=2","data-mf"); n=g.locator(".mfc").count(); g.locator(f"[data-mfm='{i}']").click(); g.click("[data-mfhome]"); g.wait_for_timeout(200)
    ok(ls(g,"mf-home")["id"]==i and g.get_attribute(".mfc >> nth=0","data-mf")==i and g.locator(f"[data-mf='{i}']").count()==1 and g.locator(".mftg .my").count()==1 and "My masjid" in g.inner_text("#mfMine"),"chosen: first, once, tagged"); g.screenshot(path="/tmp/mj-finder.png")
    go(g,"#planner",".dpmj"); ok("no confirmed jamāʿat times yet" in g.inner_text(".dpmj"),"planner names it and says it has no times")
    go(g,"#mosque-finder","#mfMine .mfc"); g.locator("[data-mfm='m1']").click(); g.click("[data-mfhome]"); go(g,"#planner",".dpmj")
    ok("My Masjid" in g.inner_text(".dpmj") and "no confirmed" not in g.inner_text(".dpmj") and "Jamāʿat 12:15" in g.inner_text("#dpBody"),"another one with noted times: the day uses them"); g.screenshot(path="/tmp/mj-planner.png")
    g.click("[data-dp=set]"); g.wait_for_function("document.querySelectorAll('#dpMj option').length>1"); ok(g.input_value("#dpMj")=="m1","⚙ of the planner shows the same choice"); g.select_option("#dpMj",""); g.keyboard.press("Escape"); ok("Choose your masjid" in g.inner_text(".dpmj") and "Jamāʿat 12:15" not in g.inner_text("#dpBody"),"taken away there")
    go(g,"#mosque-finder","#mfList .mfc"); ok(not g.query_selector(".mftg .my"),"and gone in Mosque Finder too"); g.context.close()
    g=ctx("#planner",{"mf-jam":J,"planner":{"n":1,"t":[],"d":{},"m":{"id":"m1","n":"My Masjid","la":22.553,"lo":88.366}}}); g.wait_for_selector(".dpmj",timeout=20000); ok("Jamāʿat 12:15" in g.inner_text("#dpBody"),"a choice made before the update is kept")
    go(g,"#mosque-finder","#mfMine .mfc"); g.locator("[data-mfm='m1']").first.click(); ok("Remove as my masjid" in g.inner_text("#csSheet"),"⋯ offers to remove it"); g.click("[data-mfhome]"); g.wait_for_timeout(200); ok(not g.query_selector(".mftg .my") and ls(g,"planner")["m"] is None,"removed, the old choice does not come back"); g.context.close()
    ok(not errs,"no page errors "+str(errs[:3]))
