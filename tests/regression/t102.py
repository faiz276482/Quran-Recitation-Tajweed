from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
U="http://localhost:8099/"
# Quran reader: compact top bar + settings sheet, speed control, long-press tooltip, in-place note form,
# history arrow, whole-ayah tint (no ::highlight over tajweed spans), adaptive silence trim.
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(U+"#surah-2"); pg.wait_for_timeout(3000)

    # --- top bar and settings sheet (single-ayah view)
    ok(pg.is_visible("#readSet") and pg.is_visible("#vt"),"top bar shows the mode switch and the Settings button")
    ok(not pg.is_visible("#colT") and not pg.is_visible("#trShowT"),"old display toggles are hidden (kept as state holders)")
    ok(not pg.is_visible("#card .qari") and not pg.is_visible("#lmode"),"qari / listen-plays rows are hidden in the card")
    ok(pg.is_visible("#card .qchip") and "🎙" in pg.inner_text("#card .qchip"),"qari chip shown under Listen")
    pg.click("#readSet"); pg.wait_for_timeout(300)
    t=pg.inner_text("#csSheet")
    ok("Script" in t and "Qari" in t and "Tajweed colours" in t and "Repeat the āyah" in t,"Settings sheet has script, qari, colours, repeat")
    ok("Show transliteration" in t and "Show translation" in t and "Show colour legend & tajweed notes" in t,"sheet has separate transliteration, translation and legend/notes switches")
    pg.click('#csSheet [data-csc="lgShowT"]'); pg.wait_for_timeout(300)
    ok(not pg.is_visible("#legend") and not pg.is_visible("#notes") and pg.is_visible("#tr"),"legend off: legend + notes hidden, transliteration still shown")
    ok(pg.evaluate("localStorage.getItem('showLg')")=="false","legend choice saved (showLg)")
    pg.click('#csSheet [data-csc="lgShowT"]'); pg.click('#csSheet [data-csc="trShowT"]'); pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('#acn').open=true"); ok(not pg.is_visible("#tr") and pg.is_visible("#legend"),"transliteration off: line hidden, legend still shown")
    pg.click('#csSheet [data-csc="trShowT"]'); pg.wait_for_timeout(200)
    pg.click("#csSheet .csdone"); ok(pg.locator("#csSheet").count()==0,"sheet closes with Done")
    pg.click("#card .qchip"); pg.wait_for_timeout(200); ok(pg.locator("#csSheet").count()==1,"qari chip opens the sheet"); pg.click("#csSheet .csdone")

    # --- history & virtues arrow
    ok(pg.evaluate("getComputedStyle(document.querySelector('summary.hist'),'::after').content")=='"▾"',"history toggle shows ▾ when closed")
    pg.evaluate("document.getElementById('intro').open=true"); pg.wait_for_timeout(300)
    ok(pg.evaluate("getComputedStyle(document.querySelector('summary.hist'),'::after').content")=='"▴"',"…and ▴ when open")
    ok(pg.evaluate("!!document.querySelector('#intro .sunp')"),"the Sunnah times stand under About this sūrah, which opens closed"); pg.click("#intro .csx"); pg.wait_for_timeout(150)

    # --- full surah: bar, settings (notes row), action strip, note form stays in full view
    pg.click('#vt button[data-v="full"]'); pg.wait_for_timeout(2500)
    ok(pg.evaluate("document.getElementById('reader').classList.contains('full')"),"full view on")
    ok(not pg.is_visible("#fullRec") and not pg.is_visible("#fullCont") and not pg.is_visible("#fullLmode") and not pg.is_visible("#fullNotes"),"full bar hides qari / keep-playing / listen-plays / notes controls")
    ok(pg.locator("#fa0 .acts button").count()==7,"āyah card: seven icon buttons in one row")
    ok(all(pg.get_attribute(f"#fa0 .acts button:nth-child({i})","aria-label") for i in range(1,7)),"icon buttons carry labels")
    pg.click("#readSet"); pg.wait_for_timeout(300)
    ok("Keep “Tajweed in this āyah” open" in pg.inner_text("#csSheet") and "Repeat the āyah" not in pg.inner_text("#csSheet"),"full-view sheet has the notes row, no repeat row")
    pg.click('#csSheet [data-csc="fullNotes"]'); pg.wait_for_timeout(500)
    ok(pg.locator(".fa .notes").count()>0,"notes toggle in the sheet shows tajweed notes")
    pg.click("#csSheet .csdone")
    pg.evaluate("document.getElementById('fa1').scrollIntoView()"); pg.wait_for_timeout(300)
    pg.click('#fa1 [data-fa="note"]'); pg.wait_for_timeout(400)
    ok(pg.evaluate("document.getElementById('reader').classList.contains('full')") and pg.locator("#csSheet .ntx").count()==1,"📝 opens the note form as a sheet and stays in full view")
    pg.fill("#csSheet .ntx","regression note"); pg.click("#csSheet .lkgo"); pg.wait_for_timeout(600)
    ok("regression note" in (pg.text_content("#fa1 .myNote") or "") and pg.evaluate("document.getElementById('reader').classList.contains('full')"),"saving shows the note and stays in full view")
    pg.click('#fa1 [data-fa="note"]'); pg.wait_for_timeout(300)
    ok(pg.input_value("#csSheet .ntx")=="regression note","reopening pre-fills the note")
    pg.locator("#csSheet button",has_text="Delete").first.click(); pg.locator(".askq [data-ok]").count() and pg.click(".askq [data-ok]"); pg.wait_for_timeout(500)
    ok(pg.locator("#fa1 .myNote").count()==0 and pg.locator("#csSheet").count()==0,"delete removes the note and the form")

    # --- the āyah-number jump row is shown for every surah, short ones too
    for n in (1,112,108):
        pg.goto(U+"#surah-%d"%n); pg.wait_for_timeout(1500); pg.click('#vt button[data-v="ayah"]'); pg.wait_for_timeout(300)
        pg.fill("#goN","2"); pg.click("#goB"); pg.wait_for_timeout(500)
        ok(pg.is_visible("#goN") and pg.is_visible("#goB"),"surah %d shows the āyah jump box"%n)
        ok(pg.inner_text("#num")=="2","surah %d: jumping to āyah 2 works"%n)
    pg.goto(U+"#surah-4"); pg.wait_for_timeout(1500); pg.click('#vt button[data-v="full"]'); pg.wait_for_timeout(1200)
    pg.goto(U+"#surah-112"); pg.wait_for_timeout(1500)
    ok(pg.is_visible("#goN"),"jump box also visible in full view of a short surah")

    # --- full view: previous / next surah buttons under the list
    pg.goto(U+"#surah-112"); pg.wait_for_timeout(1500); pg.click('#vt button[data-v="full"]'); pg.wait_for_timeout(1200)
    ok(pg.is_visible("#fullPN") and pg.locator("#fullPrevS small").count()==1 and pg.locator("#fullNextS small").count()==1,"full view shows previous / next surah buttons, each naming its surah")
    ok("Masad" in pg.inner_text("#fullPrevS") and "Falaq" in pg.inner_text("#fullNextS"),"112: previous = Al-Masad, next = Al-Falaq")
    pg.goto(U+"#surah-1"); pg.wait_for_timeout(1500)
    ok(pg.is_disabled("#fullPrevS") and not pg.is_disabled("#fullNextS"),"surah 1: previous surah disabled, next enabled")
    pg.goto(U+"#surah-114"); pg.wait_for_timeout(1500)
    ok(pg.is_disabled("#fullNextS") and not pg.is_disabled("#fullPrevS"),"surah 114: next surah disabled, previous enabled")
    pg.goto(U+"#surah-112"); pg.wait_for_timeout(1500)
    pg.click("#fullNextS"); pg.wait_for_timeout(2000)
    ok(pg.evaluate("location.hash")=="#surah-113" and pg.evaluate("document.getElementById('reader').classList.contains('full')"),"next surah opens surah 113 and stays in full view")
    pg.click("#fullPrevS"); pg.wait_for_timeout(2000)
    ok(pg.evaluate("location.hash")=="#surah-112","previous surah goes back to 112")
    pg.click('#vt button[data-v="ayah"]'); pg.wait_for_timeout(300)

    # --- long-press tooltip (touch): a hold shows the label and does not click; a tap still clicks
    def press(sel,hold):
        pg.evaluate("""([s,h])=>new Promise(r=>{const b=document.querySelector(s),o={bubbles:true,pointerType:'touch'};b.dispatchEvent(new PointerEvent('pointerdown',o));setTimeout(()=>{b.dispatchEvent(new PointerEvent('pointerup',o));b.click();r()},h)})""",[sel,hold])
    pg.evaluate("document.getElementById('fa0').scrollIntoView()"); pg.wait_for_timeout(300)
    press('#fa0 [data-fa="bm"]',100); pg.wait_for_timeout(300)
    ok(pg.locator(".lpt").count()==0 and pg.locator('#fa0 [data-fa="bm"] .ibm.on').count()==1,"short tap: no tooltip, bookmark toggled")
    press('#fa0 [data-fa="bm"]',100); pg.wait_for_timeout(300)
    press('#fa0 [data-fa="share"]',700)
    ok(pg.text_content(".lpt")=="Share","long press shows the tooltip text")
    pg.wait_for_timeout(1900); ok(pg.locator(".lpt").count()==0,"tooltip disappears by itself")

    # --- player: speed chip + pills, saved choice, label
    pg.evaluate("""()=>{const au=document.getElementById('au');Object.defineProperty(au,'paused',{get:()=>false});au.dispatchEvent(new Event('play'))}""")
    pg.wait_for_timeout(400)
    ok(pg.is_visible("#floatP") and pg.inner_text("#fpSpdB")=="1×","player shows the 1× speed chip")
    ok(not pg.evaluate("document.getElementById('floatP').classList.contains('hide')") and int(pg.evaluate("parseInt(getComputedStyle(document.documentElement).getPropertyValue('--fpH'))"))>80,"page keeps the playing āyah clear of the player (--fpH set)")
    pg.evaluate("document.getElementById('fpSeek').classList.remove('off')")
    ok(not pg.is_visible("#fpSpd"),"speed pills are folded by default")
    pg.click("#fpSpdB"); ok(pg.is_visible("#fpSpd"),"chip opens the pills")
    ok(pg.locator("#fpSpd button").count()==6,"six speeds 0.5×–2×")
    pg.click('#fpSpd [data-r="1.5"]')
    ok(pg.evaluate("document.getElementById('au').playbackRate")==1.5,"1.5× sets the qari audio rate")
    ok(pg.inner_text("#fpSpdB")=="1.5×" and not pg.is_visible("#fpSpd"),"chip shows 1.5× and the pills fold")
    ok(pg.evaluate("localStorage.getItem('play-rate')")=="1.5","speed saved in play-rate")

    # --- whole-ayah tint is a box, not a ::highlight; word highlight still works
    r=pg.evaluate("""()=>{const el=document.querySelector('#fa0 p.ar');rdBox(el);const on=el.classList.contains('rdcOn'),hl=CSS.highlights.has('rdc');rdClear();return [on,hl,el.classList.contains('rdcOn')]}""")
    ok(r==[True,False,False],"rdBox tints the paragraph (no ::highlight) and rdClear removes it")

    # --- adaptive silence trim: a quiet soft start is kept; a loud clip is trimmed as before
    r=pg.evaluate("""()=>{const sr=16000,a=new Float32Array(sr*4);for(let i=0;i<a.length;i++)a[i]=0.0008*(Math.random()-.5);
      const put=(t0,t1,amp)=>{for(let i=t0*sr;i<t1*sr;i++)a[i]=amp*Math.sin(i/9)};put(1.0,1.4,0.006);put(1.4,1.7,0.03);
      const q=trim(a).length/sr,l=new Float32Array(sr*3);for(let i=sr;i<sr*2;i++)l[i]=0.2*Math.sin(i/9);return [q,trim(l).length/sr]}""")
    ok(r[0]>1.2,"quiet word: soft start kept (%.2fs)"%r[0])
    ok(abs(r[1]-1.6)<0.05,"loud clip trimmed as before (%.2fs)"%r[1])
    q=b.new_page(viewport={"width":390,"height":844}); q.goto("http://localhost:8099/#surah-112"); q.wait_for_timeout(1500); q.click("#vt [data-v=full]"); q.wait_for_timeout(800); K="[...document.querySelectorAll('.fa .acn')].map(d=>[d.querySelector('.legend').innerHTML,d.querySelector('.notes').innerHTML])"; f=q.evaluate(K)
    ok(len(f)==4 and q.locator(".fa .acn[open]").count()==0 and q.locator("#fullLegend").count()==0,"Full surah: “Tajweed in this āyah” is a closed drop-down in every card, no key at the end"); q.click("#vt [data-v=ayah]"); ok(f==[q.evaluate("i=>{show(i);return [legend.innerHTML,notes.innerHTML]}",i) for i in range(4)],"…with the same colours and notes as the single āyah"); q.close()
    q=b.new_context(viewport={"width":390,"height":844}).new_page(); O="[...document.querySelectorAll('details[data-tn]')].map(d=>d.open)"; q.goto("http://localhost:8099/#quran"); q.wait_for_timeout(1200); ok(q.evaluate(O)==[False,False] and q.evaluate("localStorage.getItem('tn-shut')") is None,"“A learning aid, not a teacher” is folded the first time"); q.click("#home .disc summary"); q.wait_for_timeout(200); q.reload(); q.wait_for_timeout(1200); ok(q.evaluate(O)==[True,True] and q.is_visible("#home .learnL"),"…opened by the user: stays open after a reload, on every page"); q.click("#home .disc summary"); q.wait_for_timeout(200); q.reload(); q.wait_for_timeout(1000); ok(q.evaluate(O)==[False,False],"…closed again: stays closed"); q.close()
    b.close()
print("errors",errs)
ok(not errs,"no page errors")
