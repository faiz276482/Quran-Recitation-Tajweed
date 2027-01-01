# 🖼️ Share: a picture and the text, for everything (owner, 2026-12-27)
import os,base64,io
from playwright.sync_api import sync_playwright
U="http://localhost:8099/";EXE=os.environ.get("CHROME_EXE") or None;bad=0
def ok(c,t):
    global bad;bad+=not c;print("PASS" if c else "FAIL",t)
INIT="""window.__sh=null;window.__can=true;navigator.canShare=()=>window.__can;navigator.share=async d=>{window.__sh={title:d.title,text:d.text,url:d.url,n:(d.files||[]).length,type:d.files&&d.files[0].type,size:d.files&&d.files[0].size}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);c=b.new_context(viewport={"width":390,"height":844},service_workers="block");g=c.new_page();errs=[];g.on("pageerror",lambda e:errs.append(str(e)));g.add_init_script(INIT)
    def go(h,w=1200):g.goto("about:blank");g.goto(U+h);g.wait_for_timeout(w)
    def pic(js):
        g.evaluate("window.__sh=null");g.evaluate(js);g.wait_for_selector("#csSheet .shpic img",timeout=20000);g.wait_for_timeout(100)
        return g.evaluate("(async()=>{const i=document.querySelector('.shpic img');await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height-130).data;let n=0,k={};for(let j=0;j<d.length;j+=4){if(d[j]<90&&d[j+1]<90&&d[j+2]<90)n++;const h=[d[j],d[j+1],d[j+2]].join();k[h]=(k[h]||0)+1}return{w:c.width,h:c.height,dark:n,blue:k['74,120,240']||0,green:k['22,151,119']||0}})()")
    def send():g.click("#csSheet [data-shgo]");g.wait_for_function("window.__sh");return g.evaluate("window.__sh")
    # an āyah
    go("#surah-112-1");r=pic("document.querySelector('#shareB').click()");s=send()
    ok(r["w"]==1080 and r["h"]>=1080 and r["dark"]>3000,f"āyah: a real picture {r}");ok(s["n"]==1 and s["type"]=="image/png" and "﴿١﴾" in s["text"] and "Say" in s["text"] and s["text"].endswith("#surah-112-1") and g.locator("#csSheet").count()==0,"picture, the whole text and the link go out, the sheet closes")
    go("#surah-2-5");r2=pic("document.querySelector('#shareB').click()");g.evaluate("localStorage.setItem('colours','false')");go("#surah-2-5");r3=pic("document.querySelector('#shareB').click()");ok(r2["blue"]+r2["green"]>300 and r3["blue"]+r3["green"]<50,f"tajweed colours as chosen {r2['blue']+r2['green']} / {r3['blue']+r3['green']}");g.evaluate("localStorage.removeItem('colours')")
    # long: never cut, short words under the picture
    go("#surah-2-282");r=pic("document.querySelector('#shareB').click()");s=send();ok(s["n"]==2 and len(s["text"])<=1024 and "Al-Baqarah 2:282" in s["text"] and "#surah-2-282" in s["text"],f"the longest āyah: whole on one picture, its meaning on the next, {len(s['text'])} letters under it")
    pic("document.querySelector('#shareB').click()");A=g.locator("[data-shgo]").bounding_box();B=g.locator("[data-shc=x]").bounding_box();ok(abs(A["y"]-B["y"])<2 and A["height"]>=44 and B["y"]+B["height"]<844,"both buttons beside each other, in sight: Picture and text, Only the text");g.click("[data-shc=x]");g.wait_for_function("window.__sh");s=g.evaluate("window.__sh");ok(s["n"]==0 and len(s["text"])>1500 and s["url"].endswith("#surah-2-282"),"only the text: all of it")
    # a duʿāʾ of several āyāt sends all of them (was: only the first)
    go("#dua-s-emoweak/q:qd_musa_sadr");pic("document.querySelector('[data-dshare=\"q:qd_musa_sadr\"]').click()");s=send();ok(all(x in s["text"] for x in("﴿٢٥﴾","﴿٢٦﴾","﴿٢٧﴾","﴿٢٨﴾")),"20:25–28: all four āyāt")
    go("#dua-s-morning/me_sayyid");pic("document.querySelector('[data-dshare=me_sayyid]').click()");s=send();ok(s["n"]==1 and "#dua-me_sayyid" in s["text"],"a duʿāʾ")
    UD="document.querySelector(\"[data-nk=me_sayyid] .nzur\").textContent.slice(0,30)"
    ok(g.evaluate(UD) in s["text"] and "O Allah" in s["text"],"its Urdu stands beside the English")
    pic("document.querySelector('[data-dshare=me_sayyid]').click()");h=g.evaluate("document.querySelector('.shpic img').naturalHeight");g.click("[data-shk=en]");g.click("[data-shk=ar]");g.wait_for_timeout(300);g.wait_for_selector("#csSheet .shpic:not(.shwait) img");h2=g.evaluate("document.querySelector('.shpic img').naturalHeight");s=send();ok(h2<h and g.evaluate(UD) in s["text"] and "O Allah" not in s["text"] and "al-Bukhārī 6306" in s["text"],"only Urdu, when the others are switched off; the reference stays")
    go("#dua-s-emoweak/q:qd_musa_sadr");pic("document.querySelector('[data-dshare=\"q:qd_musa_sadr\"]').click()");s=send();ok("Urdu: " in s["text"] and "پروردگار" in s["text"],"a Quran duʿāʾ: its Urdu, with the translator's name")
    # sūrah, Muṣḥaf page, the app, and any plain text
    go("#surah-36");r=pic("document.querySelector('[data-ab=share]').click()");s=send();ok("83 āyāt" in s["text"] and r["dark"]>1500,"a sūrah")
    go("#page-50",3500);r=pic("document.querySelector('#musSh').click()");s=send();ok(r["h"]>1300 and r["dark"]>20000 and "#page-50" in s["text"],f"a Muṣḥaf page: its āyāt are on the picture {r}");g.evaluate("localStorage.setItem('view','\"ayah\"')")
    go("#dua-s-pillars");pic("document.querySelector('[data-gdshare=pillars]').click()");s=send();ok(s["n"]==1 and "#dua-s-pillars" in s["text"] and "Pillars of Islam" in s["text"],"a guide: its link and a picture of its page")
    go("#home");pic("document.querySelector('#shareApp').click()");s=send();ok(s["n"]==1 and "Free, no ads" in s["text"],"the app")
    # hadith: switches change the picture, a doubt always stays
    go("#hadith-nasai-99",500);g.wait_for_selector("article.hd.now",timeout=60000);g.wait_for_timeout(1500);r=pic("document.querySelector('article.hd.now [data-hshare]').click()")
    ok(g.evaluate("document.querySelector('[data-shgo]').compareDocumentPosition(document.querySelector('[data-shk]'))&4")==4,"Share stands above the switches")
    for k in("ur","en","gr"):g.click(f"[data-shk={k}]")
    g.wait_for_timeout(300);g.wait_for_selector("#csSheet .shpic:not(.shwait) img");h2=g.evaluate("document.querySelector('.shpic img').naturalHeight");s=send();ok(h2<r["h"] and "Abdullah" not in s["text"] and "Shadh" in s["text"] and "sunnah.com" in s["text"],f"switched off: {r['h']} → {h2}, the weak grade stays")
    # a long hadith: several pictures, no word lost (owner, 2026-12-27: the picture of Bukhari 3 was empty)
    g.add_init_script("window.__pg=[];const xs=XMLSerializer.prototype.serializeToString;XMLSerializer.prototype.serializeToString=function(e){if(e.matches&&e.matches('.pic'))window.__pg.push([...e.querySelectorAll('.a,.e,.u,.n')].map(x=>[x.className,x.textContent]));return xs.call(this,e)}")
    go("#hadith-bukhari-3",500);g.wait_for_selector("article.hd.now",timeout=60000);g.wait_for_timeout(1500);full=g.evaluate("(()=>{const c=document.querySelector('article.hd.now');return {a:c.querySelector('.hdar').textContent,e:c.querySelector('.hdtr[data-tl=en]').textContent,u:c.querySelector('.hdtr[data-tl=ur]').textContent}})()")
    g.evaluate("window.__pg=[]");pic("document.querySelector('article.hd.now [data-hshare]').click()");P=g.evaluate("window.__pg");n=g.locator(".shmany img").count();P=P[:n];J=lambda k:"".join("".join(t for c,t in x if c==k) for x in P).split();s=send()
    ok(1<n<=10 and len(P)==n==s["n"],f"Bukhari 3: {n} pictures, all of them are shared");ok(all(J(k)==full[k].split() for k in "aeu"),"every word of the Arabic, English and Urdu is on them, in order");ok(any(c=="n" for c,_ in P[0]),"the grading stands on the first")
    # switches: every choice is ready ahead, nothing loads, nothing moves, and closing gives all of it back (owner, 2027-01-01)
    g.add_init_script("window.__u=new Set;const mk=URL.createObjectURL,rv=URL.revokeObjectURL;URL.createObjectURL=b=>{const u=mk.call(URL,b);if(b.type==='image/png')__u.add(u);return u};URL.revokeObjectURL=u=>{__u.delete(u);rv.call(URL,u)}")
    go("#dua-s-morning/me_sayyid");pic("document.querySelector('[data-dshare=me_sayyid]').click()");g.wait_for_function("__u.size===8",timeout=60000);ok(True,"all 8 choices of the three switches are made ahead")
    g.evaluate("""()=>{window.__bad=[];const box=document.querySelector('#shPic'),go=document.querySelector('[data-shgo]'),y0=document.querySelector('[data-shk=ur]').getBoundingClientRect().top;window.__t=setInterval(()=>{const y=document.querySelector('[data-shk=ur]').getBoundingClientRect().top;if(!box.querySelector('img')||box.classList.contains('shwait'))__bad.push('no picture');if(go.disabled)__bad.push('button');if(Math.abs(y-y0)>1)__bad.push('moved '+(y-y0))},4)}""")
    H=set()
    for k in("en","ar","ur","en","ar","ur","en","en"):
        g.evaluate(f"document.querySelector('[data-shk={k}]').click()");g.wait_for_timeout(220);H.add(g.evaluate("document.querySelector('.shpic img').src"))
    ok(g.evaluate("(clearInterval(__t),__bad.slice(0,3))")==[] and len(H)>=6,f"switching: {len(H)} different pictures, never a loading sign, the switches stay in place {g.evaluate('__bad.slice(0,3)')}")
    g.evaluate("document.querySelector('#csSheet [data-csx]').click()");g.wait_for_timeout(200);ok(g.evaluate("__u.size")==0,"closed: every picture is let go")
    g.evaluate("document.querySelector('[data-dshare=me_sayyid]').click()");g.wait_for_selector(".shpic img");g.keyboard.press("Escape");g.wait_for_timeout(2500);ok(g.evaluate("__u.size")==0,"closed while the others are still being made: nothing stays behind")
    # no picture possible → the text still goes
    go("#surah-112-1");g.evaluate("(()=>{HTMLCanvasElement.prototype.toBlob=function(f){f(null)}})()");g.evaluate("document.querySelector('#shareB').click()");g.wait_for_selector("text=The picture could not be made");s=send();ok(s["n"]==0 and "﴿١﴾" in s["text"],"no picture on this phone: the text goes")
    go("#surah-112-1");g.evaluate("window.__can=false");pic("document.querySelector('#shareB').click()");ok(not g.is_visible("[data-shc=x]"),"…and one button is enough there");s=send();ok(s["n"]==0 and s["url"].endswith("112-1"),"a phone that cannot share files: the text goes, the picture can be saved")
    # a browser without a share menu
    q=b.new_context(viewport={"width":390,"height":844},service_workers="block",accept_downloads=True).new_page();q.add_init_script("Object.defineProperty(navigator,'share',{value:undefined})");q.goto(U+"#surah-112-1");q.wait_for_timeout(1200);q.evaluate("document.querySelector('#shareB').click()");q.wait_for_selector(".shpic img")
    ok(q.locator("#shWeb a[href^='https://wa.me/']").count()==1 and q.locator("[data-shgo]").count()==0,"no share menu: links instead "+str(q.evaluate("[!!navigator.share,document.querySelectorAll('[data-shgo]').length,document.querySelectorAll('#shWeb a').length]")))
    with q.expect_download() as d:q.click("[data-shc=p]")
    ok(d.value.suggested_filename.endswith(".png"),"save the picture")
    ok(not errs,"no page errors "+str(errs[:2]));b.close()
raise SystemExit(1 if bad else 0)
