/* ✨ Qurʾān meaning search (#quran-search): the same worker (js-hsearch), model and 🎯 score as the hadith search, with its own
   index /data/quran-emb/<QSS_V>/ (scripts/make_quran_emb.py: Arabic, Saheeh International, Junagarhi's Urdu and the al-Mukhtaṣar
   tafsīr as four meaning vectors per āyah; the words index uses the Arabic and the two translations only). Results are āyah cards
   with ▶ (the reader's qari) and the āyāt before / after; history in qss-hist. Test: t113. */
const QSS_V="20261221d",QSS_IXMB=11,QSS_KWW=0.1;
/* 🎯 meaning scale for āyāt: full marks from 0.07 above the typical āyah (hadith: 0.05 from 0). On the 600-āyah + 100 made-up
   test (review/quran-search.md) the right āyah shows ≥ 75 in 316 / 524 (was 336) and a made-up claim in 1 / 100 (was 7);
   it changes only the number shown, never the order */
const QSS_PM=[0.03,0.04];
const QSS={idx:null,res:null,shown:0,busy:false,tok:0,miss:[],qq:"",text:"",ru:null,ruOff:false,ruT:0,histOpen:false,au:null,stopped:false,
  p:"qss",hist:"qss-hist",dir:`/data/quran-emb/${QSS_V}/`,mb:QSS_IXMB,ixT:"Qurʾān search index",ixSay:"Loading the Qurʾān search index…",
  files:["ids.json","ar.bin","en.bin","ur.bin","tf.bin","len.bin","kw.txt","kw.bin","links.json","same.bin","ar.txt"],pack:F=>({name:"q",artxt:new TextDecoder().decode(F.ar_txt),bins:{ar:F.ar_bin,en:F.en_bin,ur:F.ur_bin,tf:F.tf_bin}}),
  say:(t,s)=>qssSt(t,s),run:()=>qssRun(),bk:b=>SURAHS[+b-1][1],card:(r,pre)=>qssCard(r,pre)};
function qssSt(t,sub){ldSay($("qssSt"),t);if(QSS.jov)jovText(t,sub)}
const qssNote=()=>srNote(HSS_MODMB+QSS_IXMB);
const qssAbout=()=>`Describe an āyah in your own words (English, Urdu, Roman Urdu or Arabic) and the app lists the āyāt whose meaning is closest. It compares your words with the Arabic, the English (Saheeh International) and Urdu (Muhammad Junagarhi) translations and the al-Mukhtaṣar tafsīr of every āyah. It runs on this phone: the first search downloads the search model (about ${HSS_MODMB} MB, from Hugging Face, shared with the hadith search) and the index (about ${QSS_IXMB} MB) once; after that it also works offline. It finds āyāt by meaning only, so it can miss one or rank it low: always read the āyah itself.`;
/* ⚙ Listen & translation settings on the search page: the same choices as the reader's full-sūrah menu (shared: LMODE, LANG,
   UR_TR, UR_AU, the qari in #rec), so changing one place changes both */
function qssLsTxt(){const o=$("rec").selectedOptions[0],q=o?o.textContent.replace(/\s*\(default\)/,""):"Qari",tr=LANG==="en"?"English":"Urdu"+(UR_AU==="tts"?" (phone voice)":" (recording)");
  return "▶ Listen plays: "+(LMODE==="qari"?"🎙 "+q:LMODE==="tr"?tr+" translation":"🎙 "+q+", then the "+tr+" translation")+" · Urdu text: "+(UR_TR==="jl"?"Jalandhry":"Junagarhi")}
function qssSettings(){qssPlayStop();csBind(csOpen("Settings · āyah search",csAudio()),{after:g=>{if(g==="ut")qssRedraw();qssLsUpd()}})}
function qssLsUpd(){const e=$("qssLs");if(e)e.textContent=qssLsTxt()}
function qssRedraw(){const R=$("qssR");if(!R||!QSS.res)return;qssPlayStop();const n=QSS.shown;R.innerHTML="";QSS.shown=0;srMore(QSS,n||10)}
function qssHTML(){return `<div class="panel hss" id="qssD">  <textarea id="qssQ" rows="2" placeholder="Allah does not burden a soul beyond what it can bear" aria-label="What the āyah says">${escH(QSS.text)}</textarea>
  <div class="small" id="qssRu" aria-live="polite"></div>
  <div class="row2"><select id="qssB" aria-label="Which sūrah"><option value="">All sūrahs</option>${SURAHS.map(x=>`<option value="${x[0]}"${String(x[0])===QSS.only?" selected":""}>${x[0]}. ${escH(x[1])}</option>`).join("")}</select><button id="qssGo" class="lkgo">${icn("search",18)} Search</button></div>
  <p class="small" id="qssLs">${escH(qssLsTxt())}</p></div>${srTry(QSS,["With hardship comes ease","Hearts find rest in the remembrance of Allah"])}<div id="qssHB">${srHistHTML(QSS)}</div>${lkFold({e:"🧪",t:"How it works",s:"Experimental"},`<p>${escH(qssAbout())}</p>`)}<p class="small" id="qssSt" aria-live="polite">${qssNote()}</p><div id="qssR"></div>`}
function renderQss(){const V=$("toolView");V.innerHTML=`${lkHead("Find an āyah",{s:"By its meaning, in the whole Quran",b:"#quran",bt:"Quran",x:`<button type="button" class="lkic" id="qssSet" aria-label="Settings: listen and translation">${icn("gear")}</button>`})}${qssHTML()}`;
  $("qssGo").onclick=qssRun;$("qssSet").onclick=qssSettings;srMount(QSS)}
function qssRun(){return srRun(QSS,{aria:"Searching the Qurʾān",empty:"Type a few words you remember of the āyah first.",sub:"Comparing with every āyah of the Qurʾān.",fail:"Qurʾān search failed: ",
  ask:(q,only)=>hssAsk({type:"search",ix:"q",q,k:60,only,kww:QSS_KWW}),
  tell:(m,ms,s)=>(ms?`No āyah has the word${s} ${ms} in its Arabic or translation (check the spelling), so the results only come near your words. `:"")+"Closest first (by meaning, then shared words). 🎯 shows how close an āyah’s meaning is to your words, not that it says them exactly: read the āyah before quoting it."})}
/* one āyah: Arabic (the app's own Qurʾān data, never typed), Saheeh International, Junagarhi; the sūrah file is the reader's own */
/* the Urdu shown (and read by the phone voice) follows Settings → Urdu translation, shared with the reader (UR_TR); its name is shown */
async function qssUr(s,a){if(UR_TR==="jl"){await jlGet(s);
    if(URJL[s])return [URJL[s][a-1]||"","Fateh Muhammad Jalandhry"]}
  return [TR.ur[s]?TR.ur[s][a-1]:"","Muhammad Junagarhi"]}
async function qssAyah(s,a){await loadSurah(s);const t=TEXTS[s]&&TEXTS[s][a-1];if(!t)throw 0;const [ur,urN]=await qssUr(s,a);return {ar:t.ar,en:TR.en[s]?TR.en[s][a-1]:"",ur,urN}}
const qssAyHTML=(s,a,x)=>`<p class="hdar qsar">${ayCol(s,a)} <span class="qsn">﴿${toAr(a)}﴾</span></p><p class="qsen"><span>${escH(x.en)}</span> <span class="small">(${s}:${a}, Saheeh International)</span></p>${x.ur?`<p class="qsur" dir="rtl" lang="ur">${escH(x.ur)}</p><p class="small qsurn">(${s}:${a}, Urdu: ${escH(x.urN)})</p>`:""}`;
/* āyāt with (almost) the same Arabic (same.bin, e.g. 26:127 = 26:145 = 26:164) come as ONE card: the closest is shown, the
   others are listed here as links */
function qssAlso(r){const A=(r.also||[]).filter(x=>!x.ch);if(!A.length)return "";
  return `<p class="small qsalso">🔁 The same words are also at ${A.map(x=>`<a href="#surah-${x.b}-${x.n}">${x.b}:${x.n}</a>`).join(", ")}</p>`}
async function qssCard(r,pre){const s=+r.b,a=+r.n,nm=SURAHS[s-1][1],lk=`<a href="#surah-${s}-${a}">Open in reader</a>`;
  try{const x=await qssAyah(s,a),lz=hssLafz(QSS.qq||QSS.text,[x.ar,x.en,x.ur]);
    return {ok:1,html:`<p class="small hssk">${pre}Sūrah ${escH(nm)} · ${s}:${a} · ${lk}${hssMatch(r,lz,QSS.miss,"ayah")}</p>${qssAlso(r)}<div class="qsc" data-s="${s}" data-a="${a}">${qssAyHTML(s,a,x)}<div class="qsact"><button data-qplay>▶ Listen</button>${SURAHS[s-1][4]>1?`<button data-qctx>Show the āyāt before and after</button>`:""}</div><div class="qsctx"></div></div>`}}
  catch(e){return {ok:0,html:`<p class="small hssk">${pre}Sūrah ${escH(nm)} · ${s}:${a} — ${navigator.onLine?"couldn’t load it, try again":"not saved on this phone"}. ${lk}${hssMatch(r,0,QSS.miss,"ayah")}</p>`}}}
/* ▶ Listen on a search card: as Settings → Listen plays says (Qari / Translation / Qari + translation), with the translation in the
   chosen language: English = Ibrahim Walk's recording; Urdu = Shamshad Ali Khan's recording, or the phone's Urdu voice reading the card's Urdu */
function qssAu(){if(!QSS.au){QSS.au=new Audio();busyMedia(QSS.au,"Loading the recitation…",()=>[document.querySelector("#qssR [data-qplay].on")])}return QSS.au}
async function qssListen(s,a,card){const tok=QSS.ptok,q=x=>card.querySelector(x),n=q(".qsurn"),el=()=>q(LANG==="ur"?".qsur":".qsen>span");
  const step=f=>new Promise(res=>{QSS.stop=f(res)}),play=(us,o)=>step(done=>playUrls(qssAu(),us,{...o,done}));
  if(LMODE!=="tr")await play(cpUrls(s,a),{el:()=>q(".qsar"),ar:true});
  if(tok===QSS.ptok&&LMODE!=="qari"){if(urVoice())await step(done=>urSpeak((el()||{textContent:""}).textContent,el,done));
    else await play(trAudioUrls(a,s,LANG),{el,same:LANG!=="ur"||!!n&&/Jalandhry/.test(n.textContent)})}
  if(tok===QSS.ptok)QSS.stop=null}
function qssPlayStop(){QSS.ptok=(QSS.ptok||0)+1;if(QSS.stop){const f=QSS.stop;QSS.stop=null;f()}document.querySelectorAll("[data-qplay].on").forEach(b=>{b.classList.remove("on");b.textContent="▶ Listen"})}
document.addEventListener("click",async e=>{const t=e.target;if(!t.closest)return;
  if(t.id==="qssMore"){srMore(QSS,10);return}
  const pl=t.closest("[data-qplay]");
  if(pl){const on=pl.classList.contains("on");qssPlayStop();if(on)return;const c=pl.closest(".qsc");pl.classList.add("on");pl.textContent="■ Stop";
    qssListen(+c.dataset.s,+c.dataset.a,c).then(()=>{if(pl.classList.contains("on")){pl.classList.remove("on");pl.textContent="▶ Listen"}});return}
  const cx=t.closest("[data-qctx]");
  if(cx){const c=cx.closest(".qsc"),B=c.querySelector(".qsctx");if(B.innerHTML){B.innerHTML="";cx.textContent="Show the āyāt before and after";return}
    const s=+c.dataset.s,a=+c.dataset.a,N=SURAHS[s-1][4];B.innerHTML=ldLine("Loading…");
    try{const P=a>1?await qssAyah(s,a-1):null,X=a<N?await qssAyah(s,a+1):null;
      B.innerHTML=(P?`<div class="qsnb"><p class="small"><b>Before:</b> ${s}:${a-1}</p>${qssAyHTML(s,a-1,P)}</div>`:"")+(X?`<div class="qsnb"><p class="small"><b>After:</b> ${s}:${a+1}</p>${qssAyHTML(s,a+1,X)}</div>`:"");cx.textContent="Hide the āyāt before and after"}
    catch(_){B.textContent=navigator.onLine?"Couldn’t load them, try again.":"Not saved on this phone."}}});
addEventListener("hashchange",()=>{if(location.hash!=="#quran-search")qssPlayStop()});
if(navigator.webdriver)window.qssTest=async(q,k,kww)=>{await srIndex(QSS);const Q=await srQuery(QSS,q),m=await hssAsk({type:"search",ix:"q",q:Q.q,k:k||20,kww:kww??QSS_KWW});return {ur:Q.ur,miss:m.miss,res:m.res}}; // tests only (scripts/quran search test set, t113)
async function renderHadith(){arPrewarm();
  const B=$("hdBody"),GR=`<button type="button" class="lkic" data-hset aria-label="Hadith settings: languages, whose grade, voice">${icn("gear")}</button>`,HH=lkHead("Hadith",{s:"Arabic, English and Urdu",x:GR}),HT=n=>`<div class="lkhx"><div class="vt" role="group" aria-label="Hadith"><button data-hgo="#hadith" aria-pressed="${n===0}">Library</button><button data-hgo="#hadith-bookmarks" aria-pressed="${n===1}">${bmk(0,"Bookmarks")} (${HBM.length})</button></div></div>`;
  if(location.hash==="#hadith-bookmarks"){if(!H_KEEP)scrollTo(0,0);B.innerHTML=`${HH}${HT(1)}<p class="small" id="hbCnt" style="margin:0"></p><ul class="list bmlist" id="hbList"></ul>`;renderBookmarks("hadith",$("hbList"),$("hbCnt"),"");return}
  if(location.hash==="#hadith-search"){if(!H_KEEP)scrollTo(0,0);++hTok;
    B.innerHTML=`${lkHead("Search hadith",{s:"By its meaning, in all books",b:"#hadith",bt:"the hadith library",x:GR})}${hssHTML()}`;
    return hssMount()}
  const al=location.hash.slice(8);if(Object.hasOwn(ALB,al)){++hTok;if(!H_KEEP)scrollTo(0,0);renderAlb(al,B);return}
  const m=location.hash.match(/^#hadith(?:-([a-z]+)(?:-(s?)([\d.]+))?)?$/),tok=++hTok;
  if(!m||(m[1]&&!HBOOKS[m[1]])){location.hash="#hadith";return}
  const b=m[1];if(!H_KEEP)scrollTo(0,0);
  const BE=["📕","📗","📘","📙","📔","📒","📓","📖"],bl=(k,i)=>`<li class="on"><a href="#hadith-${k}"><span class="badge">${BE[Object.keys(HBOOKS).indexOf(k)]||"40"}</span><span class="nm"><b>${escH(HB_LABEL[k])}</b><span>${k==="muslim"?"Numbered 1–"+(MUSLIM_MAP.length-1):HBOOKS[k].count.toLocaleString()+" hadith"} · ${HBOOKS[k].secs.length} book${HBOOKS[k].secs.length>1?"s":""}${HB_URDU.has(k)?"":HB_OWN[k]?" · graded · 🤖 English, Urdu":" · no Urdu"}</span></span></a></li>`;
  if(!b){B.innerHTML=`${HH}${HT(0)}
    ${hssLinkHTML()}
    ${(BK=>`<p class="lklab">The six books</p><ul class="list">${BK.slice(0,6).map(bl).join("")}</ul><p class="lklab">More</p><ul class="list">${BK.slice(6).map(bl).join("")}</ul>`)(Object.keys(HBOOKS))}
    ${albRows()}
    ${lkFold({e:"🔎",t:"Check any hadith on Dorar",s:"Paste Arabic words, see the scholars’ verdicts",cls:"drsearch"},dorarBox("",true))}
    <p class="small">Languages and whose grade to show are under the gear. Grades come from the hadith-api dataset. When the chosen scholar has no grade for a hadith, the tag uses al-Albānī, then Zubair ʿAlī Zaʾī; Muwaṭṭaʾ Mālik is graded by Salīm al-Hilālī, and al-Adab al-Mufrad by al-Albānī. Open “All gradings” on any hadith to compare.</p>${H_CREDIT}`;return}
  const bk=HBOOKS[b];
  if(!m[3]){B.innerHTML=`${lkHead(HB_LABEL[b],{b:"#hadith",bt:"the hadith library",s:`${bk.count.toLocaleString()} hadith · ${bk.secs.length} book${bk.secs.length>1?"s":""}`,x:GR})}
    <div class="lkhx"><div class="row2 hdgo"><input type="number" id="hdN" inputmode="numeric" min="1" placeholder="${b==="muslim"?"Hadith number as cited, e.g. 2137":"Hadith number"}" aria-label="Hadith number"><button id="hdGo" class="lkgo">Open</button></div>${vwSwitch("hd-view")}</div>${HB_OWN[b]?hOwnFindHTML(b):""}
    <p class="small" style="margin:0 0 8px">${hCnt(b)}.${HB_SAHIH[b]?" The scholars of hadith accept the connected (musnad) narrations of this collection as authentic.":HB_OWN[b]?" Imam al-Bukhārī’s book on manners. It is not part of his Ṣaḥīḥ and also holds weak reports, so each hadith shows al-Albānī’s grade. The Arabic has no vowel marks, so it isn’t read aloud. The English and Urdu were written by AI (🤖) and no scholar has checked them. Search all books doesn’t have it yet: look for Arabic words here.":" Grades from the scholars are shown on each hadith where the dataset has them."}</p>
    <ul class="list">${bk.secs.map(([sn,nm,a,z])=>`<li class="on"><a href="#hadith-${b}-s${sn}"><span class="badge">${sn}</span><span class="nm"><b>${escH(nm||"Introduction")}</b><span>${hRng(b,a,z)}</span></span></a></li>`).join("")}</ul>${hCredit(b)}`;return}
  let sec,target=0;
  if(m[2])sec=bk.secs.find(x=>x[0]===+m[3]);else{target=+m[3];sec=hSecOf(b,target)}
  if(!sec){B.innerHTML=`${lkHead(HB_LABEL[b],{b:"#hadith-"+b,bt:HB_LABEL[b]})}<p>Hadith ${escH(m[3])} isn’t in this book’s numbering (1–${b==="muslim"?MUSLIM_MAP.length-1:bk.secs[bk.secs.length-1][3]}).</p>`;return}
  const k=bk.secs.indexOf(sec),pv=bk.secs[k-1],nx=bk.secs[k+1];
  const head=`${lkHead(sec[1]||"Introduction",{b:"#hadith-"+b,bt:HB_LABEL[b],s:`${HB_LABEL[b]} · book ${sec[0]} · ${hRng(b,sec[2],sec[3]).toLowerCase()}`,x:vwIcon("hd-view")+GR})}`,LS=!vwCards("hd-view");
  const old=H_KEEP&&B.querySelector(".hdrail,.hdlist"),oldY=old&&old.matches(".hdrail")?old.children[+old.dataset.at].firstElementChild.scrollTop:0;   /* a bookmark or language change draws the page again: same card, same place in it */
  const pn=`<div class="hdpn">${pv?`<a href="#hadith-${b}-s${pv[0]}">‹ ${escH(pv[1]||"Introduction")}</a>`:"<span></span>"}${nx?`<a href="#hadith-${b}-s${nx[0]}">${escH(nx[1])} ›</a>`:""}</div>`;
  B.innerHTML=head+hLoading(target?`Opening ${hLabel(b,target)}…`:`Opening ${sec[1]||"Introduction"}…`);
  try{const [ar,en,ur]=await hSection(b,sec[0]);if(tok!==hTok)return;
    const E={},U={},T={};en.hadiths.forEach(h=>E[h.hadithnumber]=h);if(ur)ur.hadiths.forEach(h=>U[h.hadithnumber]=h);ar.hadiths.forEach(h=>T[h.hadithnumber]={en:E[h.hadithnumber],ur:U[h.hadithnumber]});
    /* one hadith on a card, swiped left and right; the last card ends the chapter */
    const A=ar.hadiths,n=A.length;let at=0,near=0;
    if(target){let bd=1e9;A.forEach((h,i)=>{const d=Math.abs(+h.hadithnumber-target);if(d<bd){bd=d;at=i}});if(bd)near=A[at].hadithnumber}
    B.innerHTML=head+(LS?`<div class="lkhx"><button type="button" class="lksec lkfull" id="hdPick">${icn("search",18)} Go to a number</button></div>`:"")+`<ol class="${LS?"hdlist":"rail hdrail"}"${LS?"":` tabindex="0" aria-label="Hadith cards, swipe left or right"`}>${A.map(()=>`<li><div class="dbody"></div></li>`).join("")}<li><div class="dbody"></div></li></ol>`;
    const T0=at,go=(d,ask)=>{const s=d<0?pv:nx;if(ask)return !!s;if(s)location.hash=d<0?`#hadith-${b}-${s[3]}`:`#hadith-${b}-s${s[0]}`};
    if(old&&LS)at=Math.min(+old.dataset.at||0,n);
    const O={at,hash:i=>i<n?`#hadith-${b}-${A[i].hadithnumber}`:`#hadith-${b}-s${sec[0]}`,out:go,
      fill:i=>i<n?(near&&i===T0?`<p class="small hdmiss">Hadith ${escH(target)} isn’t in this dataset (it skips some numbers) — showing the nearest one, ${escH(near)}.</p>`:"")+hCard(b,A[i],T[A[i].hadithnumber])
        :`<div class="hdend"><b>End of this book</b><p>${escH(sec[1]||"Introduction")}</p>${pn}${hCredit(b)}</div>`,
      done:(e,i)=>{e.querySelectorAll(".hdtr[data-ai],.hdai").forEach(quranLinks);if(i===T0){if(target&&!H_KEEP){const c=e.querySelector(".hd");c&&c.classList.add("now")}if(old&&!LS)requestAnimationFrame(()=>{e.scrollTop=oldY})}},
      bar:i=>railNav(i,n,"Go to a number",i<n?"":"End"),
      pick:()=>{csOpen("Go to a number",`<div class="row2 hdgo"><input type="number" id="hdN" inputmode="numeric" min="1" placeholder="${b==="muslim"?"Hadith number as cited, e.g. 2137":"Hadith number in this book"}" aria-label="Hadith number"><button type="button" id="hdGo" class="lkgo">Open</button></div><div class="lkbox" style="margin-top:12px">${lkRow({h:`#hadith-${b}-s${sec[0]}`,e:"📖",t:"First hadith of this book",s:n+" hadith",at:"data-csx"})}${nx?lkRow({h:`#hadith-${b}-s${nx[0]}`,e:"➡️",t:"Next book",s:nx[1],at:"data-csx"}):""}${lkRow({h:"#hadith-"+b,e:"📁",t:"All books",at:"data-csx"})}</div>`);$("hdN").focus()}};
    if(LS){$("hdPick").onclick=O.pick;longList(B.querySelector(".hdlist"),{...O,jump:!H_KEEP&&at>0})}else railCards(B.querySelector(".hdrail"),O);
  }catch(e){if(tok!==hTok)return;B.innerHTML=head+`<p>Couldn’t load this chapter — check your connection. <button id="hdRetry">Retry</button></p>`}
}
