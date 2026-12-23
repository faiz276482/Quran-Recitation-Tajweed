/* full-screen “checking” card while a recitation is being judged */
let jovOn=false;
const CHKRUN={stopped:false,on:false};   /* the one final check that is running now (any mode): ■ Stop checking sets .stopped and ends the checker */
/* ONE full-screen card (#jov) with ONE ■ Stop button, shared: the recitation checker (chkBegin) and smart hadith search
   (hssRun) each register what Stop does and its label with jovStopBtn; jovHide clears it */
let JOVSTOP=null;
function jovStopBtn(label,fn){JOVSTOP=fn;const b=$("jovStop");b.textContent=label;b.classList.remove("hide")}
function chkBegin(t,h){CHKRUN.stopped=false;CHKRUN.on=true;jovShow(t,h,"Checking");jovStopBtn("■ Stop checking",chkStopNow)}
function chkStopNow(){if(!CHKRUN.on)return;CHKRUN.stopped=true;engStop("stopped")}
function jovShow(t,h,aria){jovOn=true;const j=$("jov");if(aria)j.setAttribute("aria-label",aria);j.classList.remove("hide");jovText(t,h)}
function jovText(t,h){if(!jovOn)return;if(t)$("jovT").textContent=t;if(h!=null)$("jovS").textContent=h}
function jovHide(){CHKRUN.on=false;jovOn=false;JOVSTOP=null;$("jov").classList.add("hide");$("jovStop").classList.add("hide")}
/* small “loading…” pill for anything fetched from the network: hadith, tafsir, Dorar, translations, surah data, recitation audio */
const BUSY={m:new Map(),id:0,t:0};
function busyStart(label){const id=++BUSY.id;BUSY.m.set(id,label);busyDraw();let done=false;return ()=>{if(done)return;done=true;BUSY.m.delete(id);busyDraw()}}
function busyDraw(){const el=$("busyPill");if(!el)return;clearTimeout(BUSY.t);
  if(BUSY.m.size){BUSY.t=setTimeout(()=>{if(BUSY.m.size){$("busyTx").textContent=[...BUSY.m.values()].pop();el.classList.add("on")}},300)}else el.classList.remove("on")}
function busyLabel(u){u=String(u||"");
  if(/hadith-api/.test(u))return "Loading hadith…";if(/tafsir_api/.test(u))return "Loading tafsīr…";if(/dorar/.test(u))return "Searching Dorar…";
  if(/alquran\.cloud|api\.alquran/.test(u))return "Loading translation…";if(/everyayah|islamic\.network/.test(u))return "Loading the qari’s recitation…";
  if(/data\/surahs/.test(u))return "Loading surah…";if(/^blob:|^data:/.test(u))return null;return "Loading…"}
{const _f=window.fetch.bind(window);window.fetch=function(u,o){const lb=busyLabel(typeof u==="string"?u:u&&u.url);if(!lb)return _f(u,o);const done=busyStart(lb);
  return _f(u,o).then(r=>{const ct=r.headers.get("content-type")||"";if(!r.ok||!/json|text/.test(ct)){done();return r}
    const c=r.clone();c.text().then(done,done);return r},e=>{done();throw e})}}
/* recitation and translation audio: show “loading” while the player is buffering */
function ldOn(b){b&&b.classList&&b.classList.add("ld")}function ldOff(b){b&&b.classList&&b.classList.remove("ld")}
/* ask the browser to keep the app's saved files (models, hadith…) when the phone runs low on space */
function keepData(){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
/* start a worker from its text blocks in the page; the shared download part (js-dl) always comes first */
const workerOf=(...ids)=>new Worker(URL.createObjectURL(new Blob([["js-dl",...ids].map(id=>document.getElementById(id).textContent).join("\n")],{type:"text/javascript"})));
/* download bar for any model (recitation checker, natural voice) */
function dlShow(name,m){const el=document.getElementById("dlToast");if(!el)return;const mb=x=>(x/1048576).toFixed(1),tot=Math.max(m.total||0,m.got||0),ind=!!m.cached||!tot,f=document.getElementById("dlFill");
  document.getElementById("dlTx").textContent=m.cached?`Loading the ${name} from this phone…`:`Downloading the ${name} (one time)`;
  document.getElementById("dlPc").textContent=ind?"":`${mb(m.got)} / ${mb(tot)} MB · ${Math.min(100,Math.round(100*m.got/tot))}%`;
  f.parentNode.classList.toggle("ind",ind);f.style.width=ind?"":Math.min(100,100*m.got/tot)+"%";el.classList.add("on")}
function dlHide(){const el=document.getElementById("dlToast");el&&el.classList.remove("on")}
function busyMedia(el,label,btns){let done=null,held=[];const on=()=>{if(!done)done=busyStart(label);if(btns){try{held=btns().filter(Boolean)}catch(e){held=[]}held.forEach(ldOn)}},off=()=>{if(done){done();done=null}held.forEach(ldOff);held=[]};
  el.addEventListener("loadstart",()=>{if(el.getAttribute("src"))on()});el.addEventListener("waiting",on);
  ["playing","canplay","pause","error","ended","emptied","abort"].forEach(ev=>el.addEventListener(ev,off))}
async function startRec(){
  try{stream=await getMic()}
  catch(e){state("Microphone permission denied","Tap the icon left of the address → Permissions → Microphone → Allow, then reload.");return}
  au.pause();blind(true);$("res").style.display="none";chunks=[];
  const type=["audio/webm;codecs=opus","audio/mp4","audio/ogg"].find(t=>MediaRecorder.isTypeSupported(t))||"";
  mr=new MediaRecorder(stream,type?{mimeType:type,audioBitsPerSecond:128000}:{audioBitsPerSecond:128000});
  mr.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());lastBlob=new Blob(chunks,{type:mr.mimeType||"audio/webm"});
    $("mine").src=URL.createObjectURL(lastBlob);$("mine").style.display="block";send(lastBlob)};
  mr.start();live=true;ui();state("Recording… 0:00 / 5:00","Tap ■ when you finish the āyah. "+micInfo()+micWarn());
  const t0=Date.now(),mmss=x=>Math.floor(x/60)+":"+String(Math.floor(x%60)).padStart(2,"0");
  clearInterval(window._tick);window._tick=setInterval(()=>{if(!live)return clearInterval(window._tick);const e=(Date.now()-t0)/1000;state(`Recording… ${mmss(e)} / 5:00`+(e>270?" — stopping soon":""))},500);
  clearTimeout(window._lim);window._lim=setTimeout(()=>{if(live)stopRec()},300000);
}
function stopRec(){live=false;ui();clearInterval(window._tick);clearTimeout(window._lim);try{mr&&mr.state!=="inactive"&&mr.stop()}catch(e){}}
let recWait=false;   /* tapped the mic while the checker is still loading: recording starts only once it is ready */
$("mic").addEventListener("click",async()=>{if(live)return stopRec();
  if(recWait){recWait=false;state("Cancelled","Tap the mic when you are ready.");return}
  if(canRec&&engineState!=="ready"){recWait=true;
    state("Preparing the checker…","Recording starts as soon as it is ready"+(engineState==="idle"?" — the first time this downloads it ("+chkMB()+")":"")+". Tap the mic again to cancel.");
    const poll=setInterval(()=>{if(recWait&&engineState!=="ready"&&$("engTxt")&&$("engTxt").textContent)state("Preparing the checker…",$("engTxt").textContent+" — recording starts when it is ready.")},600);
    try{await engineReady()}catch(e){clearInterval(poll);if(recWait){recWait=false;state("The checker couldn't load","Check your connection and tap the mic again.")}return}
    clearInterval(poll);if(!recWait)return;recWait=false}
  startRec()});
$("strict").checked=store.get("fatiha-strict")!==false;$("strict").addEventListener("change",()=>{store.set("fatiha-strict",$("strict").checked);if(lastBlob&&engineState==="ready")send(lastBlob)});

