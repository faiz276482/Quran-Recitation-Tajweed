from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
U="http://localhost:8099/"
# Collection groups: create a group, move items in / out, reorder groups and items, times per item and per group, play order.
# Audio is stubbed: every play() records its URL and fires "ended" after END ms.
WAV=b"RIFF"+(36+800).to_bytes(4,"little")+b"WAVEfmt "+bytes([16,0,0,0,1,0,1,0,0x40,0x1f,0,0,0x40,0x1f,0,0,1,0,8,0])+b"data"+(800).to_bytes(4,"little")+b"\x80"*800   # 0.1 s of silence: a real file, so the player never sees a broken recording
STUB="""(()=>{const P=HTMLMediaElement.prototype;window.__urls=[];window.__END=15;
Object.defineProperty(P,'paused',{get(){return !this._pl}});
P.play=function(){this._pl=true;if(this.id!=='kaQuiet')window.__urls.push((this.srcOf&&this.srcOf.src===this.getAttribute('src')&&this.srcOf.u)||this.getAttribute('src'));const me=this;this.dispatchEvent(new Event('play'));this.dispatchEvent(new Event('playing'));setTimeout(()=>{if(!me._pl)return;me._pl=false;me.dispatchEvent(new Event('ended'))},window.__END);return Promise.resolve()};
P.pause=function(){this._pl=false;this.dispatchEvent(new Event('pause'))};
Object.defineProperty(P,'src',{set(v){this.setAttribute('src',v)},get(){return this.getAttribute('src')||''}})})()"""
def seq(pg): return pg.evaluate("window.__urls.filter(x=>x&&x.includes('everyayah')).map(x=>x.slice(-10,-4))")
def clear(pg): pg.evaluate("window.__urls.length=0")
def shape(pg): return pg.evaluate("""JSON.parse(localStorage.getItem('collections'))[0].items.map(x=>x.g?('['+x.name+' x'+x.r+': '+x.items.map(y=>y.s+(y.a?':'+y.a+(y.e?'-'+y.e:''):'')+'x'+y.r).join(' ')+']'):(x.s+(x.a?':'+x.a+(x.e?'-'+x.e:''):'')+'x'+x.r)).join(' | ')""")
def sheet(pg,label):
    pg.click("#csSheet [data-mv]:has-text('%s')"%label); pg.wait_for_timeout(300)
BI=["001001"]
def ay(s,n): return ["%03d%03d"%(s,i) for i in range(1,n+1)]
def act(pg,row,k): pg.click(row+" >> [data-cmo] >> nth=0"); pg.wait_for_timeout(200); pg.click(f"#csSheet [data-ca={k}]")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); ctx=b.new_context(viewport={"width":390,"height":2400}); ctx.route(lambda u:not u.startswith(U),lambda r:r.fulfill(status=200,body=WAV,content_type="audio/wav",headers={"access-control-allow-origin":"*"}) if "everyayah" in r.request.url else r.abort()); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.add_init_script(STUB)
    pg.goto(U+"#quran"); pg.wait_for_timeout(1500)
    pg.evaluate("""localStorage.setItem('collections',JSON.stringify([{id:'g1',name:'Groups',items:[{u:'a',s:114,r:1},{u:'b',s:112,r:2},{u:'c',s:1,r:1},{u:'d',s:108,r:1}]}]))""")
    pg.reload(); pg.wait_for_timeout(2000)
    if pg.get_attribute('.chips button[data-f="c:g1"]',"aria-pressed")!="true": pg.click('.chips button[data-f="c:g1"]')
    pg.wait_for_timeout(500)

    # --- ＋ Add a surah: search by name / meaning / number, tap to add; already-added ones are marked
    pg.click("#csAddB"); pg.wait_for_timeout(300)
    ok(pg.locator("#saList [data-sa]").count()==114,"Add a surah lists all 114")
    pg.fill("#saQ","ikhl"); pg.wait_for_timeout(200)
    ok(pg.locator("#saList [data-sa]").count()==1 and "Al-Ikhlas" in pg.inner_text("#saList"),"search by name finds Al-Ikhlas")
    ok("Added" in pg.inner_text("#saList"),"a surah already in the collection is marked Added")
    pg.fill("#saQ","opening"); pg.wait_for_timeout(200)
    ok(pg.locator("#saList [data-sa]").count()>=1 and "Al-Fatihah" in pg.inner_text("#saList"),"search by meaning (“opening”) finds Al-Fatihah")
    pg.fill("#saQ","nas"); pg.wait_for_timeout(200)
    ok(pg.locator("#saList [data-sa='114']").count()==1,"search finds An-Nas")
    pg.fill("#saQ","103"); pg.wait_for_timeout(200)
    ok(pg.locator("#saList [data-sa='103']").count()>=1,"search by number")
    pg.fill("#saQ","zzzz"); pg.wait_for_timeout(200)
    ok("No surah matches" in pg.inner_text("#saList"),"no match message")
    pg.fill("#saQ","103"); pg.wait_for_timeout(200)
    # tapping a surah asks what to add: entire surah / āyah range / one āyah
    pg.click("#saList [data-sa='103']"); pg.wait_for_timeout(300)
    ok(pg.is_visible("#saGo") and [pg.inner_text("[data-sm='%s']"%m) for m in ("all","range","one")]==["Entire surah","Āyah range","One āyah"],"tapping a surah offers entire surah / āyah range / one āyah")
    ok(not pg.is_visible("#saFrom") and not pg.is_visible("#saOne"),"entire surah is the default (no number fields)")
    ok(not pg.is_visible("#csSheet .csdone"),"no extra Done button while choosing (Add / Back are enough)")
    pg.click("#saGo"); pg.wait_for_timeout(300)
    ok(shape(pg).endswith("| 103x1") and "Added" in pg.inner_text("#saMsg"),"Add (entire surah) adds it (%s)"%shape(pg))
    pg.fill("#saQ","103"); pg.click("#saList [data-sa='103']"); pg.click("#saGo"); pg.wait_for_timeout(200)
    ok("already" in pg.inner_text("#saErr") and shape(pg).count("103x1")==1,"the whole surah is not added twice")
    pg.click("#saBack"); pg.wait_for_timeout(200)
    pg.fill("#saQ","baqarah"); pg.click("#saList [data-sa='2']"); pg.click("[data-sm='one']"); pg.wait_for_timeout(200)
    pg.fill("#saOne","300"); pg.click("#saGo"); ok("1 to 286" in pg.inner_text("#saErr"),"an āyah number past the end is refused")
    pg.fill("#saOne","255"); pg.click("#saGo"); pg.wait_for_timeout(300)
    ok(shape(pg).endswith("| 103x1 | 2:255x1"),"One āyah adds 2:255 (%s)"%shape(pg))
    pg.fill("#saQ","36"); pg.click("#saList [data-sa='36']"); pg.click("[data-sm='range']"); pg.wait_for_timeout(200)
    ok(pg.is_visible("#saFrom") and pg.is_visible("#saTo"),"Āyah range shows From and to")
    pg.fill("#saFrom","5"); pg.fill("#saTo","2"); pg.click("#saGo"); ok("before" in pg.inner_text("#saErr"),"a range that ends before it starts is refused")
    pg.fill("#saFrom",""); pg.fill("#saTo","9"); pg.click("#saGo"); ok("both" in pg.inner_text("#saErr").lower(),"both numbers are needed")
    pg.fill("#saFrom","1"); pg.fill("#saTo","5"); pg.click("#saGo"); pg.wait_for_timeout(300)
    ok(shape(pg).endswith("| 2:255x1 | 36:1-5x1"),"Āyah range adds 36:1–5 (%s)"%shape(pg))
    pg.fill("#saQ","36"); pg.click("#saList [data-sa='36']"); pg.click("[data-sm='range']"); pg.fill("#saFrom","7"); pg.fill("#saTo","7"); pg.click("#saGo"); pg.wait_for_timeout(300)
    ok(shape(pg).endswith("| 36:1-5x1 | 36:7x1"),"a range of one āyah is stored as a single āyah (%s)"%shape(pg))
    pg.click("#csSheet .csdone"); pg.wait_for_timeout(200)
    ok(pg.locator("li.colrow[data-u]").count()==8,"the new items show in the list")
    ok("āyāt 1–5" in pg.inner_text("li.colrow:nth-child(7) .cnm") and "5 āyāt (range)" in pg.inner_text("li.colrow:nth-child(7) .cnm"),"the range row reads Ya-Sin · āyāt 1–5 · 5 āyāt (range)")
    for k in range(3,0,-1):
        act(pg,"li.colrow:nth-child(%d)"%(5+k),"del"); pg.wait_for_timeout(300); pg.click("#csSheet [data-ok]"); pg.wait_for_timeout(300)
    act(pg,"li.colrow:nth-child(5)","del"); pg.wait_for_timeout(300)
    ok(pg.is_visible("#csSheet") and "Remove" in pg.inner_text("#csSheet"),"✕ on an item asks first")
    pg.click("#csSheet [data-csx].csdone,#csSheet button:has-text('Cancel')"); pg.wait_for_timeout(200)
    ok(pg.locator("li.colrow[data-u]").count()==5,"Cancel keeps the item")
    act(pg,"li.colrow:nth-child(5)","del"); pg.wait_for_timeout(300); pg.click("#csSheet [data-ok]"); pg.wait_for_timeout(300)
    ok(shape(pg)=="114x1 | 112x2 | 1x1 | 108x1","removed again")

    # --- create a group, name it
    pg.click("#cgNew"); pg.wait_for_timeout(300); pg.keyboard.press("Escape"); pg.wait_for_timeout(150)
    ok(pg.locator("li.cgroup").count()==1 and "Empty group" in pg.inner_text("li.cgroup"),"＋ New group adds an empty group")
    act(pg,"li.cgroup","name"); pg.fill("#colRen","Short"); pg.click("#csSheet [data-cok]"); pg.wait_for_timeout(200)
    ok(shape(pg).endswith("[Short x1: ]"),"group name saved (%s)"%shape(pg))

    # --- move items into the group with ⇄ Group
    act(pg,"li.colrow[data-u='a']","move"); pg.wait_for_timeout(300); sheet(pg,"Short")
    act(pg,"li.colrow[data-u='b']","move"); pg.wait_for_timeout(300); sheet(pg,"Short")
    ok(shape(pg)=="1x1 | 108x1 | [Short x1: 114x1 112x2]","An-Nas and Al-Ikhlas moved into the group (%s)"%shape(pg))
    ok(pg.locator("li.cgroup .cgul li.colrow").count()==2,"group shows its 2 items")
    ok(pg.evaluate("JSON.parse(localStorage.getItem('collections'))[0].s.join()")=="1,108,112,114","surah list (c.s) still holds the grouped surahs")

    # --- times for the whole group
    pg.click("li.cgroup > .cr1 [data-cr='+']"); pg.wait_for_timeout(200)
    ok(shape(pg).endswith("[Short x2: 114x1 112x2]"),"group repeats 2 times (%s)"%shape(pg))

    # --- play: the group twice (each item with Bismillāh and its own times), then the rest
    clear(pg); pg.click("#cpPlayB"); pg.wait_for_timeout(4000)
    one=BI+ay(114,6)+BI+ay(112,4)*2
    ok(seq(pg)==ay(1,7)+BI+ay(108,3)+one*2,"plays Fātiḥah, 108, then the group twice (%d clips)"%len(seq(pg)))
    # --- ▶ on one item inside the group: from there, rest of that pass, next pass in full
    clear(pg); act(pg,"li.cgroup .cgul li.colrow[data-u='b']","play"); pg.wait_for_timeout(3000)
    exp=BI+ay(112,4)*2+one
    ok(seq(pg)==exp,"▶ inside the group starts there (%d clips)"%len(seq(pg)))
    # --- ▶ on the group itself plays the whole group only from its start
    clear(pg); pg.evaluate("window.__END=700"); act(pg,"li.cgroup","play"); pg.wait_for_timeout(1000)
    ok("Short 1/2" in pg.inner_text("#fpLbl"),"player names the group and its pass (%s)"%pg.inner_text("#fpLbl"))
    ok(pg.evaluate("document.querySelector('li.cgroup').classList.contains('now')"),"playing group is marked")
    pg.click("#fpStop"); pg.evaluate("window.__END=15"); pg.wait_for_timeout(200)

    # --- reorder: group down one place (arrow key), item up inside the group
    pg.focus("li.cgroup > .cr1 .cgrip"); pg.keyboard.press("ArrowUp"); pg.wait_for_timeout(200)
    ok(shape(pg)=="1x1 | [Short x2: 114x1 112x2] | 108x1","group moved up one place (%s)"%shape(pg))
    pg.focus("li.cgroup .cgul li.colrow[data-u='a'] .cgrip"); pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(200)
    ok(shape(pg)=="1x1 | [Short x2: 112x2 114x1] | 108x1","item moved inside the group (%s)"%shape(pg))
    # drag the group's handle above Fātiḥah
    g=pg.locator("li.cgroup > .cr1 .cgrip").bounding_box(); f=pg.locator("li.colrow[data-u='c'] .cgrip").bounding_box()
    pg.mouse.move(g["x"]+10,g["y"]+10); pg.mouse.down(); pg.mouse.move(f["x"]+10,f["y"]-20,steps=10); pg.mouse.up(); pg.wait_for_timeout(300)
    ok(shape(pg)=="[Short x2: 112x2 114x1] | 1x1 | 108x1","drag moves the whole group up (%s)"%shape(pg))
    pg.reload(); pg.wait_for_timeout(1500)
    ok(shape(pg)=="[Short x2: 112x2 114x1] | 1x1 | 108x1","order and groups survive a reload")

    # --- drag a surah INTO the group, and OUT of it again
    def drag(sel,tx,ty):
        a=pg.locator(sel).bounding_box(); pg.mouse.move(a["x"]+10,a["y"]+10); pg.mouse.down(); pg.mouse.move(tx,ty,steps=14); pg.mouse.up(); pg.wait_for_timeout(400)
    r=pg.locator("li.cgroup .cgul li.colrow[data-u='a']").bounding_box()
    drag("li.colrow[data-u='c'] .cgrip",r["x"]+150,r["y"]+r["height"]-10)
    ok(shape(pg)=="[Short x2: 112x2 114x1 1x1] | 108x1" or shape(pg)=="[Short x2: 112x2 1x1 114x1] | 108x1","dragging Fātiḥah onto the group puts it inside (%s)"%shape(pg))
    d=pg.locator("li.colrow[data-u='d']").bounding_box()
    drag("li.cgroup .cgul li.colrow[data-u='c'] .cgrip",d["x"]+150,d["y"]+d["height"]+20)
    ok(shape(pg).startswith("[Short x2: 112x2 114x1] | 108x1 | 1x1") or shape(pg).startswith("[Short x2: 112x2 114x1] | 1x1"),"dragging it out below the group takes it out (%s)"%shape(pg))
    pg.reload(); pg.wait_for_timeout(1500)
    ok("[Short x2: 112x2 114x1]" in shape(pg),"drag result survives a reload")
    # a group cannot be dragged into another group
    pg.click("#cgNew"); pg.wait_for_timeout(300); pg.keyboard.press("Escape"); pg.wait_for_timeout(150)
    g1=pg.locator("li.cgroup").nth(1).locator("> .cr1 .cgrip").bounding_box(); t=pg.locator("li.cgroup").nth(0).locator(".cgul").bounding_box()
    pg.mouse.move(g1["x"]+10,g1["y"]+10); pg.mouse.down(); pg.mouse.move(t["x"]+100,t["y"]+10,steps=12); pg.mouse.up(); pg.wait_for_timeout(400)
    ok(pg.locator("li.cgroup li.cgroup").count()==0 and pg.locator("li.cgroup").count()==2,"a group never nests inside another group")
    act(pg,"li.cgroup:has-text('Group 2')","del"); pg.wait_for_timeout(300); pg.click("#csSheet [data-ok]"); pg.wait_for_timeout(300)
    pg.evaluate("""(()=>{const a=JSON.parse(localStorage.getItem('collections'));const it=a[0].items,g=it.find(x=>x.g&&x.name==='Short');const all=[...g.items,...it.filter(x=>!x.g)];
      const m={};all.forEach(x=>m[x.s]=x);a[0].items=[g].concat([m[1],m[108]].filter(Boolean));g.items=[m[112],m[114]];localStorage.setItem('collections',JSON.stringify(a))})()""")
    pg.reload(); pg.wait_for_timeout(1500)
    # --- move out of the group, into a new group
    act(pg,"li.cgroup .cgul li.colrow[data-u='a']","move"); pg.wait_for_timeout(300); sheet(pg,"Out of the group")
    ok(shape(pg)=="[Short x2: 112x2] | 114x1 | 1x1 | 108x1","item moved out, just below its group (%s)"%shape(pg))
    act(pg,"li.colrow[data-u='d']","move"); pg.wait_for_timeout(300)
    pg.fill("#mvNew","Solo"); pg.click("#mvNewB"); pg.wait_for_timeout(300)
    ok(shape(pg).endswith("[Solo x1: 108x1]"),"⇄ → new group created with the item (%s)"%shape(pg))

    # --- removing a group keeps its items
    act(pg,"li.cgroup:has-text('Short')","del"); pg.wait_for_timeout(300)
    ok("stay in the collection" in pg.inner_text("#csSheet"),"✕ on a group asks first and says its items stay"); pg.click("#csSheet [data-ok]"); pg.wait_for_timeout(300)
    ok(shape(pg)=="112x2 | 114x1 | 1x1 | [Solo x1: 108x1]","removing a group keeps its items in place (%s)"%shape(pg))
    # --- deleting the whole collection asks first
    pg.click("#colDel"); pg.wait_for_timeout(300)
    ok("Delete the collection" in pg.inner_text("#csSheet"),"Delete collection asks first")
    pg.click("#csSheet button:has-text('Cancel')"); pg.wait_for_timeout(200)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('collections')).length")==1,"Cancel keeps the collection")
    pg.click("#colDel"); pg.wait_for_timeout(300); pg.click("#csSheet [data-ok]"); pg.wait_for_timeout(300)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('collections')).length")==0,"confirming deletes it")
    # --- a range plays only its āyāt, Bismillāh once, repeated r times
    pg.evaluate("""localStorage.setItem('collections',JSON.stringify([{id:'r1',name:'Range',items:[{u:'a',s:112,a:2,e:3,r:2},{u:'b',s:114,a:5,r:1}]}]))""")
    pg.reload(); pg.wait_for_timeout(1500)
    if pg.get_attribute('.chips button[data-f="c:r1"]',"aria-pressed")!="true": pg.click('.chips button[data-f="c:r1"]')
    pg.wait_for_timeout(500); clear(pg); pg.click("#cpPlayB"); pg.wait_for_timeout(2000)
    ok(seq(pg)==BI+["112002","112003"]*2+BI+["114005"],"range 112:2–3 ×2 then 114:5, Bismillāh before each (%s)"%seq(pg))
    b.close()
print("errors",errs)
ok(not errs,"no page errors")
