from playwright.sync_api import sync_playwright
import os,re
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# 📣 What's new: version chip next to ⚙, release board (newest first), opens once per release for returning users.
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    def page():
        c=b.new_context(viewport={"width":390,"height":844}); c.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})"); pg=c.new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); return c,pg
    # 1. brand-new visitor: no pop-up, chip shows the version
    c,pg=page(); pg.goto(U+"#home"); pg.wait_for_timeout(3500)
    v=pg.inner_text("#hmVer"); ok(re.fullmatch(r"v\d+\.\d+\.\d+",v) is not None,"chip next to ⚙ shows the version ("+v+")")
    ok(pg.locator("#relSheet").count()==0,"a brand-new visitor gets no pop-up")
    ok(pg.evaluate("localStorage.getItem('rel-seen')")=='"'+v[1:]+'"',"…and the version is marked as seen")
    box=pg.locator("#hmVer").bounding_box(); g=pg.locator("#hmCfg").bounding_box()
    ok(abs(box["y"]+box["height"]/2-(g["y"]+g["height"]/2))<6 and box["x"]<g["x"],"chip sits beside the ⚙ icon")
    tw=pg.evaluate("document.querySelector('#menuView>.lkhd>div').getBoundingClientRect().width")
    ok(tw>220 and g["x"]+g["width"]>370,"title keeps its width and ⚙ stays at the right edge (title %d px)"%tw)
    pg.click("#hmVer"); pg.wait_for_selector("#relSheet")
    vs=pg.evaluate("[...document.querySelectorAll('#relSheet .rlv h3')].map(h=>h.textContent.match(/v([\\d.]+)/)[1])")
    key=lambda x:tuple(map(int,x.split(".")))
    ok(vs[0]==v[1:] and vs==sorted(vs,key=key,reverse=True) and len(vs)>=15,"board lists every release, newest first (%d)"%len(vs))
    ok("Latest" in pg.inner_text("#relSheet .rlv >> nth=0"),"newest is tagged Latest")
    sc=pg.evaluate("(()=>{const b=document.querySelector('#relSheet .hmbox');return [b.scrollHeight>b.clientHeight,getComputedStyle(b).overflowY]})()")
    ok(sc[0] and sc[1]=="auto","window is scrollable")
    pg.click("#relDone"); ok(pg.locator("#relSheet").count()==0,"Done closes it"); c.close()
    # 2. returning user who saw an older release: pops up once, newer ones tagged New
    c,pg=page(); pg.goto(U+"#quran"); pg.evaluate("localStorage.setItem('bookmarks','[]');localStorage.setItem('rel-seen','\"6.0.0\"')")
    pg.reload(); pg.wait_for_selector("#relSheet",timeout=8000)
    ok(True,"returning user: the board opens by itself on first launch of the release (on any page)")
    new=pg.evaluate("[...document.querySelectorAll('#relSheet .rlv.new h3')].map(h=>h.textContent.match(/v([\\d.]+)/)[1])")
    ok(new and all(key(x)>key("6.0.0") for x in new) and "6.0.0" not in new,"releases after the one seen are highlighted "+str(new))
    pg.keyboard.press("Escape"); pg.reload(); pg.wait_for_timeout(3500)
    ok(pg.locator("#relSheet").count()==0,"not shown again after it was seen")
    # 2b. a new visitor who lands on a page that saves its own values
    for h in ("#surah-112-1","quran/2/","#page-604","#zakat"):
        c2,p2=page(); p2.goto(U+h); p2.wait_for_timeout(2600); ok(not p2.query_selector("#relSheet") and p2.evaluate("!!localStorage.getItem('rel-seen')"),"new visitor on "+h+": no board"); p2.goto("about:blank"); p2.goto(U+h); p2.wait_for_timeout(2600); ok(not p2.query_selector("#relSheet"),"…nor on the next visit"); c2.close()
    # 3. returning user from before this feature (no rel-seen)
    pg.evaluate("localStorage.removeItem('rel-seen')"); pg.reload(); pg.wait_for_selector("#relSheet",timeout=8000); ok(True,"pre-feature user sees it once")
    c.close()
    print("errors",errs); ok(not errs,"no page errors"); b.close()
