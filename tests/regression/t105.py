from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
U="http://localhost:8099/"
# Collection groups: create a group, move items in / out, reorder groups and items, times per item and per group, play order.
# Audio is stubbed: every play() records its URL and fires "ended" after END ms.
STUB="""(()=>{const P=HTMLMediaElement.prototype;window.__urls=[];window.__END=15;
Object.defineProperty(P,'paused',{get(){return !this._pl}});
P.play=function(){this._pl=true;window.__urls.push(this.getAttribute('src'));const me=this;this.dispatchEvent(new Event('play'));this.dispatchEvent(new Event('playing'));setTimeout(()=>{if(!me._pl)return;me._pl=false;me.dispatchEvent(new Event('ended'))},window.__END);return Promise.resolve()};
P.pause=function(){this._pl=false;this.dispatchEvent(new Event('pause'))};
Object.defineProperty(P,'src',{set(v){this.setAttribute('src',v)},get(){return this.getAttribute('src')||''}})})()"""
def seq(pg): return pg.evaluate("window.__urls.filter(x=>x&&x.includes('everyayah')).map(x=>x.slice(-10,-4))")
def clear(pg): pg.evaluate("window.__urls.length=0")
def shape(pg): return pg.evaluate("""JSON.parse(localStorage.getItem('collections'))[0].items.map(x=>x.g?('['+x.name+' x'+x.r+': '+x.items.map(y=>y.s+(y.a?':'+y.a:'')+'x'+y.r).join(' ')+']'):(x.s+(x.a?':'+x.a:'')+'x'+x.r)).join(' | ')""")
def sheet(pg,label):
    pg.click("#csSheet [data-mv]:has-text('%s')"%label); pg.wait_for_timeout(300)
BI=["001001"]
def ay(s,n): return ["%03d%03d"%(s,i) for i in range(1,n+1)]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); ctx=b.new_context(viewport={"width":390,"height":2400}); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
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
    ok(pg.locator("#saList [data-sa]").first.is_disabled() and "Added" in pg.inner_text("#saList"),"a surah already in the collection is marked Added")
    pg.fill("#saQ","opening"); pg.wait_for_timeout(200)
    ok(pg.locator("#saList [data-sa]").count()>=1 and "Al-Fatihah" in pg.inner_text("#saList"),"search by meaning (“opening”) finds Al-Fatihah")
    pg.fill("#saQ","nas"); pg.wait_for_timeout(200)
    ok(pg.locator("#saList [data-sa='114']").count()==1,"search finds An-Nas")
    pg.fill("#saQ","103"); pg.wait_for_timeout(200)
    ok(pg.locator("#saList [data-sa='103']").count()>=1,"search by number")
    pg.click("#saList [data-sa='103']"); pg.wait_for_timeout(300)
    ok(shape(pg).endswith("| 103x1") and pg.locator("#saList [data-sa='103']").is_disabled(),"tap adds it once (%s)"%shape(pg))
    pg.fill("#saQ","zzzz"); pg.wait_for_timeout(200)
    ok("No surah matches" in pg.inner_text("#saList"),"no match message")
    pg.click("#csSheet .csdone"); pg.wait_for_timeout(200)
    ok(pg.locator("li.colrow[data-u]").count()==5,"the new surah shows in the list")
    pg.click("li.colrow:nth-child(5) [data-crm]"); pg.wait_for_timeout(200)
    ok(shape(pg)=="114x1 | 112x2 | 1x1 | 108x1","removed again")

    # --- create a group, name it
    pg.click("#cgNew"); pg.wait_for_timeout(300)
    ok(pg.locator("li.cgroup").count()==1 and "Empty group" in pg.inner_text("li.cgroup"),"＋ New group adds an empty group")
    pg.fill("li.cgroup [data-gname]","Short"); pg.keyboard.press("Tab"); pg.wait_for_timeout(200)
    ok(shape(pg).endswith("[Short x1: ]"),"group name saved (%s)"%shape(pg))

    # --- move items into the group with ⇄ Group
    pg.click("li.colrow[data-u='a'] [data-cmv]"); pg.wait_for_timeout(300); sheet(pg,"Short")
    pg.click("li.colrow[data-u='b'] [data-cmv]"); pg.wait_for_timeout(300); sheet(pg,"Short")
    ok(shape(pg)=="1x1 | 108x1 | [Short x1: 114x1 112x2]","An-Nas and Al-Ikhlas moved into the group (%s)"%shape(pg))
    ok(pg.locator("li.cgroup .cgul li.colrow").count()==2,"group shows its 2 items")
    ok(pg.evaluate("JSON.parse(localStorage.getItem('collections'))[0].s.join()")=="1,108,112,114","surah list (c.s) still holds the grouped surahs")

    # --- times for the whole group
    pg.click("li.cgroup > .cr2 [data-cr='+']"); pg.wait_for_timeout(200)
    ok(shape(pg).endswith("[Short x2: 114x1 112x2]"),"group repeats 2 times (%s)"%shape(pg))

    # --- play: the group twice (each item with Bismillāh and its own times), then the rest
    clear(pg); pg.click("#cpPlayB"); pg.wait_for_timeout(4000)
    one=BI+ay(114,6)+BI+ay(112,4)*2
    ok(seq(pg)==ay(1,7)+BI+ay(108,3)+one*2,"plays Fātiḥah, 108, then the group twice (%d clips)"%len(seq(pg)))
    # --- ▶ on one item inside the group: from there, rest of that pass, next pass in full
    clear(pg); pg.click("li.cgroup .cgul li.colrow[data-u='b'] [data-cplay]"); pg.wait_for_timeout(3000)
    exp=BI+ay(112,4)*2+one
    ok(seq(pg)==exp,"▶ inside the group starts there (%d clips)"%len(seq(pg)))
    # --- ▶ on the group itself plays the whole group only from its start
    clear(pg); pg.evaluate("window.__END=700"); pg.click("li.cgroup > .cr1 [data-cplay]"); pg.wait_for_timeout(1000)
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

    # --- move out of the group, into a new group
    pg.click("li.cgroup .cgul li.colrow[data-u='a'] [data-cmv]"); pg.wait_for_timeout(300); sheet(pg,"Out of the group")
    ok(shape(pg)=="[Short x2: 112x2] | 114x1 | 1x1 | 108x1","item moved out, just below its group (%s)"%shape(pg))
    pg.click("li.colrow[data-u='d'] [data-cmv]"); pg.wait_for_timeout(300)
    pg.fill("#mvNew","Solo"); pg.click("#mvNewB"); pg.wait_for_timeout(300)
    ok(shape(pg).endswith("[Solo x1: 108x1]"),"⇄ → new group created with the item (%s)"%shape(pg))

    # --- removing a group keeps its items
    pg.click("li.cgroup:has([data-gname][value='Short']) > .cr1 [data-gdel]"); pg.wait_for_timeout(300)
    ok(shape(pg)=="112x2 | 114x1 | 1x1 | [Solo x1: 108x1]","removing a group keeps its items in place (%s)"%shape(pg))
    b.close()
print("errors",errs)
ok(not errs,"no page errors")
