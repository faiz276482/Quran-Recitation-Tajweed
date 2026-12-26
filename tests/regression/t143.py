from playwright.sync_api import sync_playwright
import os, json, tempfile, pathlib
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"
def ok(c,m): print(("PASS " if c else "FAIL ")+m)
# The redesigned sheets (owner, 2026-12-26): settings pills and pick lists, questions in the middle, rows that open as a sheet (.shd), backup question, report form,
# the one row of buttons above the Muṣḥaf page, and every tajweed sign explained (stop signs, letters), not only the colours.
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    c=b.new_context(viewport={"width":390,"height":844},service_workers="block",timezone_id="Asia/Kolkata"); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
    def go(h,w=900): g.goto("about:blank"); g.goto(U+h); g.wait_for_timeout(w)
    T=lambda s:g.inner_text(s); js=g.evaluate
    # settings: no phone dropdown is ever seen; pills for short lists, a list sheet for long ones
    go("#surah-67-2"); js("qSettings()"); g.wait_for_timeout(300)
    ok(js("[...document.querySelectorAll('#csSheet select')].every(s=>s.offsetWidth<2)") and g.locator("#csSheet .pkp button").count()>=2,"reader settings: pills instead of phone dropdowns")
    q=g.locator("#csSheet [data-pkl]").first; q.click(); ok(g.locator("#pickSheet").count()==1 and "Mishary" in T("#pickSheet"),"a long list opens as a list sheet"); g.locator("#pickSheet .lkr, #pickSheet .pko").nth(1).click(); g.wait_for_timeout(200)
    ok(g.locator("#pickSheet").count()==0 and js("rec.selectedIndex")==1,"a choice in the list is the choice in the setting"); js("document.querySelector('#csSheet').remove()")
    # tajweed: colours, letters and stop signs, in both scripts
    pub=pathlib.Path(__file__).resolve().parents[2]/"site/data/surahs"; bad=[]; dup=[]
    for s in range(1,115):
        d=json.loads((pub/f"{s}.json").read_text()); 
        for i,a in enumerate(d["segs"]):
            t="".join(x[0] for x in a); W="\u06d6\u06d7\u06d8\u06d9\u06da\u06db"; n=lambda x:"".join(ch for ch in x if ch not in W+"\u200c\u200d \u00a0")
            if n(t).replace("\u06dc","")!=n(d["texts"][i]["ar"]).replace("\u06dc",""): bad.append((s,i+1))
            if "\u200c\u06dc" in t and (s,i+1) not in [(18,1),(36,52),(69,28),(75,27),(83,14)]: dup.append((s,i+1))
    ok(not bad and not dup,f"the coloured text is the Quran text letter for letter in all 6236 āyāt; a sakt only where one is {bad[:3]} {dup}")
    go("#surah-2-245"); js("ayMore(244)"); g.click("#csSheet [data-am=tj]"); g.wait_for_timeout(200); t=T("#csSheet"); ok("Qalqalah" in t and "Small sīn" in t and "Sakt" not in t,"⋯ More → Tajweed: colours, letters and the small sīn of 2:245 (which is not a pause)")
    # IndoPak: the saktah stands only where its sign is, and every sign that can be drawn has a meaning (letters, vowels, āyah numbers, madd, iqlāb, silent letters and the spacer are not signs of this kind)
    R=js("""async()=>{const sak=[],no={},ok='\u06df\u06e4\u06e2\u06ed\u06e1\u06dc\u0610';for(let s=1;s<=114;s++){const d=await(await fetch('/data/surahs/'+s+'.json')).json();d.ipk.forEach((a,i)=>{const t=a.map(x=>x[0]).join(''),n=ipkNotes(t).join(' ');if(/Saktah/.test(n))sak.push(s+':'+(i+1));
      for(const c of t){const o=c.codePointAt(0);if(((o>=0x610&&o<=0x61a)||(o>=0x6d6&&o<=0x6ed&&o!==0x6e5||o===0x6e5)||(o>=0xf61f&&o<=0xf69f&&![0xf64a,0xf64b,0xf65d,0xf65b,0xf66a,0xf66c].includes(o)))&&!ok.includes(c)&&!ipkNotes(c).length)no[o.toString(16)]=(no[o.toString(16)]||0)+1}})}return [sak,no]}""")
    ok(R[0]==["7:23","7:184","12:29","18:1","28:23","36:52","75:27","83:14"],"IndoPak: Saktah is named in its eight places only (it was in 3,000 āyāt) "+str(R[0][:9])); rest={"f651","f652","f662","f663","f664","f653","f65e","f65f","f655","f656","f657","f659","f666","f667","f668","f669","f665","f66b","f66d","f681","f682","f685","f686","f687","f689","f68d"}  # looked at one by one: the words “waqf lāzim” beside م, letter shapes, madd, iqlāb, and the sajdah, which has its own note
    ok(set(R[1])<=rest,"IndoPak: every stop sign, also those drawn together as one, has its meaning "+str(set(R[1])-rest))
    js("localStorage.setItem('script','\"ipk\"')"); go("#surah-2-1",1200); g.click("#vt [data-v=mus]"); g.wait_for_timeout(1500); g.click("#musCol"); g.wait_for_timeout(300); t=T("#csSheet")
    ok(all(x in t for x in ("Muṭlaq","Jāʾiz","Mujawwaz","Murakhkhaṣ","Lāzim","Qif","Qīla","Ṣilā","Muʿānaqah")),"Muṣḥaf → Colours: every IndoPak stop sign of the sūrah with its meaning"); js("document.querySelector('#csSheet').remove()")
    ok(js("(()=>{const r=[...document.querySelectorAll('.musacts button')].map(b=>b.getBoundingClientRect());return r.length===3&&new Set(r.map(x=>Math.round(x.top))).size===1&&r[2].right<=innerWidth})()"),"one row above the page: Page, Share page, Colours")
    ok(js("(()=>{const r=document.querySelector('.musbar').getBoundingClientRect();return r.height<=innerHeight*.1&&r.bottom<=innerHeight})()"),"About / Play / Recite in one row at the bottom, not over 10 % high")
    g.click("#musAb"); g.wait_for_timeout(300); ok(g.is_visible("#intro .shb") and "286 āyāt" in T("#intro") and "40 sections" in T("#intro"),"About opens as a sheet over the page"); g.click("#intro .csx"); g.wait_for_timeout(150); ok(not js("document.getElementById('intro').open"),"✕ closes it")
    # a row that opens as a sheet keeps what is typed, and closes by ✕, Save, beside it, and Escape
    js("localStorage.removeItem('script')"); go("#zakat"); g.click("[data-zs=price]>summary"); g.wait_for_timeout(200); g.fill("[data-k=gp]","9000"); g.click("[data-zcur='$']"); g.click("[data-zs=price] .csdone"); g.wait_for_timeout(200)
    ok(js("JSON.parse(localStorage.zk2).cur")=="$" and "9,000" in T("[data-zs=price]>summary") and not js("document.querySelector('[data-zs=price]').open"),"Zakat price: typed, currency chosen, saved and closed")
    g.click("[data-zs=gold]>summary"); g.mouse.click(195,30); g.wait_for_timeout(200); ok(not js("document.querySelector('[data-zs=gold]').open"),"a tap beside the sheet closes it")
    g.click("[data-zs=cash]>summary"); g.keyboard.press("Escape"); g.wait_for_timeout(150); ok(not js("document.querySelector('.shd[open]')") and not js("document.documentElement.classList.contains('shdon')"),"Escape closes it and the page scrolls again")
    # backup: says what is in the file first
    go("#home"); fn=tempfile.mktemp(suffix=".json"); open(fn,"w").write(json.dumps({"app":"tajweed-reader","version":1,"data":{"bookmarks":json.dumps([{"s":2,"a":255},{"s":1,"a":1}]),"fs-ar":"1.2"}}))
    g.set_input_files("#bkFile",fn); g.wait_for_timeout(400); t=T("#csSheet"); ok("Āyah bookmarks" in t and "2" in t and js("localStorage.getItem('bookmarks')||'[]'")in("[]","null"),"a backup file is only read; nothing changes before the yes"); g.click("#csSheet .lksec"); ok(js("localStorage.getItem('bookmarks')||'[]'")in("[]","null"),"Cancel changes nothing")
    # report
    g.click("#hmRep"); g.fill("#csSheet textarea","The Listen button did nothing\nOn al-Mulk"); h=js("decodeURIComponent(document.getElementById('repGo').href.replace(/\\+/g,' '))"); ok("/issues/new?" in h and "title=The Listen button did nothing" in h and "On al-Mulk" in h and "Quran Tajweed Reader 1" in h and "@" not in h,"report: text and version go into the GitHub form, no address"); js("document.querySelector('#csSheet').remove()")
    # a question stands in the middle, Cancel left, the red button right
    js("colAsk('Sure?','text','Delete',()=>window.__y=1)"); r=js("[...document.querySelectorAll('.askq .row2 button')].map(b=>[b.innerText,b.getBoundingClientRect().left])"); ok([x[0] for x in r]==["Cancel","Delete"] and r[0][1]<r[1][1],"question: Cancel left, Delete right"); g.click(".askq [data-ok]"); ok(js("window.__y")==1,"…and it does it")
    print("errors",errs); b.close()
