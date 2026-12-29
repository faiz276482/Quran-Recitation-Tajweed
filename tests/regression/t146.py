from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# Guides as cards: every guide, every chapter, every card. No text may be lost against the list. The switch, where you stopped, ✓ read, the back pill, the calculator.
G=["pillars","hajjguide","ramguide","prayers","bidah","shirk","virasat","janazah","nikah","newborn"]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]; c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); c.route(lambda u:not u.startswith(U),lambda r:r.abort()); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
    ls=lambda k:g.evaluate("k=>JSON.parse(localStorage.getItem(k))",k); H=lambda:g.evaluate("location.hash")
    def go(h,ms=350): g.evaluate("h=>{location.hash=h}",h); g.wait_for_timeout(ms)
    g.goto(U+"#dua-s-guides"); g.wait_for_timeout(1500)
    ok(g.evaluate("[...document.querySelectorAll('#duaView .lkset a')].map(a=>a.getAttribute('href').replace('#dua-s-',''))")==["pillars","purify","#namaz-pray","#zakat-rules","ramguide","hajjguide","prayers","seerah","iman","bidah","shirk","tawbah","virasat","janazah","nikah","newborn","medicine"],"all fifteen guides on one page, with Namaz and Zakat")
    # Home: one wide tile in place of the single guide tiles
    go("#home",900); ok(g.evaluate("[...document.querySelectorAll('#hmGrid a.mt')].map(a=>a.getAttribute('href')).filter(h=>h.startsWith('#dua-s-'))")==["#dua-s-guides"],"Home has one guide tile"); q=g.locator("a.mtf"); t=q.inner_text(); bx=q.bounding_box()
    ok(all(w in t for w in("All Islamic guides","Pillars","Ramaḍān","Hajj","Shirk","Nikāḥ","baby","Inheritance","Janāzah")) and bx["width"]>340,"…All Islamic guides, full width, says what is in it"); q.scroll_into_view_if_needed(); g.screenshot(path="/tmp/hg.png")
    q.click(); g.wait_for_timeout(500); g.click("a[href='#dua-s-nikah']"); g.wait_for_timeout(500); ok(H()=="#dua-s-nikah" and g.locator(".gdall").count()==0 and not g.locator("#rbPill").is_visible(),"a guide opens, without an “All guides” row and without a second back button"); g.click(".gdt >> nth=0"); g.wait_for_timeout(400); ok(not g.locator("#rbPill").is_visible(),"also in a chapter"); g.click("#duaView .back"); g.wait_for_timeout(300); g.click("#duaView .back"); g.wait_for_timeout(300); ok(H()=="#dua-s-guides","← goes back to All Islamic guides"); g.click("#duaView .back"); g.wait_for_timeout(300); ok(H()=="#home","…and Home")
    # the old list as the measure: every chapter with its texts
    g.evaluate("localStorage.setItem('gd-view','\"list\"')"); T={}
    for x in G:
        go("#dua-s-"+x); T[x]=g.evaluate("[...document.querySelectorAll('#duaView .pil')].map(d=>({id:d.id.slice(4),t:d.querySelector('summary b').textContent,w:d.querySelector('.pilwhat').textContent,p:[...d.querySelectorAll('.pilbody>ol>li,.pilbody>ul>li')].map(l=>{l=l.cloneNode(true);l.querySelectorAll('.ptt').forEach(e=>e.remove());return l.textContent}),ev:!!d.querySelector('[data-ev]'),ek:(d.querySelector('[data-ev]')||{dataset:{ev:''}}).dataset.ev,l:[...d.querySelectorAll('.pilbody>.dlinks a')].map(a=>a.getAttribute('href'))}))")
    ok(all(T.values()),"the list still shows every guide "+str({k:len(v) for k,v in T.items()}))
    go("#dua-s-hajjguide"); g.click("[data-gdv=cards]"); g.wait_for_timeout(300); ok(ls("gd-view")=="cards" and g.locator(".gdt").count()==11 and g.locator(".pil").count()==0,"the switch: cards"); n=0; bad=[]
    for x in G:
        go("#dua-s-"+x)
        if g.locator("#duaView .gdt").count()!=len(T[x]): bad.append((x,"tiles"))
        for s in T[x]:
            go(f"#dua-s-{x}/{s['id']}",60); N=len(s["p"])+(1 if s["ev"] or s["l"] else 0)
            if g.locator(".gdt").count()!=N or s["w"] not in g.evaluate("document.getElementById('duaView').textContent"): bad.append((x,s["id"],"chapter"))
            go(f"#dua-s-{x}/{s['id']}/1",60)
            # fill every card and compare its words with the list
            R=g.evaluate("""async s=>{const o=document.querySelector('.gdrail'),L=[...o.children],out=[];for(let i=0;i<L.length;i++){o.scrollTo({left:L[i].offsetLeft-o.offsetLeft-10,behavior:'instant'});o.dispatchEvent(new Event('scroll'));for(let k=0;k<60&&!L[i].querySelector('.dbody').innerHTML;k++)await new Promise(r=>setTimeout(r,25));out.push([L[i].querySelector('.dbody').textContent,L[i].querySelector('summary b').textContent,[...L[i].querySelectorAll('.dlinks a')].map(a=>a.getAttribute('href')),L[i].querySelectorAll('.pilev>*').length])}return out}""",s)
            sq=lambda t:"".join(t.split())
            if len(R)!=N or any(sq(a)!=sq(r[0]) for a,r in zip(s["p"],R)) or any(not r[1] for r in R): bad.append((x,s["id"],"text"))
            if (s["ev"] and not R[-1][3]) or R[-1][2]!=s["l"] and s["l"]: bad.append((x,s["id"],"evidence"))
            n+=len(R)
    ok(not bad,f"{n} cards: every point, title, piece of evidence and link of the list is there {bad[:4]}")
    # where you stopped, read marks, going round
    go("#dua-s-hajjguide/umrah/3",900); ok(g.inner_text(".rlmid b")=="3 / 7" and "Ṭawāf" in g.inner_text(".gdrail li.on summary"),"the address opens its card"); ok(ls("gd-read")["l"]=="hajjguide/umrah/3","where you stopped is kept")
    g.click(".rlbar [data-rl='1']"); g.wait_for_timeout(900); ok(H()=="#dua-s-hajjguide/umrah/4","Next, and the address follows"); g.click(".rlmid"); g.wait_for_timeout(400); ok(H()=="#dua-s-hajjguide/umrah" and "✓ read" in g.inner_text(".gdt >> nth=2"),"the middle button = all cards of the chapter, ✓ read")
    go("#dua-s-hajjguide/umrah/7",900); g.click(".rlbar [data-rl='1']"); g.wait_for_timeout(500); ok(H()=="#dua-s-hajjguide/ihram","Next on the last card = the next chapter")
    go("#dua-s-hajjguide"); ok("Where you stopped" in g.inner_text(".gdon"),"the green card"); g.click(".gdon"); g.wait_for_timeout(700); ok(H()=="#dua-s-hajjguide/umrah/7","…goes on there")
    go("#dua-s-hajjguide/umrah/3",900); g.click(".gdrail li.on a.reflink >> nth=0"); g.wait_for_timeout(1200); ok(H().startswith("#hadith-bukhari-") and g.locator("#rbPill").is_visible(),"a hadith on a card opens, with the back pill"); g.click("#rbPill"); g.wait_for_timeout(1200); ok(H()=="#dua-s-hajjguide/umrah/3" and g.locator(".gdrail li.on").count()==1,"…and back to the same card")
    go("#dua-s-janazah/prayer/1",900); g.click(".gdrail li.on a.seclink"); g.wait_for_timeout(900); ok(H()=="#dua-s-prayers/janazah" and g.locator(".gdt").count()>4 and g.locator("#rbPill").is_visible(),"a pointer to another guide opens its chapter, with the back pill")
    k=next(x["ek"].split(",")[1] for x in T["ramguide"] if "," in x["ek"]); go("#dua-s-ramguide/"+k,900); ok(g.locator(".gdrail li.on .pilev").count()==1,"an address of a piece of evidence opens the evidence card")
    go("#dua-s-shirk"); g.click(".gtabs a >> nth=0"); g.wait_for_timeout(400); ok(H()=="#dua-s-bidah","the Bidʿah | Shirk tabs still work")
    # the list, from an address with a card number
    g.evaluate("localStorage.setItem('gd-view','\"list\"')"); go("#dua-s-hajjguide/umrah/2",600); ok(g.evaluate("document.getElementById('pil-umrah').open"),"in the list, the address of a card opens its chapter")
    # the calculator
    go("#dua-s-virasat",400); g.click("a.gdon[href$=calc]"); g.wait_for_timeout(500); plus=lambda k,n=1:[g.click(f".ihf [data-ihn='1'][data-k={k}]") for _ in range(n)]
    plus("w"); plus("s",2); plus("d"); g.check("[data-ihs=m]"); g.fill("[data-ihm=est]","1300000"); g.fill("[data-ihm=fun]","20000"); g.fill("[data-ihm=debt]","80000"); g.click("text=Show the shares"); g.wait_for_timeout(500)
    t=g.inner_text(".ihp"); I=lambda x:g.evaluate("x=>x.toLocaleString()",x); ok(all(I(x) in t for x in(1200000,150000,200000,340000,170000)) and "17/60 each" in t and "1/8" in t,"the family of the drawing: "+" ".join(t.split())[:160])
    g.click("text=Change the family"); g.wait_for_timeout(400); ok(g.inner_text("#ih-s")=="2","the family is kept"); g.click("[data-ihx=f]"); g.wait_for_timeout(200); ok(g.locator("[data-ihs=h]").count()==1 and g.locator("[data-k=w]").count()==0,"a woman: her husband")
    g.evaluate("localStorage.setItem('virasat',JSON.stringify({x:'m',m:true,d:1,o:[]}))"); go("#dua-s-virasat/result",400); ok("Is there another man" in g.inner_text(".ihp"),"something left over: it asks"); g.click("[data-ihnear='0']"); g.wait_for_timeout(300); t=g.inner_text(".ihp"); ok("3/4" in t and "1/4" in t and "came back" in t,"nobody: it comes back")
    g.click("a.lksec[href$=calc]"); g.wait_for_timeout(300); g.click(".iho summary"); g.check("[data-iho=ub]"); g.click("text=Show the shares"); g.wait_for_timeout(300); ok("needs a scholar" in g.inner_text(".ihp") and g.locator(".ihl").count()==0,"a baby not born yet: no number, a scholar")
    g.set_viewport_size({"width":320,"height":640}); w=[]
    for v in("cards","list"):
        g.evaluate("v=>localStorage.setItem('gd-view',JSON.stringify(v))",v)
        for h in("guides","virasat","virasat/shares","virasat/shares/7","virasat/calc","virasat/result","nikah"):
            go("#dua-s-"+h,300); s=g.evaluate("document.documentElement.scrollWidth"); s>320 and w.append((v,h,s))
    # Home arranged before the four guide tiles became one: the new tile takes the first one's place, hidden if all four were
    P,H,R,B=["t:#dua-s-"+x for x in("pillars","hajjguide","ramguide","bidah")]; N="t:#dua-s-guides"; Q=["t:#quran","t:#hadith","t:#bookmarks","t:#namaz","t:#dua","t:#zakat","t:#qibla"]
    for name,c,at,off in(("on top",{"o":[H,P,R,B]+Q,"h":[]},0,False),("between others",{"o":[Q[0],R]+Q[1:]+[P,H,B],"h":[]},1,False),("all four hidden",{"o":Q+[P,H,R,B],"h":[P,H,R,B,"weather"]},7,True),("three hidden",{"o":Q+[P,H,R,B],"h":[P,H,R]},7,False)):
        x=b.new_context(viewport={"width":390,"height":844},service_workers="block"); q=x.new_page(); q.goto(U+"#home"); q.wait_for_timeout(700)
        known=q.evaluate("JSON.parse(localStorage.getItem('home-seen')).k"); k=[z for z in known if z!=N]+[P,H,R,B]
        for backup in(False,True):   # the update itself; then an old backup brought in later
            q.evaluate("([c,k])=>{localStorage.setItem('stars','[1]');localStorage.setItem('home-cfg',JSON.stringify(c));if(k)localStorage.setItem('home-seen',JSON.stringify({k,n:[]}))}",[c,None if backup else k])
            for again in(0,1):
                q.reload(); q.wait_for_timeout(600); o=q.evaluate("[...document.querySelectorAll('#hmGrid>a.mt')].map(e=>['t:'+e.getAttribute('href'),e.classList.contains('hmx')])")
                ks=[z[0] for z in o if z[0] in Q+[N]]; ok(ks.index(N)==at and [z for z in ks if z!=N]==Q and dict(map(tuple,o))[N]==off,f"guides {name}, backup {backup}, visit {again+1}: {ks.index(N)} hidden {dict(map(tuple,o))[N]}")
        x.close()
    ok(not w,f"nothing sticks out on a 320 px phone {w}"); ok(not errs,"no page errors "+str(errs[:2])); b.close()
