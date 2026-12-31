"""📜 Tafsīr: Aḥsan al-Bayān first (own data, Urdu), then al-Mukhtaṣar / as-Saʿdī, Ibn Kathīr; the data has one entry per āyah, on the right āyah, without stray font codes."""
import os,json,re
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../static/data/"); D={s:json.load(open(R+f"tafsir-ahsan/{s}.json",encoding="utf8")) for s in range(1,115)}
N=[len(json.load(open(R+f"../../site/data/surahs/{s}.json",encoding="utf8"))["texts"]) for s in range(1,115)]
ok([len(D[s]) for s in D]==N and sum(N)==6236,"one entry for each of the 6,236 āyāt"); a=[(s,i,t) for s in D for i,t in enumerate(D[s],1) if t]; ok(len(a)>4600,f"{len(a)} āyāt have a note")
bad=[(s,i) for s,i,t in a if re.search(r"[\u069a\u06ae\u068f\u069b\u06b0\u0694\u0690\u0693\u06d1\u06bc\u06b2\u06ac\u06c6\u0600\u0601\u06dd\u06d7\u06ed<>&]",t)]; ok(not bad,f"no stray font codes or HTML {bad[:5]}")
num=[(s,i,int(m[1])) for s,i,t in a if (m:=re.match(r"\s*(\d+)\s*[-۔]",t))]; wrong=[x for x in num if x[1]!=x[2]]; ok(len(num)>3500 and len(wrong)<=3,f"the notes carry the number of their own āyah: {len(num)-len(wrong)} of {len(num)}; not: {wrong[:12]}")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    def ctx(lang):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); c.route(lambda u:not u.startswith(U),lambda r:r.fulfill(status=200,content_type="application/json",headers={"access-control-allow-origin":"*"},body=json.dumps({"text":"OTHER "+r.request.url})) if "tafsir_api" in r.request.url else r.abort())
        c.add_init_script(f"localStorage.setItem('lang',JSON.stringify('{lang}'))"); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); return g
    def op(g,h,i): g.goto(U+h); g.wait_for_selector("#card .tfs",state="attached"); g.wait_for_timeout(700); g.evaluate(f"tfSheet({i})"); g.wait_for_timeout(500); return g.inner_text("#csSheet .tfo")
    g=ctx("ur"); t=op(g,"#surah-2-255",254); tabs=g.locator("[data-csg=tfk] button").all_inner_texts(); ok(tabs==["Aḥsan al-Bayān","as-Saʿdī","Ibn Kathīr","Why revealed"],"order: "+str(tabs))
    ok("Salahuddin Yusuf" in t and D[2][254][:60] in t and g.locator("#csSheet .tfur").count()>=2 and not g.query_selector("[data-csg=tfl]"),"opens on Aḥsan al-Bayān, the note of 2:255, no language choice"); g.screenshot(path="/tmp/tf-ahsan.png")
    g.click("[data-csg=tfk] [data-v=ik]"); g.wait_for_timeout(300); ok("OTHER" in g.inner_text(".tfo") and "kitabosunnat.com" in g.get_attribute(".tfo a[href*=kitabosunnat]","href") and "ʿAlī Zaʾī" in g.inner_text(".tfo"),"Urdu Ibn Kathīr links to the reviewed edition")
    g.context.close(); g=ctx("ur"); t=op(g,"#surah-112-1",0); ok("no note on this āyah" in t and g.is_visible(".tfnext"),"112:1 has no note: said"); g.click(".tfnext"); g.wait_for_timeout(300); ok("as-saadi" in g.inner_text(".tfo"),"and the second tafsīr is one tap away"); g.context.close()
    g=ctx("en"); t=op(g,"#surah-2-255",254); ok("Al-Mukhtaṣar" in t and "OTHER" in t and g.get_attribute("[data-csg=tfk] [data-v=ahsan]","aria-pressed")=="false","reading in English: al-Mukhtaṣar opens, Aḥsan al-Bayān stands first"); g.click("[data-csg=tfk] [data-v=ahsan]"); g.wait_for_timeout(300); ok(D[2][254][:60] in g.inner_text(".tfo"),"and opens with a tap"); g.context.close()
    ok(not errs,"no page errors "+str(errs[:3]))
