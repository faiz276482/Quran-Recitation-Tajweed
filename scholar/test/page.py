"""The scholars' page with the real service and a fresh local database: python3 scholar/test/page.py   (needs Playwright; SHOTS=<folder> keeps pictures)"""
import json,os,signal,subprocess,sys,tempfile,time,urllib.request
from playwright.sync_api import sync_playwright
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..");PORT=8794;U=f"http://127.0.0.1:{PORT}";ST=tempfile.mkdtemp(prefix="scholar-");SH=os.environ.get("SHOTS");P=F=0
def ok(c,m):
    global P,F
    P+=bool(c);F+=not c;print("PASS" if c else "FAIL",m,flush=True)
env={k:v for k,v in os.environ.items() if not k.lower().endswith("_proxy")}|{"CI":"1","WRANGLER_SEND_METRICS":"false"}
subprocess.run(["npx","wrangler","d1","execute","scholar-review","--local","--persist-to",ST,"--file","schema.sql","-y"],cwd=D,env=env,check=True,capture_output=True)
W=subprocess.Popen(["npx","wrangler","dev","--local","--persist-to",ST,"--port",str(PORT),"--ip","127.0.0.1","--inspector-port","9331","--var","SECRET:test-secret-long-enough","--var","ADMIN_KEY:owner-password-1"],cwd=D,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
# the numbers, counted from the questions themselves
_r=lambda f:json.load(open(D+"/public/data/"+f+".json",encoding="utf-8"));QS={b["id"]:_r(b["id"]) for b in _r("books")};LN=lambda q:[l for l in("en","ur") if any(h.get(l) for h in q.get("h",[]))] or ["en","ur"]
ALL=sum(map(len,QS.values()));EN,UR=(sum(l in LN(q) for L in QS.values() for q in L) for l in("en","ur"));AD=len(QS["adab"]);PL=ALL-len(QS["sample"]);PH=sum(r[3] for r in _r("plan"))
def own(**o): return json.load(urllib.request.urlopen(urllib.request.Request(U+"/api/owner",data=json.dumps({"key":"owner-password-1",**o}).encode(),method="POST")))
try:
    for _ in range(80):
        try: urllib.request.urlopen(U+"/owner");break
        except Exception: time.sleep(.5)
    errs=[]
    with sync_playwright() as p:
        b=p.chromium.launch()
        def ctx(w=390):
            x=b.new_context(viewport={"width":w,"height":844});g=x.new_page();g.on("pageerror",lambda e:errs.append(str(e)));g.on("console",lambda m:m.type=="error" and "ERR_INTERNET" not in m.text and "Failed to load" not in m.text and errs.append(m.text));return x,g
        def shot(g,n): SH and g.screenshot(path=f"{SH}/{n}.png")
        # the owner makes two links
        x,g=ctx();g.goto(U+"/owner");g.fill("#k","owner-password-1");g.click("button");g.wait_for_selector("#nm")
        for n in ("Shaykh A","Shaykh B"): g.fill("#nm",n);g.click("#n button");g.locator("#app",has_text=n).wait_for()
        ok(g.locator("button",has_text="Copy link of Shaykh A").count()==1 and g.locator("button",has_text="Copy link of Shaykh B").count()==1,"owner page: every copy button names its scholar");shot(g,"owner");L=own(do="home")["L"];ok([l["name"] for l in L]==["Shaykh A","Shaykh B"],"owner page: two links made");x.close()
        xa,a=ctx();a.goto(U+"/#k="+L[0]["k"]);a.wait_for_selector(".books li");ok(a.locator(".books li").count()==10 and "Shaykh A" in a.inner_text("#page") and f"English 0 of {EN}, Urdu 0 of {UR}" in a.inner_text("#page"),"A opens the link: nine books and the sample, nothing answered");ok(a.inner_text("#who")=="Answering as Shaykh A","says at the top: Answering as Shaykh A")
        ok(L[0]["k"] not in a.url,"the key is not left in the address");shot(a,"home")
        a.click("a[href='#adab']");a.wait_for_selector(".picks");ok(a.locator(".picks button").count()==3 and a.locator("details.q").count()==0 and a.evaluate("document.documentElement.scrollWidth<=innerWidth"),"a book opens for the first time: English, Urdu or both?");shot(a,"ask");a.click(".picks [data-pick=en]");a.wait_for_selector("#q-C1[open]");ok(a.locator("#who").is_visible() and "Shaykh A" in a.inner_text("#who"),"…also inside a book");ok(a.locator("#q-C1 .marks button").count()==3,"al-Adab in English: C1 is open, with three marks");ok(a.locator(".switch [aria-pressed=true]").inner_text().startswith("English"),"the switch at the top shows the choice");shot(a,"book")
        a.click("#q-C1 [data-m=fix]");a.fill("[id='c-C1:en']","Better: Ibn ʿAmr");a.locator("#state",has_text="saved").wait_for(timeout=30000);ok(a.locator("#q-C1").get_attribute("open") is not None,"what one is writing in stays open")
        a.click("#q-C2 [data-m=ok]");a.wait_for_timeout(1500);a.reload();a.wait_for_selector("#q-C1");a.click("#q-C1 summary");ok(a.input_value("[id='c-C1:en']")=="Better: Ibn ʿAmr" and a.get_attribute("#q-C1 [data-m=fix]","aria-pressed")=="true" and a.locator(".picks").count()==0,"after a refresh the mark and the comment are there, and the language is not asked again")
        # English and Urdu: two votes
        a.click(".switch [data-pick=ur]");ok(a.locator("#q-C1").get_attribute("open") is not None and a.locator("#q-C1 .marks [aria-pressed=true]").count()==0 and a.locator("[id='c-C1:en']").count()==0,"Urdu: C1 waits for its own vote");shot(a,"urdu")
        a.click(".switch [data-pick=both]");ok(a.locator("#q-C1 .marks").count()==2 and a.input_value("[id='c-C1:en']")=="Better: Ibn ʿAmr" and a.input_value("[id='c-C1:ur']")=="","both: two votes, the English as it was");shot(a,"two-votes");a.click(".switch [data-pick=en]")
        xb,g=ctx();g.goto(U+"/#k="+L[1]["k"]);g.wait_for_selector(".books li");ok(f"English: 2 of {AD}" in g.inner_text("a[href='#adab']") and f"Urdu: 0 of {AD}" in g.inner_text("a[href='#adab']"),"B sees on the first screen that two are answered in English, none in Urdu")
        g.click("a[href='#adab']");g.click(".picks [data-pick=ur]");g.wait_for_selector("#q-C1[open]");ok("Shaykh A" not in g.inner_text("#q-C1 summary"),"B in Urdu: C1 is open, A answered only its English");g.click(".switch [data-pick=en]");g.wait_for_selector("#q-C3[open]");ok(g.locator("#q-C1").get_attribute("open") is None and "Shaykh A" in g.inner_text("#q-C1 summary") and "Needs improvement" in g.inner_text("#q-C1 summary"),"B: C1 is closed, answered by Shaykh A");shot(g,"other")
        g.click("#q-C1 summary");ok("Better: Ibn ʿAmr" in g.inner_text("#q-C1 .said"),"B opens it and reads A's comment");g.click("#q-C1 [data-m=ok]");g.fill("[id='c-C1:en']","<img src=x onerror=alert(1)>");g.wait_for_timeout(1600);shot(g,"both")
        g.select_option("#filter","split");g.wait_for_timeout(300);ok(g.locator("details.q").count()==1 and g.locator("#q-C1").count()==1,"filter “Scholars differ”: C1 only");g.select_option("#filter","all")
        a.evaluate("window.dispatchEvent(new Event('online'))");a.wait_for_selector("#q-C1 .said");ok("<img" in a.inner_text("#q-C1 .said") and a.locator("#q-C1 .said img").count()==0 and a.input_value("[id='c-C1:en']")=="Better: Ibn ʿAmr","A gets B's answer while the page is open; text stays text, A's own field untouched")
        # a comment on the whole
        a.goto(U+"/#");a.wait_for_selector("#c-G");a.fill("#c-G","On the whole: good");a.wait_for_timeout(1500);a.reload();a.wait_for_selector("#c-G");ok(a.input_value("#c-G")=="On the whole: good" and f"English 2 of {EN}, Urdu 0 of {UR}" in a.inner_text("#page"),"general comments: kept after a refresh, not counted as a question");shot(a,"general")
        g.goto(U+"/#");g.reload();g.wait_for_selector(".general .said");ok("On the whole: good" in g.inner_text(".general .said") and "Shaykh A" in g.inner_text(".general .said") and g.input_value("#c-G")=="","B reads A's general comment and has an own field");a.goto(U+"/#adab");a.wait_for_selector("#q-C3 .marks")
        # the plan and the random sample
        P_=json.load(open(D+"/public/data/plan.json"));a.goto(U+"/#");a.wait_for_selector(".plan table");tx=a.inner_text(".plan");ok(a.locator(".plan tbody tr").count()==10 and all(f"{r[2]:,}" in tx for r in P_) and f"{sum(r[2] for r in P_):,} hadith" in tx and f"{PL:,} questions on {PH:,} hadith" in tx and "300 hadith" in tx,"first screen: the plan, with the number of AI translations of every book")
        a.evaluate("document.querySelector('.plan').scrollIntoView()");shot(a,"plan");a.evaluate("document.querySelector('.plan ol').scrollIntoView()");shot(a,"plan2");ok(a.evaluate("document.documentElement.scrollWidth<=innerWidth"),"the plan fits the phone")
        a.goto(U+"/#sample");a.wait_for_selector(".switch");a.click(".switch [data-pick=ur]");a.wait_for_selector("#q-F1[open]");s1=json.load(open(D+"/public/data/sample.json"))[0];nm=s1["bk"]+" "+s1["h"][0]["n"];ok(nm in a.inner_text("#q-F1 summary") and nm in a.inner_text("#q-F1 h3") and a.locator("#q-F1 .marks button").count()==3,"random sample: F1 names its book and has three marks");a.click("#q-F1 [data-m=ok]");a.wait_for_timeout(1500);ok(any(r["q"]=="F1" and r["l"]=="ur" and r["m"]=="ok" for r in own(do="all")["L"]),"…and is saved as a vote on the Urdu");shot(a,"sample");a.click(".switch [data-pick=en]");a.goto(U+"/#adab");a.wait_for_selector("#q-C3 .marks")
        # no internet
        xa.set_offline(True);a.click("#q-C3 [data-m=wrong]");a.locator("#state",has_text="No connection").wait_for(timeout=30000);ok("1 answer waits" in a.inner_text("#state"),"without internet: says that one answer waits on the phone")
        xa.set_offline(False);a.reload();a.locator("#state",has_text="saved").wait_for(timeout=30000);ok(any(r["q"]=="C3" and r["l"]=="en" and r["m"]=="wrong" for r in own(do="all")["L"]),"internet back: it is sent")
        a.fill("#find","40");a.wait_for_timeout(500);ok(a.locator("details.q").count()==1 and "40" in a.inner_text("details.q summary"),"search by hadith number");a.fill("#find","");a.wait_for_timeout(500)
        a.evaluate("scrollTo(0,0)");a.click(".next button");a.wait_for_timeout(400);t=a.evaluate("document.querySelector('#q-C4').getBoundingClientRect().top");ok(40<t<160,f"Next: goes to the first question nobody answered ({t:.0f})")
        # several hadith in one question, and the ones with the same question
        a.goto(U+"/#mundhiri");a.wait_for_selector("#q-A2");ok(a.locator("#q-A2 .marks").count()==6,"A2 shows its six hadith, each with its marks");a.click("#q-A2 [data-m=ok] >> nth=0");a.wait_for_timeout(300);ok(a.locator("#q-A2 summary").first.inner_text().count("Begun")==1,"one of six marked: begun, not answered")
        ok(a.locator("#q-A2 .marks").count()==6 and a.locator("details.more").count()==0,"every hadith of a question stands open, none folded");shot(a,"topic")
        a.goto(U+"/#suyuti");a.wait_for_selector("#q-E1");ok(a.locator("details.q").count()==25 and "574 questions" in a.inner_text("#page") and "Page 1 of 23" in a.inner_text(".pages >> nth=0"),"574 questions: 25 on a page, 23 pages");a.locator(".pages button").nth(1).click();a.wait_for_selector("#q-E26");ok(a.locator("#q-E1").count()==0 and a.evaluate("Math.abs(document.querySelector('#q-E26').getBoundingClientRect().top)")<300,"Next: page 2, from its top");ok("here E26 to E50" in a.inner_text("#page") and a.evaluate("[...document.querySelectorAll('.pages select')].every(s=>s.scrollWidth<=s.clientWidth)"),"says which questions are on the page");shot(a,"pages")
        a.locator(".pages").last.locator("select").select_option("22");a.wait_for_selector("#q-E574");ok(a.locator("details.q").count()==24 and a.locator("#q-E574 .marks button").count()==3 and a.locator(".pages button").nth(1).is_disabled(),"the list of pages: to the last one, E551 to E574");a.reload();a.wait_for_selector("#q-E574");ok(True,"after a refresh the same page is there")
        a.fill("#find","E206");a.wait_for_selector("#q-E206");a.wait_for_timeout(400);ok(a.locator("details.q").count()==1 and "E207 to E574" in a.inner_text("#q-E206") and a.locator(".pages").first.is_hidden(),"search goes over all pages");a.fill("#find","");a.wait_for_selector("#q-E574");ok(True,"the search emptied: back on the page one was on")
        a.locator(".pages select").first.select_option("0");a.wait_for_selector("#q-E1")
        for i in range(1,26): a.evaluate("i=>document.querySelector(`#q-E${i}`).open||document.querySelector(`#q-E${i} summary`).click()",i)
        a.evaluate("document.querySelectorAll('details.q [data-m=ok]').forEach(b=>b.click())");a.evaluate("scrollTo(0,0)");a.click(".next button");a.wait_for_selector("#q-E26");a.wait_for_timeout(300);t=a.evaluate("document.querySelector('#q-E26').getBoundingClientRect().top");ok(40<t<160,f"page 1 all answered: the button goes on to page 2 ({t:.0f})");a.wait_for_timeout(1500)
        for w in (360,390,1200):
            a.set_viewport_size({"width":w,"height":844});ok(a.evaluate("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.marks button')].every(b=>b.scrollWidth<=b.clientWidth)"),f"nothing is wider than the screen or its button ({w})")
        # a book with one language only
        a.goto(U+"/#muslim");a.wait_for_selector(".miss");ok("no English to check" in a.inner_text(".miss") and a.locator("details.q[open]").count()==0,"Muslim has only Urdu: in English it says so, and its cards stay closed");a.click("details.q summary >> nth=0");ok(a.locator("details.q[open] .marks").count()==1 and a.locator("details.q[open] .miss").count()==1,"…opened, the Urdu is there with its vote");shot(a,"only-urdu")
        xn,n=ctx();n.goto(U+"/");n.wait_for_selector(".books li");ok(n.locator("#who").is_hidden(),"without a link: no name");ok("personal link" in n.inner_text("#state") and f"{ALL} questions." in n.inner_text("#page") and "answered so far" not in n.inner_text("#page") and " of 78" not in n.inner_text(".books") and "answered" not in n.inner_text(".books"),"without a link: says so, and shows no number of answers");n.click("a[href='#muslim']");n.click(".picks [data-pick=both]");n.wait_for_selector("details.q");ok(n.locator(".marks button:not([disabled])").count()==0,"…and nothing can be marked")
        b.close()
    ok(not errs,f"no page errors {errs[:3]}")
finally: os.killpg(W.pid,signal.SIGTERM)
print(f"pass {P} fail {F}");sys.exit(1 if F else 0)
