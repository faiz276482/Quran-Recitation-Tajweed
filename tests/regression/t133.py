"""🗓️ Deen & Duniya planner (#planner): tasks around the prayers, office cut at each prayer, repeats, leftovers, month, fasts, reminders, Google Calendar link and file. Needs adhan-js (jsDelivr)."""
import os,json,re,datetime as D,urllib.parse as U_
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
KOL={"name":"Kolkata, India","lat":22.5626,"lon":88.363,"tz":"Asia/Kolkata"}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    def ctx(day="2026-12-28",hm="13:00",place=True,seed=None,dark=False,tz="Asia/Kolkata"):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block",has_touch=True,is_mobile=True,timezone_id=tz,accept_downloads=True,color_scheme="dark" if dark else "light",permissions=["notifications"])
        c.route(lambda u:not u.startswith(U) and "adhan" not in u,lambda r:r.abort())
        S=dict(seed or {}); 
        if place: S["nz-place"]=KOL
        c.add_init_script("window.__o=[];window.open=u=>{__o.push(u);return null};Object.defineProperty(Notification,'permission',{get:()=>'granted'});Object.defineProperty(navigator.serviceWorker,'ready',{get:()=>Promise.resolve({showNotification:async()=>{},getNotifications:async()=>[]})});if(!localStorage.getItem('_s')){localStorage.setItem('_s','1');const S="+json.dumps(S)+";for(const k in S)localStorage.setItem(k,JSON.stringify(S[k]))}")
        g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.clock.install(time=D.datetime.fromisoformat(f"{day}T{hm}:00+05:30")); g.goto(U+"#planner"); g.wait_for_timeout(300)
        if place: g.wait_for_selector(".dpp",timeout=20000)
        return g
    ls=lambda g,k="planner":g.evaluate("k=>JSON.parse(localStorage.getItem(k))",k); T=lambda g:g.inner_text("#dpBody")
    part=lambda g,i:g.inner_text(f".dps:nth-of-type({i})")
    def new(g,name,i=1,btn=0): g.locator(".dps").nth(i).locator(".dpad").nth(btn).click(); g.fill("#dpN",name)
    save=lambda g:(g.click("[data-f=save]"),g.wait_for_timeout(150))
    # no place: asks for one; home tile
    g=ctx(place=False); ok(g.is_visible("#nzLocB") and "needs their times first" in T(g),"no place yet: asks for it")
    ks=g.evaluate("[...document.querySelectorAll('#hmGrid>*')].map(hmKey).filter(Boolean)"); ok(ks.index("t:#planner")==ks.index("t:#namaz")+1,"home tile right after Namaz"); g.context.close()
    g=ctx(); t=T(g); ok("Monday" in t and "19 Rajab 1448" in t and all(x in t for x in ["Fajr","Dhuhr","ʿAṣr","Maghrib","ʿIshāʾ"]) and g.locator(".dpp").count()==5,"empty day: five prayers, English and Hijri date")
    ok(g.locator(".dpay a.reflink").count()==1 and "a decree of specified times" in g.evaluate("fetch('/data/surahs/4.json').then(r=>r.json()).then(j=>j.en[102])"),"the āyah is the app’s own translation and links to 4:103")
    # a task by part of the day
    g.locator(".dpad").nth(0).click(); g.click("[data-f=save]"); ok("Write what" in g.inner_text("#dpFM"),"a task needs a name"); g.fill("#dpN","Read a book <b>x</b>"); g.click("[data-fr=day]"); save(g)
    ok("Read a book <b>x</b>" in part(g,1) and "every day" in part(g,1) and g.locator(".dpn b b").count()==0,"after Fajr, every day; the name is plain text")
    # office: cut at the prayers
    g.locator(".dpad").nth(1).click(); g.fill("#dpN","Go to office"); g.fill("#dpA","10:00"); g.dispatch_event("#dpA","change"); g.fill("#dpZ","18:00"); g.dispatch_event("#dpZ","change")
    ok("Dhuhr, ʿAṣr and Maghrib come in this time" in g.inner_text("#dpF"),"the form names the prayers inside the time"); ok(g.get_attribute("[data-fp='2']","aria-pressed")=="true","10:00 = after sunrise")
    g.click("[data-fr=week]"); [g.click(f"[data-fw='{d}']") for d in (2,3,4,5)]; g.locator("#csSheet .cs").screenshot(path="/tmp/pl-form.png"); save(g)
    ok("Go to office" in part(g,1) and "Mon to Fri" in part(g,1) and all("Go to office, continued" in part(g,i) for i in (2,3,4)) and "Until 6:00" in part(g,4) and "office" not in part(g,5),"office stops at Dhuhr, ʿAṣr and Maghrib and goes on after")
    ok("3 h 45 min free" in part(g,1),"free time after sunrise is what office leaves: "+" / ".join(g.locator(".dpg").all_inner_texts()).replace("\n"," "))
    g.locator("[data-dpt='2']").nth(2).click(); ok(ls(g)["d"]["2026-12-28"]=={"2":1} and g.locator("[data-dpt='2'][aria-pressed=true]").count()==4,"ticking office once ticks all its pieces")
    # a clock time on a prayer
    g.locator(".dps").nth(3).locator(".dpad").click(); g.fill("#dpN","Call home"); g.fill("#dpA","17:05"); g.dispatch_event("#dpA","change"); ok("time to pray Maghrib" in g.inner_text("#dpF"),"17:05 is Maghrib: said"); g.click("[data-f=after]"); ok(g.input_value("#dpA")=="" and g.get_attribute("[data-fp='5']","aria-pressed")=="true","“Put it after Maghrib”"); save(g)
    ok("Call home" in part(g,4) and ls(g)["t"][2]["p"]==5,"saved after Maghrib"); g.screenshot(path="/tmp/pl-day.png",full_page=True)
    # prayers use the attendance marks
    g.click(".dps:nth-of-type(2) .dpc"); g.wait_for_timeout(400); ok(ls(g,"nz-att")["2026-12-28"][1]==1 and g.locator(".dpc i.on").count()==1,"tapping Dhuhr marks it as prayed"); g.click(".dps:nth-of-type(5) .dpc"); ok("time starts at" in g.inner_text(".pwm") and ls(g,"nz-att")["2026-12-28"][4]==0,"ʿIshāʾ before its time stays locked")
    # other days: seasons, weekend, skip, only this day, delete
    g.click("[data-dp=next]"); g.wait_for_timeout(150); ok("Tuesday" in T(g) and "Go to office" in T(g) and "Call home" not in T(g) and g.locator(".dpc[data-att]").count()==0,"Tuesday: office yes, the one-time task no, prayers of a coming day cannot be marked")
    g.locator("[data-dpo='2']").first.click(); g.click("[data-m=skip]"); g.wait_for_timeout(150); ok("office" not in T(g),"skip this day"); g.click("[data-dp=next]"); g.locator("[data-dpo='2']").first.click(); g.click("[data-m=only]"); g.fill("#dpN","Work from home"); save(g)
    ok("Wednesday" in T(g) and "Work from home" in T(g) and "Go to office" not in T(g),"change only this day"); g.click("[data-dp=next]"); ok("Go to office" in T(g) and "Work from home" not in T(g),"the next day is as before")
    g.locator("[data-dpo='2']").first.click(); g.click("[data-m=del]"); g.click("#csSheet [data-ok]"); g.wait_for_timeout(150); ok("office" not in T(g) and ls(g)["t"][1]["e"]=="2026-12-30","delete from this day on, earlier days stay")
    # month
    g.click("[data-dp=month]"); ok(g.locator(".dpd").count()==31 and "Jumādā al-Ākhirah · Rajab 1448 AH" in T(g) and g.locator(".dpd.dpwh").count()==3 and g.get_attribute(".dpd >> nth=0","style")=="grid-column:3","December: starts on Tuesday, three white days")
    g.click("[data-dpq=mt]"); g.click("[data-dpq=wd]"); g.wait_for_timeout(100); ok(ls(g)["f"]=={"mt":1,"wd":1,"yr":0,"nt":0},"one tap adds the fasts"); g.screenshot(path="/tmp/pl-month.png",full_page=True)
    F=lambda ds:g.evaluate("ds=>dpFast(dpGet(),ds)",ds); H=lambda m,d,y=1448:g.evaluate("([y,m,d])=>khDate(hjToG(y,m,d))",[y,m,d])
    ok(F("2026-12-28")=="Monday" and F("2026-12-24")=="Thursday · White day" and F("2026-12-26")=="","fasts on the right days")
    ok(all(F(H(m,d))=="" for m,d in [(9,13),(9,14),(10,1),(12,10),(12,11),(12,12),(12,13)]) and "White day" in F(H(12,14)),"never on ʿĪd, tashrīq (13 Dhū l-Ḥijjah) or in Ramaḍān")
    g.click("[data-dpg='2026-12-24']"); ok("Fast: Thursday · White day" in T(g) and "Thursday" in g.inner_text(".dpnav"),"a day of the month opens")
    g.click("[data-dp=month]"); g.click("[data-dpq=zakat]"); ok(g.is_checked("#dpH") and "19 Rajab" in g.inner_text("#dpF"),"zakat day repeats by the Hijri date"); save(g)
    ok(g.evaluate("ds=>dpOn(dpGet().t.find(t=>t.n==='Zakat day'),ds)",H(7,19,1449)) and not g.evaluate("dpOn(dpGet().t.find(t=>t.n==='Zakat day'),'2027-12-28')"),"next year on 19 Rajab, not on 28 December")
    ok(g.evaluate("[dpOn({r:'month',s:'2027-01-31',e:'',x:[]},'2027-02-28'),dpOn({r:'month',s:'2027-01-31',e:'',x:[]},'2027-03-28'),dpOn({r:'year',s:'2028-02-29',e:'',x:[]},'2029-02-28')]")==[True,False,True],"the 31st in February = its last day")
    # a night shift
    n=g.evaluate("(()=>{const X=dpGet();X.t=[{i:9,n:'Night',k:'w',p:0,a:'22:00',z:'06:00',r:'once',w:[],s:'2026-12-28',e:'',x:[],r2:-1}];return ['2026-12-28','2026-12-29'].map(d=>dpDay(X,d).L.map(l=>l.map(x=>[x.lo,x.hi].join('-')).join()))})()"); ok(n[0][6]=="1320-1440" and n[1][0].startswith("0-") and n[1][1].endswith("-360"),"night shift goes on after midnight and stops for Fajr: "+str(n))
    # calendar
    g.click("[data-dp=day]"); g.click("[data-dp=today]") if g.query_selector("[data-dp=today]") else None; g.locator("[data-dpo='1']").first.click(); g.click("[data-m=cal]"); q=dict(U_.parse_qsl(U_.urlsplit(g.get_attribute("#csSheet .khopen","href")).query))
    ok(q["action"]=="TEMPLATE" and q["text"]=="Read a book <b>x</b>" and q["ctz"]=="Asia/Kolkata" and q["recur"]=="RRULE:FREQ=DAILY" and re.fullmatch(r"20261228T05\d{4}/20261228T05\d{4}",q["dates"]),"Google Calendar link: "+str(q)); ok("use the file" in g.inner_text("#csSheet"),"says that Google keeps one clock time"); g.locator("#csSheet .cs").screenshot(path="/tmp/pl-cal.png")
    with g.expect_download() as d: g.click("[data-ics]")
    s=open(d.value.path(),encoding="utf8",newline="").read(); ok(s.count("BEGIN:VEVENT")==30 and s.startswith("BEGIN:VCALENDAR\r\n") and "\n" not in s.replace("\r\n","") and all(len(l.encode())<=75 for l in s.split("\r\n")),"calendar file: 30 days, right line ends and lengths"); st=re.findall(r"DTSTART:\d{8}T(\d{4})",s); ok(len(set(st))>1,f"the time follows Fajr through the month: {st[0]} … {st[-1]} UTC")
    g.keyboard.press("Escape"); r=g.evaluate("[dpRule({r:'week',w:[5,1],s:'2026-12-28',e:'2027-01-31'}),dpRule({r:'month',w:[],s:'2026-12-31',e:''}),dpRule({r:'year',w:[],s:'2026-12-28',e:''}),dpRule({r:'hyear',w:[],s:'2026-12-28',e:''})]"); ok(r==["FREQ=WEEKLY;BYDAY=MO,FR;UNTIL=20270131T235959Z","FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1","FREQ=YEARLY;BYMONTH=12;BYMONTHDAY=28",""],"repeat rules")
    g.locator(".dpad").nth(3).click(); g.fill("#dpN","Dentist"); g.fill("#dpA","15:30"); g.dispatch_event("#dpA","change"); g.click("[data-f=gcal]"); g.wait_for_timeout(200); o=g.evaluate("__o"); ok(len(o)==1 and "Dentist" in o[0] and "20261228T153000%2F20261228T160000" in o[0] and "Dentist" in T(g),"Save + Google Calendar saves and opens it")
    g.context.close()
    # left from before
    t=lambda i,n,**k:{"i":i,"n":n,"k":"w","p":5,"a":"","z":"","r":"once","w":[],"s":"2026-12-27","e":"","x":[],"r2":-1,**k}
    g=ctx(seed={"planner":{"n":9,"t":[t(1,"Pay bill"),t(2,"Call aunt",k="d"),t(3,"Daily",r="week",w=[0,1,2,3,4,5,6]),t(4,"Sunday thing",r="week",w=[0]),t(5,"Old"),t(6,"BAD",s="x"),{"i":7}],"d":{"2026-12-27":{"5":1}}}}); g.wait_for_selector("[data-lok]"); s=g.inner_text("#csSheet"); g.wait_for_timeout(3500); ok("3 tasks were" in s and "Daily" not in s and "Old" not in s,"asks about three; not the daily one, which comes again today"); g.locator("#csSheet .cs").screenshot(path="/tmp/pl-left.png")
    g.click("[data-lk^='2/'] [data-lv=d]"); g.click("[data-lok]"); g.wait_for_timeout(200); X=ls(g); ok("Pay bill" in part(g,4) and "Sunday thing" in part(g,4) and X["d"]["2026-12-27"]=={"5":1,"2":1,"4":2} and not g.query_selector("[data-dp=left]"),"moved to today / done / copied for the weekly one")
    g.evaluate("location.hash='#home'"); g.wait_for_timeout(300); g.evaluate("location.hash='#planner'"); g.wait_for_timeout(800); ok(not g.query_selector("#csSheet"),"asked once a day only"); g.context.close()
    # masjid times, reminders
    P=[{"i":1,"n":"Read","k":"d","p":5,"a":"","z":"","r":"week","w":[0,1,2,3,4,5,6],"s":"2026-12-01","e":"","x":[],"r2":0},{"i":2,"n":"Office","k":"w","p":2,"a":"10:00","z":"18:00","r":"week","w":[1],"s":"2026-12-01","e":"","x":[],"r2":30},{"i":3,"n":"Quiet","k":"w","p":5,"a":"","z":"","r":"once","w":[],"s":"2026-12-28","e":"","x":[],"r2":-1}]
    g=ctx(hm="09:00",seed={"mf-jam":{"m1":{"n":"My Masjid","la":22.553,"lo":88.366,"tz":"Asia/Kolkata","at":1798000000000,"t":{"fajr":"05:15","dhuhr":"12:15","asr":"15:15","maghrib":7,"isha":"02:00"}}},"nt-cfg":{"on":True,"pr":{}},"planner":{"n":4,"t":P,"d":{"2026-12-27":{"1":1},"2026-12-28":{}},"f":{"wd":1,"mt":1,"nt":1}}}); 
    g.click("[data-dp=set]"); g.wait_for_function("document.querySelectorAll('#dpMj option').length>1"); g.select_option("#dpMj","m1"); g.wait_for_timeout(200); g.locator("#csSheet .cs").screenshot(path="/tmp/pl-set.png"); g.keyboard.press("Escape")
    ok("Jamāʿat 12:15" in part(g,2) and "Jamāʿat 5:0" in part(g,4) and "Jamāʿat" not in part(g,5),"jamāʿat times of the chosen masjid; one outside its prayer's time is not used")
    N=[g.evaluate("dpNotes(dpGet(),dpToday())")]; f=lambda x:D.datetime.fromtimestamp(x["at"]/1000,D.timezone(D.timedelta(hours=5,minutes=30))).strftime("%H:%M"); a=[(x["title"],f(x)) for x in N[0]]; ok([x[0] for x in a]==["🗓️ Read","🗓️ Office"] and a[1][1]=="09:30" and a[0][1].startswith("17:2"),"reminders today: office 30 min before, Read 15 min after the jamāʿat; the quiet task has none: "+str(a))
    g.reload(); g.wait_for_timeout(6000); pl=g.evaluate("caches.match('/__nt-plan').then(r=>r?r.json():[])"); ok(any(x["title"]=="🗓️ Office" and x["url"]=="#planner" for x in pl),"they are in the plan the phone keeps for the background: "+str([x["title"] for x in pl])); g.clock.set_system_time(D.datetime.fromisoformat("2026-12-30T09:00:00+05:30")); N=g.evaluate("dpNotes(dpGet(),dpToday())"); ok(any("Fast tomorrow" in x["title"] and x["body"].startswith("Thursday") for x in N),"the evening before a fast")
    g.clock.set_system_time(D.datetime.fromisoformat("2026-12-28T09:00:00+05:30")); g.evaluate("(()=>{const X=dpGet();dpMark(X,'2026-12-28',1,1);dpSave(X)})()"); ok([x["title"] for x in g.evaluate("dpNotes(dpGet(),dpToday())")]==["🗓️ Office"],"no reminder once it is ticked")
    g.evaluate("location.hash='#storage'"); g.wait_for_timeout(1200); ok("Deen & Duniya planner" in g.inner_text("#toolView"),"listed in Storage"); g.context.close()
    # khatm and hifz lines, dark, phone in another time zone
    g=ctx(seed={"khatm":{"k":"pages","per":4,"five":0,"st":"2026-12-28","g0":0,"g":0,"log":{},"done":[]},"hifz-rev":{"p":{"67:1-11":{"i":1,"b":1,"l":"2026-12-01"}},"max":5,"w":{},"h":{}}},dark=True); ok("Khatm: pages 1–4" in part(g,1) and "Revise" in part(g,5),"khatm after Fajr, hifz after ʿIshāʾ: "+" / ".join(g.locator(".dpa b").all_inner_texts())); g.screenshot(path="/tmp/pl-dark.png",full_page=True); g.context.close()
    g=ctx(tz="America/New_York",hm="13:00",seed={"planner":{"n":2,"t":[{"i":1,"n":"X","k":"w","p":2,"a":"10:00","z":"11:00","r":"once","w":[],"s":"2026-12-28","e":"","x":[],"r2":0}],"d":{}}}); ok("Monday" in g.inner_text(".dpnav") and "10:00" in part(g,1) and g.evaluate("new Date(dpNotes(dpGet(),dpToday())[0].at).toISOString()")=="2026-12-28T04:30:00.000Z","phone in New York, place Kolkata: 10:00 means Kolkata time"); g.context.close()
    # 🌱 sunnah suggestions
    g=ctx(day="2026-12-31",hm="13:00"); sg=lambda: g.locator(".dpsg button").all_inner_texts(); opn=lambda i:(g.keyboard.press("Escape"),g.wait_for_timeout(120),g.locator(f"[data-dpn='{i}']").first.click(),g.wait_for_timeout(120))
    opn(1); ok(sg()[:2]==["Dhikr until sunrise, then two rakʿahs","Morning adhkār"] and not any("Kahf" in x for x in sg()),"after Fajr: "+str(sg()))
    g.click("[data-fp='0']"); ok("Pray tahajjud" in sg(),"before Fajr: tahajjud"); g.click("[data-fs=tahajjud]"); s=g.inner_text("#dpF"); ok(g.input_value("#dpN")=="Pray tahajjud" and g.get_attribute("[data-fk=d]","aria-pressed")=="true" and g.get_attribute("[data-fr=day]","aria-pressed")=="true" and "al-Bukhārī 1145" in s and "IslamQA 216236" in s and "last third starts at about 1" in s,"one tap fills it and shows hadith, scholar and tonight’s last third"); g.locator("#csSheet .cs").screenshot(path="/tmp/pl-sun.png")
    g.click("[data-fs=tahajjud]"); ok(g.input_value("#dpN")=="" and not g.query_selector(".dpsev"),"a second tap takes it back"); g.click("[data-fs=tahajjud]"); save(g); ok(ls(g)["t"][0]["u"]=="tahajjud" and "Pray tahajjud" in g.inner_text(".dppre"),"saved, before Fajr"); opn(1); g.click("[data-fp='0']"); ok("Pray tahajjud" not in sg(),"not suggested again"); 
    opn(2); ok(sg()[0]=="Pray Ḍuḥā","after sunrise: Ḍuḥā"); opn(3); ok(sg()[0].startswith("Sunnah of Dhuhr"),"after Dhuhr"); opn(4); ok(sg()[0]=="Evening adhkār","after ʿAṣr"); opn(5); ok(set(sg())>={"Read Sūrat al-Kahf","Read from Sūrat al-Baqarah at home"},"Thursday after Maghrib: al-Kahf (Friday has begun)"); g.click("[data-fs=kahf]"); ok("Scholars differ" in g.inner_text(".dpsev"),"al-Kahf: scholars differ is said"); save(g); ok([ls(g)["t"][1][k] for k in ("w","p","r")]==[[4],5,"week"],"al-Kahf every Thursday after Maghrib")
    g.locator("[data-dpo='2']").first.click(); g.click("[data-m=ev]"); ok("Muslim 809" in g.inner_text("#csSheet") and g.locator("#csSheet a.reflink").count()>=1,"⋯ → Hadith and scholars"); g.click("[data-dphs]"); g.wait_for_timeout(500); ok(g.evaluate("location.hash")=="#hadith-search" and "Kahf" in g.input_value("#hssQ") and g.is_visible("#rbPill"),"more hadith: the app’s own hadith search, with a way back"); g.click("#rbPill a, #rbPill button, #rbPill"); g.wait_for_timeout(700); ok(g.evaluate("location.hash")=="#planner","back to the planner")
    # every hadith cited resolves to a hadith of the app
    g.evaluate("location.hash='#planner'"); g.wait_for_selector(".dpp"); src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../src/js/planner/sunnah.js"),encoding="utf8").read(); cites=set(re.findall(r"(?:al-Bukhārī|Muslim|Abū Dāwūd|at-Tirmidhī|an-Nasāʾī|Ibn Mājah) \d+",src)); r=g.evaluate("""L=>{const d=document.createElement('div');d.innerHTML=L.map(x=>'<p>'+x+'</p>').join('');refLinks(d);return [...d.children].filter(p=>!p.querySelector('a.reflink')).map(p=>p.textContent)}""",sorted(cites)); ok(len(cites)>=20 and not r,f"all {len(cites)} hadith cited open in the app {r}")
    g.context.close()
    g=ctx(day="2027-01-01",hm="08:00"); g.locator("[data-dpn='2']").first.click(); g.wait_for_timeout(150); ok("Read Sūrat al-Kahf" in g.locator(".dpsg button").all_inner_texts(),"Friday morning: al-Kahf"); g.context.close()
    # tomorrow is a sunnah fast
    g=ctx(day="2026-12-27"); s=g.inner_text(".dpfa"); ok("Sunnah fast tomorrow: Monday" in s and "loved to be fasting" in s,"Sunday: tomorrow’s fast is mentioned"); g.evaluate("(document.getElementById('splash')||{remove(){}}).remove()"); g.screenshot(path="/tmp/pl-fast.png"); g.click("[data-dpfw]"); ok("at-Tirmidhī 747" in g.inner_text("#csSheet") and "IslamQA 21979" in g.inner_text("#csSheet"),"its hadith and scholars"); g.keyboard.press("Escape"); g.click("[data-dpfn]"); ok(not g.query_selector(".dpfa") and ls(g)["no"]["mt"]=="2027-01-24","Not now: quiet for four weeks")
    g.locator(".dpad").first.click(); g.click("[data-fs=f]"); g.click("[data-ffast]"); ok(ls(g)["f"]["mt"]==1,"added from the form"); g.keyboard.press("Escape"); g.click("[data-dp=set]"); g.uncheck("#dpSg"); g.keyboard.press("Escape"); g.locator(".dpad").first.click(); ok(not g.query_selector(".dpsg"),"⚙ switches the suggestions off"); g.keyboard.press("Escape")
    F=lambda m,d:g.evaluate("([m,d])=>dpFast({f:{yr:1}},khDate(hjToG(1448+(m===1?1:0),m,d)))",[m,d]); ok([F(12,9),F(1,9),F(1,10),F(1,11),F(12,10),F(7,27),F(8,15)]==["Day of ʿArafah","The day before ʿĀshūrāʾ","ʿĀshūrāʾ","","","",""],"ʿArafah and ʿĀshūrāʾ; nothing on 27 Rajab or mid-Shaʿbān")
    ok(g.evaluate("(()=>{const X=dpGet(),T=dpTimes(X,dpToday());return dpBase(T,{p:2,a:''})-T.S[2]})()")==20,"after sunrise begins 20 minutes later"); g.context.close()
    ok(not errs,"no page errors "+str(errs[:3])); b.close()
