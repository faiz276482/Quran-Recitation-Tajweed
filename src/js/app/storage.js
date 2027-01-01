/* 🗄️ Storage & data (#storage): one page for everything this app keeps on the phone. Downloads (models, saved hadith, Quran
   files: Cache Storage) are measured file by file and can be downloaded or deleted; your own data (localStorage) can be deleted
   per kind; the Backup panel is the home screen's; Reset clears everything (needs internet: the app downloads itself again). */
var ST={dl:{},scan:null};   /* var: hssSt reads ST.dl */
const ST_ORT="https://cdn.jsdelivr.net/npm/onnxruntime-web@",ST_HADP=/^\/data\/(hadith-extra|hadith-ar|hadith-ai-ur|hadith-sn|hadith-ar-sn|hadith-alb|hadith-lib)\//;
const stMB=b=>b>=1073741824?(b/1073741824).toFixed(2)+" GB":b>=1048576?(b/1048576).toFixed(1)+" MB":b>=1024?Math.round(b/1024)+" KB":b+" bytes";
/* parts: [key, name, test(cache, url, path)]; an entry belongs to the first part that claims it.
   Every group (owner's rule 2026-12-21, checked by t107 for all groups, so a NEW group must follow it too):
   - dl()       brings back whatever ✕ / 🗑 can delete (required unless keep:1, which has no delete button);
   - ok(h,n,H)  ✓ saved: h(part) / n(part) = this group's files, H(group, part) = another group's;
   - opt:[…]    parts that may be missing while ok stays true (an option not chosen now, e.g. the high-accuracy model);
   - need(H)    optional: false = nothing to bring back for the current choices (no button, a note instead: needNote);
   - all        true / false / ()=>bool: included in “⤓ Download everything” (what the whole app needs to work offline);
   - stop       name of its download in DL.stop: the card then has ■ Stop while it downloads (it asks first)
   - pwa:1      only the installed app saves it (Download everything skips it in a browser tab and says so). */
const ST_DL=[
 {id:"chk",em:"🎙️",s:"Listens and marks mistakes",t:"Recitation checker",d:"Listens to your recitation and marks mistakes. Downloads the first time you tap the mic.",
  parts:[["std","Standard model",(c,u)=>c==="tajweed-v1"&&/HisnLabs\/tajweed-v2\/.*model-int8/.test(u)],["high","High-accuracy model",(c,u)=>c==="tajweed-v1"&&/HisnLabs\/tajweed-v2\/.*model-fp32/.test(u)],
   ["py","Python engine and its packages",(c,u)=>c==="tajweed-v1"&&/pyodide|pypi\.org|pythonhosted|^https:\/\/local\//.test(u)]],
  ok:h=>h(chkQ())&&h("py"),opt:["std","high"],all:1,stop:"recitation checker",dl:()=>engineReady(),busy:()=>engineState==="loading",after:pk=>{if((!pk||pk==="high")&&chkQ()==="high"){store.set("chk-q","std");try{chkSync()}catch(e){}}},   /* high model gone → back to the default (Standard) */dlTxt:()=>"Download ("+(chkQ()==="high"?"high accuracy, ":"standard, ")+chkMB()+")"},
 {id:"voice",em:"🗣️",s:"Reads duʿāʾ and hadith",t:"Natural Arabic voice",d:"Reads duʿāʾ and hadith aloud when “Natural voice” is chosen.",
  parts:[["voice","Voice model",(c,u)=>c==="tajweed-v1"&&u.includes("rhasspy/piper-voices")],["ph","Pronunciation files",(c,u)=>c==="tajweed-v1"&&u.includes("piper-wasm")]],
  ok:h=>h("voice")&&h("ph"),all:()=>ttsUsePiper(),dlTxt:()=>"Download (about 112 MB)",stop:"Arabic voice",dl:()=>arReady(),busy:()=>arWState==="loading",after:()=>{if(store.get("tts-voice-ar")==="piper")store.set("tts-voice-ar","")}},   /* voice gone → back to the phone’s voice (default) */
 {id:"ort",em:"⚙️",s:"Runs the checker and the voice",t:"Model runner",d:"Runs the checker and the natural voice on this phone. Shared by both: delete it only if you deleted them too.",
  parts:[["ort","ONNX Runtime",(c,u)=>c==="tajweed-v1"&&u.startsWith(ST_ORT)]],ok:h=>h("ort"),all:1,
  need:H=>H("chk")||H("voice"),needNote:"Not needed now: it downloads with the recitation checker or the natural voice.",
  stop:"recitation checker",dl:()=>engineReady()},   /* the checker's loader fetches the runtime (and the checker's own files, if those were deleted too) */
 {id:"hss",em:"✨",s:"Hadith and Quran, by meaning",t:"Smart search (hadith and Qurʾān)",d:"Finds a hadith or an āyah by its meaning. One model and model runner for both, and a search index for each.",
  parts:[["model","Search model and tokenizer",(c,u)=>c==="hsearch-v1"&&u.includes("huggingface.co")],["run","Model runner",(c,u)=>c==="hsearch-v1"&&u.startsWith(ST_ORT)],["ix","Hadith search index",(c,u,p)=>c==="data-v1"&&p.startsWith("/data/hadith-emb/")],["qix","Qurʾān search index",(c,u,p)=>c==="data-v1"&&p.startsWith("/data/quran-emb/")]],
  ok:h=>h("model")&&h("run")&&h("ix")&&h("qix"),all:1,dlTxt:()=>"Download (about 253 MB)",stop:"smart search model",dl:async()=>{await srIndex(HSS);await srIndex(QSS);const m=await hssAsk({type:"init"});if(m.type==="error")throw new Error(m.text)},busy:()=>!!HSS.busy||!!QSS.busy,
  after:()=>{if(HSS.busy||QSS.busy)return;if(HSS.w){HSS.w.terminate();HSS.w=null}HSS.idx=null;HSS.kwm=null;QSS.idx=null}},
 {id:"hadith",em:"📚",s:"For offline reading",t:"Hadith saved for offline",d:"The hadith books you opened or saved for offline use, with the app's fixes and extra translations.",
  parts:[["ar","Arabic",(c,u)=>c==="hadith-v1"&&/\/ara-/.test(u)],["en","English (it also holds the gradings)",(c,u)=>c==="hadith-v1"&&/\/eng-/.test(u)],
   ["ur","Urdu (with the AI-written Urdu where the source has none)",(c,u,p)=>c==="hadith-v1"&&/\/urd-/.test(u)||c==="data-v1"&&p.startsWith("/data/hadith-ai-ur/")],
   ["fix","Fixes, extra data, al-Adab al-Mufrad",(c,u,p)=>c==="hadith-v1"||c==="data-v1"&&ST_HADP.test(p)]],
  ok:h=>h("ar")&&h("en")&&(!OFFL.ur||h("ur"))&&OFFL.rev===HOFF_REV,opt:["ur"],pwa:1,all:1,
  /* Download everything saves all three languages (owner's rule 2026-12-21); the card's own Download keeps the Urdu choice */
  allT:"Hadith for offline (Arabic, English and Urdu)",allOk:h=>h("ar")&&h("en")&&h("ur")&&OFFL.ur&&OFFL.rev===HOFF_REV,
  stop:"hadith",allDl:async()=>{OFFL.ur=true;store.set("hadith-off",OFFL);await offHadith()},dl:()=>offHadith(),busy:()=>OFF.busy,dlTxt:()=>"Save all for offline ("+offHSize()+")",
  after:pk=>{if(pk==="ur"){OFFL.ur=false;store.set("hadith-off",OFFL)}   /* Urdu deleted → not chosen any more; Arabic + English stay complete */
    else if(pk){delete OFFL.rev;store.set("hadith-off",OFFL)}   /* Arabic / English / fixes deleted → ⤓ Download saves what is missing */
    else{delete OFFL.rev;delete OFFL.set;OFFL.ur=HTR.ur;try{localStorage.removeItem("hadith-off")}catch(e){}}try{offRefresh()}catch(e){}}},   /* back to the defaults (Urdu as shown in the reader) */
 {id:"quran",em:"📖",s:"All sūrahs",t:"Quran text",d:"Sūrah files, the practice word list and the duʿāʾ search. Small; the installed app saves them again by itself when it is online.",
  parts:[["sur","Sūrah files",(c,u,p)=>c==="data-v1"&&/^\/data\/surahs\//.test(p)],["lex","Practice word list",(c,u,p)=>c==="data-v1"&&p==="/data/pt-lex.json"],["dq","Āyāt of the duʿāʾ, for their search",(c,u,p)=>c==="data-v1"&&p==="/data/dua-quran.json"]],
  ok:(h,n)=>n("sur")>=114&&h("lex")&&h("dq"),pwa:1,all:1,dl:()=>offQuran(),busy:()=>OFF.q},
 {id:"mosque",em:"📍",s:"Within 10 km of you",t:"Mosque Finder list",d:"The masjids within 10 km of your place, for offline use (usually well under 1 MB). To save another city too, open it in Mosque Finder.",
  parts:[["near","Around your place",(c,u,p)=>c==="data-v1"&&p.startsWith("/data/mosques/")&&(p.endsWith("/index.json")||!!MF.near&&MF.near.has(p))],["far","Other places you opened",(c,u,p)=>c==="data-v1"&&p.startsWith("/data/mosques/")]],
  ok:(h,n)=>h("near")&&!!MF.near&&n("near")>MF.near.size,opt:["far"],all:1,need:()=>!!nzPlace(),needNote:"Choose your place in Mosque Finder first; then its masjids can be saved.",dl:()=>mfSave(),after:()=>{MF.ix=null;MF.T={}}},
 {id:"adhan",em:"🔔",s:"For reminders",t:"Adhan sound",d:"The adhan you chose for prayer reminders (Namaz → Reminders).",
  parts:[["snd","Adhan sound",c=>c==="adhan-v1"]],ok:h=>h("snd"),del:()=>ntSndDrop(),all:0,
  need:()=>!!ntSndMeta()||ntSndLast(),needNote:"No adhan sound chosen. Pick one in Namaz → Reminders.",
  dlTxt:()=>{const x=ntSndLast();return "Download again"+(x?" ("+x[1]+")":"")},
  stop:"adhan sound",dl:async()=>{const x=ntSndLast();if(!x)throw new Error("pick it again in Namaz → Reminders");await ntSndGet(x);const C=ntCfg();C.snd="w:"+x[0];store.set("nt-cfg",C);store.set("nt-snd-last",null)}},   /* the online sound deleted here (deleting turned the sound Off) */
 {id:"qari",em:"🎧",s:"Sūrahs you saved",t:"Recitation audio",d:"Sūrahs or sections you saved with ⤓ Save audio. They play without internet.",
  parts:[["qr","Recordings",c=>c==="qari-v1"]],ok:h=>h("qr"),all:0,rows:qdRows,
  need:()=>(store.get("qari-gone")||[]).length>0,needNote:"Nothing saved yet. Open a sūrah and tap ⤓ Save audio.",dlTxt:()=>"Download again",
  stop:"recitation",busy:()=>!!QD.on,dl:()=>qdAgain(),del:async()=>{await stDelete("qari");qdAllGone()}},
 {id:"other",em:"🗂️",s:"Kept while you read",t:"Other saved files",d:"Fonts, tafsīr, translations and other files kept while you read. They download again when needed.",
  parts:[["rt","Other files",c=>!/^shell-/.test(c)&&c!=="nt-v1"]],ok:h=>h("rt"),all:1,refetch:1,
  need:()=>stGone("other").length>0,needNote:"Kept while you read; they download again when needed.",dl:()=>stRefetch("other")},
 {id:"app",em:"📱",s:"Opens without internet",t:"The app itself",d:"Lets the app open without internet. It updates itself; it can only be removed with “Reset the whole app”.",
  parts:[["shell","App files",c=>/^shell-/.test(c)||c==="nt-v1"]],ok:h=>h("shell"),keep:1}];
const ST_MINE=[["bm","🔖","Āyah and muṣḥaf page bookmarks",k=>k==="bookmarks"||k==="mus-bm"],["hbm","📜","Hadith bookmarks and notes",k=>k==="hadith-bookmarks"],["col","📁","Quran collections",k=>k==="collections"],
 ["stars","🔖","Bookmarked sūrahs",k=>k==="stars"],["fav","🤲","Favourite duʿāʾ and sections",k=>k==="dua-fav"],["prog","🎯","Practice scores and reading places",k=>k==="fatiha-best"||k==="fatiha-cur"||k==="last-read"||/^(best|cur)-\d+$/.test(k)],
 ["kh","📖","Khatm plan",k=>k==="khatm"],["rv","🧠","Hifz revision plan",k=>k==="hifz-rev"],["pl","🗓️","Deen & Duniya planner",k=>k==="planner"],["ih","⚖️","Inheritance calculator",k=>k==="virasat"],["gdr","📚","Guide cards you read",k=>k==="gd-read"],["owed","🕋","Prayers and fasts to make up",k=>k==="owed"],["att","🕌","Prayer attendance",k=>k==="nz-att"],["tsb","📿","Tasbīḥ counts",k=>k==="tsb"],["zk","🪙","Zakat entries",k=>k==="zk2"||k==="zk"],["hss","🕘","Hadith search history",k=>k==="hss-hist"],["qss","🕘","Qurʾān search history",k=>k==="qss-hist"],
 ["jam","🕌","Jamāʿat times you noted",k=>k==="mf-jam"],["mymj","🕌","My masjid",k=>k==="mf-home"],["jt","👥","Shared jamāʿat times (saved copy)",k=>k==="jt"],["place","📍","Place, reminders and weather",k=>/^(nz-place|qibla-loc|nt-|wx-)/.test(k)],["set","⚙️","Settings (everything else)",()=>true]];
async function stScan(){const out=[];await mfNear();   /* which masjid files belong to the user's place */
  for(const c of await caches.keys()){let ca;try{ca=await caches.open(c)}catch(e){continue}
    for(const r of await ca.keys()){let sz=0;try{const m=await ca.match(r);if(m){const cl=+m.headers.get("content-length");sz=m.type==="opaque"?0:(await m.blob()).size||cl||0}}catch(e){}
      const u=r.url;let p="";try{p=new URL(u).pathname}catch(e){}
      let g=null,pk=null;for(const G of ST_DL){const P=G.parts.find(([,,f])=>f(c,u,p));if(P){g=G.id;pk=P[0];break}}
      out.push({c,u,p,s:sz,g,pk})}}
  return out}
function stSum(L,g,pk){let s=0,n=0;for(const e of L)if(e.g===g&&(!pk||e.pk===pk)){s+=e.s;n++}return{s,n}}
function stMine(){const keys=[];try{for(let i=0;i<localStorage.length;i++)keys.push(localStorage.key(i))}catch(e){}
  const used=new Set(["jt-id","qari-saved","qari-gone"]),rows=[];   /* the voting ID is not offered for deleting */
  for(const [id,em,t,f] of ST_MINE){const ks=keys.filter(k=>!used.has(k)&&f(k));ks.forEach(k=>used.add(k));let n=0,b=0;
    for(const k of ks){const v=localStorage.getItem(k)||"";b+=(k.length+v.length)*2;
      if(id==="prog"||id==="place"||id==="set"||id==="kh"||id==="rv"||id==="pl"||id==="owed"||id==="gdr"||id==="ih")n++;else{try{const j=JSON.parse(v);n+=Array.isArray(j)?j.length:j&&typeof j==="object"?Object.keys(j).length:1}catch(e){n++}}}
    rows.push({id,em,t,ks,n,b})}
  return rows}
function stMineHTML(){const R=stMine();
  return `<ul class="lkbox stmine">${R.map(r=>`<li class="${r.ks.length?"":"stno"}"><span class="lki" aria-hidden="true">${r.em}</span><span><b>${escH(r.t)}</b><small>${r.ks.length?(r.id==="set"||r.id==="place"||r.id==="prog"||r.id==="kh"||r.id==="rv"||r.id==="pl"||r.id==="owed"||r.id==="gdr"||r.id==="ih"?"":r.n+(r.n===1?" item · ":" items · "))+stMB(r.b):"Nothing saved"}</small></span>${r.ks.length?`<button type="button" class="lksec" data-stmx="${r.id}" aria-label="Delete ${escH(r.t)}">Delete</button>`:""}</li>`).join("")}</ul>${(store.get("jt-id")||{}).k?`<p class="small">Your random ID for jamāʿat time votes stays on this phone, so that one phone has one vote. It is not your phone number. Only clearing the browser’s storage for this site removes it.</p>`:""}`}
/* browser tab: what only the installed app saves, and how to install it (the browser's own prompt if it offered one, else the steps) */
function stInstHTML(){const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  return typeof _bip!=="undefined"&&_bip?`<button class="play" data-stinst>📲 Install the app</button>`:`<span class="small">📲 To install: ${ios?"tap <b>Share</b> → <b>Add to Home Screen</b>":"open the browser menu (⋮) → <b>Install app</b> or <b>Add to Home screen</b>"}.</span>`}
const ST_TABNOTE="Only the installed app can save this.";
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-stinst]")){try{installApp()}catch(x){}}});
/* what ok / allOk are asked with: is a part saved, how many files, is another group's part saved */
const stHave=(G,L)=>[k=>stSum(L,G.id,k).n>0,k=>stSum(L,G.id,k).n,(g,k)=>stSum(L,g,k).n>0];
function stOk(G,L){return G.ok(...stHave(G,L))}
function stNeed(G,L){return !G.need||!!G.need((g,k)=>stSum(L,g,k).n>0)}
const stStopB=G=>G.stop?`<button data-ststop="${G.id}">■ Stop</button>`:"",stStopped=(G,e)=>dlGone(e)||G.id==="hadith"&&OFF.cancel&&navigator.onLine;
function stCard(G,L){const tot=stSum(L,G.id).s,run=ST.dl[G.id]||(G.busy&&G.busy()),
    pwaOnly=G.pwa&&!isPWA(),need=stNeed(G,L),ok=G.ok?stOk(G,L)||!need:true,any=stSum(L,G.id).n>0;
  return `<details class="lkbox lkf stg" data-stg="${G.id}"${run||ST.op&&ST.op[G.id]?" open":""}><summary class="lkr"><span class="lki" aria-hidden="true">${G.em}</span><span><b>${escH(G.t)}</b><small>${escH(G.s)}</small></span><b class="stsz">${any?stMB(tot):"Not saved"}</b></summary><div class="lkfb"><p class="small">${escH(G.d)}</p>
   <ul class="stparts">${G.parts.map(([k,nm])=>{const x=stSum(L,G.id,k);return `<li${x.n?"":` class="stno"`}><span>${escH(nm)}</span><span>${x.n?stMB(x.s)+(x.n>1?" · "+x.n+" files":""):"not saved"}</span>${x.n&&!G.keep&&!run&&G.parts.length>1?`<button data-stx="${G.id}:${k}" aria-label="Delete ${escH(nm)}">✕</button>`:""}</li>`}).join("")}</ul>${G.rows?G.rows():""}
   <div class="row2">${!need&&G.needNote?`<span class="small">${escH(G.needNote)}</span>`:G.dl&&!ok?(pwaOnly?`<span class="small">${ST_TABNOTE}</span>${stInstHTML()}`:`<button class="play${run?" ld":""}" data-stdl="${G.id}"${run||!navigator.onLine?" disabled":""}>${run?"Downloading…":"⤓ "+escH(G.dlTxt?G.dlTxt():"Download")}</button>${run?stStopB(G):""}`):G.dl&&ok?`<span class="small">✓ Saved on this phone</span>`:""}${any&&!G.keep?`<button class="stdanger" data-stdel="${G.id}"${run?" disabled":""}>Delete${G.parts.length>1?" all":""}</button>`:""}</div>
   ${run?`<div class="dlbar ind"><i></i></div>`:""}<p class="small stmsg" aria-live="polite">${run?"In use — wait until it finishes.":""}</p></div></details>`}
async function stUsage(L){const e=$("stUse");if(!e)return;let q=null,per=false;
  try{q=await navigator.storage.estimate()}catch(x){}try{per=await navigator.storage.persisted()}catch(x){}
  const dl=L?L.reduce((a,x)=>a+x.s,0):0,mine=stMine().reduce((a,r)=>a+r.b,0);
  e.innerHTML=`<div class="stused"><b>${q?stMB(q.usage||0):"?"} used</b>${q&&q.quota?`<small>of ${stMB(q.quota)} allowed</small>`:""}</div>${q&&q.quota?`<div class="pwbar"><i style="width:${Math.min(100,100*(q.usage||0)/q.quota)}%"></i></div>`:""}
   <p class="small" style="margin:0 0 8px">Downloads ${L?stMB(dl):"measuring…"} · your data ${stMB(mine)}</p>
   ${per?`<p class="small" style="margin:0">🔒 Kept safe: the browser won’t clear the saved files when the phone runs low on space.</p>`:navigator.storage&&navigator.storage.persist?`<button id="stPer">🔒 Ask the browser to keep the saved files</button><p class="small" style="margin:6px 0 0">Otherwise it may clear them when the phone runs low on space.</p>`:""}`}
async function stDraw(){const box=$("stDl");if(!box)return;let L=[];try{L=await stScan()}catch(e){}ST.scan=L;if(!$("stDl"))return;
  box.innerHTML=ST_DL.map(G=>stCard(G,L)).join("");$("stMine").innerHTML=stMineHTML();stUsage(L)}
function renderStorage(){const v=$("toolView");const m=sessionStorage.getItem("st-msg");sessionStorage.removeItem("st-msg");
  v.innerHTML=`${lkHead("Storage & data",{s:"What this app keeps on this phone"})}
   ${m?`<p class="panel small" role="status">${escH(m)}</p>`:""}
   <div class="panel" id="stUse">${ldLine("Measuring…")}</div>
   <div class="panel" id="stAll"><p class="small" style="margin:0 0 8px">Download everything the app needs to work without internet, in one go.</p><button class="lkgo lkfull" id="stAllB">${icn("dl",18)} Download everything</button><p class="small" id="stAllMsg" style="margin:6px 0 0" aria-live="polite"></p>${isPWA()?"":`<div class="small sttab" style="margin:8px 0 0;padding-top:8px;border-top:1px solid var(--line)"><p style="margin:0 0 6px">In a browser tab this does <b>not</b> save the hadith or the full Qurʾān text: only the installed app saves them (a browser tab may delete them when the phone runs low on space).</p>${stInstHTML()}</div>`}</div><p class="lklab">Downloads</p><div id="stDl" class="lkset">${ldPage("Measuring the saved files…")}</div>
   <p class="lklab">Your data</p><div data-bkp id="stBk"><div class="lkset">${lkRow({e:"💾",t:"Save a backup file",s:"Bookmarks, plans, prayers, settings",at:'data-bk="export"'})}${lkRow({e:"📂",t:"Bring back a backup",s:"From this or another phone",at:'data-bk="import"'})}${lkRow({e:"📋",t:"Copy the backup as text",at:'data-bk="copy"'})}
    ${lkShd({e:"🗑️",t:"Delete one kind of data",s:"Bookmarks, history, scores",at:'id="stKind"'},`<p class="small">Only on this phone. It cannot be brought back, so save a backup first.</p><div id="stMine"></div>`)}</div>
    <p class="small bkmsg" aria-live="polite"></p><p class="small bkinfo"></p></div>
   <button type="button" class="lksec lkfull stdanger" id="stReset">Reset the whole app</button><p class="small">Deletes everything this app keeps on this phone, also every download, and opens it as on the first visit. Needs internet.</p><p class="small" id="stRsMsg" aria-live="polite"></p>`;
  $("stDl").addEventListener("toggle",e=>{if(e.target.dataset.stg)(ST.op=ST.op||{})[e.target.dataset.stg]=e.target.open},true);
  bkInfo();stUsage(null);stDraw()}
/* ⤓ Download everything: every group whose `all` says so and that is missing something (see the rules above ST_DL), one after
   another; the counterpart of “Reset the whole app”, which clears everything generically */
function stAllOk(G,L){return G.allOk?G.allOk(...stHave(G,L)):stOk(G,L)}   /* allOk / allDl: what Download everything wants, when it is more than the card's own Download (e.g. hadith in all three languages) */
function stAllList(L){return ST_DL.filter(G=>!G.keep&&G.dl&&(typeof G.all==="function"?G.all():!!G.all)&&stNeed(G,L)&&!stAllOk(G,L))}
async function stDlAll(){const M=$("stAllMsg"),B=$("stAllB");if(!navigator.onLine){M.textContent="You are offline. Connect to the internet first.";return}
  ldSay(M,"Checking what is missing…");let L=[];try{L=await stScan()}catch(e){}ST.scan=L;
  const all=stAllList(L),tab=all.filter(G=>G.pwa&&!isPWA()),list=all.filter(G=>!(G.pwa&&!isPWA()));
  const tabNote=tab.length?` Not saved here: ${tab.map(G=>G.allT||G.t).join(" and ")}. Install the app to save ${tab.length>1?"them":"it"} (see below).`:"";
  if(!list.length){M.textContent=(tab.length?"Everything a browser tab can save is saved ✓":"Everything is already saved ✓")+tabNote;return}
  M.textContent="";colAsk("Download everything?",`This downloads:<ul>${list.map(G=>`<li>${G.em} ${escH(G.allT||G.t)}</li>`).join("")}</ul>It can take a while and use a lot of mobile data, so Wi-Fi is best. You can leave this page; it carries on.${escH(tabNote)}`,"Download",async()=>{
    B.disabled=true;const bad=[];let i=0,off=false;
    for(const G of list){i++;let L2=[];try{L2=await stScan()}catch(e){}if(stAllOk(G,L2))continue;
      ldSay($("stAllMsg"),`Downloading ${i} of ${list.length}: ${G.t}…`);ST.dl[G.id]=1;if(location.hash==="#storage")stDraw();
      let er=null;try{await (G.allDl||G.dl)()}catch(e){er=e}delete ST.dl[G.id];if(stStopped(G,er)){off=true;break}if(er)bad.push(G.t+" ("+(er.message||er)+")")}   /* ■ Stop on one = stop the rest too */
    const m=$("stAllMsg");if(m)m.textContent=(off?"Stopped. What had finished stays saved; tap again to download the rest.":bad.length?"Done, but these couldn’t download: "+bad.join("; "):tab.length?"Done ✓ Everything a browser tab can save is saved.":"Done ✓ Everything is saved.")+tabNote;const b=$("stAllB");if(b)b.disabled=false;
    if(location.hash==="#storage")stDraw()})}
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#stAllB"))stDlAll()});
/* tests only: the group list and a way to swap each dl, so t107 can check every group (present and future) against the rules */
if(navigator.webdriver)window.stTest={groups:()=>ST_DL.map(G=>({id:G.id,keep:!!G.keep,dl:typeof G.dl==="function",all:typeof G.all==="function"?"fn":G.all,
  parts:G.parts.map(x=>x[0]),opt:G.opt||[],
  okMissing:G.parts.map(x=>{const k=x[0];try{return !!G.ok(p=>p!==k,p=>p===k?0:999,()=>true)}catch(e){return "err"}})})),
  stubDl:()=>{window.stCalls=[];for(const G of ST_DL){if(G.dl)G.dl=async()=>{window.stCalls.push(G.id)};if(G.allDl)G.allDl=async()=>{window.stCalls.push(G.id+":all")}}},
  offl:()=>({ur:OFFL.ur,rev:OFFL.rev})};
async function stDelete(g,pk){const L=ST.scan||await stScan(),G=ST_DL.find(x=>x.id===g),gone=[];
  for(const e of L)if(e.g===g&&(!pk||e.pk===pk)){try{await (await caches.open(e.c)).delete(e.u);if(/^https?:/.test(e.u))gone.push([e.c,e.u])}catch(x){}}
  if(G&&G.refetch){const A=stGone(g).concat(gone),seen=new Set();store.set("st-gone-"+g,A.filter(([,u])=>!seen.has(u)&&seen.add(u)).slice(-2000))}}
/* groups with refetch:1 (files kept while reading): Storage remembers what it deleted, so ⤓ Download can fetch the same files again */
function stGone(g){const a=store.get("st-gone-"+g);return Array.isArray(a)?a:[]}
async function stRefetch(g){const A=stGone(g),left=[];let n=0;
  for(const [c,u] of A){try{let r=await fetch(u,{quiet:1,cache:"reload"}).catch(()=>null);if(!r||!r.ok)r=await fetch(u,{quiet:1,mode:"no-cors"});
      if(r&&(r.ok||r.type==="opaque")){await (await caches.open(c)).put(u,r);n++}else left.push([c,u])}catch(e){left.push([c,u])}}
  store.set("st-gone-"+g,left);if(left.length)throw new Error(left.length+" of "+A.length+" files could not be fetched (offline?)");return n}
/* the random voting ID survives every delete in the app (owner, 2026-12-23): only clearing the browser’s own storage removes it, so a reset gives nobody a second vote */
async function stResetAll(){try{const I=store.get("jt-id");localStorage.clear();LS0=[];if(I&&I.k)store.set("jt-id",{k:I.k,my:{},ban:I.ban,hold:I.hold,tell:I.tell})}catch(e){}try{sessionStorage.clear()}catch(e){}
  try{for(const c of await caches.keys())await caches.delete(c)}catch(e){}
  try{if(indexedDB.databases)for(const d of await indexedDB.databases())if(d.name)indexedDB.deleteDatabase(d.name)}catch(e){}
  try{if(navigator.serviceWorker)for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister()}catch(e){}
  location.replace(location.pathname.replace(/[^/]*$/,"")+"#home");setTimeout(()=>location.reload(),50)}
document.addEventListener("click",async e=>{const t=e.target.closest&&e.target.closest("[data-stdl],[data-ststop],[data-stdel],[data-stx],[data-stmx],#stPer,#stReset");if(!t)return;
  if(t.dataset.ststop){dlAsk(ST_DL.find(x=>x.id===t.dataset.ststop).stop);return}
  if(t.id==="stPer"){try{await navigator.storage.persist()}catch(x){}stUsage(ST.scan);return}
  if(t.id==="stReset"){if(!navigator.onLine){$("stRsMsg").textContent="You are offline. Connect to the internet first: after a reset the app downloads itself again.";return}
    colAsk("Reset the whole app?",`This deletes <b>everything</b> on this phone: bookmarks, collections, notes, practice scores, prayer attendance, Tasbīḥ counts, settings, history and every download. The app then opens as on the first visit.${(store.get("jt-id")||{}).k?" Only the random ID for jamāʿat time votes stays (it is not your phone number). Votes you sent stay on our service for up to 60 days; you can delete them in Mosque Finder → About jamāʿat times and your privacy.":""} Export a backup first if you may want any of it back.`,"Reset everything",stResetAll);return}
  if(t.dataset.stmx){const r=stMine().find(x=>x.id===t.dataset.stmx);if(!r||!r.ks.length)return;
    colAsk(`Delete ${r.t.toLowerCase()}?`,`This deletes your ${escH(r.t.toLowerCase())} from this phone${r.id==="set"?" (the app goes back to its default settings)":""}. It cannot be undone: export a backup first if you may want it back.`,"Delete",()=>{r.ks.forEach(k=>{try{localStorage.removeItem(k)}catch(x){}});sessionStorage.setItem("st-msg",`Deleted: ${r.t}.`);location.reload()});return}
  const [g,pk]=(t.dataset.stdl||t.dataset.stdel||t.dataset.stx).split(":"),G=ST_DL.find(x=>x.id===g);if(!G)return;
  const card=t.closest(".stg"),msg=card&&card.querySelector(".stmsg");
  if(t.dataset.stdl){ST.dl[g]=1;t.disabled=true;t.textContent="Downloading…";ldOn(t);t.insertAdjacentHTML("afterend",stStopB(G));ldSay(msg,"Downloading… you can leave this page; it carries on.");if(msg)msg.insertAdjacentHTML("beforebegin",`<div class="dlbar ind"><i></i></div>`);
    const tick=g==="hadith"?setInterval(()=>{const m=card.isConnected&&card.querySelector(".stmsg"),o=$("offS");if(m&&o){ldSay(m,o.textContent);barSet(card.querySelector(".dlbar"),OFF.done,OFF.total)}},700):0;
    let err=null;try{await G.dl()}catch(x){err=x}clearInterval(tick);delete ST.dl[g];
    if(location.hash==="#storage"){await stDraw();const m=document.querySelector(`[data-stg="${g}"] .stmsg`);if(m)m.textContent=stStopped(G,err)?"Stopped.":err?"Couldn’t download: "+(err.message||err):stOk(G,ST.scan||[])?"":"Done ✓"}return}   /* the card itself says ✓ Saved */
  const L=ST.scan||[],part=pk&&G.parts.find(x=>x[0]===pk),sz=stSum(L,g,pk).s,what=part?part[1]:G.t;
  colAsk(`Delete ${what.toLowerCase()}?`,`This frees about ${stMB(sz)}. ${G.id==="other"?"These files":"It"} will download again the next time ${G.id==="adhan"?"you choose an adhan sound":"you use it"}.${G.id==="ort"?" The recitation checker and the natural voice both need it.":""}`,"Delete",async()=>{
    if(G.del&&!pk)await G.del();else await stDelete(g,pk);if(G.after)G.after(pk);await stDraw();const m=document.querySelector(`[data-stg="${g}"] .stmsg`);if(m)m.textContent="Deleted ✓"})});
/* the “Don't keep downloads” switch was removed: clear what a phone that tried it still has */
try{localStorage.removeItem("st-nocache");caches.delete("cfg-v1")}catch(e){}
/* home banner: how much the app uses on this phone */
async function stBanner(){const e=$("stBnS");if(!e)return;try{const q=await navigator.storage.estimate();if(q&&q.usage)e.textContent=`${stMB(q.usage)} used on this phone`}catch(x){}}
addEventListener("hashchange",()=>{if(!location.hash||location.hash==="#home")stBanner()});stBanner();

