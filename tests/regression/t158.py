"""Read along in the Quran shows the tajweed colours (owner, 2026-12-28). The same words, letters and indexes as in the memory check, coloured as in
the reader, in both scripts' settings; Live stays plain and hidden; results keep the colours and lie under the letters as a paler block with a bar;
the colour setting, the mode switch and Start over all redraw. Then every āyah of the Qurʾān is cut into its words without losing a letter."""
from playwright.sync_api import sync_playwright
import glob,json,os,re
EXE=os.environ.get("CHROME_EXE") or None;U=os.environ.get("T_URL") or "http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
NC="()=>document.querySelectorAll('.hzar .hw [class^=\"t-\"]').length";NW="()=>document.querySelectorAll('.hzar .hw').length"
# letters without the stop signs, which only the reader's text carries
TX="()=>[...document.querySelectorAll('.hzar .hw')].map(e=>e.textContent.replace(/[\\u06D6-\\u06DC\\u200c]/g,''))"
COL="q=>[...document.querySelectorAll(q+' [class^=\"t-\"]')].flatMap(n=>[...n.textContent].filter(c=>c.trim()).map(c=>n.className+c+getComputedStyle(n).color)).join()"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);er=[]
    for script,scheme in (("mad","light"),("ipk","dark")):
        c=b.new_context(viewport={"width":390,"height":844},color_scheme=scheme,service_workers="block");g=c.new_page();g.on("pageerror",lambda e:er.append(str(e)[:300]))
        g.goto(U+"#home");g.evaluate("s=>{localStorage.setItem('script',JSON.stringify(s))}",script);g.goto("about:blank");g.goto(U+"#surah-2-2");g.wait_for_timeout(1800)
        mode=lambda m:(g.evaluate("m=>[...document.querySelectorAll('.mswitch [data-hm=\"'+m+'\"]')].pop().click()",m),g.wait_for_timeout(500))
        g.evaluate("setScript('mad')");g.evaluate("setView('full')");g.wait_for_timeout(500);want=g.evaluate(COL,"#fa1 .ar");g.evaluate("s=>setScript(s)",script)
        mode("live");n=g.evaluate(NW);pl=g.evaluate(TX);ok(n>50 and g.evaluate(NC)==0 and "blur" in g.evaluate("getComputedStyle(document.querySelector('#fa1 .hw')).filter"),f"{script}: Live is as before, {n} hidden words without colours")
        mode("read");ok(g.evaluate(NC)>100 and g.evaluate(NW)==n and g.evaluate(TX)==pl,f"{script}: Read along has the same words and letters, in colour ({g.evaluate(NC)})");got=g.evaluate(COL,"#fa1 .hzar")
        ok(got==want and len(got)>100,f"{script}, {scheme}: āyah 2 has the reader's colours, letter for letter")
        ok(g.evaluate("(()=>{const o=q=>+getComputedStyle(document.querySelector(q)).opacity;return o('#fa1 .hw')>=.7})()"),"words not read yet are lighter, but still readable")
        g.evaluate("hzSet(1,0,'ok');hzSet(1,1,'bad','n');hzSet(1,2,'maybe')");bar="k=>getComputedStyle(document.querySelector(`#fa1 .hw[data-w=\"${k}\"]`),'::before').boxShadow";s=[g.evaluate(bar,k) for k in (0,1,2)]
        ok(len(set(s))==3 and all("inset" in x for x in s) and g.evaluate(COL,"#fa1 .hzar")==want,"right, wrong and unsure: three different bars under the letters, which keep their colours")
        mode("live");ok(g.evaluate(NC)==0 and g.evaluate("[...document.querySelectorAll('#fa1 .hw')].slice(0,3).map(e=>e.className).join()")=="hw rev ok,hw rev bad,hw rev maybe","back to Live: plain again, the results stay")
        mode("read");g.click("#hzReset");g.wait_for_timeout(300);ok(g.evaluate(NC)>100 and not g.query_selector(".hzar .hw.rev"),"Start over: in colour, without results")
        g.evaluate("(()=>{const c=document.querySelector('#colT');c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}))})()");g.wait_for_timeout(300);ok(g.evaluate(NC)==0 and g.evaluate(NW)==n,"Tajweed colours off in the settings: Read along is plain too")
        ok(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),"nothing wider than the phone");c.close()
    n=bad=0;P=lambda t:re.sub("[\u06D6-\u06DC\u200c]","",t)
    for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../site/data/surahs/*.json")):
        d=json.load(open(f,encoding="utf8"))
        for a,sg in zip(d["texts"],d["segs"],strict=True):n+=1;bad+=[P(w) for w in a["ar"].split(" ")]!=[P(w) for w in "".join(x[0] for x in sg).split(" ")]
    ok(n==6236 and not bad,f"the whole Qurʾān: {n} āyāt, in {bad} the coloured text has other words than the checked one (those would stay plain)")
    er and print(er);ok(not er,"no page errors");b.close()
