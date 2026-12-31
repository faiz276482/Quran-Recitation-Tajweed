/* ✨ Smart hadith search — find a hadith by its meaning. The multilingual-e5-small model (MIT; downloaded once from Hugging Face,
   then kept on the phone) runs in a worker (js-hsearch) and ranks hadith NUMBERS against the index /data/hadith-emb/<HSS_V>/
   (scripts/make_hadith_emb.py: built from the text the app shows, with its corrections; AI translations are never indexed).
   It writes no text: every result opens as the normal hadith card, with its gradings and notes. Set HSS_V after each rebuild. */
const HSS_V="20261231d",HSS_IXMB=83,HSS_MODMB=165,HSS_KWMMB=9;
const HSS={w:null,idx:null,q:0,cb:{},res:null,shown:0,text:"",only:"",busy:false,tok:0,ru:null,ruOff:false,ruT:0,strict:store.get("hss-strict")===true,books:store.get("hss-books")===true,kwm:null,histOpen:false,
  p:"hss",hist:"hss-hist",dir:`/data/hadith-emb/${HSS_V}/`,mb:HSS_IXMB,ixT:"smart search index",ixSay:"Loading the search index…",
  files:["ids.json","ar.bin","en.bin","ur.bin","len.bin","kw.txt","kw.bin","links.json","same.bin","chain.bin","sahih.json","sah.json","sah_ar.bin","sah_en.bin","sah_ur.bin","sah_len.bin"],pack:F=>({sah:{ids:{s:(HSS.sahj=F.sah_json).map((x,i)=>i)},n:F.sah_json.length,len:F.sah_len_bin,bins:{ar:F.sah_ar_bin,en:F.sah_en_bin,ur:F.sah_ur_bin}},chain:F.chain_bin,sahih:F.sahih_json,bins:{ar:F.ar_bin,en:F.en_bin,ur:F.ur_bin}}),
  say:(t,s)=>hssSt(t,s),run:()=>hssRun(),bk:b=>HB_LABEL[b]||b,sort:c=>hssSort(c),card:async(r,pre)=>{const c=await hssCard(r,pre);return {...c,o:r.o,html:c.html+hssAlso(r)}},
  after(R,fail){if(fail&&!navigator.onLine&&!$("hssOff"))R.insertAdjacentHTML("afterbegin",hssOffHTML());if(!$("hssSah"))R.insertAdjacentHTML("afterbegin",hssSah());R.querySelectorAll(".hdtr[data-ai],.hdai").forEach(quranLinks)}};
function hssWorker(){if(HSS.w)return HSS.w;
  const w=workerOf("js-hsearch");
  w.onmessage=({data:m})=>{if(m.type==="progress"){HSS.mdl=m.got<m.total;if(m.total)dlShow("smart search model",m);if(!HSS.mdl&&!HSS.ixl)dlHide();if(m.cached)return;if(HSS.jov||QSS.jov)barSet($("jovBar"),m.got,HSS.mdl?m.total:0);
      if(HSS.mdl)hssSt(`Downloading the search model (once)… ${Math.round(m.got/1e6)} of ${Math.round(m.total/1e6)} MB`,"Only the first time. Stopping now means it starts again from the beginning next time.");
      else hssSt("Download finished. Getting the search ready…","This can take a minute, only this first time. Later searches start much faster.")}
    else if(m.type==="stage")hssSt(m.text,"Runs on your phone — nothing is uploaded.");
    else if(m.id&&HSS.cb[m.id]){if(!HSS.ixl)dlHide();const f=HSS.cb[m.id];delete HSS.cb[m.id];f(m)}
    else if(m.type==="error")hssSt("Smart search failed: "+m.text)};
  w.onerror=e=>{dlHide();hssSt("Smart search could not start on this browser.");Object.values(HSS.cb).forEach(f=>f({type:"error",text:"worker error"}));HSS.cb={};HSS.w=null;HSS.idx=null};
  return HSS.w=w}
function hssAsk(msg,tr){return new Promise(res=>{const id=++HSS.q;HSS.cb[id]=res;hssWorker().postMessage({...msg,id},tr||[])})}
function hssSt(t,sub){ldSay($("hssSt"),t);const se=document.querySelector("[data-stg='hss'] .stmsg");if(se&&ST.dl.hss)ldSay(se,t);if(HSS.jov)jovText(t,sub);if(typeof QSS!=="undefined"&&QSS.busy){const q=$("qssSt");ldSay(q,t);if(QSS.jov&&!HSS.jov)jovText(t,sub)}} // also on the full-screen card while it shows
/* “Ignore narrator names”: the matn-only keyword index (kwm.*, same versioned folder), fetched the first time the option is used */
function hssKwm(){if(!HSS.kwm)HSS.kwm=(async()=>{hssSt("Loading the narrator-free word list…",`Once only: about ${HSS_KWMMB} MB.`);
    const g=async f=>{const r=await fetch(HSS.dir+f);if(!r.ok)throw new Error("index file "+f+" ("+r.status+")");return r.arrayBuffer()};
    const [kwt,kwb]=await Promise.all([g("kwm.txt"),g("kwm.bin")]);const m=await hssAsk({type:"kwm",kwt,kwb},[kwt,kwb]);if(m.type==="error")throw new Error(m.text)})().catch(e=>{HSS.kwm=null;throw e});
  return HSS.kwm}
/* the short line under both searches; what happens inside is under “Experimental” */
const srNote=mb=>`English, Urdu, Roman Urdu or Arabic. The first search downloads about ${mb} MB (the search model from Hugging Face and the index), then it works without internet. Nothing you type leaves your phone. <b>Experimental:</b> it can miss one, so always read the result itself.`;
const srTry=(S,L)=>`<div class="srtry${S.res?" hide":""}" id="${S.p}Try"><p class="lklab">Try one</p>${L.map(x=>`<button type="button" class="lksec" data-srtry="${escH(x)}">${escH(x)}</button>`).join("")}</div>`;
const hssNote=()=>srNote(HSS_MODMB+HSS_IXMB);
/* ✨ smart search has its own page (#hadith-search); the library page links to it (hssLinkHTML) */
const hssLinkHTML=()=>`<a class="qcont hsslink" href="#hadith-search">${icn("search",26)}<span><b>Search all books</b><small>Type what you remember of a hadith${srHist(HSS).length?" · "+srHist(HSS).length+" in history":""}</small></span></a>`;
function hssHTML(){return `<div class="panel hss" id="hssD">
  <textarea id="hssQ" rows="2" dir="auto" maxlength="600" placeholder="Smiling at your brother is charity" aria-label="What do you remember of the hadith?">${escH(HSS.text)}</textarea>
  <p class="small" id="hssRu" aria-live="polite" style="margin:0 0 6px"></p>
    <div class="row2"><select id="hssB" aria-label="Search in"><option value="">All books</option>${Object.keys(HBOOKS).map(k=>`<option value="${k}"${k===HSS.only?" selected":""}>${escH(HB_LABEL[k])}</option>`).join("")}</select><button id="hssGo" class="lkgo">${icn("search",18)} Search</button></div></div>
  ${srTry(HSS,["muskurana sadqa hai","actions are by intentions"])}
  <div class="lkbox"><label class="lkfld"><span>Bukhārī and Muslim first<small>When the same hadith is in several books: then Abū Dāwūd and at-Tirmidhī when graded ṣaḥīḥ</small></span><input type="checkbox" id="hssBooks"${HSS.books?" checked":""}></label><label class="lkfld"><span>Ignore narrator names<small>Count only words of the hadith itself. Being tested; downloads ${HSS_KWMMB} MB once</small></span><input type="checkbox" id="hssStrict"${HSS.strict?" checked":""}></label></div><div id="hssHB">${srHistHTML(HSS)}</div>
  <p class="small" id="hssSt" role="status" aria-live="polite">${HSS.res?"":hssNote()}</p>
  <div><div class="hssx"><button class="hzexpT" id="hssExpT" aria-expanded="false" aria-controls="hssExp" title="Experimental — tap for info">🧪 Experimental <span class="djI" style="display:inline-grid;place-items:center">ⓘ</span></button></div>
  <p class="hzexp hide" id="hssExp">Smart search is experimental. An open-source model (<a href="#sources">multilingual-e5-small</a>) runs on your own phone: it turns your words into a “meaning” and compares it with every hadith in this app (its Arabic, English and Urdu), together with a plain keyword match, so a word you remember counts too; Roman Urdu (“muskurana sadqa hai”) is turned into Urdu script first, using only words found in this app’s Urdu hadith (shown under the box, and you can switch it off); Arabic words are also matched by their root letters, and words are linked across Arabic, English and Urdu using this app’s own translations (so “smiling” also finds the Arabic word for it). A word that is in no hadith is searched as the closest spelling, or as its Urdu reading. It only <b>ranks hadith already in this app</b>: it writes nothing, and every result is the app’s normal hadith card with its chain, gradings and warnings. The same hadith found in other books or through other chains is listed under it (📚 “also in”) — only when the wording of the hadith itself is largely the same, not just the topic — and each of those opens as its own card with its own grading. Each result shows a 🎯 match score: how close it is to what you typed (meaning and shared words), not how authentic it is — the grading tells that. The chain of narrators is left out only when comparing meanings; names in it can still be found by keyword. The app’s 🤖 AI-written translations (where the source has none, or a wrong one) are searched too: they were reviewed against the Arabic by a second AI pass, but they are not a scholar’s translation, so a hadith found through one shows it behind its 🤖 label. The hadith-api English already found to belong to another hadith is not searched. It can <b>miss a hadith or rank it low</b> (most often with vague Urdu, or a word in a form the hadith doesn’t use) and can put an unrelated hadith first when it shares words with what you typed: try other words or another language, and always read the wording and the grading before quoting a hadith — when unsure, check it on Dorar or ask a scholar. The 🎯 score only says how close a hadith’s topic is to your words — not that a hadith says exactly what you typed (in a test with 100 made-up hadith-like sayings, a quarter found a hadith on the same topic scored 50 % or more), and never how authentic it is: it is the lower of a meaning part and a words part (a hadith must both say something close and use your key words), it weighs your specific words more than common ones, lists which of them are in the hadith, stays at “Related” or below when you type a word no hadith in the app has, and shows 📜 when your words stand in the hadith word for word (its wording, not just its meaning). “Ignore narrator names (stricter)” (being tested) counts only words in the hadith itself for “In it” and the 🎯 score: the chain of narrators is cut off by a rule, not by hand, so a name inside the hadith’s own story still counts, and a few chains are not cut. Your searches are kept in 🕘 Search history on this phone only (✎ edit one, ✕ delete one, or Clear history). The first search downloads the model (about ${HSS_MODMB} MB, from Hugging Face) and the index (about ${HSS_IXMB} MB) once; then searching works offline, but a result’s text shows offline only if that hadith is saved for offline use.</p></div><div id="hssR"></div>`}
/* aṣ-Ṣaḥīḥah (rights-reserved): the app holds no text of it, only each entry's number, links and meaning vectors (sah.json, scripts/make_hadith_sah.py;
   owner, 2026-12-31). So a search can only say WHICH entries may fit: first those with the same wording as one of the first ten results (“Close topic” or better), then the
   closest by meaning from HSS_SAHMIN up (none when a word of the search is in no hadith at all). No 🎯 and no text here; the user reads the entry on tohed.com or Shamela. */
const HSS_SAHMIN=0.07;
function hssSah(){const J=HSS.sahj;if(!J||!HSS.sah||!HSS.res)return "";
  const top=new Set(HSS.res.slice(0,10).filter(r=>hssPct(r.s,r.c)[0]>=50).flatMap(r=>[r,...(r.also||[])]).map(r=>r.b+"/"+r.n)),same=J.filter(x=>x[3]&&top.has(x[3].join("/"))),
    L=[...new Set([...same,...HSS.sah.filter(x=>x[1]>=HSS_SAHMIN&&!(HSS.miss||[]).length).map(x=>J[x[0]])])].slice(0,6);if(!L.length)return "";
  const a=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`;
  return `<details class="hsshist lkbox" id="hssSah"><summary class="lkr"><span class="lki" aria-hidden="true">📗</span><span><b>Perhaps also in aṣ-Ṣaḥīḥah</b><small>${L.length} number${L.length>1?"s":""} in al-Albānī’s series, with links</small></span></summary><ul class="hsshl">${L.map(x=>`<li><span><b>No. ${x[0]}</b>${same.includes(x)?` <span class="small" style="white-space:normal">nearly the same wording as ${escH(hLabel(...x[3]))}</span>`:""}<br>${x[2]?`${albTr(ALB.sahihah,x[2])} · `:""}${a(ALB_BK[2][1](x[0],x[1]),"Arabic")}</span></li>`).join("")}</ul><p class="small">The text of this book is protected, so the app holds only the number and the links. These come near your words by meaning and can be wrong: read the entry itself. English and Urdu open on tohed.com, which has its own order, so the number in its address is another one. The Arabic opens on Shamela.</p></details>`}
/* words typed in Latin letters that no hadith has may be Roman Urdu the page did not take for it ("kutte ko pani"): how each reads in
   Urdu, for the worker, which decides (hadith-search-order.js). Not when the user chose “search my words as typed” */
async function hssRead(q){if(HSS.ruOff||!/[A-Za-z]{3}/.test(q))return;const m=await hssAsk({type:"unknown",q});if(m.type==="error")throw new Error(m.text);if(!m.words.length)return;
  const ix=await srRu(HSS);if(!ix)return;return Object.fromEntries(m.words.map(w=>[w,RU_FIX[w]?[RU_FIX[w],-1]:(HSS.ruNo&&HSS.ruNo.has(w)?ruBest1:ruBest)(w,ix)]))}
/* called by renderHadith on the library page: restores the last search (also after a bookmark / language change re-renders) */
function hssMount(){if(!$("hssQ"))return;
  $("hssStrict").addEventListener("change",e=>{HSS.strict=e.target.checked;store.set("hss-strict",HSS.strict)});
  $("hssBooks").addEventListener("change",e=>{HSS.books=e.target.checked;store.set("hss-books",HSS.books)});
  return srMount(HSS)}
function hssRun(){const strict=!!HSS.strict;return srRun(HSS,{aria:"Searching hadith",empty:"Type a few words you remember of the hadith first.",sub:"Comparing with every hadith in the app.",fail:"Smart search failed: ",
  ask:async(q,only)=>{if(strict)await hssKwm();const rd=await hssRead(q);if(HSS.stopped)throw new Error("stopped");   /* ■ Stop while a word was looked up: do not start the worker again */
    return hssAsk({type:"search",q,k:60,only,strict,books:!!HSS.books,sah:!only,rd})},
  tell:(m,ms,s)=>(strict?"Ignoring narrator names. ":"")+(strict&&m.nar&&m.nar.length?`Left out as narrator names (found only in chains of narrators): ${m.nar.map(w=>"“"+w+"”").join(", ")}. `:"")
    +(ms?`No hadith in this app has the word${s} ${ms} (check the spelling), ${(m.read||[]).length?"so the closest word in the hadith, or its Urdu reading, was searched instead":"so the results only come near your words and none says exactly that"}. `:"")+"Closest first (by meaning and shared words). 🎯 shows how close the topic is, not whether a hadith says your exact words: read the hadith before quoting it. These are possible matches, not a verdict: check the wording and the grading of each one. The same hadith found in other books is listed under it (📚)."})}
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
/* the share of the typed words (0 … 1) that stand in the same order, close together, in one of the hadith's texts; each word skipped costs 0.05 */
function hssOrder(q,texts){const W=hssNorm(q).trim().split(" ").filter(Boolean),n=W.length;if(!n)return 0;let best=0;
  for(const t of texts)if(t){let p=new Float32Array(n+1),c=new Float32Array(n+1);
    for(const w of hssNorm(t).trim().split(" ")){for(let i=1;i<=n;i++){const v=Math.max(0,W[i-1]===w?p[i-1]+1:p[i-1]-.05,p[i]-.05,c[i-1]-.05);c[i]=v;if(v>best)best=v}[p,c]=[c,p]}}
  return best/n}
/* the order inside each ten cards: the worker's score (r.o, given before the texts are read) + 0.2 × hssOrder. A card whose text could not
   be loaded counts as the average of the others, or it would sink for a network fault */
function hssSort(c){for(let a=0;a<c.length;a+=10){const p=c.slice(a,a+10),k=p.filter(x=>x.ok),m=k.reduce((s,x)=>s+x.or,0)/(k.length||1),v=new Map(p.map(x=>[x,x.o+.2*(x.ok?x.or:m)]));
  c.splice(a,p.length,...p.sort((x,y)=>v.get(y)-v.get(x)))}return c}
function hssMatch(r,lz,miss=HSS.miss,noun="hadith"){if(r.s==null)return "";let [p,l,c]=hssPct(r.s,r.c,miss,noun==="ayah"?QSS_PM:null);if(lz&&p<90){p=90;l="Same topic, very close";c="st"}
  if(r.ex===2){p=100;l="📜 Exact āyah";c="st"}else if(r.ex===1){p=Math.max(p,90);l="📜 Your Arabic is in it word for word";c="st"}r._p=p;   /* Qurʾān: typed Arabic found as it is (worker arSkel) */
  const W=(r.w||[]),bd=x=>`<bdi dir="auto">${escH(x[0])}</bdi>`,y=W.filter(x=>x[1]).map(bd),n=W.filter(x=>!x[1]).map(bd); // <bdi>: Urdu / Arabic words keep their own direction inside the English line
  const words=W.length?`<span class="hssw">${lz?`📜 ${lz} of your words stand in it word for word${noun==="hadith"?"":" (Arabic or translation)"}. `:""}${y.length?"In it: "+y.join(", "):""}${y.length&&n.length?" · ":""}${n.length?"Not in it: "+n.join(", "):""}</span>`:"";
  return ` <span class="hssm hssm-${c}" title="${noun==="hadith"?"How close this hadith’s topic is to what you typed (meaning and shared words), worked out on this phone. It does not show that a hadith says your exact words, and says nothing about authenticity: read the hadith and its grading.":"How close this āyah’s meaning is to what you typed (meaning and shared words), worked out on this phone. It does not show that the āyah says your exact words: read the āyah and its translation."}" aria-label="${l}, ${p} percent">🎯 ${p}% · ${l}</span>${words}`}
/* one result as the app's own full card (isnād, gradings, notes), with its label line */
async function hssCard(r,pre){const sec=hSecOf(r.b,r.n),lk=`<a href="#hadith-${r.b}-${r.n}">open in its chapter</a>`;
  try{if(!sec)throw 0;const [ar,en,ur]=await hSection(r.b,sec[0]),h=ar.hadiths.find(x=>+x.hadithnumber===+r.n);if(!h)throw 0;
    const t={en:en.hadiths.find(x=>+x.hadithnumber===+r.n),ur:ur&&ur.hadiths.find(x=>+x.hadithnumber===+r.n)};
    const Q=HSS.qq||HSS.text,T=[h.text,t.en&&t.en.text,t.ur&&t.ur.text,...(h.ai||[]).slice(0,2)],lz=hssLafz(Q,T);
    const mt=hssMatch(r,lz);return {ok:1,lz,or:hssOrder(Q,T),p:r._p,html:`<p class="small hssk">${pre}${escH(HB_LABEL[r.b])} · ${escH(hLabel(r.b,r.n,h.arabicnumber))} · ${lk}${mt}</p>`+hCard(r.b,h,t)}}
  catch(e){return {ok:0,html:`<p class="small hssk">${pre}${escH(hLabel(r.b,r.n))} — ${navigator.onLine?"couldn’t load it, try again":"not saved on this phone"}. ${lk}${hssMatch(r)}</p>`}}}
/* the same hadith found in other books / chains: listed, and each opens as its own full card with its own grading
   (a hadith can be graded differently in different books, so no copy is hidden or merged) */
function hssAlso(r){if(!r.also||!r.also.length)return "";
  return `<details class="hssalso" data-also='${escH(JSON.stringify(r.also))}'><summary><span class="hssat">📚 Read the same hadith in ${r.also.length} more place${r.also.length>1?"s":""}</span><span class="hssal">${(L=>L.map((l,i)=>escH((L.indexOf(l)!==L.lastIndexOf(l)?l+" (library no. "+r.also[i].n+")":l)+(r.also[i].ch?" (another chain)":""))).join(" · "))(r.also.map(x=>hLabel(x.b,x.n)))}</span><span class="hssago"><span class="hssgo1">▾ Tap to read them</span><span class="hssgo2">▴ Hide</span></span></summary><p class="small">Each opens with its own chain and its own grading — gradings can differ between books. “Another chain” = an entry that only gives a further chain for this hadith (“with the same chain / like it”), as the book itself places it after the hadith.</p><div class="hssalsoB"></div></details>`}
document.addEventListener("toggle",async e=>{const d=e.target;if(!(d.classList&&d.classList.contains("hssalso"))||!d.open||d.dataset.done)return;d.dataset.done=1;
  const B=d.querySelector(".hssalsoB"),L=JSON.parse(d.dataset.also);B.innerHTML=ldLine("Loading…");
  const cs=await Promise.all(L.map(x=>hssCard(x,"")));B.innerHTML=cs.map(c=>c.html).join("");B.querySelectorAll(".hdtr[data-ai],.hdai").forEach(quranLinks)},true);
/* offline and a result's hadith isn't saved: say so, and offer the home page's offline card (the ← Back pill returns here, results kept) */
function hssOffHTML(){const pwa=typeof isPWA==="function"&&isPWA();
  return `<p class="panel small hdwarn" id="hssOff">📶 You are offline, and some of these hadith aren’t saved on this phone. Connect to the internet to read them${pwa?`, or save the hadith for offline use once: <a class="reflink hssoffgo" href="#home">📥 Save hadith offline (home page)</a>`:" — saving hadith for offline use needs the installed app (Add to Home screen)."}</p>`}
document.addEventListener("click",e=>{if(!(e.target.closest&&e.target.closest("a.hssoffgo")))return;
  let n=0;const go=()=>{const c=$("offl"),d=$("offD");if(location.hash==="#home"&&c&&!c.classList.contains("hide")){c.open=true;if(d)d.open=true;c.scrollIntoView({block:"center"});return}if(++n<15)setTimeout(go,100)};setTimeout(go,60)});
