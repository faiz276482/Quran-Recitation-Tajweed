/* the parts both meaning-search pages share (✨ hadith = HSS, ✨ Qurʾān = QSS). S = the page's state plus what differs:
   p id prefix · hist its history key · dir its index folder · mb index size · ixT name on the bar · files / pack the index ·
   say(text, sub) status line · run · card(r, pre) → {ok, html} · bk(b) name of a book / sūrah · sort(cards) the page's own order (else srLift) */
/* the Urdu word list for Roman Urdu, fetched the first time Roman Urdu is typed (small; kept for offline like the index) */
function srRu(S){if(!S.ru)S.ru=fetch(S.dir+"ur-words.txt").then(r=>{if(!r.ok)throw 0;return r.text()}).then(ruIndex).catch(e=>{S.ru=null;return null});return S.ru}
/* the text actually searched: Roman Urdu becomes Urdu script unless the user turned that off */
async function srQuery(S,q){if(S.ruOff||!ruIsRoman(q))return {q,ur:null};const idx=await srRu(S);if(!idx)return {q,ur:null};const fix=[],u=ruConvert(q,idx,S.ruNo,fix);return u===q?{q,ur:null,fix}:{q:u,ur:u,fix}}
async function srRuShow(S){const e=$(S.p+"Ru"),q=($(S.p+"Q")||{value:""}).value.trim();if(!e)return;
  if(!q||!ruIsRoman(q)){e.innerHTML="";return}
  if(S.ruOff){e.innerHTML=`🔤 Searching your words as typed · <a href="#" id="${S.p}RuOn">turn Roman Urdu into Urdu</a>`;return}
  const t=++S.ruT,{ur,fix}=await srQuery(S,q);if(t!==S.ruT)return;
  e.innerHTML=ur?`🔤 Searching in Urdu:<span dir="rtl" lang="ur" class="hssru">${escH(ur)}</span><a href="#" id="${S.p}RuOff">search my words as typed</a>`:"";
  /* a corrected spelling is said, with one tap to the other reading ("nijaad" read as نجات · use نجد) */
  const bd=x=>`<bdi lang="ur">${escH(x)}</bdi>`;
  if(fix)e.innerHTML+=fix.map(([w,a,b])=>`<span class="hssfix">✎ “${escH(w)}” ${a?"read as "+bd(a):"kept as typed"} · <a href="#" data-ruw="${escH(w)}">${b?"use "+bd(b):"keep as typed"}</a></span>`).join("")}
/* the index files, all from ONE versioned folder, so a phone never mixes two builds */
function srIndex(S){if(S.idx&&S.wk&&S.wk!==HSS.w)S.idx=null;   // the worker that held this index was stopped
  if(!S.idx){S.wk=null;S.idx=(async()=>{const ac=S.ac=new AbortController(),G={n:{},t:performance.now()},F={};
    S.say(S.ixSay,`Runs on your phone. The first time it downloads about ${S.mb} MB.`);
    if(S===HSS)HSS.kwm=null;HSS.ixl=true;
    try{await Promise.all(S.files.map(async f=>{const r=await fetch(S.dir+f,{signal:ac.signal});if(!r.ok)throw new Error("index file "+f+" ("+r.status+")");
      const b=await (await dlRead(S.ixT,r,S.mb*1048576,G,f)).arrayBuffer();F[f.replace(".","_")]=/json$/.test(f)?JSON.parse(new TextDecoder().decode(b)):b}))}
    finally{HSS.ixl=false;if(!HSS.mdl)dlHide()}
    const n=Object.values(F.ids_json).reduce((a,x)=>a+x.length,0),
      m=await hssAsk({type:"index",ids:F.ids_json,n,len:F.len_bin,kwt:F.kw_txt,kwb:F.kw_bin,links:F.links_json,same:F.same_bin,...S.pack(F)},Object.values(F).filter(x=>x instanceof ArrayBuffer));
    S.wk=HSS.w;if(m.type==="error")throw new Error(m.text);
    try{const c=await caches.open("data-v1"),up=S.dir.replace(/[^/]+\/$/,"");for(const k of await c.keys()){const p=new URL(k.url).pathname;if(p.startsWith(up)&&!p.startsWith(S.dir))c.delete(k)}}catch(e){} // drop an older index
  })().catch(e=>{S.idx=null;throw e})}return S.idx}
/* ■ Stop searching: ends the worker (model download, loading, searching) and any index download; nothing half-done is kept */
function srHalt(){dlHide();HSS.mdl=false;[HSS,QSS].forEach(S=>{try{S.ac&&S.ac.abort()}catch(e){}});
  if(HSS.w){HSS.w.terminate();HSS.w=null}HSS.idx=QSS.idx=HSS.kwm=null;const cb=HSS.cb;HSS.cb={};Object.values(cb).forEach(f=>f({type:"error",text:"stopped"}))}
DL.stop["smart search model"]=DL.stop["smart search index"]=DL.stop["Qurʾān search index"]=()=>{const S=[HSS,QSS].find(x=>x.busy);if(S)srStop(S);else srHalt()};   /* no search running = a download from Storage */
function srStop(S){if(!S.busy)return;S.stopped=true;S.tok++;srHalt();srDone(S);S.say("Stopped. Tap Search to try again.")}
function srCard(S){if(S.jov){S.jov=false;jovHide()}}
function srDone(S){srCard(S);S.busy=false;const g=$(S.p+"Go");if(g)g.disabled=false}
/* 🕘 search history: [{q, b (book / sūrah or ""), t (time)}], newest first, at most 50, one entry per text + book. Tapping one
   fills the box and searches again; ✎ only copies it into the box; ✕ deletes one; “Clear history” deletes all (asks first). In Backup. */
function srHist(S){const h=store.get(S.hist);return Array.isArray(h)?h:[]}
function srHistAdd(S,q,b){const h=srHist(S).filter(x=>!(x.q===q&&(x.b||"")===(b||"")));h.unshift({q,b:b||"",t:Date.now()});store.set(S.hist,h.slice(0,50))}
function srHistHTML(S){const h=srHist(S);
  return `<details class="hsshist lkbox" id="${S.p}H"${S.histOpen?" open":""}><summary class="lkr"><span class="lki" aria-hidden="true">🕘</span><span><b>Your searches</b><small>${h.length?h.length+" saved on this phone":"None yet"}</small></span></summary>${h.length?`<ul class="hsshl">${h.map((x,i)=>`<li><button class="hssho" data-hh="${i}" dir="auto">${escH(x.q)}</button><span class="small">${x.b?escH(S.bk(x.b))+" · ":""}${new Date(x.t).toLocaleDateString()}</span><button class="hsshx" data-hhe="${i}" aria-label="Edit this search: ${escH(x.q)}" title="Edit">✎</button><button class="hsshx" data-hhx="${i}" aria-label="Delete this search: ${escH(x.q)}" title="Delete">✕</button></li>`).join("")}</ul><button class="hsshc" id="${S.p}HC">🗑 Clear history</button>`:`<p class="small">Your searches will be listed here. Tap one to search it again.</p>`}</details>`}
function srHistDraw(S){const e=$(S.p+"H");if(!e)return;S.histOpen=e.open;e.outerHTML=srHistHTML(S)}
/* the box, the Roman Urdu line and the history; brings back the last results */
function srMount(S){const q=$(S.p+"Q"),D=$(S.p+"HB"),ru=()=>srRuShow(S);
  D.addEventListener("toggle",e=>{if(e.target.id===S.p+"H")S.histOpen=e.target.open},true);
  D.addEventListener("click",e=>{const at=k=>{const b=e.target.closest(`[data-${k}]`);return b?+b.dataset[k]:null},put=i=>{const it=srHist(S)[i];if(!it)return false;q.value=it.q;const b=$(S.p+"B");if(b)b.value=it.b||"";ru();q.scrollIntoView({block:"center"});return true};
    if(at("hhe")!=null){if(put(at("hhe"))){q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(_){}S.say("Edit your words, then tap Search.")}return}
    if(at("hh")!=null){if(put(at("hh")))S.run();return}
    if(at("hhx")!=null){const h=srHist(S);h.splice(at("hhx"),1);store.set(S.hist,h);srHistDraw(S);return}
    if(e.target.id===S.p+"HC")colAsk("Clear search history?","All "+srHist(S).length+" saved searches will be deleted from this phone.","🗑 Clear history",()=>{store.set(S.hist,[]);srHistDraw(S)})});
  q.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();S.run()}});
  $(S.p+"Try").addEventListener("click",e=>{const b=e.target.closest("[data-srtry]");if(b){q.value=b.dataset.srtry;ru();$(S.p+"Go").focus()}});   /* fills the box; Search stays the user's own tap (the first one downloads) */
  let tm=0;q.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(ru,250)});
  $(S.p+"Ru").addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const w=a.dataset.ruw;if(w){const N=S.ruNo||(S.ruNo=new Set());if(!N.delete(w))N.add(w);ru();return}S.ruOff=a.id===S.p+"RuOff";ru()});
  ru();if(S.res){const n=S.shown;S.shown=0;return srMore(S,n||10)}}
/* one search: ask(Q) sends it and returns the worker's answer; tell(m, Q, words) = the line above the results */
async function srRun(S,o){const q=($(S.p+"Q")||{value:""}).value.trim(),only=($(S.p+"B")||{value:""}).value;
  if(!q){S.say(o.empty);return}
  if(S.busy)return;S.busy=true;S.stopped=false;S.text=q;S.only=only;const tok=++S.tok,go=$(S.p+"Go");if(go)go.disabled=true;
  $(S.p+"Try").classList.add("hide");S.jov=true;jovShow("Searching…","Runs on your phone — nothing is uploaded.",o.aria);jovStopBtn("■ Stop searching",()=>srStop(S),/search/);
  try{keepData();$(S.p+"R").innerHTML="";const Q=await srQuery(S,q);if(tok!==S.tok)return;await srIndex(S);if(tok!==S.tok)return;
    S.say("Searching…",o.sub);const m=await o.ask(Q.q,only?[only]:null);if(tok!==S.tok)return;
    srCard(S);if(m.type==="error")throw new Error(m.text);
    S.res=m.res;S.sah=m.sah;S.miss=m.miss||[];S.qq=Q.q;S.shown=0;srHistAdd(S,q,only);srHistDraw(S);
    S.say(m.res.length?(Q.ur?"Searched in Urdu (from your Roman Urdu). ":"")+o.tell(m,S.miss.map(w=>"“"+w+"”").join(", "),S.miss.length>1?"s":""):"Nothing found.");
    await srMore(S,10)}
  catch(e){if(S.stopped||tok!==S.tok)return;srCard(S);S.say(navigator.onLine?o.fail+String(e.message||e):"You are offline and the search model isn’t saved on this phone yet — search once with internet. ")}
  finally{if(tok===S.tok)srDone(S)}}
/* Qurʾān search: a card with the typed words standing together (📜) may pass the results of its ten whose 🎯 is at least 25 points lower: the
   worker orders by meaning before the texts are read, so it cannot see this. Letting it pass every result was tested and is worse
   (first place 965 → 957 of 1,561); with the 25 points 967, and half-remembered wording 101 → 127 of 304. */
function srLift(c){for(let a=0;a<c.length;a+=10){const o=[];for(const x of c.slice(a,a+10)){let k=o.length;if(x.lz)while(k>0&&!o[k-1].lz&&o[k-1].p<=x.p-25)k--;o.splice(k,0,x)}c.splice(a,o.length,...o)}return c}
/* the next k result cards */
async function srMore(S,k){const R=$(S.p+"R");if(!R||!S.res)return;let fail=0;const tok=S.tok,from=S.shown,part=S.res.slice(from,from+k);S.shown=from+part.length;
  const mb=$(S.p+"More");if(mb)mb.remove();
  const cs=await Promise.all(part.map(async r=>{const c=await S.card(r,"<b>#</b> ");if(!c.ok)fail++;return c})),html=(S.sort||srLift)(cs).map((c,i)=>c.html.replace("<b>#</b> ",`<b>${from+i+1}.</b> `));
  if(tok!==S.tok||!R.isConnected)return;
  R.insertAdjacentHTML("beforeend",(from?"":`<p class="schp"><button type="button" class="bm" data-sch="${escH(S.qq||S.text)}">🎓 What the scholars say about this</button></p>`)+html.join("")+(S.shown<S.res.length?`<button id="${S.p}More" class="hssmore">Show 10 more</button>`:""));
  if(S.after)S.after(R,fail)}
