from playwright.sync_api import sync_playwright
import os, json
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
U="http://localhost:8099/"
# Collections: ordered items (whole surahs and single āyāt), times-to-play per item, drag to reorder,
# play the whole collection through the floating player, add one āyah from the reader.
# Audio is stubbed: every play() records its URL and fires "ended" after END ms.
WAV=b"RIFF"+(36+800).to_bytes(4,"little")+b"WAVEfmt "+bytes([16,0,0,0,1,0,1,0,0x40,0x1f,0,0,0x40,0x1f,0,0,1,0,8,0])+b"data"+(800).to_bytes(4,"little")+b"\x80"*800   # 0.1 s of silence: a real file, so the player never sees a broken recording
STUB="""(()=>{const P=HTMLMediaElement.prototype;window.__urls=[];window.__END=15;
Object.defineProperty(P,'paused',{get(){return !this._pl}});
P.play=function(){this._pl=true;if(this.id!=='kaQuiet')window.__urls.push((this.srcOf&&this.srcOf.src===this.getAttribute('src')&&this.srcOf.u)||this.getAttribute('src'));const me=this;this.dispatchEvent(new Event('play'));this.dispatchEvent(new Event('playing'));setTimeout(()=>{if(!me._pl)return;me._pl=false;me.dispatchEvent(new Event('ended'))},window.__END);return Promise.resolve()};
P.pause=function(){this._pl=false;this.dispatchEvent(new Event('pause'))};
Object.defineProperty(P,'src',{set(v){this.setAttribute('src',v)},get(){return this.getAttribute('src')||''}})})()"""
def seq(pg): return pg.evaluate("window.__urls.filter(x=>x&&x.includes('everyayah')).map(x=>x.slice(-10,-4))")
def openc(pg,cid):   # the chosen collection filter is remembered across reloads, so only tap the chip when it is off
    sel='.chips button[data-f="c:%s"]'%cid
    if pg.get_attribute(sel,"aria-pressed")!="true": pg.click(sel)
    pg.wait_for_timeout(500)
def items(pg): return pg.evaluate("JSON.parse(localStorage.getItem('collections'))[0].items.map(x=>x.s+(x.a?':'+x.a:'')+'x'+x.r)")
def act(pg,row,k): pg.click(row+" >> [data-cmo] >> nth=0"); pg.wait_for_timeout(200); pg.click(f"#csSheet [data-ca={k}]")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); ctx=b.new_context(viewport={"width":390,"height":1700}); ctx.route(lambda u:not u.startswith(U),lambda r:r.fulfill(status=200,body=WAV,content_type="audio/wav",headers={"access-control-allow-origin":"*"}) if "everyayah" in r.request.url else r.abort()); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.add_init_script(STUB)
    pg.goto(U+"#quran"); pg.wait_for_timeout(1500)

    # --- an old collection (only a list of surahs) becomes items with 1 time each, in its order
    pg.evaluate("localStorage.setItem('collections',JSON.stringify([{id:'old1',name:'Old style',s:[1,112,114]}]))")
    pg.reload(); pg.wait_for_timeout(2000)
    openc(pg,"old1")
    ok(pg.locator("li.colrow").count()==3 and pg.is_visible("#cpPlayB"),"old collection opens as 3 items with a Play button")
    ok(pg.evaluate("[...document.querySelectorAll('li.colrow [data-crin]')].map(x=>x.value).join()")=="1,1,1","each item defaults to 1 time")

    # --- times per item: +, −, typed, limits
    pg.click('li.colrow:nth-child(2) [data-cr="+"]'); pg.click('li.colrow:nth-child(2) [data-cr="+"]')
    ok(pg.input_value('li.colrow:nth-child(2) [data-crin]')=="3","+ twice = 3 times")
    pg.click('li.colrow:nth-child(1) [data-cr="-"]'); ok(pg.input_value('li.colrow:nth-child(1) [data-crin]')=="1","− stops at 1")
    pg.fill('li.colrow:nth-child(3) [data-crin]',"500"); pg.press('li.colrow:nth-child(3) [data-crin]',"Tab"); pg.wait_for_timeout(200)
    ok(pg.input_value('li.colrow:nth-child(3) [data-crin]')=="99","typed value is limited to 99")
    pg.fill('li.colrow:nth-child(3) [data-crin]',"1"); pg.press('li.colrow:nth-child(3) [data-crin]',"Tab"); pg.wait_for_timeout(200)
    ok(items(pg)==["1x1","112x3","114x1"],"counts saved: %s"%items(pg))

    # --- drag the first row to the bottom; the order is saved and survives a reload
    g=pg.locator('li.colrow:nth-child(1) .cgrip').bounding_box(); l=pg.locator('li.colrow:nth-child(3)').bounding_box()
    pg.mouse.move(g["x"]+15,g["y"]+20); pg.mouse.down(); pg.mouse.move(g["x"]+15,l["y"]+l["height"]-5,steps=8)
    ok(pg.evaluate("document.body.classList.contains('dragging')&&getComputedStyle(document.querySelector('li.colrow .cnm')).userSelect=='none'"),"while dragging: text selection is off")
    ok(pg.evaluate("document.querySelector('li.colrow.drag').style.transform.includes('translate')"),"while dragging: the lifted row follows the pointer")
    ev=pg.evaluate("(()=>{const e=new Event('selectstart',{cancelable:true,bubbles:true});document.dispatchEvent(e);return e.defaultPrevented})()")
    ok(ev,"while dragging: selectstart is blocked (no long-press text selection)")
    pg.mouse.up(); pg.wait_for_timeout(300)
    ok(not pg.evaluate("document.body.classList.contains('dragging')"),"after the drop: selection guard is off")
    ok(items(pg)==["112x3","114x1","1x1"],"drag: Fātiḥah moved to the end (%s)"%items(pg))
    pg.reload(); pg.wait_for_timeout(2000); openc(pg,"old1")
    ok(pg.inner_text("li.colrow:nth-child(1) .cnm b").startswith("112"),"order survives a reload")
    # keyboard: ArrowUp on a handle moves the item up
    pg.focus('li.colrow:nth-child(2) .cgrip'); pg.keyboard.press("ArrowUp"); pg.wait_for_timeout(200)
    ok(items(pg)==["114x1","112x3","1x1"],"arrow key on the handle moves the item (%s)"%items(pg))
    pg.focus('li.colrow:nth-child(1) .cgrip'); pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(200)

    # --- play the whole collection: each item in order, each its own number of times
    pg.evaluate("window.__urls.length=0"); pg.click("#cpPlayB"); pg.wait_for_timeout(2500)
    s=seq(pg)
    ok(s==["001001"]+["112001","112002","112003","112004"]*3+["001001"]+["114001","114002","114003","114004","114005","114006"]+["001001","001002","001003","001004","001005","001006","001007"],"Bismillāh once before 112 (×3) and 114, none doubled before surah 1 (%d clips)"%len(s))
    ok("Finished" in pg.inner_text("#cpMsg") and "Play it all" in pg.inner_text("#cpPlayB"),"says it finished and the button is back to Play")

    # --- a single āyah item (×2), played from the middle with the row's ▶
    pg.evaluate("""localStorage.setItem('collections',JSON.stringify([{id:'c2',name:'Mixed',items:[{u:'a',s:112,r:1},{u:'b',s:2,a:255,r:2},{u:'c',s:108,r:1}]}]))""")
    pg.reload(); pg.wait_for_timeout(2000); openc(pg,"c2")
    ok("āyah 255" in pg.inner_text('li.colrow:nth-child(2) .cnm') and "single" in pg.inner_text('li.colrow:nth-child(2) .cnm'),"single āyah item shows its āyah number")
    pg.evaluate("window.__urls.length=0"); act(pg,'li.colrow:nth-child(2)','play'); pg.wait_for_timeout(1500)
    ok(seq(pg)==["001001","002255","002255","001001","108001","108002","108003"],"▶ on the 2nd row: Bismillāh, 2:255 twice, Bismillāh, surah 108 (%s)"%seq(pg))

    # --- floating player: label, pause / resume, stop
    pg.evaluate("window.__END=60000"); pg.evaluate("window.__urls.length=0"); pg.click("#cpPlayB"); pg.wait_for_timeout(500)
    ok(pg.is_visible("#floatP") and "Bismillāh" in pg.inner_text("#fpLbl"),"player shows Bismillāh while it is played first")
    ok(pg.inner_text("#cpPlayB").startswith("■") and pg.evaluate("document.querySelector('li.colrow.now')!==null"),"button reads Stop and the playing row is marked")
    pg.click("#fpPause"); pg.wait_for_timeout(200); ok("Resume" in pg.inner_text("#fpPause"),"pause works")
    pg.click("#fpPause"); pg.wait_for_timeout(200); ok("Pause" in pg.inner_text("#fpPause"),"resume works")
    pg.click("#fpStop"); pg.wait_for_timeout(300)
    ok(not pg.is_visible("#floatP") and pg.inner_text("#cpPlayB").startswith("▶"),"Stop hides the player and resets the button")
    n=len(seq(pg)); pg.wait_for_timeout(300); ok(len(seq(pg))==n,"nothing plays after Stop")
    pg.evaluate("window.__END=700"); pg.evaluate("window.__urls.length=0"); pg.click("#cpPlayB"); pg.wait_for_timeout(1000)
    ok("📁" in pg.inner_text("#fpLbl") and "Al-Ikhlas" in pg.inner_text("#fpLbl"),"after the Bismillāh the player shows the surah playing")
    pg.click("#fpStop"); pg.wait_for_timeout(200)
    pg.evaluate("window.__END=15")

    # --- remove an item
    act(pg,'li.colrow:nth-child(1)','del'); pg.wait_for_timeout(300); pg.click('#csSheet [data-ok]'); pg.wait_for_timeout(300)
    ok(pg.locator("li.colrow").count()==2,"✕ removes an item")

    # --- add a single āyah from the reader (single and full view) with the 📁 button
    pg.evaluate("localStorage.setItem('collections',JSON.stringify([{id:'c3',name:'Mine',s:[]}]))")
    pg.goto(U+"#surah-2"); pg.reload(); pg.wait_for_timeout(2500)
    pg.click("#colAyB"); pg.wait_for_timeout(300)
    ok("Mine" in pg.inner_text("#csSheet") and "2:1" in pg.inner_text("#csSheet"),"📁 opens the sheet listing the collections for this āyah")
    pg.click('#csSheet [data-cc="c3"]'); pg.wait_for_timeout(200)
    ok(items(pg)==["2:1x1"],"ticking adds āyah 2:1 (%s)"%items(pg))
    pg.click("#ccNewB"); pg.fill("#colRen","Fresh"); pg.press("#colRen","Enter"); pg.wait_for_timeout(300)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('collections')).map(c=>c.name+':'+c.items.length).join()")=="Mine:1,Fresh:1","Create & add makes a new collection holding the āyah")
    pg.click('#csSheet [data-cc="c3"]'); pg.wait_for_timeout(200)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('collections'))[0].items.length")==0,"unticking removes it")
    pg.click("#csSheet .csdone")
    pg.click('#vt button[data-v="full"]'); pg.wait_for_timeout(1500)
    pg.click('#fa1 [data-fa="col"]'); pg.wait_for_timeout(300)
    ok("2:2" in pg.inner_text("#csSheet"),"full view: 📁 on āyah 2 opens the sheet for 2:2")
    pg.click("#csSheet .csdone")
    b.close()
print("errors",errs)
ok(not errs,"no page errors")
