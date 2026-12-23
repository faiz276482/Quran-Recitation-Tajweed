/* ✨ Smart hadith search — find a hadith by its meaning. The multilingual-e5-small model (MIT; downloaded once from Hugging Face,
   then kept on the phone) runs in a worker (js-hsearch) and ranks hadith NUMBERS against the index /data/hadith-emb/<HSS_V>/
   (scripts/make_hadith_emb.py: built from the text the app shows, with its corrections; AI translations are never indexed).
   It writes no text: every result opens as the normal hadith card, with its gradings and notes. Set HSS_V after each rebuild. */
const HSS_V="20261221b",HSS_IXMB=49,HSS_MODMB=135,HSS_KWMMB=7;
const HSS={w:null,idx:null,q:0,cb:{},res:null,shown:0,text:"",only:"",busy:false,tok:0,got:0,ru:null,ruOff:false,ruT:0,strict:store.get("hss-strict")===true,books:store.get("hss-books")===true,kwm:null,histOpen:false};
/* the Urdu word list for Roman Urdu, fetched the first time Roman Urdu is typed (small; kept for offline like the index) */
function hssRu(){if(!HSS.ru)HSS.ru=fetch(`/data/hadith-emb/${HSS_V}/ur-words.txt`).then(r=>{if(!r.ok)throw 0;return r.text()}).then(ruIndex).catch(e=>{HSS.ru=null;return null});return HSS.ru}
/* the text actually searched: Roman Urdu becomes Urdu script unless the user turned that off */
async function hssQuery(q){if(HSS.ruOff||!ruIsRoman(q))return {q,ur:null};const idx=await hssRu();if(!idx)return {q,ur:null};const u=ruConvert(q,idx);return u===q?{q,ur:null}:{q:u,ur:u}}
async function hssRuShow(){const e=$("hssRu"),q=($("hssQ")||{value:""}).value.trim();if(!e)return;
  if(!q||!ruIsRoman(q)){e.innerHTML="";return}
  if(HSS.ruOff){e.innerHTML=`🔤 Searching your words as typed · <a href="#" id="hssRuOn">turn Roman Urdu into Urdu</a>`;return}
  const t=++HSS.ruT,{ur}=await hssQuery(q);if(t!==HSS.ruT)return;
  e.innerHTML=ur?`🔤 Searching in Urdu:<span dir="rtl" lang="ur" class="hssru">${escH(ur)}</span><a href="#" id="hssRuOff">search my words as typed</a>`:""}
function hssWorker(){if(HSS.w)return HSS.w;
  const w=new Worker(URL.createObjectURL(new Blob([$("js-hsearch").textContent],{type:"text/javascript"})));
  w.onmessage=({data:m})=>{if(m.type==="progress"){HSS.mdl=m.got<m.total;if(m.total)dlShow("smart search model",{got:m.got,total:m.total,cached:!m.net});if(!HSS.mdl&&!HSS.ixl)dlHide();if(m.net)hssSt(`Downloading the search model (once)… ${Math.round(m.got/1e6)} of ${Math.round(m.total/1e6)} MB`,"Only the first time. Stopping now means it starts again from the beginning next time.")}
    else if(m.type==="stage")hssSt(m.text,"Runs on your phone — nothing is uploaded.");
    else if(m.id&&HSS.cb[m.id]){if(!HSS.ixl)dlHide();const f=HSS.cb[m.id];delete HSS.cb[m.id];f(m)}
    else if(m.type==="error")hssSt("Smart search failed: "+m.text)};
  w.onerror=e=>{dlHide();hssSt("Smart search could not start on this browser.");Object.values(HSS.cb).forEach(f=>f({type:"error",text:"worker error"}));HSS.cb={};HSS.w=null;HSS.idx=null};
  return HSS.w=w}
function hssAsk(msg,tr){return new Promise(res=>{const id=++HSS.q;HSS.cb[id]=res;hssWorker().postMessage({...msg,id},tr||[])})}
function hssSt(t,sub){const e=$("hssSt");if(e)e.textContent=t;const se=document.querySelector("[data-stg='hss'] .stmsg");if(se&&ST.dl.hss)se.textContent=t;if(HSS.jov)jovText(t,sub);if(typeof QSS!=="undefined"&&QSS.busy){const q=$("qssSt");if(q)q.textContent=t;if(QSS.jov&&!HSS.jov)jovText(t,sub)}} // also on the full-screen card while it shows
/* ■ Stop searching: ends the worker (model download, loading, searching) and any index download; nothing half-done is kept */
/* the index files with a progress count, so the same download bar as the checker's can show it (only when it is slow, i.e. really downloading) */
async function hssRead(r,f){if(!r.body||!r.body.getReader)return r.arrayBuffer();const rd=r.body.getReader(),parts=[];let got=0;
  for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;HSS.ixg[f]=got;
    if(performance.now()-HSS.ixt>500){const g=Object.values(HSS.ixg).reduce((a,x)=>a+x,0);dlShow("smart search index",{got:g,total:Math.max(g,HSS_IXMB*1048576)})}}
  const out=new Uint8Array(got);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out.buffer}
function hssStop(){if(!HSS.busy)return;dlHide();HSS.stopped=true;HSS.tok++;try{HSS.ac&&HSS.ac.abort()}catch(e){}
  if(HSS.w){HSS.w.terminate();HSS.w=null}HSS.idx=null;HSS.kwm=null;const cb=HSS.cb;HSS.cb={};Object.values(cb).forEach(f=>f({type:"error",text:"stopped"}));
  HSS.jov=false;jovHide();HSS.busy=false;const g=$("hssGo");if(g)g.disabled=false;hssSt("Stopped. Tap Search to try again.")}
/* “Ignore narrator names”: the matn-only keyword index (kwm.*, same versioned folder), fetched the first time the option is used */
function hssKwm(){if(!HSS.kwm)HSS.kwm=(async()=>{hssSt("Loading the narrator-free word list…",`Once only: about ${HSS_KWMMB} MB.`);
    const base=`/data/hadith-emb/${HSS_V}/`,g=async f=>{const r=await fetch(base+f);if(!r.ok)throw new Error("index file "+f+" ("+r.status+")");return r.arrayBuffer()};
    const [kwt,kwb]=await Promise.all([g("kwm.txt"),g("kwm.bin")]);const m=await hssAsk({type:"kwm",kwt,kwb},[kwt,kwb]);if(m.type==="error")throw new Error(m.text)})().catch(e=>{HSS.kwm=null;throw e});
  return HSS.kwm}
/* the index: ids.json + one int8 file per language, all from ONE versioned folder, so a phone never mixes two builds */
function hssIndex(){if(HSS.idx&&HSS.wk&&HSS.wk!==HSS.w)HSS.idx=null;if(!HSS.idx){HSS.wk=null;HSS.idx=(async()=>{const ac=HSS.ac=new AbortController(),base=`/data/hadith-emb/${HSS_V}/`,get=async(f,bin)=>{const r=await fetch(base+f,{signal:ac.signal});if(!r.ok)throw new Error("index file "+f+" ("+r.status+")");const b=await hssRead(r,f);return bin?b:JSON.parse(new TextDecoder().decode(b))};
    hssSt("Loading the search index…",`Runs on your phone. The first time it downloads about ${HSS_IXMB} MB.`);
    HSS.kwm=null;HSS.ixg={};HSS.ixl=true;HSS.ixt=performance.now();let ixr;try{ixr=await Promise.all([get("ids.json"),get("ar.bin",1),get("en.bin",1),get("ur.bin",1),get("len.bin",1),get("kw.txt",1),get("kw.bin",1),get("links.json"),get("same.bin",1),get("chain.bin",1),get("sahih.json")])}finally{HSS.ixl=false;if(!HSS.mdl)dlHide()}const [ids,ar,en,ur,len,kwt,kwb,links,same,chain,sahih]=ixr;
    const n=Object.values(ids).reduce((a,x)=>a+x.length,0),m=await hssAsk({type:"index",ids,n,len,kwt,kwb,links,same,chain,sahih,bins:{ar,en,ur}},[ar,en,ur,len,kwt,kwb,same,chain]);HSS.wk=HSS.w; // the worker that holds this index
    if(m.type==="error")throw new Error(m.text);
    try{const c=await caches.open("data-v1");for(const k of await c.keys()){const p=new URL(k.url).pathname;if(p.startsWith("/data/hadith-emb/")&&!p.startsWith(base))c.delete(k)}}catch(e){} // drop an older index
  })().catch(e=>{HSS.idx=null;throw e})}return HSS.idx}
const hssNote=()=>`Describe the hadith in your own words (English, Urdu or Arabic) and the app lists the hadith whose meaning is closest. It runs on this phone: the first search downloads the search model (about ${HSS_MODMB} MB, from Hugging Face) and the index (about ${HSS_IXMB} MB) once; after that it also works offline. It finds hadith by meaning only, so it can miss one or rank it low: always read the hadith and its grading.`;
/* ✨ smart search has its own page (#hadith-search); the library page links to it (hssLinkHTML) */
const hssLinkHTML=()=>`<ul class="list hsslink"><li class="on"><a href="#hadith-search"><span class="badge">✨</span><span class="nm"><b>Find a hadith by its meaning</b><span>Type what you remember, in English, Urdu, Roman Urdu or Arabic · 🧪 experimental${hssHist().length?" · 🕘 "+hssHist().length+" in history":""}</span></span></a></li></ul>`;
function hssHTML(){return `<div class="panel hss" id="hssD"><div class="hssx"><button class="hzexpT" id="hssExpT" aria-expanded="false" aria-controls="hssExp" title="Experimental — tap for info">🧪 Experimental <span class="djI" style="display:inline-grid;place-items:center">ⓘ</span></button></div>
  <p class="hzexp hide" id="hssExp">Smart search is experimental. An open-source model (<a href="#sources">multilingual-e5-small</a>) runs on your own phone: it turns your words into a “meaning” and compares it with every hadith in this app (its Arabic, English and Urdu), together with a plain keyword match, so a word you remember counts too; Roman Urdu (“muskurana sadqa hai”) is turned into Urdu script first, using only words found in this app’s Urdu hadith (shown under the box, and you can switch it off); Arabic words are also matched by their root letters, and words are linked across Arabic, English and Urdu using this app’s own translations (so “smiling” also finds the Arabic word for it). It only <b>ranks hadith already in this app</b>: it writes nothing, and every result is the app’s normal hadith card with its chain, gradings and warnings. The same hadith found in other books or through other chains is listed under it (📚 “also in”) — only when the wording of the hadith itself is largely the same, not just the topic — and each of those opens as its own card with its own grading. Each result shows a 🎯 match score: how close it is to what you typed (meaning and shared words), not how authentic it is — the grading tells that. The chain of narrators is left out only when comparing meanings; names in it can still be found by keyword. The app’s 🤖 AI-written translations (where the source has none, or a wrong one) are searched too: they were reviewed against the Arabic by a second AI pass, but they are not a scholar’s translation, so a hadith found through one shows it behind its 🤖 label. The hadith-api English already found to belong to another hadith is not searched. It can <b>miss a hadith or rank it low</b> (most often with vague Urdu, or a word in a form the hadith doesn’t use) and can put an unrelated hadith first when it shares words with what you typed: try other words or another language, and always read the wording and the grading before quoting a hadith — when unsure, check it on Dorar or ask a scholar. The 🎯 score only says how close a hadith’s topic is to your words — not that a hadith says exactly what you typed (in a test with 100 made-up hadith-like sayings, a quarter found a hadith on the same topic scored 50 % or more), and never how authentic it is: it is the lower of a meaning part and a words part (a hadith must both say something close and use your key words), it weighs your specific words more than common ones, lists which of them are in the hadith, stays at “Related” or below when you type a word no hadith in the app has, and shows 📜 when your words stand in the hadith word for word (its wording, not just its meaning). “Ignore narrator names (stricter)” (being tested) counts only words in the hadith itself for “In it” and the 🎯 score: the chain of narrators is cut off by a rule, not by hand, so a name inside the hadith’s own story still counts, and a few chains are not cut. Your searches are kept in 🕘 Search history on this phone only (✎ edit one, ✕ delete one, or Clear history). The first search downloads the model (about ${HSS_MODMB} MB, from Hugging Face) and the index (about ${HSS_IXMB} MB) once; then searching works offline, but a result’s text shows offline only if that hadith is saved for offline use.</p>
  <textarea id="hssQ" rows="2" dir="auto" maxlength="600" placeholder="e.g. smiling at your brother is charity — or Roman Urdu: muskurana sadqa hai" aria-label="What do you remember of the hadith?">${escH(HSS.text)}</textarea>
  <p class="small" id="hssRu" aria-live="polite" style="margin:0 0 6px"></p>
  <label class="small hssstr"><input type="checkbox" id="hssStrict"${HSS.strict?" checked":""}><span class="hssstrT">Ignore narrator names (stricter)</span><span class="hssstrN">“In it” and the 🎯 score count only words in the hadith itself, not names in its chain of narrators. Being tested: about ${HSS_KWMMB} MB more to download once.</span></label>
  <label class="small hssstr"><input type="checkbox" id="hssBooks"${HSS.books?" checked":""}><span class="hssstrT">Bukhārī and Muslim first</span><span class="hssstrN">When the same hadith is in several books, show its copy in Ṣaḥīḥ al-Bukhārī, then Ṣaḥīḥ Muslim, then Abū Dāwūd and at-Tirmidhī when graded ṣaḥīḥ; the “also in” list follows the same order. Off: the copy whose wording is closest to your words.</span></label>
  <div class="row2"><select id="hssB" aria-label="Search in"><option value="">All books</option>${Object.keys(HBOOKS).map(k=>`<option value="${k}"${k===HSS.only?" selected":""}>${escH(HB_LABEL[k])}</option>`).join("")}</select><button id="hssGo">Search</button></div>
  <p class="small" id="hssSt" role="status" aria-live="polite" style="margin:6px 0 0">${HSS.res?"":hssNote()}</p>${hssHistHTML()}<div id="hssR"></div></div>`}
/* 🕘 search history: localStorage hss-hist = [{q, b (book or ""), t (time)}], newest first, at most 50, one entry per text+book.
   Tapping one fills the box and searches again; ✎ only copies it into the box to edit; ✕ deletes one, “Clear history” deletes all (asks first). It travels with Backup. */
function hssHist(){const h=store.get("hss-hist");return Array.isArray(h)?h:[]}
function hssHistAdd(q,b){const h=hssHist().filter(x=>!(x.q===q&&(x.b||"")===(b||"")));h.unshift({q,b:b||"",t:Date.now()});store.set("hss-hist",h.slice(0,50))}
function hssHistHTML(){const h=hssHist();
  return `<details class="hsshist" id="hssH"${HSS.histOpen?" open":""}><summary>🕘 Search history (${h.length})</summary>${h.length?`<ul class="hsshl">${h.map((x,i)=>`<li><button class="hssho" data-hh="${i}" dir="auto">${escH(x.q)}</button><span class="small">${x.b?escH(HB_LABEL[x.b]||x.b)+" · ":""}${new Date(x.t).toLocaleDateString()}</span><button class="hsshx" data-hhe="${i}" aria-label="Edit this search: ${escH(x.q)}" title="Edit">✎</button><button class="hsshx" data-hhx="${i}" aria-label="Delete this search: ${escH(x.q)}" title="Delete">✕</button></li>`).join("")}</ul><button class="hsshc" id="hssHC">🗑 Clear history</button>`:`<p class="small">Your searches will be listed here. Tap one to search it again.</p>`}</details>`}
function hssHistDraw(){const e=$("hssH");if(!e)return;HSS.histOpen=e.open;e.outerHTML=hssHistHTML()}
/* called by renderHadith on the library page: restores the last search (also after a bookmark / language change re-renders) */
function hssMount(){const q=$("hssQ");if(!q)return;
  $("hssStrict").addEventListener("change",e=>{HSS.strict=e.target.checked;store.set("hss-strict",HSS.strict)});
  $("hssBooks").addEventListener("change",e=>{HSS.books=e.target.checked;store.set("hss-books",HSS.books)});
  $("hssD").addEventListener("toggle",e=>{if(e.target.id==="hssH")HSS.histOpen=e.target.open},true);
  $("hssD").addEventListener("click",e=>{const o=e.target.closest("[data-hh]"),x=e.target.closest("[data-hhx]"),ed=e.target.closest("[data-hhe]");
    if(ed){const it=hssHist()[+ed.dataset.hhe];if(!it)return;q.value=it.q;const b=$("hssB");if(b)b.value=it.b||"";hssRuShow();q.scrollIntoView({block:"center"});q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(_){}hssSt("Edit your words, then tap Search.");return} // ✎ edit: copy to the box, no search
    if(o){const it=hssHist()[+o.dataset.hh];if(!it)return;q.value=it.q;const b=$("hssB");if(b)b.value=it.b||"";hssRuShow();q.scrollIntoView({block:"center"});hssRun();return}
    if(x){const h=hssHist();h.splice(+x.dataset.hhx,1);store.set("hss-hist",h);hssHistDraw();return}
    if(e.target.id==="hssHC")colAsk("Clear search history?","All "+hssHist().length+" saved searches will be deleted from this phone.","🗑 Clear history",()=>{store.set("hss-hist",[]);hssHistDraw()})});
  q.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();hssRun()}});
  let tm=0;q.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(hssRuShow,250)});
  $("hssRu").addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();HSS.ruOff=a.id==="hssRuOff";hssRuShow()});
  hssRuShow();
  if(HSS.res){const n=HSS.shown;HSS.shown=0;return hssMore(n||10)}}
async function hssRun(){const q=($("hssQ")||{value:""}).value.trim(),only=($("hssB")||{value:""}).value;
  if(!q){hssSt("Type a few words you remember of the hadith first.");return}
  if(HSS.busy)return;HSS.busy=true;HSS.stopped=false;HSS.text=q;HSS.only=only;const tok=++HSS.tok,go=$("hssGo");if(go)go.disabled=true;
  HSS.jov=true;jovShow("Searching…","Runs on your phone — nothing is uploaded.","Searching hadith");jovStopBtn("■ Stop searching",hssStop);
  try{try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
    $("hssR").innerHTML="";const Q=await hssQuery(q);await hssIndex();hssSt("Searching…");
    hssSt("Searching…","Comparing with every hadith in the app.");
    const strict=!!HSS.strict;if(strict)await hssKwm();
    const m=await hssAsk({type:"search",q:Q.q,k:60,only:only?[only]:null,strict,books:!!HSS.books});if(tok!==HSS.tok)return;
    HSS.jov=false;jovHide();
    if(m.type==="error")throw new Error(m.text);
    HSS.res=m.res;HSS.miss=m.miss||[];HSS.qq=Q.q;HSS.shown=0;hssHistAdd(q,only);hssHistDraw();const ms=(m.miss||[]).map(w=>"“"+w+"”").join(", ");
    const nr=strict&&m.nar&&m.nar.length?`Left out as narrator names (found only in chains of narrators): ${m.nar.map(w=>"“"+w+"”").join(", ")}. `:"";
    hssSt(m.res.length?(Q.ur?"Searched in Urdu (from your Roman Urdu). ":"")+(strict?"Ignoring narrator names. ":"")+nr+(ms?`No hadith in this app has the word${m.miss.length>1?"s":""} ${ms} (check the spelling), so the results only come near your words and none says exactly that. `:"")+"Closest first (by meaning, then shared words). 🎯 shows how close the topic is, not whether a hadith says your exact words: read the hadith before quoting it. These are possible matches, not a verdict: check the wording and the grading of each one. The same hadith found in other books is listed under it (📚).":"Nothing found.");
    await hssMore(10)}
  catch(e){if(HSS.stopped||tok!==HSS.tok)return;HSS.jov=false;jovHide();hssSt((navigator.onLine?"Smart search failed: ":"You are offline and the search model isn’t saved on this phone yet — search once with internet. ")+(navigator.onLine?String(e.message||e):""))}
  finally{if(tok===HSS.tok){if(HSS.jov){HSS.jov=false;jovHide()}HSS.busy=false;const g=$("hssGo");if(g)g.disabled=false}}}
/* results are the app's own hadith cards (hCard), loaded through the same chapter files as the reader, so corrections, gradings and warnings all show */
/* 🎯 match score: how close a hadith is to what was typed, NOT how authentic it is. A scholar counts a hadith as a match
   when it says the same thing AND uses the key words, so the score is the LOWER of two parts:
     meaning = r.s (the meaning model's closeness minus this search's typical hadith) mapped 0 → 0 %, 0.05 → 100 %;
     words   = 100 × ((r.c − 0.1) / 0.6)^1.5, capped at 100, where r.c = share of the typed words the hadith has (itself, root or
               linked word), each weighted by how telling it is (kwCover);
   capped at 40 % when a typed word is in no hadith at all; 📜 word for word lifts it to 90 %.
   Tested (548 searches with a known hadith, 20 claims no hadith makes): the meant hadith shows Good or Strong in 90 %
   (the earlier combined score: 79 %), and none of the 20 claims has a Good or Strong first result.
   Bands (named for what the score can tell, the TOPIC, not whether a hadith says the typed words: tested on 100 made-up
   hadith-like claims, 25 had a first result ≥ 50 on the same topic): “Same topic, very close” ≥ 75, “Close topic” ≥ 50,
   “Related” ≥ 25, else “Far”. */
/* sc = [start, width] of the meaning scale: hadith [0, 0.05]; the Qurʾān search uses QSS_PM (stricter, see there) */
function hssPct(s,c,miss=HSS.miss,sc){const [s0,sw]=sc||[0,0.05],pm=Math.max(0,Math.min(100,(s-s0)/sw*100)),pw=c==null?100:100*Math.pow(Math.min(1,Math.max(0,(c-0.1)/0.6)),1.5);
  let p=Math.max(1,Math.min(99,Math.round(Math.min(pm,pw))));if(miss&&miss.length)p=Math.min(p,40); // a typed word no hadith has: at most “Possible”
  return p>=75?[p,"Same topic, very close","st"]:p>=50?[p,"Close topic","gd"]:p>=25?[p,"Related","ps"]:[p,"Far","wk"]}
/* 📜 word for word: a run of the typed words (at least 3, and at least half of them) stands in the hadith's own Arabic,
   English or Urdu text in the same order. Scholars tell a report by its wording (lafẓ) from one by its meaning (maʿnā), so
   this is shown apart from the meaning score, and lifts it to at least 90 %. Matching ignores vowel marks and letter forms. */
function hssNorm(x){return " "+String(x||"").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"").replace(/[إأآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ی/g,"ي").replace(/ک/g,"ك").replace(/[ہۃ]/g,"ه").replace(/ے/g,"ي").replace(/[ءؤئ]/g,"")
  .toLowerCase().replace(/[^a-z0-9\u0621-\u064A\u0671-\u06D3]+/g," ").replace(/\s+/g," ").trim()+" "}
function hssLafz(q,texts){const W=hssNorm(q).trim().split(" ").filter(Boolean);if(W.length<3)return 0;const T=texts.filter(Boolean).map(hssNorm);let best=0;
  for(let i=0;i<W.length;i++)for(let j=W.length;j-i>=3&&j-i>best;j--){const ph=" "+W.slice(i,j).join(" ")+" ";if(T.some(t=>t.includes(ph))){best=j-i;break}}
  return best>=3&&best>=W.length/2?best:0}
function hssMatch(r,lz,miss=HSS.miss,noun="hadith"){if(r.s==null)return "";let [p,l,c]=hssPct(r.s,r.c,miss,noun==="ayah"?QSS_PM:null);if(lz&&p<90){p=90;l="Same topic, very close";c="st"}
  if(r.ex===2){p=100;l="📜 Exact āyah";c="st"}else if(r.ex===1){p=Math.max(p,90);l="📜 Your Arabic is in it word for word";c="st"}r._p=p;   /* Qurʾān: typed Arabic found as it is (worker arSkel) */
  const W=(r.w||[]),bd=x=>`<bdi dir="auto">${escH(x[0])}</bdi>`,y=W.filter(x=>x[1]).map(bd),n=W.filter(x=>!x[1]).map(bd); // <bdi>: Urdu / Arabic words keep their own direction inside the English line
  const words=W.length?`<span class="hssw">${lz?`📜 ${lz} of your words stand in it word for word${noun==="hadith"?"":" (Arabic or translation)"}. `:""}${y.length?"In it: "+y.join(", "):""}${y.length&&n.length?" · ":""}${n.length?"Not in it: "+n.join(", "):""}</span>`:"";
  return ` <span class="hssm hssm-${c}" title="${noun==="hadith"?"How close this hadith’s topic is to what you typed (meaning and shared words), worked out on this phone. It does not show that a hadith says your exact words, and says nothing about authenticity: read the hadith and its grading.":"How close this āyah’s meaning is to what you typed (meaning and shared words), worked out on this phone. It does not show that the āyah says your exact words: read the āyah and its translation."}" aria-label="${l}, ${p} percent">🎯 ${p}% · ${l}</span>${words}`}
/* one result as the app's own full card (isnād, gradings, notes), with its label line */
async function hssCard(r,pre){const sec=hSecOf(r.b,r.n),lk=`<a href="#hadith-${r.b}-${r.n}">open in its chapter</a>`;
  try{if(!sec)throw 0;const [ar,en,ur]=await hSection(r.b,sec[0]),h=ar.hadiths.find(x=>+x.hadithnumber===+r.n);if(!h)throw 0;
    const t={en:en.hadiths.find(x=>+x.hadithnumber===+r.n),ur:ur&&ur.hadiths.find(x=>+x.hadithnumber===+r.n)};
    const lz=hssLafz(HSS.qq||HSS.text,[h.text,t.en&&t.en.text,t.ur&&t.ur.text]);
    return {ok:1,html:`<p class="small hssk">${pre}${escH(HB_LABEL[r.b])} · ${escH(hLabel(r.b,r.n,h.arabicnumber))} · ${lk}${hssMatch(r,lz)}</p>`+hCard(r.b,h,t)}}
  catch(e){return {ok:0,html:`<p class="small hssk">${pre}${escH(hLabel(r.b,r.n))} — ${navigator.onLine?"couldn’t load it, try again":"not saved on this phone"}. ${lk}${hssMatch(r)}</p>`}}}
/* the same hadith found in other books / chains: listed, and each opens as its own full card with its own grading
   (a hadith can be graded differently in different books, so no copy is hidden or merged) */
function hssAlso(r){if(!r.also||!r.also.length)return "";
  return `<details class="hssalso" data-also='${escH(JSON.stringify(r.also))}'><summary><span class="hssat">📚 Read the same hadith in ${r.also.length} more place${r.also.length>1?"s":""}</span><span class="hssal">${(L=>L.map((l,i)=>escH((L.indexOf(l)!==L.lastIndexOf(l)?l+" (library no. "+r.also[i].n+")":l)+(r.also[i].ch?" (another chain)":""))).join(" · "))(r.also.map(x=>hLabel(x.b,x.n)))}</span><span class="hssago"><span class="hssgo1">▾ Tap to read them</span><span class="hssgo2">▴ Hide</span></span></summary><p class="small">Each opens with its own chain and its own grading — gradings can differ between books. “Another chain” = an entry that only gives a further chain for this hadith (“with the same chain / like it”), as the book itself places it after the hadith.</p><div class="hssalsoB"></div></details>`}
document.addEventListener("toggle",async e=>{const d=e.target;if(!(d.classList&&d.classList.contains("hssalso"))||!d.open||d.dataset.done)return;d.dataset.done=1;
  const B=d.querySelector(".hssalsoB"),L=JSON.parse(d.dataset.also);B.textContent="Loading…";
  const cs=await Promise.all(L.map(x=>hssCard(x,"")));B.innerHTML=cs.map(c=>c.html).join("");B.querySelectorAll(".hdtr[data-ai],.hdai").forEach(quranLinks)},true);
/* offline and a result's hadith isn't saved: say so, and offer the home page's offline card (the ← Back pill returns here, results kept) */
function hssOffHTML(){const pwa=typeof isPWA==="function"&&isPWA();
  return `<p class="panel small hdwarn" id="hssOff">📶 You are offline, and some of these hadith aren’t saved on this phone. Connect to the internet to read them${pwa?`, or save the hadith for offline use once: <a class="reflink hssoffgo" href="#home">📥 Save hadith offline (home page)</a>`:" — saving hadith for offline use needs the installed app (Add to Home screen)."}</p>`}
document.addEventListener("click",e=>{if(!(e.target.closest&&e.target.closest("a.hssoffgo")))return;
  let n=0;const go=()=>{const c=$("offl"),d=$("offD");if(location.hash==="#home"&&c&&!c.classList.contains("hide")){if(d)d.open=true;c.scrollIntoView({block:"center"});return}if(++n<15)setTimeout(go,100)};setTimeout(go,60)});
async function hssMore(k){const R=$("hssR");if(!R||!HSS.res)return;let fail=0;const tok=HSS.tok,from=HSS.shown,part=HSS.res.slice(from,from+k);HSS.shown=from+part.length;
  const mb=$("hssMore");if(mb)mb.remove();
  const html=await Promise.all(part.map(async(r,i)=>{const c=await hssCard(r,`<b>${from+i+1}.</b> `);if(!c.ok)fail++;return c.html+hssAlso(r)}));
  if(tok!==HSS.tok||!R.isConnected)return;
  if(fail&&!navigator.onLine&&!$("hssOff"))R.insertAdjacentHTML("afterbegin",hssOffHTML());
  R.insertAdjacentHTML("beforeend",html.join("")+(HSS.shown<HSS.res.length?`<button id="hssMore" class="hssmore">Show 10 more</button>`:""));
  R.querySelectorAll(".hdtr[data-ai],.hdai").forEach(quranLinks)}
