"""📥 Hadith for offline (owner, 2027-01-01: the card said “about 115 MB” whatever was saved): the size fits the app's own files, a phone that saved the hadith
before new books came sees only what is left, and “✓ saved” when all is there. The saved files are faked: nothing is downloaded from hadith-api."""
import glob,os,sys
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else "http://localhost:8099"; D=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","site","data"); P=F=0
def ok(c,m):
    global P,F
    P+=bool(c);F+=not c;print("PASS" if c else "FAIL",m)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch();x=b.new_context(viewport={"width":390,"height":844},service_workers="block")
    x.add_init_script("const mm=window.matchMedia.bind(window);window.matchMedia=q=>q.includes('display-mode: standalone')?{matches:true,media:q,addEventListener(){},removeEventListener(){}}:mm(q);")
    g=x.new_page();g.on("pageerror",lambda e:errs.append(str(e)));g.goto(B+"/#home");g.wait_for_selector("#offl:not(.hide)",timeout=60000)
    head=lambda:g.evaluate("offTest.draw().then(()=>[document.getElementById('offHS').textContent,document.getElementById('offH').textContent,document.getElementById('offH').disabled])")
    mb=g.evaluate("offTest.ur(true),Object.fromEntries(offTest.patch().map(u=>[u,offTest.mb(u)]))");real={u:os.path.getsize(D+u[5:])/1048576 for u in mb}
    bad=[(u,round(real[u],2),v) for u,v in mb.items() if abs(real[u]-v)>max(.3,.08*real[u])];ok(not bad,f"the sizes in OFF_MB fit the app's own files {bad}")
    ok(abs(sum(real.values())-sum(mb.values()))<1.5,f"…also together ({sum(real.values()):.1f} MB, card {sum(mb.values()):.1f} MB)")
    h=head();ok("about 127 MB" in h[0] and "about 127 MB" in h[1],f"nothing saved: the whole size {h[:2]}")
    FILL="""async no=>{const h=await caches.open('hadith-v1'),d=await caches.open('data-v1');for(const u of offTest.urls())await h.put(u,new Response('{}'));for(const u of offTest.patch())if(!no||!u.includes(no))await d.put(u,new Response('{}'))}"""
    g.evaluate(FILL,"hadith-lib");h=head();ok("about 24 MB left to save" in h[0] and "about 24 MB" in h[1] and "127" not in "".join(h[:2]) and not h[2],f"saved before the new books came: only what is left {h[:2]}")
    g.evaluate(FILL,None);h=head();ok("✓ saved" in h[0] and h[1]=="✓ Hadith saved" and h[2] and "left" not in h[0],f"all saved: says so {h[:2]}")
    b.close()
print("pageerrors",errs);print(f"pass {P} fail {F}");sys.exit(1 if F or errs else 0)
