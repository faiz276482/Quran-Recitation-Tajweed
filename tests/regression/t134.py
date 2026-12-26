from playwright.sync_api import sync_playwright
import os,re,glob
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# 🎨 The redesigned Home (owner, 2026-12-26): place sheet, green prayer card, ⚙ sheet, move mode, folded cards, the shared teacher notice, and the shared look exists once.
src={f:open(f,encoding="utf8").read() for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../src/**/*"),recursive=True) if re.search(r"\.(js|css|html)$",f) and "/data/" not in f}
once=lambda s:sum(t.count(s) for t in src.values())
for s in("const lkRow=","const ICN=","function attCard(","function nzNextP(","function nzCityBind(","function placeSheet(","\n.lkr{","It can miss a real mistake" if 0 else "right about 80–90% of the time"): ok(once(s)==1,"one copy only: "+s)
KEYS="[...document.querySelectorAll('#hmGrid>*')].map(hmKey).filter(Boolean)"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    c=b.new_context(viewport={"width":390,"height":844},timezone_id="Asia/Kolkata",service_workers="block",geolocation={"latitude":22.57,"longitude":88.36},permissions=["geolocation"]); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
    g.route("**/api.open-meteo.com/**",lambda r:r.fulfill(json={"current":{"temperature_2m":17.2,"weather_code":0,"is_day":1}}))
    g.route("**/geocoding-api.open-meteo.com/**",lambda r:r.fulfill(json={"results":[{"name":"Kolkata","admin1":"West Bengal","country":"India","latitude":22.57,"longitude":88.36,"timezone":"Asia/Kolkata"}]}))
    g.goto(U+"#home"); g.wait_for_selector(".tdask")
    ok("Where are you?" in g.inner_text("#tdBox") and g.inner_text("#pwBox")=="","no place: the date card asks for one, the prayers stay hidden")
    g.click("#tdBox [data-place]"); g.fill("#csSheet #nzCQ","Kol"); g.press("#csSheet #nzCQ","Enter"); g.wait_for_selector("#csSheet .nzcb"); g.click("#csSheet .nzcb"); g.wait_for_selector("#pwBox .pwg",timeout=15000)
    ok(not g.query_selector("#csSheet") and "Kolkata" in g.inner_text("#tdBox"),"a city chosen from Home closes the sheet and shows the date card")
    t=g.inner_text("#pwBox"); ok(re.search(r"Next prayer\s+\S+ \d+:\d\d",t) and re.search(r"in (\d+ h )?\d+ min",t),"the prayer card names the next prayer and how long until it")
    ok("🔒" not in t and g.locator("#pwBox .pwc").count()==5,"five circles, no locks")
    g.click("#tdLoc"); g.click("#csSheet [data-plme]"); g.wait_for_function("!document.querySelector('#csSheet')"); ok(g.evaluate("localStorage.getItem('nz-place')") in(None,"null"),"“Use my location” replaces the chosen city")
    g.click("#hmCfg"); g.wait_for_selector("#hmSheet"); g.click("#hmL li:nth-child(1) label"); ok(g.locator("#ramBanBox").is_hidden(),"the switch hides a block"); g.click("#hmL li:nth-child(1) label")
    k=g.evaluate(KEYS)[:2]; g.click("#hmL li:nth-child(1) .hmd svg"); ok(g.evaluate(KEYS)[:2]==k[::-1],"a tap on the arrow's icon moves the block"); g.click("#hmReset"); ok(g.evaluate(KEYS)[:2]==k,"“Back to the first layout”")
    g.click("#hmTiles"); g.wait_for_selector("#hmBar"); g.wait_for_timeout(900)
    for i in("backup","tdBox"): g.click(f"#{i} .hmtg"); ok(g.evaluate(f"document.getElementById('{i}').classList.contains('hmx')"),f"✕ hides {i} in move mode"); g.click(f"#{i} .hmtg")
    g.evaluate("scrollTo(0,250)"); g.wait_for_timeout(700); a=g.locator("a.mt[href='#quran']").bounding_box(); z=g.locator("a.mt[href='#qibla']").bounding_box()
    g.mouse.move(a["x"]+30,a["y"]+30); g.mouse.down(); g.mouse.move(z["x"]+90,z["y"]+40,steps=12); g.mouse.up(); g.wait_for_timeout(500); o=[x for x in g.evaluate(KEYS) if x[0]=="t"]; ok(o[0]!="t:#quran","a tile can be dragged "+str(o[:4]))
    g.click("#hmEdDone"); ok(not g.query_selector(".hmov,.hmtg"),"Done leaves nothing behind")
    g.click("#backup>summary"); g.wait_for_timeout(200); ok(g.is_visible("#bkExport"),"Backup opens in place")
    for w in(320,360,390,430,768): g.set_viewport_size({"width":w,"height":844}); g.wait_for_timeout(150); s=g.evaluate("[document.documentElement.scrollWidth,[...document.querySelectorAll('#hmGrid b,#hmGrid small,.lkhd h1')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!='inline').map(e=>e.textContent)]"); ok(s[0]<=w and not s[1],f"nothing is cut or wider than the page at {w}px {s[1][:3]}")
    g.set_viewport_size({"width":390,"height":844})
    g.goto(U+"#quran"); g.wait_for_selector("#home .disc"); ok("not a teacher" in g.inner_text("#home .disc") and "Al-Bayaan" not in g.inner_html("#home .disc"),"Quran: the notice, folded, without the academy"); g.click("#home .disc summary"); g.click("#home .disc .learnL"); g.wait_for_selector("#learn .acad.top")
    ok("RECOMMENDED" in g.inner_text("#learn .acad.top").upper() and "Al-Bayaan" in g.inner_text("#learn .acad.top"),"the teacher page: Al-Bayaan first, recommended"); ok(int(g.evaluate("getComputedStyle(document.querySelector('#learn .acad p')).fontWeight"))==400,"the teacher page is not all bold (a tag left open in Sources)")
    ok(errs==[],"no page errors "+str(errs[:2])); b.close()
