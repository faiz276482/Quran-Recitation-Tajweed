"""🎓 What the scholars say: Google searches kept to Salafi / Ahl-e-Hadith sites (hadith card, and both meaning searches use the same sheet)."""
import os,urllib.parse as P
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
q=lambda u:P.parse_qs(P.urlparse(u).query)["q"][0]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]; c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); c.route(lambda u:not u.startswith(U),lambda r:r.abort()); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.goto(U+"#hadith"); g.wait_for_timeout(600)
    u=q(g.evaluate("schURL('missed (prayers) for \"years\"')")); ok(u.startswith("missed prayers for years (site:") and "site:islamqa.info" in u and "site:urdufatwa.com" in u and "islamqa.org" not in u,"all sites: "+u)
    ok(len(q(g.evaluate("schURL('w '.repeat(60))")).split())<=32,"never more than Google's 32 words")
    e,ur,ar=[q(g.evaluate("l=>schURL('x',l)",l)) for l in ("en","ur","ar")]; ok(e=="x site:islamqa.info" and "urdufatwa" in ur and "binbaz" not in ur and "binbaz" in ar and "urdufatwa" not in ar,"each language its own sites")
    ok(g.evaluate("""schWords('Narrated Anas: The Prophet said, "If anyone forgets a prayer he should pray that prayer when he remembers it."')""").startswith("If anyone forgets a prayer"),"starts at the hadith's words, not its chain")
    # a real card, built by the app's own function
    g.evaluate("""()=>{const d=document.createElement('div');d.id='tcard';d.innerHTML=hCard('bukhari',{hadithnumber:597,arabicnumber:597,text:TT,grades:[],reference:{book:9,hadith:72}},{en:{text:'Narrated Anas: The Prophet (ﷺ) said, "If anyone forgets a prayer he should pray that prayer when he remembers it."'}});document.body.prepend(d)}""".replace("TT","AY_TEST")) if False else g.evaluate("""()=>{const d=document.createElement('div');d.id='tcard';d.innerHTML=hCard('bukhari',{hadithnumber:597,arabicnumber:597,text:'',grades:[],reference:{book:9,hadith:72}},{en:{text:'Narrated Anas: The Prophet (ﷺ) said, "If anyone forgets a prayer he should pray that prayer when he remembers it."'}});document.body.prepend(d)}""")
    g.click("#tcard [data-sch]"); L=[q(a.get_attribute("href")) for a in g.query_selector_all("#csSheet a.mfso")]; ok(len(L)==1 and L[0].startswith("If anyone forgets a prayer") and L[0].endswith("site:islamqa.info"),"card: only the languages it has: "+str(L)); ok("ask a scholar" in g.inner_text("#csSheet"),"the caution"); g.screenshot(path="/tmp/sch1.png"); g.click("#csSheet .csdone")
    g.evaluate("schOpen({any:'missed fasts <b>'})"); ok("missed fasts <b>" in g.inner_text("#csSheet") and "Ibn Bāz" in g.inner_text("#csSheet"),"typed words, shown as text"); g.screenshot(path="/tmp/sch2.png")
    ok(not errs,f"no page errors {errs[:2]}")
