/* ✨ Qurʾān meaning search (#quran-search): the same worker (js-hsearch), model and 🎯 score as the hadith search, with its own
   index /data/quran-emb/<QSS_V>/ (scripts/make_quran_emb.py: Arabic, Saheeh International, Junagarhi's Urdu and the al-Mukhtaṣar
   tafsīr as four meaning vectors per āyah; the words index uses the Arabic and the two translations only). Results are āyah cards
   with ▶ (the reader's qari) and the āyāt before / after; history in qss-hist. Test: t113. */
const QSS_V="20261221d",QSS_IXMB=11,QSS_KWW=0.1;
/* 🎯 meaning scale for āyāt: full marks from 0.07 above the typical āyah (hadith: 0.05 from 0). On the 600-āyah + 100 made-up
   test (review/quran-search.md) the right āyah shows ≥ 75 in 316 / 524 (was 336) and a made-up claim in 1 / 100 (was 7);
   it changes only the number shown, never the order */
const QSS_PM=[0.03,0.04];
const QSS={idx:null,res:null,shown:0,busy:false,tok:0,miss:[],qq:"",text:"",ru:null,ruOff:false,ruT:0,histOpen:false,au:null,stopped:false};
function qssRu(){if(!QSS.ru)QSS.ru=fetch(`/data/quran-emb/${QSS_V}/ur-words.txt`).then(r=>{if(!r.ok)throw 0;return r.text()}).then(ruIndex).catch(e=>{QSS.ru=null;return null});return QSS.ru}
async function qssQuery(q){if(QSS.ruOff||!ruIsRoman(q))return {q,ur:null};const idx=await qssRu();if(!idx)return {q,ur:null};const u=ruConvert(q,idx);return u===q?{q,ur:null}:{q:u,ur:u}}
async function qssRuShow(){const e=$("qssRu"),q=($("qssQ")||{value:""}).value.trim();if(!e)return;
  if(!q||!ruIsRoman(q)){e.innerHTML="";return}
  if(QSS.ruOff){e.innerHTML=`🔤 Searching your words as typed · <a href="#" id="qssRuOn">turn Roman Urdu into Urdu</a>`;return}
  const t=++QSS.ruT,{ur}=await qssQuery(q);if(t!==QSS.ruT)return;
  e.innerHTML=ur?`🔤 Searching in Urdu:<span dir="rtl" lang="ur" class="hssru">${escH(ur)}</span><a href="#" id="qssRuOff">search my words as typed</a>`:""}
function qssSt(t,sub){const e=$("qssSt");if(e)e.textContent=t;if(QSS.jov)jovText(t,sub)}
function qssIndex(){if(QSS.idx&&QSS.wk&&QSS.wk!==HSS.w)QSS.idx=null;if(!QSS.idx){QSS.wk=null;QSS.idx=(async()=>{const ac=QSS.ac=new AbortController(),base=`/data/quran-emb/${QSS_V}/`,get=async(f,bin)=>{const r=await fetch(base+f,{signal:ac.signal});if(!r.ok)throw new Error("index file "+f+" ("+r.status+")");const b=await r.arrayBuffer();return bin?b:JSON.parse(new TextDecoder().decode(b))};
    qssSt("Loading the Qurʾān search index…",`Runs on your phone. The first time it downloads about ${QSS_IXMB} MB.`);
    const [ids,ar,en,ur,tf,len,kwt,kwb,links,same,atx]=await Promise.all([get("ids.json"),get("ar.bin",1),get("en.bin",1),get("ur.bin",1),get("tf.bin",1),get("len.bin",1),get("kw.txt",1),get("kw.bin",1),get("links.json"),get("same.bin",1),get("ar.txt",1)]);
    const n=Object.values(ids).reduce((a,x)=>a+x.length,0),m=await hssAsk({type:"index",name:"q",ids,n,len,kwt,kwb,links,same,artxt:new TextDecoder().decode(atx),bins:{ar,en,ur,tf}},[ar,en,ur,tf,len,kwt,kwb,same]);QSS.wk=HSS.w;
    if(m.type==="error")throw new Error(m.text);
    try{const c=await caches.open("data-v1");for(const k of await c.keys()){const p=new URL(k.url).pathname;if(p.startsWith("/data/quran-emb/")&&!p.startsWith(base))c.delete(k)}}catch(e){} // drop an older index
  })().catch(e=>{QSS.idx=null;throw e})}return QSS.idx}
function qssStop(){if(!QSS.busy)return;QSS.stopped=true;QSS.tok++;dlHide();try{QSS.ac&&QSS.ac.abort()}catch(e){}if(HSS.w){HSS.w.terminate();HSS.w=null}HSS.idx=null;HSS.kwm=null;QSS.idx=null;const cb=HSS.cb;HSS.cb={};Object.values(cb).forEach(f=>f({type:"error",text:"stopped"}));QSS.jov=false;jovHide();QSS.busy=false;const g=$("qssGo");if(g)g.disabled=false;qssSt("Stopped. Tap Search to try again.")}
function qssHist(){const h=store.get("qss-hist");return Array.isArray(h)?h:[]}
function qssHistAdd(q,b){const h=qssHist().filter(x=>!(x.q===q&&(x.b||"")===(b||"")));h.unshift({q,b:b||"",t:Date.now()});store.set("qss-hist",h.slice(0,50))}
function qssHistHTML(){const h=qssHist();
  return `<details class="hsshist" id="qssH"${QSS.histOpen?" open":""}><summary>🕘 Search history (${h.length})</summary>${h.length?`<ul class="hsshl">${h.map((x,i)=>`<li><button class="hssho" data-qh="${i}" dir="auto">${escH(x.q)}</button><span class="small">${x.b?escH(SURAHS[+x.b-1][1])+" · ":""}${new Date(x.t).toLocaleDateString()}</span><button class="hsshx" data-qhe="${i}" aria-label="Edit this search: ${escH(x.q)}" title="Edit">✎</button><button class="hsshx" data-qhx="${i}" aria-label="Delete this search: ${escH(x.q)}" title="Delete">✕</button></li>`).join("")}</ul><button class="hsshc" id="qssHC">🗑 Clear history</button>`:`<p class="small">Your searches will be listed here. Tap one to search it again.</p>`}</details>`}
function qssHistDraw(){const e=$("qssH");if(!e)return;QSS.histOpen=e.open;e.outerHTML=qssHistHTML()}
const qssNote=()=>`Describe an āyah in your own words (English, Urdu, Roman Urdu or Arabic) and the app lists the āyāt whose meaning is closest. It compares your words with the Arabic, the English (Saheeh International) and Urdu (Muhammad Junagarhi) translations and the al-Mukhtaṣar tafsīr of every āyah. It runs on this phone: the first search downloads the search model (about ${HSS_MODMB} MB, from Hugging Face, shared with the hadith search) and the index (about ${QSS_IXMB} MB) once; after that it also works offline. It finds āyāt by meaning only, so it can miss one or rank it low: always read the āyah itself.`;
/* ⚙ Listen & translation settings on the search page: the same choices as the reader's full-sūrah menu (shared: LMODE, LANG,
   UR_TR, UR_AU, the qari in #rec), so changing one place changes both */
function qssLsTxt(){const o=$("rec").selectedOptions[0],q=o?o.textContent.replace(/\s*\(default\)/,""):"Qari",tr=LANG==="en"?"English":"Urdu"+(UR_AU==="tts"?" (phone voice)":" (recording)");
  return "▶ Listen plays: "+(LMODE==="qari"?"🎙 "+q:LMODE==="tr"?tr+" translation":"🎙 "+q+", then the "+tr+" translation")+" · Urdu text: "+(UR_TR==="jl"?"Jalandhry":"Junagarhi")}
function qssSettings(){qssPlayStop();const el=csOpen("Settings · āyah search",`<div class="csr"><span>Listen plays</span>${csGrp("lm",[["qari","Qari"],["tr","Translation"],["both","Qari + translation"]],LMODE)}</div>
   <div class="csr"><span>Translation audio</span>${csGrp("t",[["en","English"],["ur","اردو","ur"]],LANG)}</div>
   <div class="csr"><span>Urdu translation</span>${csGrp("ut",[["jg","Junagarhi"],["jl","Jalandhry"]],UR_TR)}</div>
   <div class="csr"><span>Urdu translation audio</span>${csGrp("ua",[["rec","Recording"],["tts","Phone voice"]],UR_AU)}</div>
   <p class="small" style="margin:-2px 0 8px">Junagarhi is the translation the Ahl-e-Hadith use. The Urdu recording (Shamshad Ali Khan) reads Jalandhry’s translation; the phone voice reads the Urdu shown on the card. These settings are the same as the Quran reader’s.</p>
   ${csQari()}`);
  el.addEventListener("click",e=>{const b=e.target.closest(".vt button");if(!b)return;const g=b.parentNode.dataset.csg,v=b.dataset.v;
    if(g==="lm")setLmode(v);else if(g==="t")setLang(v);else if(g==="ua")setUrAu(v);else if(g==="ut"){setUrTr(v);qssRedraw()}
    b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));qssLsUpd()});
  csBindAudio(el);el.addEventListener("change",()=>setTimeout(qssLsUpd,0))}
function qssLsUpd(){const e=$("qssLs");if(e)e.textContent=qssLsTxt()}
function qssRedraw(){const R=$("qssR");if(!R||!QSS.res)return;qssPlayStop();const n=QSS.shown;R.innerHTML="";QSS.shown=0;qssMore(n||10)}
function qssHTML(){return `<div class="panel hss" id="qssD"><div class="hssx"><span class="small">🧪 Experimental</span></div>
  <div class="row2 qsset"><button id="qssSet" type="button">⚙ Listen &amp; translation</button><span class="small" id="qssLs">${escH(qssLsTxt())}</span></div>
  <textarea id="qssQ" rows="2" placeholder="e.g. Allah does not burden a soul beyond what it can bear" aria-label="What the āyah says">${escH(QSS.text)}</textarea>
  <div class="small" id="qssRu" aria-live="polite"></div>
  <div class="row2"><select id="qssB" aria-label="Which sūrah"><option value="">All sūrahs</option>${SURAHS.map(x=>`<option value="${x[0]}"${String(x[0])===QSS.only?" selected":""}>${x[0]}. ${escH(x[1])}</option>`).join("")}</select><button id="qssGo">Search</button></div>
  <p class="small" id="qssSt" aria-live="polite">${escH(qssNote())}</p>${qssHistHTML()}</div><div id="qssR"></div>`}
function renderQss(){const V=$("toolView");V.innerHTML=`<a class="back" href="#quran">← Quran</a><h1 style="margin:8px 0 4px">✨ Find an āyah by its meaning</h1><p class="small" style="margin:0 0 8px">Type what you remember of an āyah, in English, Urdu, Roman Urdu or Arabic. Each result shows the āyah with its translation; tap “Open in reader” to read it in its sūrah.</p>${qssHTML()}`;
  const q=$("qssQ");
  $("qssGo").onclick=qssRun;$("qssSet").onclick=qssSettings;
  q.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();qssRun()}});
  let tm=0;q.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(qssRuShow,250)});
  $("qssRu").addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();QSS.ruOff=a.id==="qssRuOff";qssRuShow()});
  $("qssD").addEventListener("toggle",e=>{if(e.target.id==="qssH")QSS.histOpen=e.target.open},true);
  $("qssD").addEventListener("click",e=>{const o=e.target.closest("[data-qh]"),x=e.target.closest("[data-qhx]"),ed=e.target.closest("[data-qhe]");
    const put=it=>{q.value=it.q;const b=$("qssB");if(b)b.value=it.b||"";qssRuShow();q.scrollIntoView({block:"center"})};
    if(ed){const it=qssHist()[+ed.dataset.qhe];if(!it)return;put(it);q.focus();qssSt("Edit your words, then tap Search.");return}
    if(o){const it=qssHist()[+o.dataset.qh];if(!it)return;put(it);qssRun();return}
    if(x){const h=qssHist();h.splice(+x.dataset.qhx,1);store.set("qss-hist",h);qssHistDraw();return}
    if(e.target.id==="qssHC")colAsk("Clear search history?","All "+qssHist().length+" saved searches will be deleted from this phone.","🗑 Clear history",()=>{store.set("qss-hist",[]);qssHistDraw()})});
  qssRuShow();if(QSS.res){const n=QSS.shown;QSS.shown=0;qssMore(n||10)}}
async function qssRun(){const q=($("qssQ")||{value:""}).value.trim(),only=($("qssB")||{value:""}).value;
  if(!q){qssSt("Type a few words you remember of the āyah first.");return}
  if(QSS.busy)return;QSS.busy=true;QSS.stopped=false;QSS.text=q;QSS.only=only;const tok=++QSS.tok,go=$("qssGo");if(go)go.disabled=true;
  QSS.jov=true;jovShow("Searching…","Runs on your phone — nothing is uploaded.","Searching the Qurʾān");jovStopBtn("■ Stop searching",qssStop);
  try{try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
    $("qssR").innerHTML="";const Q=await qssQuery(q);if(tok!==QSS.tok)return;await qssIndex();if(tok!==QSS.tok)return;qssSt("Searching…","Comparing with every āyah of the Qurʾān.");
    const m=await hssAsk({type:"search",ix:"q",q:Q.q,k:60,only:only?[only]:null,kww:QSS_KWW});if(tok!==QSS.tok)return;
    QSS.jov=false;jovHide();if(m.type==="error")throw new Error(m.text);
    QSS.res=m.res;QSS.miss=m.miss||[];QSS.qq=Q.q;QSS.shown=0;qssHistAdd(q,only);qssHistDraw();const ms=QSS.miss.map(w=>"“"+w+"”").join(", ");
    qssSt(m.res.length?(Q.ur?"Searched in Urdu (from your Roman Urdu). ":"")+(ms?`No āyah has the word${QSS.miss.length>1?"s":""} ${ms} in its Arabic or translation (check the spelling), so the results only come near your words. `:"")+"Closest first (by meaning, then shared words). 🎯 shows how close an āyah’s meaning is to your words, not that it says them exactly: read the āyah before quoting it.":"Nothing found.");
    await qssMore(10)}
  catch(e){if(QSS.stopped||tok!==QSS.tok)return;QSS.jov=false;jovHide();qssSt((navigator.onLine?"Qurʾān search failed: ":"You are offline and the search model isn’t saved on this phone yet — search once with internet. ")+(navigator.onLine?String(e.message||e):""))}
  finally{if(tok===QSS.tok){if(QSS.jov){QSS.jov=false;jovHide()}QSS.busy=false;const g=$("qssGo");if(g)g.disabled=false}}}
/* one āyah: Arabic (the app's own Qurʾān data, never typed), Saheeh International, Junagarhi; the sūrah file is the reader's own */
/* the Urdu shown (and read by the phone voice) follows Settings → Urdu translation, shared with the reader (UR_TR); its name is shown */
async function qssUr(s,a){if(UR_TR==="jl"){if(!URJL[s])try{const r=await fetch(`/data/ur-jalandhry/${s}.json`);if(r.ok)URJL[s]=await r.json()}catch(e){}
    if(URJL[s])return [URJL[s][a-1]||"","Fateh Muhammad Jalandhry"]}
  return [TR.ur[s]?TR.ur[s][a-1]:"","Muhammad Junagarhi"]}
async function qssAyah(s,a){await loadSurah(s);const t=TEXTS[s]&&TEXTS[s][a-1];if(!t)throw 0;const [ur,urN]=await qssUr(s,a);return {ar:t.ar,en:TR.en[s]?TR.en[s][a-1]:"",ur,urN}}
const qssAyHTML=(s,a,x)=>`<p class="hdar qsar">${escH(x.ar)} <span class="qsn">﴿${toAr(a)}﴾</span></p><p class="qsen">${escH(x.en)} <span class="small">(${s}:${a}, Saheeh International)</span></p>${x.ur?`<p class="qsur" dir="rtl" lang="ur">${escH(x.ur)}</p><p class="small qsurn">(${s}:${a}, Urdu: ${escH(x.urN)})</p>`:""}`;
/* āyāt with (almost) the same Arabic (same.bin, e.g. 26:127 = 26:145 = 26:164) come as ONE card: the closest is shown, the
   others are listed here as links */
function qssAlso(r){const A=(r.also||[]).filter(x=>!x.ch);if(!A.length)return "";
  return `<p class="small qsalso">🔁 The same words are also at ${A.map(x=>`<a href="#surah-${x.b}-${x.n}">${x.b}:${x.n}</a>`).join(", ")}</p>`}
async function qssCard(r,pre){const s=+r.b,a=+r.n,nm=SURAHS[s-1][1],lk=`<a href="#surah-${s}-${a}">Open in reader</a>`;
  try{const x=await qssAyah(s,a),lz=hssLafz(QSS.qq||QSS.text,[x.ar,x.en,x.ur]);
    return {ok:1,html:`<p class="small hssk">${pre}Sūrah ${escH(nm)} · ${s}:${a} · ${lk}${hssMatch(r,lz,QSS.miss,"ayah")}</p>${qssAlso(r)}<div class="qsc" data-s="${s}" data-a="${a}">${qssAyHTML(s,a,x)}<div class="qsact"><button data-qplay>▶ Listen</button>${SURAHS[s-1][4]>1?`<button data-qctx>Show the āyāt before and after</button>`:""}</div><div class="qsctx"></div></div>`}}
  catch(e){return {ok:0,html:`<p class="small hssk">${pre}Sūrah ${escH(nm)} · ${s}:${a} — ${navigator.onLine?"couldn’t load it, try again":"not saved on this phone"}. ${lk}${hssMatch(r,0,QSS.miss,"ayah")}</p>`}}}
async function qssMore(k){const R=$("qssR");if(!R||!QSS.res)return;const tok=QSS.tok,from=QSS.shown,part=QSS.res.slice(from,from+k);QSS.shown=from+part.length;
  const mb=$("qssMore");if(mb)mb.remove();
  const html=await Promise.all(part.map(async(r,i)=>(await qssCard(r,`<b>${from+i+1}.</b> `)).html));
  if(tok!==QSS.tok||!R.isConnected)return;
  R.insertAdjacentHTML("beforeend",html.join("")+(QSS.shown<QSS.res.length?`<button id="qssMore" class="hssmore">Show 10 more</button>`:""))}
/* ▶ Listen on a search card: as Settings → Listen plays says (Qari / Translation / Qari + translation), with the translation in the
   chosen language: English = Ibrahim Walk's recording; Urdu = Shamshad Ali Khan's recording, or the phone's Urdu voice reading the card's Urdu */
async function qssListen(s,a,card){const tok=QSS.ptok,alive=()=>tok===QSS.ptok;
  const urls=U=>new Promise(res=>{let i=0;const au=QSS.au=new Audio();const nx=async()=>{if(!alive())return res();if(i>=U.length)return res();let u=U[i++];
      if(u.startsWith("api:")){try{const j=await (await fetch(u.slice(4))).json();u=j.data.audio||j.data.audioSecondary&&j.data.audioSecondary[0]}catch(e){u=""}if(!u||!alive())return nx()}
      au.src=u;au.play().catch(()=>{})};au.onerror=nx;au.onended=()=>res();nx()});
  const say=t=>new Promise(res=>{if(!t)return res();const u=new SpeechSynthesisUtterance(t),v=ttsVoice("ur");u.lang=v?v.lang:"ur-PK";if(v)u.voice=v;u.rate=0.95;u.onend=u.onerror=()=>res();QSS.tts=true;try{speechSynthesis.cancel()}catch(e){}speechSynthesis.speak(u)});
  if(LMODE!=="tr")await urls(cpUrls(s,a));
  if(!alive()||LMODE==="qari")return;
  if(LANG==="ur"&&UR_AU==="tts"&&"speechSynthesis" in window&&ttsVoices("ur").length){const p=card.querySelector(".qsur");await say(p?p.firstChild.textContent.replace(/[()]/g," ").trim():"");QSS.tts=false;return}
  await urls(trAudioUrls(a,s,LANG))}
function qssPlayStop(){QSS.ptok=(QSS.ptok||0)+1;if(QSS.au){QSS.au.pause();QSS.au=null}if(QSS.tts){QSS.tts=false;try{speechSynthesis.cancel()}catch(e){}}document.querySelectorAll("[data-qplay].on").forEach(b=>{b.classList.remove("on");b.textContent="▶ Listen"})}
document.addEventListener("click",async e=>{const t=e.target;if(!t.closest)return;
  if(t.id==="qssMore"){qssMore(10);return}
  const pl=t.closest("[data-qplay]");
  if(pl){const on=pl.classList.contains("on");qssPlayStop();if(on)return;const c=pl.closest(".qsc");pl.classList.add("on");pl.textContent="■ Stop";
    qssListen(+c.dataset.s,+c.dataset.a,c).then(()=>{if(pl.classList.contains("on")){pl.classList.remove("on");pl.textContent="▶ Listen"}});return}
  const cx=t.closest("[data-qctx]");
  if(cx){const c=cx.closest(".qsc"),B=c.querySelector(".qsctx");if(B.innerHTML){B.innerHTML="";cx.textContent="Show the āyāt before and after";return}
    const s=+c.dataset.s,a=+c.dataset.a,N=SURAHS[s-1][4];B.textContent="Loading…";
    try{const P=a>1?await qssAyah(s,a-1):null,X=a<N?await qssAyah(s,a+1):null;
      B.innerHTML=(P?`<div class="qsnb"><p class="small"><b>Before:</b> ${s}:${a-1}</p>${qssAyHTML(s,a-1,P)}</div>`:"")+(X?`<div class="qsnb"><p class="small"><b>After:</b> ${s}:${a+1}</p>${qssAyHTML(s,a+1,X)}</div>`:"");cx.textContent="Hide the āyāt before and after"}
    catch(_){B.textContent=navigator.onLine?"Couldn’t load them, try again.":"Not saved on this phone."}}});
addEventListener("hashchange",()=>{if(location.hash!=="#quran-search")qssPlayStop()});
if(navigator.webdriver)window.qssTest=async(q,k,kww)=>{await qssIndex();const Q=await qssQuery(q),m=await hssAsk({type:"search",ix:"q",q:Q.q,k:k||20,kww:kww??QSS_KWW});return {ur:Q.ur,miss:m.miss,res:m.res}}; // tests only (scripts/quran search test set, t113)
async function renderHadith(){arPrewarm();
  const B=$("hdBody"),HT=n=>`<div class="vt" role="group" aria-label="Hadith" style="margin:6px 0 10px"><button data-hgo="#hadith" aria-pressed="${n===0}">📚 Library</button><button data-hgo="#hadith-bookmarks" aria-pressed="${n===1}">★ Bookmarks (${HBM.length})</button></div>`;
  if(location.hash==="#hadith-bookmarks"){if(!H_KEEP)scrollTo(0,0);B.innerHTML=`<button class="back" data-hgo="#home">← Home</button><h1 style="margin:8px 0 4px">Hadith</h1>${HT(1)}<p class="small" id="hbCnt" style="margin:0"></p><ul class="list bmlist" id="hbList"></ul>`;renderBookmarks("hadith",$("hbList"),$("hbCnt"),"");return}
  if(location.hash==="#hadith-search"){if(!H_KEEP)scrollTo(0,0);++hTok;
    B.innerHTML=`<button class="back" data-hgo="#hadith">← Hadith library</button><h1 style="margin:8px 0 4px">✨ Find a hadith by its meaning</h1><p class="small" style="margin:0 0 8px">Type what you remember, in English, Urdu, Roman Urdu or Arabic. Results are this app’s own hadith cards, with their gradings.</p>${hssHTML()}`;
    return hssMount()}
  const m=location.hash.match(/^#hadith(?:-([a-z]+)(?:-(s?)([\d.]+))?)?$/),tok=++hTok;
  if(!m||(m[1]&&!HBOOKS[m[1]])){location.hash="#hadith";return}
  const b=m[1];if(!H_KEEP)scrollTo(0,0);
  if(!b){B.innerHTML=`<button class="back" data-hgo="#home">← Home</button><h1 style="margin:8px 0 4px">Hadith</h1>${HT(0)}
    <p class="small" style="margin:0 0 8px">Read hadith in Arabic with English and Urdu together (show or hide either), bookmark them and add notes. Your hadith bookmarks are in the ★ Bookmarks tab, and with your āyāt on the home menu’s Bookmarks page.</p>${hLangBar()}
    <div class="row2 hdgo"><label for="hdGr" class="small" style="align-self:center">Darjah tag follows</label><select id="hdGr">${["Al-Albani","Zubair Ali Zai","Shuaib Al Arnaut"].map(x=>`<option value="${x}"${x===HGRADER?" selected":""}>${HG_NAME[x]}</option>`).join("")}</select></div>
    <p class="small" style="margin:0 0 8px">Grades come from the hadith-api dataset. When the chosen scholar has no grade for a hadith, the tag uses al-Albānī, then Zubair ʿAlī Zaʾī; Muwaṭṭaʾ Mālik is graded by Salīm al-Hilālī. Tap “All gradings” on any hadith to compare.</p>
    ${hssLinkHTML()}
    <details class="drsearch"><summary><b>🔎 Check any hadith on Dorar</b> <span class="small">— paste Arabic words, see the scholars’ verdicts</span></summary>${dorarBox("",true)}</details>
    <ul class="list">${Object.keys(HBOOKS).map(k=>`<li class="on"><a href="#hadith-${k}"><span class="badge">📜</span><span class="nm"><b>${escH(HB_LABEL[k])}</b><span>${k==="muslim"?"Numbered 1–"+(MUSLIM_MAP.length-1):HBOOKS[k].count.toLocaleString()+" hadith"} · ${HBOOKS[k].secs.length} book${HBOOKS[k].secs.length>1?"s":""}${HB_URDU.has(k)?" · Arabic, English, Urdu":" · Arabic, English"}</span></span></a></li>`).join("")}</ul>${H_CREDIT}`;return}
  const bk=HBOOKS[b];
  if(!m[3]){B.innerHTML=`<button class="back" data-hgo="#hadith">← Hadith library</button><h1 style="margin:8px 0 4px">${escH(HB_LABEL[b])}</h1>
    <p class="small" style="margin:0 0 8px">${hCnt(b)}.${HB_SAHIH[b]?" The scholars of hadith accept the connected (musnad) narrations of this collection as authentic.":" Grades from the scholars are shown on each hadith where the dataset has them."}</p>
    <div class="row2 hdgo"><input type="number" id="hdN" inputmode="numeric" min="1" placeholder="${b==="muslim"?"Go to hadith number (as cited, e.g. 2137)":"Go to hadith number"}" aria-label="Hadith number"><button id="hdGo">Open</button></div>
    <ul class="list">${bk.secs.map(([sn,nm,a,z])=>`<li class="on"><a href="#hadith-${b}-s${sn}"><span class="badge">${sn}</span><span class="nm"><b>${escH(nm||"Introduction")}</b><span>${hRng(b,a,z)}</span></span></a></li>`).join("")}</ul>${H_CREDIT}`;return}
  let sec,target=0;
  if(m[2])sec=bk.secs.find(x=>x[0]===+m[3]);else{target=+m[3];sec=hSecOf(b,target)}
  if(!sec){B.innerHTML=`<button class="back" data-hgo="#hadith-${b}">← ${escH(HB_LABEL[b])}</button><p>Hadith ${escH(m[3])} isn’t in this book’s numbering (1–${b==="muslim"?MUSLIM_MAP.length-1:bk.secs[bk.secs.length-1][3]}).</p>`;return}
  const k=bk.secs.indexOf(sec),pv=bk.secs[k-1],nx=bk.secs[k+1];
  const head=`<button class="back" data-hgo="#hadith-${b}">← ${escH(HB_LABEL[b])}</button><h1 style="margin:8px 0 2px">${escH(sec[1]||"Introduction")}</h1><p class="small" style="margin:0">${escH(HB_LABEL[b])} · book ${sec[0]} · ${hRng(b,sec[2],sec[3]).toLowerCase()}</p>${hLangBar()}`;
  const pn=`<div class="hdpn">${pv?`<a href="#hadith-${b}-s${pv[0]}">← ${escH(pv[1]||"Introduction")}</a>`:"<span></span>"}${nx?`<a href="#hadith-${b}-s${nx[0]}">${escH(nx[1])} →</a>`:""}</div>`;
  B.innerHTML=head+hLoading(target?`Opening ${hLabel(b,target)}…`:`Opening ${sec[1]||"Introduction"}…`);
  try{const [ar,en,ur]=await hSection(b,sec[0]);if(tok!==hTok)return;
    const E={},U={},T={};en.hadiths.forEach(h=>E[h.hadithnumber]=h);if(ur)ur.hadiths.forEach(h=>U[h.hadithnumber]=h);ar.hadiths.forEach(h=>T[h.hadithnumber]={en:E[h.hadithnumber],ur:U[h.hadithnumber]});
    B.innerHTML=head+ar.hadiths.map(h=>hCard(b,h,T[h.hadithnumber])).join("")+pn+H_CREDIT;B.querySelectorAll(".hdtr[data-ai],.hdai").forEach(quranLinks);
    if(target&&!H_KEEP){let el=$(hId(target)),near=0;
      if(!el){let bd=1e9,bh=null;ar.hadiths.forEach(h=>{const d=Math.abs(+h.hadithnumber-target);if(d<bd){bd=d;bh=h}});if(bh){el=$(hId(bh.hadithnumber));near=bh.hadithnumber}}
      if(el){el.classList.add("now");if(near)el.insertAdjacentHTML("beforebegin",`<p class="small hdmiss">Hadith ${escH(target)} isn’t in this dataset (it skips some numbers) — showing the nearest one, ${escH(near)}.</p>`);hAnchor(el,tok)}}
  }catch(e){if(tok!==hTok)return;B.innerHTML=head+`<p>Couldn’t load this chapter — check your connection. <button id="hdRetry">Retry</button></p>`}
}
