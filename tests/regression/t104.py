from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
U="http://localhost:8099/"
# Bismillāh is recited (1:1, same qari) before a surah starts: whole-surah play, Listen on āyah 1, and each collection item.
# Not before surah 1 (its āyah 1 IS the Bismillāh, so it would play twice) and not before surah 9 (it has none).
# Audio is stubbed: every play() records its URL and fires "ended" after END ms.
WAV=b"RIFF"+(36+800).to_bytes(4,"little")+b"WAVEfmt "+bytes([16,0,0,0,1,0,1,0,0x40,0x1f,0,0,0x40,0x1f,0,0,1,0,8,0])+b"data"+(800).to_bytes(4,"little")+b"\x80"*800   # 0.1 s of silence: a real file, so the player never sees a broken recording
STUB="""(()=>{const P=HTMLMediaElement.prototype;window.__urls=[];window.__END=15;
Object.defineProperty(P,'paused',{get(){return !this._pl}});
P.play=function(){this._pl=true;if(this.id!=='kaQuiet')window.__urls.push((this.srcOf&&this.srcOf.src===this.getAttribute('src')&&this.srcOf.u)||this.getAttribute('src'));const me=this;this.dispatchEvent(new Event('play'));this.dispatchEvent(new Event('playing'));setTimeout(()=>{if(!me._pl)return;me._pl=false;me.dispatchEvent(new Event('ended'))},window.__END);return Promise.resolve()};
P.pause=function(){this._pl=false;this.dispatchEvent(new Event('pause'))};
Object.defineProperty(P,'src',{set(v){this.setAttribute('src',v)},get(){return this.getAttribute('src')||''}})})()"""
def seq(pg): return pg.evaluate("window.__urls.filter(x=>x&&x.includes('everyayah')).map(x=>x.slice(-10,-4))")
def clear(pg): pg.evaluate("window.__urls.length=0")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); ctx=b.new_context(viewport={"width":390,"height":1700}); ctx.route(lambda u:not u.startswith(U),lambda r:r.fulfill(status=200,body=WAV,content_type="audio/wav",headers={"access-control-allow-origin":"*"}) if "everyayah" in r.request.url else r.abort()); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.add_init_script(STUB)
    pg.goto(U+"#surah-112"); pg.wait_for_timeout(2000)

    # --- single āyah view: Listen on āyah 1 = Bismillāh, then āyah 1; Listen on āyah 2 = just āyah 2
    clear(pg); pg.click("#playB"); pg.wait_for_timeout(500)
    ok(seq(pg)==["001001","112001"],"112: Listen on āyah 1 plays Bismillāh then 112:1 (%s)"%seq(pg))
    pg.goto(U+"#surah-112-2"); pg.wait_for_timeout(1000); clear(pg); pg.click("#playB"); pg.wait_for_timeout(500)
    ok(seq(pg)==["112002"],"Listen on āyah 2 has no Bismillāh (%s)"%seq(pg))
    # --- stop during the Bismillāh: the āyah never starts
    pg.goto(U+"#surah-112-1"); pg.wait_for_timeout(1000)
    pg.evaluate("window.__END=60000"); clear(pg); pg.click("#playB"); pg.wait_for_timeout(300)
    ok(pg.is_visible("#floatP") and "Bismillāh" in pg.inner_text("#fpLbl"),"player says Bismillāh while it plays")
    pg.click("#fpStop"); pg.wait_for_timeout(300); pg.evaluate("window.__END=15"); pg.wait_for_timeout(300)
    ok(seq(pg)==["001001"] and not pg.is_visible("#floatP"),"Stop during the Bismillāh ends everything (%s)"%seq(pg))

    # --- surah 1 itself: no second Bismillāh; surah 9: none at all
    pg.goto(U+"#surah-1"); pg.wait_for_timeout(1500); clear(pg); pg.click("#playB"); pg.wait_for_timeout(500)
    ok(seq(pg)==["001001"],"surah 1: āyah 1 only, Bismillāh not repeated (%s)"%seq(pg))
    pg.goto(U+"#surah-9"); pg.wait_for_timeout(1500); clear(pg); pg.click("#playB"); pg.wait_for_timeout(500)
    ok(seq(pg)==["009001"],"surah 9: no Bismillāh (%s)"%seq(pg))

    # --- full-surah view: Play whole surah starts with Bismillāh; starting from āyah 3 does not
    pg.goto(U+"#surah-112-1"); pg.wait_for_timeout(1500)
    pg.click('#vt button[data-v="full"]'); pg.wait_for_timeout(1500)
    clear(pg); pg.click("#fullPlay"); pg.wait_for_timeout(2000)
    ok(seq(pg)==["001001","112001","112002","112003","112004"],"whole surah 112: Bismillāh, then 4 āyāt (%s)"%seq(pg))
    clear(pg); pg.fill("#fullFrom","3"); pg.click("#fullPlay"); pg.wait_for_timeout(1500)
    ok(seq(pg)==["112003","112004"],"starting from āyah 3: no Bismillāh (%s)"%seq(pg))

    # --- collection: one Bismillāh before every item (surah or single āyah), none before surah 1 / 1:1 / surah 9
    pg.goto(U+"#quran"); pg.wait_for_timeout(1500)
    pg.evaluate("""localStorage.setItem('collections',JSON.stringify([{id:'c9',name:'Bism',items:[
      {u:'a',s:1,r:1},{u:'b',s:2,a:255,r:1},{u:'c',s:9,a:1,r:1},{u:'d',s:1,a:1,r:1},{u:'e',s:113,r:2}]}]))""")
    pg.reload(); pg.wait_for_timeout(2000)
    pg.click('.chips button[data-f="c:c9"]') if pg.get_attribute('.chips button[data-f="c:c9"]',"aria-pressed")!="true" else None
    pg.wait_for_timeout(500); clear(pg); pg.click("#cpPlayB"); pg.wait_for_timeout(3000)
    exp=["001001","001002","001003","001004","001005","001006","001007"]+["001001","002255"]+["009001"]+["001001"]+["001001"]+["113001","113002","113003","113004","113005"]*2
    ok(seq(pg)==exp,"collection: Fātiḥah (no double), 2:255 with Bismillāh, 9:1 without, 1:1 (no double), 113 ×2 with one Bismillāh (%s)"%seq(pg))
    b.close()
print("errors",errs)
ok(not errs,"no page errors")
