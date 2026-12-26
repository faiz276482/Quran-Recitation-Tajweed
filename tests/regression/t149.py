# Cards or List for duʿāʾ, hadith, the Namaz guide and the Zakat rules (owner, 2026-12-27)
import os,re
from playwright.sync_api import sync_playwright
U="http://localhost:8099/";EXE=os.environ.get("CHROME_EXE") or None;bad=0
def ok(c,t):
    global bad;bad+=not c;print("PASS" if c else "FAIL",t)
W=lambda s:sorted(set(re.findall(r"[^\W_]+",s.lower())))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);c=b.new_context(viewport={"width":390,"height":844},service_workers="block");g=c.new_page();errs=[];g.on("pageerror",lambda e:errs.append(str(e)))
    def go(h,w=600):g.goto("about:blank");g.goto(U+h);g.wait_for_timeout(w)
    # nothing is lost: every word of a fold is on its cards
    for base,secs in(("#namaz-pray",("wudu","adhan","map","late","rakahs","sajdah","forget")),("#zakat-rules",("basics","why","due"))):
        go(base,1200);g.click("[data-gdv=list]");g.wait_for_timeout(400);L={}
        for s in secs:L[s]=g.evaluate("s=>{const d=document.querySelector(`[data-sec=\"${s}\"]`);const T=e=>{const w=document.createTreeWalker(e,4),o=[];while(w.nextNode())o.push(w.currentNode.data);return o.join(' ')};return T(d.querySelector('.lkfb')||d)}",s)
        g.click("[data-gdv=cards]");g.wait_for_timeout(400);ok(g.locator(".gdt").count()==len(secs) and g.locator("[data-sec]").count()==0,f"{base}: {len(secs)} topics as tiles")
        for s in secs:
            go(f"{base}/{s}");n=g.locator(".gdt").count();txt="";tiles=g.inner_text(".gdg") if n else ""
            for i in range(1,n+1):
                go(f"{base}/{s}/{i}",250);txt+=" "+g.evaluate("(()=>{const r=document.querySelector('.rail'),l=r.children[+r.dataset.at];const T=e=>{const w=document.createTreeWalker(e,4),o=[];while(w.nextNode())o.push(w.currentNode.data);return o.join(' ')};return T(l)})()")
            miss=[w for w in W(L[s]) if w not in W(txt)];ok(n>0 and not miss,f"{base}/{s}: {n} cards, every word there {miss[:6]}")
    go("#namaz-pray");g.click(".gdt >> nth=0");g.wait_for_timeout(500);ok(g.locator("#rbPill").count()==0 and g.locator("#namazView .back").count()==1,"one back button, not two")
    go("#zakat-rules/due/1",500);ok(g.locator(".rail .on a[href*='youtu.be'],.rail li a[href*='youtu.be']").count()>0,"zakat cards: the times still open the video");g.click("[data-rl='1']");g.wait_for_timeout(900);ok(g.evaluate("location.hash")=="#zakat-rules/due/2","Next: the address follows")
    g.click("#zakatView .back");g.wait_for_timeout(300);g.click("#zakatView .back");g.wait_for_timeout(400);ok(g.locator("[data-zt=ref][aria-pressed=true]").count()==1,"back twice: the Rules tab");g.click("[data-zt=wealth]");g.reload();g.wait_for_timeout(900);ok(g.locator("[data-zt=wealth][aria-pressed=true]").count()==1,"another tab stays after a reload")
    go("#namaz-pray");g.click("[data-gdv=list]");go("#namaz-pray/7");ok(g.locator(".rail").count()==0 and g.locator(".dlist details[open]").count()==1 and len(g.inner_text(".dlist details[open] .dbody"))>40,"the steps as a list, step 7 open")
    go("#namaz-pray/late/3");ok(g.locator("[data-sec=late][open]").count()==1,"a card's address opens its fold in the list")
    # duʿāʾ
    go("#dua-s-morning");ok(g.locator("[data-gdv=cards][aria-pressed=true]").count()==1,"duʿāʾ: cards is the default, not touched by the guides' choice")
    g.click(".dsec>li:nth-child(5) summary b");g.wait_for_timeout(500);ok(g.locator(".dsec.rail").count()==1,"cards: a tap opens the card")
    go("#dua-s-morning");g.click("[data-gdv=list]");g.wait_for_timeout(300);g.click(".dsec>li:nth-child(5) summary b");g.wait_for_timeout(400);ok(g.locator(".rail").count()==0 and g.locator(".dsec li:nth-child(5) .nzdk").is_visible() and g.evaluate("location.hash")=="#dua-s-morning","list: it opens in place")
    g.click(".dsec li:nth-child(5) .nzcw [data-nzc]");g.wait_for_timeout(300);ok(g.locator(".dsec li:nth-child(5).ok").count()==1,"list: counted, ticked at once")
    go("#dua-s-morning/me_afw",700);ok(g.locator("details[data-dk=me_afw][open]").count()==1 and 0<=g.evaluate("document.querySelector('[data-dk=me_afw]').getBoundingClientRect().top")<200,"list: a link opens that duʿāʾ, in sight")
    go("#dua-s-morning");g.evaluate("(()=>{HTMLMediaElement.prototype.play=function(){return new Promise(()=>{})}})()");g.click("#dPlayAll");g.wait_for_timeout(900);ok(g.locator(".dsec li.now details[open]").count()==1 and g.locator(".rail").count()==0,"list: Play all plays in the list");g.click("#dPlayAll")
    # hadith
    go("#hadith-bukhari",800);ok(g.locator(".gdvt").count()==1,"hadith: the switch on the page of the book");go("#hadith-bukhari-50",300);g.wait_for_selector("article.hd.now",timeout=60000);ok(g.locator(".hdrail").count()==1,"cards by default");g.click("[data-gdv=list]");g.wait_for_selector(".hdlist article.hd",timeout=60000);g.wait_for_timeout(900)
    top=lambda:g.evaluate("(()=>{const a=[...document.querySelectorAll('.hdlist article.hd')].find(a=>a.getBoundingClientRect().bottom>150);return [a.querySelector('.hdref').firstChild.textContent.trim(),Math.round(a.getBoundingClientRect().top)]})()")
    ok(top()[0]=="Bukhari 50" and abs(top()[1])<60,f"list: hadith 50 at the top {top()}");n=g.locator(".hdlist article.hd").count();ok(n<30,f"only what is near is made ({n} of {g.locator('.hdlist>li').count()})")
    t0=top();g.evaluate("document.querySelector('article.hd.now [data-hbm]').click()");g.wait_for_timeout(1200);ok(top()[0]==t0[0] and abs(top()[1]-t0[1])<30,f"a bookmark does not move the page {t0} {top()}")
    for _ in range(6):g.mouse.move(190,500);g.mouse.wheel(0,900);g.wait_for_timeout(250)
    g.wait_for_timeout(500);h=g.evaluate("location.hash");ok(h==f"#hadith-bukhari-{top()[0].split()[-1]}" and h!="#hadith-bukhari-50","the address follows the reading "+h)
    for _ in range(8):g.mouse.wheel(0,-900);g.wait_for_timeout(200)
    ok(g.evaluate("[...document.querySelectorAll('.hdlist>li')].filter(l=>{const r=l.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&!l.querySelector('.dbody').innerHTML}).length")==0,"scrolling up never meets an empty place")
    g.evaluate("scrollTo(0,0)");g.click("#hdPick");g.fill("#hdN","20");g.click("#hdGo");g.wait_for_timeout(1500);ok(top()[0]=="Bukhari 20","go to a number "+str(top()));g.click("[data-gdv=cards]");g.wait_for_selector(".hdrail",timeout=60000);ok(True,"back to cards")
    g.set_viewport_size({"width":320,"height":640});w=[]
    for v in("cards","list"):
        g.evaluate("v=>['gd-view','du-view','hd-view'].forEach(k=>localStorage.setItem(k,JSON.stringify(v)))",v)
        for a in("#namaz-pray","#namaz-pray/rakahs/1","#zakat-rules","#zakat-rules/due","#dua-s-morning","#hadith-bukhari-1"):
            go(a,1500 if "hadith" in a else 400);s=g.evaluate("document.documentElement.scrollWidth");s>320 and w.append((v,a,s))
    ok(not w,f"nothing sticks out on a 320 px phone {w}");ok(not errs,"no page errors "+str(errs[:2]));b.close()
raise SystemExit(1 if bad else 0)
