from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# 🎯 Practise this word in Full surah and in the duʿāʾ / hadith sheet (t121 has Āyah by āyah): the words to say stay on the screen, each try replaces the
# old result, a joining word gets the “say them together” tip. The checker is a stand-in that answers __good; the words come from the page.
FAKE="""window.__good=false;window.Worker=class{postMessage(m){const s=r=>setTimeout(()=>this.onmessage({data:{type:'result',id:m.id,result:r}}),40);
  const W=(word,ok)=>({word,ok,heard:ok?'':'x',expected:ok?'':'y',notes:ok?[]:['NOTE '+(window.__n=(window.__n||0)+1)],madd:[],t:[0,.5]}),L=(ws,f)=>ws.map((w,i)=>({word:w,heard:true,t:[i*.1,i*.1+.1]}));
  const hw=a=>[...document.querySelectorAll('#fa'+(a-1)+' .hw')].map(e=>e.textContent.trim());
  if(m.type==='init')return setTimeout(()=>this.onmessage({data:{type:'ready'}}),40);
  if(m.type==='follow'){const ws=m.ayah===1?hw(1).slice(m.start):[];return s({words:L(ws),covered:ws.length})}
  if(m.type==='judgeMany'){const ws=hw(1);return s([{ayah:1,score:0,words:ws.map((w,i)=>W(w,i!==3))}])}
  if(m.type==='winCheck'){const ws=hw(1);return s({sub:[m.k,m.k],all:'zz',words:[W(ws[m.k],__good)]})}
  if(m.type==='ptfollow'){const ws=m.text.split(' ').slice(m.start);return s({words:L(ws),covered:ws.length})}
  if(m.type==='ptcheck'&&m.alts){window.__mid=m.mid;return s({all:'zz',alts:m.alts.map(t=>{const ws=t.split(' ');return{heard:'xxxxx',expected:ws.length===1?'xxxxx':'x'.repeat(60),words:ws.map(w=>W(w,__good))}})})}
  if(m.type==='ptcheck')return s({all:'zz',words:m.text.split(' ').map((w,i)=>W(w,i!==1))});
  s({})}addEventListener(){}terminate(){}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream"]); errs=[]
    def page(h):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block",permissions=["microphone"]); c.route(lambda u:not u.startswith(U),lambda r:r.abort()); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.add_init_script(FAKE); g.goto(U+h); g.wait_for_timeout(1500); return g
    def tries(g,name,btn,box,st,phrase,tip):
        T=lambda s:g.inner_text(s); say=lambda:g.evaluate("s=>{const e=document.querySelector(s);return e&&e.textContent.trim().replace(/\\s+/g,' ')}",st+" .drsay")
        def one(good): g.evaluate("v=>{__good=v}",good); g.click(btn); g.wait_for_timeout(1800); g.click(btn); g.wait_for_selector(st+" .merow"); g.wait_for_timeout(150)
        first=T(box); ok("NOTE" in first and "Expected sounds" in first,name+": the first result shows the mistake"); n0=g.evaluate("__n")
        one(False); t=T(box); ok("not right yet" in t and t.count("NOTE")==1 and f"NOTE {n0}" not in t.split("\n") and not g.query_selector(box+" .hzold"),name+": a wrong try replaces the first result"); ok(say()==phrase,name+": the words to say stay on the screen"); ok(("Say them together" in t)==tip,name+(": a joining word gets the tip to say both together" if tip else ": no joining tip for this word"))
        one(True); t=T(box); ok("✓ correct" in t and "NOTE" not in t and "Expected" not in t and "together" not in t,name+": after ✓ correct no old mistake is left"); ok(say()==phrase,name+": …and the words are still there")
    g=page("#surah-1-1"); g.click("#vt [data-v=full]"); g.wait_for_timeout(400); g.click("#hifzB"); g.wait_for_timeout(400); g.click("#hzMic"); g.wait_for_timeout(3500); g.click("#hzMic"); g.wait_for_selector("#fa0 .hw.bad, #fa0 .hw[data-w='3']"); g.wait_for_timeout(1500)
    ph=g.evaluate("[...document.querySelectorAll('#fa0 .hw')].slice(2,4).map(e=>e.textContent.trim()).join(' ')"); g.evaluate("document.querySelector(\"#fa0 .hw[data-w='3']\").click()"); g.wait_for_selector("#fa0 [data-hzd]")
    tries(g,"Full surah","#fa0 [data-hzd]","#fa0 .hzdet","#fa0 .hzdrill",ph,True); ok("✓ correct (practised)" in g.inner_text("#fa0 .hzst"),"Full surah: the word is marked right"); g.context.close()
    g=page("#dua-s-after/after1"); g.evaluate("document.querySelectorAll('.rail details').forEach(d=>d.open=true)"); g.evaluate("[...document.querySelectorAll('[data-ptpractice]')].find(x=>x.offsetParent).click()"); g.wait_for_timeout(500); g.click("#ptMic"); g.wait_for_selector("[data-ptd]",timeout=20000); g.wait_for_timeout(300)
    ph=g.evaluate("[...document.querySelectorAll('#ptText .pw')].slice(0,3).map(e=>e.textContent.trim()).join(' ')"); tries(g,"Duʿāʾ sheet","[data-ptd]","#ptDet","#ptDr",ph,g.evaluate("/^[\\u0671\\u0627]/.test(document.querySelector('#ptText .pw[data-i=\"1\"]').textContent.trim())"))
    ok(g.evaluate("JSON.stringify(__mid)")=="[false,true]","Duʿāʾ sheet: the checker is told which tries start inside the text (this duʿāʾ has two words: both, or the second alone)"); ok(not errs,"no page errors "+str(errs[:2])); b.close()
