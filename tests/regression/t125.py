"""The Quran font is inside the app: with every other site blocked, all Arabic of the Quran is still drawn with it (asks the browser which font drew each letter)."""
import os
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]; asked=[]
    c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
    c.route(lambda u:not u.startswith(U),lambda r:(asked.append(r.request.url),r.abort())); cdp=c.new_cdp_session(g)
    def fonts(sel):   # {font: letters}, over the element and everything in it
        cdp.send("DOM.enable"); cdp.send("CSS.enable"); root=cdp.send("DOM.getDocument",{"depth":0})["root"]["nodeId"]; out={}
        ids=cdp.send("DOM.querySelectorAll",{"nodeId":root,"selector":sel})["nodeIds"]
        for i in ids:
            for f in cdp.send("CSS.getPlatformFontsForNode",{"nodeId":i})["fonts"]:
                k=f["familyName"]+("" if f["isCustomFont"] else " (phone's own)"); out[k]=out.get(k,0)+f["glyphCount"]
        return out
    only=lambda f,name:len(f)==1 and name in next(iter(f)) and "own" not in next(iter(f))
    g.goto(U+"#surah-36-1"); g.wait_for_timeout(2500)
    for v,sel in (("ayah","#ar, #ar *"),("full",".fa .ar, .fa .ar *"),("mus",".muspage[data-k] .ma, .muspage[data-k] .ma *")):
        g.click(f"#vt [data-v={v}]"); g.wait_for_timeout(2500); f=fonts(sel); ok(only(f,"Amiri Quran"),f"Yā-Sīn, {v}: only the app's own font {f}")
    # the rarest marks: sajdah, small letters, imāla, ishmām (11:41, 12:11, 32:15, 41:44)
    for s,a in ((2,245),(11,41),(12,11),(32,15),(41,44)):
        g.goto("about:blank"); g.goto(f"{U}#surah-{s}-{a}"); g.wait_for_timeout(2000); g.click("#vt [data-v=ayah]"); g.wait_for_timeout(500); f=fonts("#ar, #ar *"); ok(only(f,"Amiri Quran"),f"{s}:{a} too {f}")
    ok(not [u for u in asked if "Amiri+Quran" in u],"the Quran font is not asked from another site"); ok(not errs,f"no page errors {errs}")
