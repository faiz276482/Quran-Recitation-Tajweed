"""🗓️ Planner step 2: the Year tab, 🕋 Ḥajj savings (#planner-hajj) and ⚖️ My week (#planner-week). Needs adhan-js (jsDelivr)."""
import os,json,datetime as D
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"; OUT=os.environ.get("SHOTS","/tmp")
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
KOL={"name":"Kolkata, India","lat":22.5626,"lon":88.363,"tz":"Asia/Kolkata"}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    def ctx(at="#planner",day="2026-12-31",hm="14:00",seed=None,dark=False,place=True,w=390):
        c=b.new_context(viewport={"width":w,"height":844},service_workers="block",has_touch=True,is_mobile=True,timezone_id="Asia/Kolkata",locale="en-IN",color_scheme="dark" if dark else "light",permissions=["notifications"])
        c.route(lambda u:not u.startswith(U) and "adhan" not in u,lambda r:r.abort())
        S=dict(seed or {}); S.setdefault("rel-seen","99.0.0")
        if place: S["nz-place"]=KOL
        c.add_init_script("window.__o=[];window.open=u=>{__o.push(u);return null};const S="+json.dumps(S)+";for(const k in S)if(localStorage.getItem(k)===null)localStorage.setItem(k,JSON.stringify(S[k]))")
        g=c.new_page(); g.set_default_timeout(8000); g.on("pageerror",lambda e:errs.append(str(e))); g.clock.install(time=D.datetime.fromisoformat(f"{day}T{hm}:00+05:30")); g.goto(U+at); g.wait_for_timeout(300)
        if at=="#planner" and place: g.wait_for_selector(".dpp",timeout=20000)
        return g
    ls=lambda g,k="planner":g.evaluate("k=>JSON.parse(localStorage.getItem(k))",k); T=lambda g,s="#toolView":g.inner_text(s)
    wide=lambda g:g.evaluate("document.documentElement.scrollWidth<=innerWidth"); at=lambda g:g.evaluate("location.hash")
    TASK=lambda i,n,k,r="day",s="2026-12-01",**x:{"i":i,"n":n,"k":k,"p":2,"a":"","z":"","r":r,"w":[],"s":s,"e":"","x":[],"r2":-1,"u":"","c":"",**x}
    PL={"n":9,"m":"","ask":"2026-12-31","f":{},"t":[TASK(1,"Read Quran","d"),TASK(2,"Office","w"),TASK(3,"Renew passport","w","year","2026-03-12"),TASK(4,"Dentist","w","once","2027-02-02"),TASK(5,"Buy milk","w","once","2027-01-02")],
        "d":{"2026-12-27":{"1":1},"2026-12-28":{"1":1,"2":1,"f":1},"2026-12-30":{"2":1},"2026-12-20":{"1":1}}}
    ATT={"2026-12-27":[1,1,1,1,1],"2026-12-28":[1,2,1,0,1],"2026-12-29":[3,3,3,3,3],"2026-12-31":[1,0,0,0,0]}
    seed={"planner":PL,"nz-att":ATT,"owed":{"f":{"r":4}}}
    # Day page
    g=ctx(seed=seed); row=g.locator("#dpBody a[href='#planner-week']"); ok(row.count()==1 and "Deen 3, Duniya 2" in row.inner_text(),"Day page: My week, with what was ticked so far: "+row.inner_text().replace("\n"," | "))
    # Year
    g.click("[data-dp=year]"); t=T(g); g.screenshot(path=OUT+"/yr.png",full_page=True); ok(g.locator("#toolView .vt button").count()==3 and "2027" in g.inner_text(".dpnav") and "1448 to" in g.inner_text(".dpnav") and "1449 AH" in g.inner_text(".dpnav"),"in December the year is the coming one, with its Hijri years: "+g.inner_text(".dpnav").replace("\n"," "))
    ok(all(x in t for x in ["Ramaḍān begins","ʿĪd al-Fiṭr","Renew passport","Dentist","in 33 days"]) and "Buy milk" not in t,"coming up: the days of the year, a yearly task, a far single task; a near one stays on the Day page")
    d=g.evaluate("[...document.querySelectorAll('.dpin')].map(e=>+(e.textContent.match(/\\d+/)||[0])[0])"); ok(d==sorted(d) and len(d)==6,"in the order they come: "+str(d)); ok("About" in t and "Match them to your local sighting" in t,"the Hijri dates are said to be worked out in advance")
    g.click("[data-dpya]"); ok(all(x in T(g) for x in ["Day of ʿArafah","ʿĪd al-Aḍḥā","ʿĀshūrāʾ","The days of Ḥajj begin"]),"Show all: Ḥajj, ʿArafah, ʿĪd al-Aḍḥā, ʿĀshūrāʾ")
    # the Hijri dates agree with the browser's own calendar
    bad=g.evaluate("""[...Array(365)].map((_,i)=>{const d=new Date(2027,0,1+i,12),p=Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric'}).formatToParts(d).map(x=>[x.type,x.value]));return [p.month+'/'+p.day,d.toLocaleDateString([],{weekday:'short',day:'numeric',month:'long'})]}).filter(x=>['9/1','10/1','12/8','12/9','12/10','1/10'].includes(x[0])).filter(x=>!document.querySelector('#dpBody').innerText.includes(x[1]))"""); ok(bad==[],"every great day stands on its date"+str(bad))
    ok(g.locator(".dpym").count()==12 and all(g.locator(".dpym small").nth(i).inner_text() for i in range(12)) and "Shaʿbān" in g.inner_text(".dpyg") and wide(g),"twelve months, each with the Hijri month that begins in it; nothing too wide")
    G=g.locator("#dpBody .lkbox").nth(1).inner_text(); ok(all(x in G for x in ["Ḥajj savings","Set a goal","Khatm plan","Hifz revision","My week"]),"goals: "+G.replace("\n"," | "))
    g.click("[data-dpg='2027-02-02']"); g.wait_for_timeout(150); ok("Dentist" in T(g) and "2 February" in T(g),"a task opens its day"); g.click("[data-dp=year]")
    g.locator(".dpym").nth(2).click(); ok("March 2027" in T(g) and g.locator("[data-dp=month][aria-pressed=true]").count()==1,"a month opens in the Month tab"); g.click("[data-dp=year]")
    g.click("[data-dpy='-1']"); ok("2026" in g.inner_text(".dpnav") and g.locator(".dpym[aria-current]").count()==1,"the year before; this month is marked"); g.click("[data-dpy='1']")
    g.click("[data-dpyn]"); ok(g.get_attribute("[data-fr=year]","aria-pressed")=="true","＋ Add something for the year: the form with “every year”"); g.keyboard.press("Escape"); g.evaluate("document.querySelector('#csSheet')&&document.querySelector('#csSheet').remove()")
    # Hajj goal
    g.click("a[href='#planner-hajj']"); g.wait_for_selector("#hjC"); t=T(g); ok("does not guess a price" in t and g.locator("#hjY button").count()==4 and "1448" in t and "1450" in t and not g.is_visible("#hjP"),"no goal yet: the form, three Ḥajj years and Later: "+g.inner_text("#hjY").replace("\n"," "))
    g.click("#hjOK"); ok("how much it will cost" in g.inner_text("#hjM") and "hj" not in str(ls(g).get("hj") or ""),"a goal needs its cost")
    g.fill("#hjC","4,00,000"); g.fill("#hjA","۶۰٬۰۰۰"); P=g.inner_text("#hjP"); ok("a month" in P and "1450" in P,"the plan while typing (also Urdu digits): "+P.replace("\n"," "))
    g.click("[data-hy='0']"); ok(g.is_visible("#hjS") and g.locator("#hjS option").count()>=10,"Later: more years"); g.click("[data-hy='1450']"); g.click("[data-hr='1']"); g.wait_for_timeout(200); g.evaluate("scrollTo(0,0)"); g.screenshot(path=OUT+"/hjf.png",full_page=True); ok(wide(g),"the form is not too wide"); g.click("#hjOK"); g.wait_for_selector(".hjsc")
    X=ls(g); s=[q for q in X["t"] if q["i"]==X["hj"]["t"]]; ok(X["hj"]["y"]==1450 and X["hj"]["c"]==400000 and X["hj"]["l"]==[["2026-12-31",60000]] and len(s)==1 and s[0]["r"]=="month" and s[0]["s"]=="2027-01-01" and s[0]["e"]>"2029","saved, with one monthly reminder until the Ḥajj")
    t=T(g); import datetime; days=(D.date.fromisoformat(s[0]["e"])-D.date(2026,12,31)).days; m=int(days/30.44); per=-(-340000//m); ok(f"₹{per:,} a month" in t and f"{m} months left" in t and "₹60,000" in t and "₹4,00,000" in t,f"₹{per} a month, {m} months; money as written in India")
    g.click("[data-hj=add]"); g.fill("#hjN","12,000.00"); g.click("[data-hok]"); ok("₹72,000" in T(g),"＋ I saved some: 72,000"); g.click("[data-hj=add]"); g.click("[data-ho='1']"); g.fill("#hjN","90000"); g.click("[data-hok]"); ok("more than you have saved" in g.inner_text("#hjE"),"no more can be taken out than was saved"); g.fill("#hjN","2000"); g.click("[data-hok]"); ok("₹70,000" in T(g) and "taken out" in T(g),"taken out: 70,000")
    g.locator("[data-hje]").first.click(); g.click("[data-hdel]"); ok("₹72,000" in T(g) and g.locator("[data-hje]").count()==2,"an entry can be deleted"); g.locator("[data-hje]").first.click(); g.fill("#hjN","15000"); g.click("[data-hok]"); ok("₹75,000" in T(g),"and changed")
    g.click("[data-hj=ev]"); g.wait_for_timeout(300); E=g.inner_text("#hjEv"); g.screenshot(path=OUT+"/hj.png",full_page=True); ok(E.index("al-Bukhārī 1773")<E.index("Fatāwā") and all(x in E for x in ["Ibn Mājah 2883","Muslim 1337","at-Tirmidhī 1078","ḍaʿīf per Zubair","Scholars differ","urdu"][:5]) and "Saving is not a duty" in E,"the evidence: hadith first, with gradings, then scholars")
    L=g.evaluate("[...document.querySelectorAll('#hjEv a.reflink')].map(a=>a.getAttribute('href'))"); ok(all(x in L for x in ["#hadith-bukhari-1773","#hadith-ibnmajah-2883","#hadith-tirmidhi-1078","#surah-3-97"]),"hadith and āyāt open in the app: "+" ".join(L)); ok(g.locator("#hjEv a[href*='urdufatwa.com']").count()>=3 and g.locator("#hjEv a[href*='islamqa.info']").count()>=4,"the scholars' pages are linked"); ok(wide(g),"nothing too wide")
    g.click("[data-hj=zk]"); ok("Savings" in T(g,"#csSheet") or "savings" in T(g,"#csSheet"),"zakāh row: the zakat dates"); g.evaluate("document.querySelector('#csSheet').remove()")
    # change: weekly, then none; the goal is kept
    g.click("a[href='#planner-hajj/set']"); g.wait_for_selector("#hjC"); ok(g.input_value("#hjC")=="4,00,000" and g.locator("#hjA").count()==0 and g.get_attribute("[data-hr='1']","aria-pressed")=="true","change the goal: what was chosen is shown"); g.click("[data-hr='2']"); g.wait_for_timeout(100); g.click("#hjOK"); g.wait_for_selector(".hjsc"); X=ls(g); s=[q for q in X["t"] if q["n"]=="Save for Ḥajj"]; ok(len(s)==1 and s[0]["r"]=="week" and len(X["hj"]["l"])==2,"weekly: still one reminder, the list is kept")
    g.click("a[href='#planner-hajj/set']"); g.wait_for_selector("#hjC"); g.click("[data-hr='0']"); g.fill("#hjC","75000"); g.click("#hjOK"); g.wait_for_selector(".hjsc"); X=ls(g); ok(not [q for q in X["t"] if q["n"]=="Save for Ḥajj"] and X["hj"]["t"]==0 and "reached your goal" in T(g) and "do not put it off" in T(g),"no reminder; goal reached: do not put it off")
    g.click("#toolView .lkhd .back"); g.wait_for_selector(".dpnav"); g.click("[data-dp=year]"); ok("₹75,000 of ₹75,000" in T(g) and g.locator(".lkr .hjsb").count()==1,"back in the planner: the goal and its bar in the Year")
    g.reload(); g.wait_for_selector(".dpnav"); ok(ls(g)["hj"]["c"]==75000,"kept after a reload"); g.goto(U+"#planner-hajj"); g.wait_for_selector(".hjsc"); g.click("[data-hj=del]"); g.locator(".cs button, .ask button").filter(has_text="Delete").last.click(); g.wait_for_timeout(300); ok(not ls(g).get("hj") and at(g)=="#planner","deleting asks first, then the goal is gone"); g.context.close()
    # My week
    g=ctx(seed=seed); g.click("#dpBody a[href='#planner-week']"); g.wait_for_selector(".wkc"); N=g.inner_text(".wkn").split("\n"); g.screenshot(path=OUT+"/wk.png",full_page=True); t=T(g)
    ok("Deen" in N and g.locator(".wkn b").nth(1).inner_text()=="3" and g.locator(".wkn b").nth(2).inner_text()=="2","Deen 3 (a fast counts), Duniya 2: "+" ".join(N)); ok(g.locator(".wkn b").nth(0).inner_text()=="10 / 17","prayers 10 of 17: excused ones and those still to come do not count"); ok("%" not in t and "no score" in t,"no percentage, no score")
    ok(g.locator(".wkb button").count()==7 and g.locator(".wkb [aria-current]").inner_text().strip()=="Th" and g.is_disabled("[data-wk='7']") and wide(g),"seven days, today marked, no week ahead")
    g.click("[data-wk='-7']"); ok(g.locator(".wkn b").nth(1).inner_text()=="1" and "20 December" in T(g),"the week before"); g.click("[data-wk='7']")
    g.locator(".wkc ~ details summary, #wkBody details summary").last.click(); E=T(g,"#wkBody"); ok(all(x in E for x in ["al-Bukhārī 1968","al-Bukhārī 1975","Muslim 995","al-Bukhārī 6465","does not say it is a sunnah"]) and g.locator("#wkBody a[href='#hadith-bukhari-1968']").count()==1,"where it comes from: hadith of this app")
    g.click("[data-wkp='2']"); ok(g.input_value("#dpN")=="Time with my family","＋ Plan: the form is filled in"); g.click("[data-f=save]"); g.wait_for_timeout(200); ok(ls(g)["t"][-1]["n"]=="Time with my family" and at(g)=="#planner-week","saved, and still on My week")
    g.click("[data-wkd='2026-12-28']"); g.wait_for_selector(".dpp"); ok("28 December" in T(g) and at(g)=="#planner","a day opens in the planner"); g.context.close()
    # odd data, no place, narrow phone, dark
    g=ctx(seed={"planner":{**PL,"hj":{"y":"x","c":-1}}}); ok(g.locator(".dpp").count()==5,"a broken goal in a backup does no harm"); g.context.close()
    g=ctx("#planner-week",place=False); ok(g.is_visible("#nzLocB"),"My week without a place asks for it"); g.context.close()
    g=ctx("#planner-hajj",place=False); ok(g.is_visible("#hjC"),"Ḥajj savings need no place"); g.context.close()
    g=ctx("#planner-hajj",seed={"planner":{**PL,"hj":{"y":1447,"c":1000,"cur":"SAR","l":[],"t":0}}},w=320); ok("have come" in T(g) and "SAR 1,000" in T(g) and wide(g),"a Ḥajj that has passed: choose the next year"); g.context.close()
    H={"planner":{**PL,"hj":{"y":1450,"c":400000,"cur":"₹","l":[["2026-12-01",64000]],"t":0}},"nz-att":ATT,"owed":{"f":{"r":4}}}
    g=ctx(seed=H,dark=True); g.screenshot(path=OUT+"/day-d.png",full_page=True); g.click("[data-dp=year]"); g.screenshot(path=OUT+"/yr-d.png",full_page=True)
    for h,s,f in (("#planner-hajj",".hjsc","hj-d"),("#planner-week",".wkc","wk-d"),("#planner-hajj/set","#hjC","hjf-d")): g.goto(U+h); g.wait_for_selector(s); g.wait_for_timeout(200); g.screenshot(path=f"{OUT}/{f}.png",full_page=True)
    g.context.close(); g=ctx(seed=H,w=320); g.click("[data-dp=year]"); ok(wide(g),"Year on a 320 px phone"); g.screenshot(path=OUT+"/yr-n.png",full_page=True)
    ok(not errs,"no page errors "+str(errs[:3])); b.close()
