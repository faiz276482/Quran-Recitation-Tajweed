from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# Attendance P marks (period / after childbirth): long-press sheet, left out of the %, never break a streak; tap removes.
# Also: Namaz → After prayer shows the ×10 counter for af_tahlil10.
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(U+"#home"); pg.wait_for_timeout(1500)
    pg.evaluate('''()=>{localStorage.setItem("nz-place",JSON.stringify({name:"Delhi",lat:28.61,lon:77.21,tz:"Asia/Kolkata"}));
      const d=new Date(),k=x=>{const y=new Date(d);y.setDate(d.getDate()-x);return y.getFullYear()+"-"+String(y.getMonth()+1).padStart(2,"0")+"-"+String(y.getDate()).padStart(2,"0")};
      const A={};A[k(1)]=[1,1,1,1,1];A[k(2)]=[3,3,3,3,3];A[k(3)]=[1,2,3,3,3];A[k(4)]=[1,1,1,1,1];localStorage.setItem("nz-att",JSON.stringify(A))}''')
    pg.goto(U+"#namaz-att"); pg.wait_for_timeout(4000)
    st=pg.locator(".atst b").all_inner_texts()
    ok(st[0]=="3","an all-P day and P prayers do not break the streak "+str(st))
    ok(pg.locator(".atr").nth(2).inner_text().count("P")>=3,"history shows P")
    btn=pg.locator('#attBody .pwc[data-att="0"]'); bb=btn.bounding_box()
    pg.mouse.move(bb["x"]+20,bb["y"]+20); pg.mouse.down(); pg.wait_for_timeout(800); pg.mouse.up(); pg.wait_for_timeout(300)
    ok(pg.locator("#csSheet [data-attp]").count()>=3,"long-press opens the P sheet")
    pg.locator('#csSheet [data-attp="day"]').click(); pg.wait_for_timeout(300)
    ok(pg.locator("#attBody .pwr").all_inner_texts()==["P"]*5,"whole day marked P")
    ok("excused" in pg.locator("#attBody .pwf").inner_text(),"summary says excused")
    ok(pg.locator(".atst b").nth(2).inner_text()=="100%","P prayers are left out of the %")
    pg.locator('#attBody .pwc[data-att="2"]').click(); pg.wait_for_timeout(300)
    ok(pg.locator("#attBody .pwr").nth(2).inner_text()!="P","a tap removes the P")
    pg.goto(U+"#dua-s-after/af_tahlil10"); pg.wait_for_timeout(2000)
    ok(pg.locator('.rlbar [data-nzc="af_tahlil10"][data-max="10"]').count()==1 and pg.locator('.rlbar a[href="#tasbih/af_tahlil10/10"]').count()==1,"after-prayer tahlīl has the ×10 counter and the Tasbīḥ link")
    c=pg.locator('.rlbar [data-nzc="af_tahlil10"]')
    for _ in range(4): c.click(); pg.wait_for_timeout(50)
    pg.locator('.rlbar a[href="#tasbih/af_tahlil10/10"]').click(); pg.wait_for_timeout(1500)
    ok(pg.evaluate("JSON.parse(localStorage.tsb).count")==4,"Tasbīḥ starts at the card's count")
    for _ in range(3): pg.locator('[data-tsb="tap"]').first.click(); pg.wait_for_timeout(60)
    pg.go_back(); pg.wait_for_timeout(1500)
    ok("7 / 10" in pg.locator('.rlbar [data-nzc="af_tahlil10"]').inner_text(),"back on the card, it shows the Tasbīḥ count")
    # search box in the dhikr list
    pg.goto(U+"#tasbih"); pg.wait_for_timeout(1200); pg.locator('[data-tsb="list"]').first.click(); pg.wait_for_timeout(200)
    vis=lambda: pg.evaluate("[...document.querySelectorAll('#tsbSh .tsbit:not(.hide)')].map(b=>b.dataset.k)"); al=vis(); at=pg.evaluate("Object.fromEntries([...document.querySelectorAll('#tsbSh .tsbit')].map(b=>[b.dataset.k,b.innerText]))")
    def find(q): pg.fill("#tsbQ",q); pg.wait_for_timeout(120); return vis()
    r=find("subhanallah"); ok(0<len(r)<len(al),f"“subhanallah” finds {len(r)} of {len(al)}"); ok(find("Subhan Allah")==r,"the same with a space")
    ok(find("astaghfirullah"),"astaghfirullah"); r=find("forgive"); ok(r,"English: "+str(len(r)))
    k=[x for x in al if x][3]; w=pg.evaluate("k=>nzd()[k].ar.split(' ').slice(0,2).join(' ')",k); ok(k in find(w),"Arabic as it is written"); ok(k in find(pg.evaluate("w=>w.normalize('NFD').replace(/[\u064b-\u065f\u0670\u06d6-\u06ed]/g,'').normalize('NFC')",w)),"Arabic typed without marks")
    u=pg.evaluate("k=>nzd()[k].ur.split(' ')[0]",k); ok(k in find(u),"Urdu"); r=find("zzzq"); ok(r==[] and pg.is_visible("#tsbNo") and pg.locator("#tsbSh .tsbgh:not(.hide)").count()==0,"nothing found: said, no empty headings"); pg.fill("#tsbQ","subhanallah"); pg.wait_for_timeout(100); pg.screenshot(path="/tmp/tsb-q.png"); ok(find("")==al and not pg.is_visible("#tsbNo"),"cleared: the whole list again")
    r=find("subhanallah"); pg.locator("#tsbSh .tsbit:not(.hide)").first.click(); pg.wait_for_timeout(200); ok(pg.evaluate("JSON.parse(localStorage.tsb).dhikr")==r[0],"a found one can be chosen")
    print("errors",errs); ok(not errs,"no page errors"); b.close()
