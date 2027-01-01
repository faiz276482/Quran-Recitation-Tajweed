/* ===== offline text. The service worker keeps every surah file and every hadith file it has fetched; these helpers fetch the rest in the background / on request. ===== */
const isPWA=()=>(matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches||matchMedia("(display-mode: minimal-ui)").matches||navigator.standalone===true);   /* offline saving is offered only in the installed app, not in a browser tab */
const OFF={busy:false,cancel:false,q:false},OFF_BASE="https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/";
const offHadithURLs=()=>{const u=[];for(const b in HBOOKS)if(!HB_OWN[b])for(const s of HBOOKS[b].secs){u.push(`${OFF_BASE}editions/ara-${b}/sections/${s[0]}.min.json`,`${OFF_BASE}editions/eng-${b}/sections/${s[0]}.min.json`);if(HB_URDU.has(b)&&OFFL.ur)u.push(`${OFF_BASE}editions/urd-${b}/sections/${s[0]}.min.json`)}return u};
/* the small files that patch hadith-api (copied-in hadith, AI Urdu, filled Arabic) must be saved with the hadith, or the offline library would lack them */
const offPatchURLs=()=>[...HB_EXTRA].map(b=>`/data/hadith-extra/${b}.json`).concat(Object.keys(HB_OWN).flatMap(b=>[`/data/hadith-lib/${b}.json`,`/data/hadith-lib/${b}-tr.json`]),OFFL.ur?[...HB_AIUR].map(b=>`/data/hadith-ai-ur/${b}.json`):[],[...HB_ARF].map(b=>`/data/hadith-ar/${b}.json`),[...HB_SNG].map(b=>`/data/hadith-sn/${b}.json`),[...HB_SNA].map(b=>`/data/hadith-ar-sn/${b}.json`),[...HB_ALB].map(b=>`/data/hadith-alb/${b}.json`));
const OFFL=Object.assign({ur:HTR.ur},store.get("hadith-off")||{});   /* which hadith languages to save offline: Arabic + English always (English holds the gradings), Urdu optional */
/* bump HOFF_REV whenever hadith data the app saves offline may have changed (hadith-api files, or the patch files in /data/hadith-*), so everyone who saved hadith sees “resync available” once */
const HOFF_REV="20261230";
/* jsDelivr refuses a few big editions (403 “package size exceeded”: e.g. eng-abudawud section 3); the reader then uses GitHub raw, so saving offline does the same and either URL counts as saved */
const offAlt=u=>u.replace(OFF_BASE,"https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/").replace(".min.json",".json");
/* MB on the phone: hadith-api's books = [Arabic, English, Urdu] (all sections together), the app's own files by name; the small ones together are OFF_MB.rest.
   t169 compares the app's own files with this list: measure again when a book is added (owner, 2027-01-01: the card still said 115 MB) */
const OFF_MB={abudawud:[6.3,3.4,5.1],bukhari:[9,4.6,9.2],ibnmajah:[4.7,2.5,3.6],malik:[1.9,1.4,1.3],muslim:[8,3.8,7],nasai:[6.2,3.2,3.8],tirmidhi:[6.3,2.5,5],nawawi:[.05,.03],qudsi:[.05,.04],dehlawi:[.01,.01],
  own:{"hadith-lib/adab":.7,"hadith-lib/adab-tr":1.6,"hadith-lib/mundhiri":3.7,"hadith-lib/mundhiri-tr":6,"hadith-lib/suyuti":3.3,"hadith-lib/suyuti-tr":8.3,"hadith-extra/bukhari":.9,"hadith-ai-ur/bukhari":.9,"hadith-ai-ur/nasai":1.5,"hadith-ai-ur/malik":.2},rest:.05};
const offMB=u=>{const m=u.match(/editions\/(ara|eng|urd)-(\w+)\//);if(m)return OFF_MB[m[2]][["ara","eng","urd"].indexOf(m[1])]/HBOOKS[m[2]].secs.length;const k=u.replace(/^\/data\/|\.json$/g,"");return OFF_MB.own[k]||OFF_MB.rest};
const offSum=L=>"about "+Math.max(1,Math.round(L.reduce((s,u)=>s+offMB(u),0)))+" MB",offHSize=()=>offSum([...offHadithURLs(),...offPatchURLs()]);
const offLeft=st=>[...st.urls.filter(u=>!st.hk.has(u)&&!st.hk.has(offAlt(u))),...st.pt.filter(u=>!st.dk.has(u))];
async function offStat(){try{const [d,h]=await Promise.all([caches.open("data-v1"),caches.open("hadith-v1")]);
  const dk=(await d.keys()).map(r=>new URL(r.url).pathname),hk=new Set((await h.keys()).map(r=>r.url));
  if(store.get("hadith-off")==null&&!OFFL.set){OFFL.set=true;OFFL.ur=[...hk].some(x=>x.includes("/urd-"))?true:hk.size?false:HTR.ur}   /* someone who saved hadith before keeps what they saved: Urdu only if they already have it */
  const urls=offHadithURLs(),pt=offPatchURLs();
  return{pt,stale:hk.size>0&&OFFL.rev!==HOFF_REV,ptHave:pt.filter(x=>dk.includes(x)).length,sur:dk.filter(x=>/^\/data\/surahs\/\d+\.json$/.test(x)).length,had:urls.filter(x=>hk.has(x)||hk.has(offAlt(x))).length,urls,hk,dk:new Set(dk)}}catch(e){return null}}
async function offRefresh(msg){const el=$("offS");if(!el)return;$("offl").classList.toggle("hide",!isPWA());if(!isPWA())return;const st=await offStat();
  if(!st||!navigator.serviceWorker){el.textContent="Offline saving isn’t available in this browser.";$("offH").classList.add("hide");return}
  const tot=st.urls.length+st.pt.length,have=st.had+st.ptHave,all=have>=tot;
  el.textContent=(st.sur>=114?"Quran text: all 114 surahs saved":`Quran text: ${st.sur} of 114 surahs saved`)+(OFF.h=" · "+(all?"Hadith: all saved":`Hadith: ${have} of ${tot} files saved`))+(msg?" — "+msg:"");
  if(!OFF.q)$("offT").textContent=st.sur>=114?"Quran and duʿāʾ are saved; hadith if you want":`Quran: ${st.sur} of 114 surahs saved`;
  if($("offUr")){$("offUr").checked=!!OFFL.ur;$("offUr").disabled=OFF.busy}const rsv=all&&st.stale&&!OFF.busy;$("offl").classList.toggle("offnew",rsv);$("offBg").classList.toggle("hide",!rsv);$("offRS").classList.toggle("hide",!st.had||OFF.busy);if(rsv)el.textContent+=" · resync available: the saved hadith may be out of date";
  if($("offHS"))$("offHS").textContent="📚 Hadith for offline · "+(all?"✓ saved, "+offHSize():st.had?offSum(offLeft(st))+" left to save":offHSize())+(OFFL.ur?" (Arabic, English, Urdu)":" (Arabic, English)");
  $("offH").textContent=all?"✓ Hadith saved":st.had?"Continue saving hadith · "+offSum(offLeft(st)):"Save hadith for offline · "+offHSize();$("offH").disabled=all||OFF.busy;$("offH").classList.toggle("hide",OFF.busy);
  $("offX").classList.toggle("hide",!st.had||OFF.busy);$("offStop").classList.toggle("hide",!OFF.busy);$("offBar").classList.toggle("hide",!OFF.busy)}
/* nobody waits for this one, so its 119 files make no “Loading…” pill (it flickered once per file on the first launch); the Offline card on Home says how far it is */
async function offQuran(){if(!isPWA()||OFF.q||!navigator.serviceWorker||!navigator.serviceWorker.controller||!navigator.onLine)return;OFF.q=true;
  try{const st=await offStat();if(!st)return;const list=["/data/pt-lex.json","/data/dua-quran.json","/data/hadith-extra/bukhari.json","/data/hadith-extra/nasai.json","/data/hadith-extra/malik.json",...[...HB_AIUR].map(b=>`/data/hadith-ai-ur/${b}.json`),...[...HB_ARF].map(b=>`/data/hadith-ar/${b}.json`),...[...HB_SNG].map(b=>`/data/hadith-sn/${b}.json`),...[...HB_SNA].map(b=>`/data/hadith-ar-sn/${b}.json`),...[...HB_ALB].map(b=>`/data/hadith-alb/${b}.json`),...Array.from({length:114},(_,i)=>`/data/surahs/${i+1}.json`)].filter(x=>!st.dk.has(x));
    let n=st.sur;
    for(const p of list){if(!navigator.onLine)break;if(!OFF.busy&&/surahs/.test(p)){const t=`Saving the Quran for offline… ${n++} of 114 surahs`;ldSay($("offS"),t+(OFF.h||""));ldSay($("offT"),t)}try{const r=await fetch(p,{quiet:1});await r.arrayBuffer()}catch(e){break}await new Promise(r=>setTimeout(r,120))}}
  finally{OFF.q=false;offRefresh()}}
DL.stop.hadith=()=>{OFF.cancel=true};DL.keep.hadith="The hadith already saved stay on this phone. You can carry on from there later.";
async function offHadith(resync){if(OFF.busy)return;
  if(!navigator.serviceWorker||!navigator.serviceWorker.controller){offRefresh("reload the page once so the app finishes installing, then try again");return}
  if(!navigator.onLine){offRefresh("you are offline — try again when you have internet");return}
  keepData();
  const st=await offStat();if(!st)return;OFF.busy=true;OFF.cancel=false;const q=resync?st.urls.filter(u=>st.hk.has(u)||st.hk.has(offAlt(u))).concat(st.pt):offLeft(st),total=q.length,rs=resync?(u=>({quiet:1,cache:u.startsWith("/")?"reload":"no-cache"})):()=>({quiet:1});let done=0,fail=0,bytes=0;offRefresh();
  const run=async()=>{while(q.length&&!OFF.cancel){const u=q.shift();
    try{let r=await fetch(u,rs(u)).catch(()=>null);if(!r||!r.ok){if(u.startsWith("/"))throw 0;r=await fetch(offAlt(u),rs(u));if(!r.ok)throw 0}bytes+=(await r.arrayBuffer()).byteLength;done++}catch(e){fail++;if(!navigator.onLine)OFF.cancel=true}
    OFF.done=done+fail;OFF.total=total;barSet($("offBar"),OFF.done,total);ldSay($("offS"),`${resync?"Resyncing":"Saving"} hadith… ${done} of ${total} files · ${(bytes/1048576).toFixed(0)} MB`)}};
  await Promise.all([run(),run(),run()]);OFF.busy=false;
  if(!OFF.cancel&&!fail){const s2=await offStat();if(s2&&s2.had+s2.ptHave>=s2.urls.length+s2.pt.length){OFFL.rev=HOFF_REV;store.set("hadith-off",OFFL)}}
  offRefresh(OFF.cancel?(resync?"resync stopped — tap Resync to start again":"stopped — tap to continue"):fail?`${fail} files could not be ${resync?"resynced":"saved"} — tap to continue`:resync?"resynced ✓":"")}
document.addEventListener("change",e=>{if(e.target.id==="offUr"){OFFL.ur=e.target.checked;store.set("hadith-off",OFFL);offRefresh()}});
document.addEventListener("click",e=>{if(e.target.closest("#offRS"))offHadith(true);else if(e.target.closest("#offH"))offHadith();else if(e.target.closest("#offStop"))dlAsk("hadith")
  else if(e.target.closest("#offX")){colAsk("Remove the saved hadith?","They will load from the internet again.","Remove",()=>caches.delete("hadith-v1").then(()=>{delete OFFL.rev;store.set("hadith-off",OFFL);offRefresh()}))}});
addEventListener("online",()=>{offQuran()});try{matchMedia("(display-mode: standalone)").addEventListener("change",()=>{offRefresh();offQuran()})}catch(e){}
setTimeout(()=>{offRefresh();if(navigator.serviceWorker)navigator.serviceWorker.ready.then(()=>setTimeout(()=>{if(!(navigator.connection&&navigator.connection.saveData))offQuran()},4000))},3000);
if(navigator.webdriver)window.offTest={ur:v=>{OFFL.ur=v},urls:offHadithURLs,patch:offPatchURLs,mb:offMB,draw:offRefresh};   /* t169 */
