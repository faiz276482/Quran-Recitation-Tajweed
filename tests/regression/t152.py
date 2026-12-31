"""NEW / UPDATED (owner, 2026-12-27): an older section that got something says UPDATED until opened, the new thing inside says NEW until that is opened; a new visitor sees neither."""
from playwright.sync_api import sync_playwright
import os,re
EXE=os.environ.get("CHROME_EXE") or None;U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","src/js/home/releases.js"),encoding="utf8").read()
UP=re.findall(r'\{v:"([\d.]+)"[^\n]*?up:\{(.*?)\},i:',src)
def since(v):  # what the releases after v name: {older section: UPDATED}, {section: [new pages in it]}; worked out from the list, so a new release never breaks this test
    k=lambda x:[int(n) for n in x.split(".")];S={}
    for w,u in UP:
        if k(w)>k(v):
            for a,l in re.findall(r'"(#[^"]+)":\[(.*?)\]',u):S.setdefault(a,[]).extend(re.findall(r'"(#[^"]+)"',l))
    return dict.fromkeys(S,"UPDATED"),S
T="()=>Object.fromEntries([...document.querySelectorAll('[data-nw]')].filter(e=>e.checkVisibility()).map(e=>[e.getAttribute('href'),e.dataset.nw]))"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);errs=[]
    def page(ls=None,cs="light"):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block",color_scheme=cs);g=c.new_page();g.on("pageerror",lambda e:errs.append(str(e)))
        if ls is not None:g.add_init_script("if(!sessionStorage.s){sessionStorage.s=1;const o=%s;for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]))}"%__import__("json").dumps(ls))
        g.goto(U+"#home");g.wait_for_timeout(1500);return g
    go=lambda g,h:(g.evaluate("h=>{location.hash=h}",h),g.wait_for_timeout(900))
    g=page();ok(g.evaluate(T)=={},"a new visitor sees no tag");go(g,"#dua-s-guides");ok(g.evaluate(T)=={},"…nor inside")
    g=page({"rel-seen":"15.0.0","bookmarks":[]});t=g.evaluate(T);ok(t==since("15.0.0")[0] and t.get("#dua-s-guides")=="UPDATED",f"came from 15.0.0: the older sections that got something say UPDATED {t}");g.locator('a.mt[href="#dua-s-guides"]').scroll_into_view_if_needed();g.screenshot(path="/tmp/n1.png")
    go(g,"#dua-s-guides");t=g.evaluate(T);N=since("15.0.0")[1]["#dua-s-guides"];ok(t==dict.fromkeys(N,"NEW") and "#dua-s-iman" in N,f"inside: only the new guides say NEW {t}");g.screenshot(path="/tmp/n2.png")
    go(g,"#dua-s-iman/angels");go(g,"#dua-s-guides");t=g.evaluate(T);ok("#dua-s-iman" not in t and len(t)==len(N)-1,"a guide that was opened has lost its tag, the others keep theirs")
    go(g,"#home");t=g.evaluate(T);ok(t=={k:v for k,v in since("15.0.0")[0].items() if k!="#dua-s-guides"},f"the opened section too {t}");go(g,"#surah-112");g.reload();g.wait_for_timeout(1200);go(g,"#home");ok("#quran" not in g.evaluate(T),"reading a sūrah counts as opening Quran; remembered after a reload")
    g=page({"rel-seen":"14.0.0","bookmarks":[]},"dark");go(g,"#dua-s-guides");t=g.evaluate(T);ok(t==dict.fromkeys(since("14.0.0")[1]["#dua-s-guides"],"NEW") and len(t)>=9,"who skipped a release sees the news of both");g.screenshot(path="/tmp/n3.png")
    A=[a for _,u in UP for a in re.findall(r'"(#[^"]+)"',u)];g=page();bad=[]
    for a in A:
        go(g,a)
        if g.evaluate("location.hash")!=a or len(g.evaluate("document.body.innerText"))<200:bad.append(a)
    ok(len(A)>=9 and not bad,f"every address named in a release opens ({len(A)}) {bad}")
    ok(not errs,"no page errors "+str(errs[:2]))
