/* on-device checker */
let worker=null,engineState="idle",engineWaiters=[],reqId=0;const pending={};
function engineSrc(){const g=id=>document.getElementById(id).textContent;
  return {lexUrl:location.origin+"/data/pt-lex.json",quality:chkQ(),imam:g("py-imam"),lev:g("py-lev"),fuzzy:g("py-fuzzy"),glue:g("py-glue"),phonemes:JSON.parse(g("phonemes"))}}
function startEngine(){
  if(worker)return;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
  const code=document.getElementById("js-mel").textContent+"\n"+document.getElementById("js-hear").textContent+"\n"+document.getElementById("js-worker").textContent;
  worker=new Worker(URL.createObjectURL(new Blob([code],{type:"text/javascript"})));
  engineState="loading";DEV.eng0=performance.now();showEngine();
  worker.onmessage=({data:m})=>{
    if(m.type==="progress"){DEV.engMB=Math.max(DEV.engMB,(m.got||0)/1048576);dlShow("recitation checker",m);const mb=x=>(x/1048576).toFixed(1);$("engBar").style.width=(m.total?Math.min(100,100*m.got/m.total):5)+"%";$("engTxt").textContent=m.cached?"Loading the recitation checker from this phone (no download)…":`Downloading the recitation checker (one time): ${mb(m.got)} of ~${mb(Math.max(m.total,m.got))} MB`}
    else if(m.type==="stage"&&m.pt){if(m.part&&m.part[1]>1)ptState(`Checking your recitation… part ${m.part[0]} of ${m.part[1]}`);else if(m.text){ptState(m.text,"");jovText(m.text)}}
    else if(m.type==="stage"&&m.ay){if(m.text)state(m.text,"Runs on your phone — nothing is uploaded.")}
    else if(m.type==="stage"&&m.hz){if(m.part&&m.part[1]>1)hzState(`Checking your recitation… part ${m.part[0]} of ${m.part[1]}`);else if(m.text)hzState(m.text,"This takes a few seconds.")}
    else if(m.type==="stage"){if(m.part){if(m.part[1]>1)state(`Checking your recitation… part ${m.part[0]} of ${m.part[1]}`)}else $("engTxt").textContent=m.text}
    else if(m.type==="ready"){engineState="ready";DEV.engMs=performance.now()-DEV.eng0;dlHide();showEngine();engineWaiters.splice(0).forEach(f=>f.res())}
    else if(m.type==="result"){pending[m.id]&&pending[m.id].res(m.result);delete pending[m.id]}
    else if(m.type==="error"){
      if(m.id==null){dlHide();document.querySelectorAll("button.mic").forEach(b=>b.classList.remove("ld"))}
      if(m.id==null&&chkQ()==="high"){chkSet("std","High-accuracy checker couldn’t start on this phone");$("eng").style.display="block";$("engTxt").textContent="The high-accuracy checker couldn’t start (download failed or not enough memory on this phone), so it’s switched back to Standard. Tap the mic again.";$("engBar").style.width="0";return}
      if(m.id==null){engineState="failed";worker.terminate();worker=null;showEngine(m.message);engineWaiters.splice(0).forEach(f=>f.rej(new Error(m.message)))}
      else{pending[m.id]&&pending[m.id].rej(new Error(m.message));delete pending[m.id]}}
  };
  worker.onerror=e=>{if(chkQ()==="high"){chkSet("std");$("eng").style.display="block";$("engTxt").textContent="The high-accuracy checker couldn’t start (download failed or not enough memory on this phone), so it’s switched back to Standard. Tap the mic again.";return}engineState="failed";showEngine(e.message||"The checker could not start.");engineWaiters.splice(0).forEach(f=>f.rej(new Error("checker failed")));worker=null};
  worker.postMessage({type:"init",src:engineSrc()});
}
function engineReady(){if(engineState==="ready")return Promise.resolve();startEngine();return new Promise((res,rej)=>engineWaiters.push({res,rej}))}
function showEngine(err){
  document.querySelectorAll("button.mic").forEach(b=>b.classList.toggle("ld",engineState==="loading"));if(engineState!=="loading")dlHide();
  const box=$("eng");box.style.display=engineState==="ready"?"none":"block";
  if(err){$("engTxt").textContent="Checker couldn't load: "+err+". Tap the mic to retry; if it keeps failing, send a screenshot of this message.";$("engBar").style.width="0"}
}
function ask(msg,transfer){const id=++reqId,t0=performance.now(),au=msg.audio?msg.audio.length/16000:0;return new Promise((res,rej)=>{pending[id]={res:r=>{if(DEVM)devLog(msg.type,au,performance.now()-t0,r);res(r)},rej};worker.postMessage({...msg,id},transfer||[])})}
/* ===== DEV ONLY — delete this block and the DEVM hooks before release. Active only when the page is opened with ?dev=1 ===== */
const DEVM=/[?&]dev=1\b/.test(location.search),DEV={log:[],lag:[],t0:performance.now(),eng0:0,engMs:0,engMB:0};
function devLog(type,au,ms,r){const x={t:(performance.now()-DEV.t0)/1000,type,au,ms:Math.round(ms)};if(r){if(r.tm){x.model=r.tm.model;x.py=r.tm.py}if(r.words)x.words=r.words.length;if(r.covered!=null)x.cov=r.covered;if(r.score!=null)x.score=r.score}
  DEV.log.push(x);if(DEV.log.length>400)DEV.log.shift();devN()}
function devLag(kind,s){if(s>-5&&s<60){DEV.lag.push({kind,s});if(DEV.lag.length>600)DEV.lag.shift()}}
const devQ=(a,q)=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(q*(s.length-1)+0.5))]};
function devN(){const e=document.getElementById("devN");if(e)e.textContent=DEV.log.length+" req · "+DEV.lag.length+" words"}
function devReport(){const L=[],f=DEV.log.filter(x=>x.type==="follow"||x.type==="ptfollow"),n=(a,k)=>a.map(x=>x[k]).filter(v=>v!=null),r1=v=>Math.round(v*10)/10;
  let mic="";try{mic=micInfo()}catch(e){}let q="";try{q=chkQ()}catch(e){}
  L.push("=== DEV METRICS · Quran Tajweed Reader ===","when: "+new Date().toISOString(),"page: "+location.pathname+location.hash,"build: "+(document.querySelector('meta[name="app-version"]')||{}).content);
  L.push("device: "+navigator.userAgent,`cores ${navigator.hardwareConcurrency||"?"} · memory ${navigator.deviceMemory||"?"} GB · screen ${screen.width}x${screen.height}@${devicePixelRatio} · crossOriginIsolated ${self.crossOriginIsolated}`);
  L.push(`checker: ${q} · engine ${typeof engineState!=="undefined"?engineState:"?"} · load ${DEV.engMs?(DEV.engMs/1000).toFixed(1)+" s":"n/a (cached/not started)"}${DEV.engMB?" · "+DEV.engMB.toFixed(1)+" MB":""}`);
  L.push("mic: "+mic+(typeof HZ!=="undefined"&&HZ.rate?" · recording "+HZ.rate+" Hz":""));
  L.push("","--- live follow steps ("+f.length+") ---");
  if(f.length){const rt=f.map(x=>x.au?x.ms/1000/x.au:0).filter(v=>v>0);
    L.push(`audio per step (s): median ${r1(devQ(n(f,"au"),.5))} · p90 ${r1(devQ(n(f,"au"),.9))} · max ${r1(Math.max(...n(f,"au")))}`,
      `step time (ms): median ${devQ(n(f,"ms"),.5)} · p90 ${devQ(n(f,"ms"),.9)} · max ${Math.max(...n(f,"ms"))}`,
      `  of which model: median ${devQ(n(f,"model"),.5)} ms · python: median ${devQ(n(f,"py"),.5)} ms`,
      `real-time factor (step time ÷ audio): median ${r1(devQ(rt,.5)*100)/100} · p90 ${r1(devQ(rt,.9)*100)/100}  (below 1 = keeps up)`,
      `words per step: median ${devQ(n(f,"words"),.5)} · steps with 0 words: ${f.filter(x=>!x.words).length}`)}
  const lg=DEV.lag.map(x=>x.s);if(lg.length)L.push(`reveal lag (seconds from the end of your word until it is marked): median ${r1(devQ(lg,.5))} · p90 ${r1(devQ(lg,.9))} · max ${r1(Math.max(...lg))}  (${lg.length} words)`);
  const oth={};DEV.log.filter(x=>!(x.type==="follow"||x.type==="ptfollow")).forEach(x=>{(oth[x.type]=oth[x.type]||[]).push(x)});
  for(const k in oth)L.push(`${k}: ${oth[k].length} × · median ${devQ(oth[k].map(x=>x.ms),.5)} ms for ${r1(devQ(oth[k].map(x=>x.au),.5))} s of audio`);
  L.push("","--- last 30 requests ---");DEV.log.slice(-30).forEach(x=>L.push(`t=${r1(x.t)}s ${x.type} audio=${x.au.toFixed(2)}s ${x.ms}ms`+(x.model!=null?` (model ${x.model} / py ${x.py})`:"")+(x.words!=null?` words=${x.words}`:"")+(x.cov!=null?` cov=${x.cov}`:"")+(x.score!=null?` score=${x.score}`:"")));
  try{const d=document.getElementById("hzDiag")||document.getElementById("ptDiag");if(d&&d.textContent)L.push("","diag: "+d.textContent);L.push("status: "+(document.getElementById("hzState")||{}).textContent)}catch(e){}
  return L.join("\n")}
/* the last Hifz recording (16 kHz mono) + what was expected / heard / marked, to download or share */
function devSess(pcm,first,last,partial){DEV.sess={pcm:pcm.slice(),first,last,partial,surah:SUR,when:new Date().toISOString(),rate:16000,marks:null,res:null}}
function devSnap(){const S=DEV.sess;if(!S)return;setTimeout(devPrep,50);S.marks={};S.res={};for(let a=S.first;a<=S.last+(S.partial?1:0);a++){S.marks[a]=(HZ.st[a]||[]).map(x=>x?{c:x.c,note:x.n||""}:null);const r=HZ.res&&HZ.res[a]&&HZ.res[a].r;if(r)S.res[a]={score:r.score,words:(r.words||[]).map(w=>({ok:w.ok,maybe:!!w.maybe,notes:w.notes||[],t:w.t||null,relisten:w.win||null}))}}}
function devWav(pcm,rate){const n=pcm.length,b=new ArrayBuffer(44+n*2),v=new DataView(b),W=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
  W(0,"RIFF");v.setUint32(4,36+n*2,true);W(8,"WAVE");W(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);W(36,"data");v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,pcm[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true)}return new Blob([b],{type:"audio/wav"})}
function devSave(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},4000)}
async function devCompare(){const S=DEV.sess;if(!S)throw new Error("no recording yet — record in Hifz practice first");
  const h=await ask({type:"devheard",surah:S.surah,first:S.first+1,last:S.last+1+(S.partial?1:0),audio:S.pcm.slice()});
  const ays=[];for(let a=S.first;a<=S.last+(S.partial?1:0);a++){const e=(h.exp||[]).find(x=>x.ayah===a+1)||{};
    const words=(AY[a]?AY[a].ar.split(" "):[]).slice(0,a>S.last?S.partial:undefined).map((w,k)=>({word:w,live:S.marks&&S.marks[a]&&S.marks[a][k]||null,final:S.res&&S.res[a]&&S.res[a].words[k]||null}));
    ays.push({ayah:a+1,expected_text:words.map(x=>x.word).join(" "),expected_sounds:e.ph||null,final_score:S.res&&S.res[a]?S.res[a].score:null,words})}
  return {what:"Quran Tajweed Reader DEV compare — expected text/sounds vs what the model heard on your recording",when:S.when,surah:S.surah,audio_seconds:+(S.pcm.length/S.rate).toFixed(2),sample_rate:S.rate,
    heard_sounds:h.heard,heard_times_s:h.times,ayat:ays,live_steps:DEV.log.filter(x=>x.type==="follow").slice(-80),reveal_lag_s:DEV.lag.map(x=>+x.s.toFixed(2)),report:devReport()}}
/* the compare is prepared in the background right after each check, so “Share” can open the share sheet straight from the tap (a browser only allows it within a moment of the tap) */
function devPrep(){const S=DEV.sess;if(!S)return;S.cmp=null;S.cmpP=devCompare().then(j=>{S.cmp=j;const n=document.getElementById("devN");if(n&&DEV.sess===S)n.textContent="compare ready ✓"}).catch(e=>{S.cmpErr=String(e&&e.message||e)})}
async function devExport(kind){const n=document.getElementById("devN"),S=DEV.sess;if(!S){n.textContent="no recording yet";return}
  const stamp=S.when.replace(/[:.]/g,"-").slice(0,19),files=[];
  try{if(kind!=="json")files.push(new File([devWav(S.pcm,S.rate)],`recitation-${stamp}.wav`,{type:"audio/wav"}));
    if(kind!=="wav"){
      if(!S.cmp){if(!S.cmpP||S.cmpErr){S.cmpErr=null;devPrep()}
        if(kind==="share"){n.textContent="preparing the compare… tap Share again in a few seconds";return}   /* the share sheet must open straight from the tap */
        n.textContent="preparing the compare…";await S.cmpP;if(!S.cmp){n.textContent="compare failed: "+(S.cmpErr||"?");return}}
      files.push(new File([JSON.stringify(S.cmp,null,1)],`compare-${stamp}.json`,{type:"application/json"}))}
    if(kind==="share"&&navigator.canShare&&navigator.canShare({files})){try{await navigator.share({files,title:"Quran Tajweed Reader recording"});n.textContent="shared ✓";return}catch(e){if(e&&e.name==="AbortError"){n.textContent="cancelled";return}}}
    files.forEach(f=>devSave(f,f.name));n.textContent="saved "+files.length+" file"+(files.length>1?"s":"")+" ✓"}
  catch(e){n.textContent=String(e&&e.message||e).slice(0,60)}}
if(DEVM)document.addEventListener("DOMContentLoaded",()=>{const d=document.createElement("div");d.id="devp";
  d.innerHTML='<b>DEV</b> <button id="devCopy">📋 Copy metrics</button> <button id="devClr">Clear</button> <button id="devWav">⬇ Audio</button> <button id="devCmp">⬇ Compare</button> <button id="devShare">📤 Share both</button> <span id="devN"></span>';
  d.querySelector("#devWav").onclick=()=>devExport("wav");d.querySelector("#devCmp").onclick=()=>devExport("json");d.querySelector("#devShare").onclick=()=>devExport("share");document.body.appendChild(d);
  document.getElementById("devCopy").onclick=async()=>{const t=devReport();try{await navigator.clipboard.writeText(t);document.getElementById("devN").textContent="copied ✓"}catch(e){const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;inset:10% 5%;width:90%;height:70%;z-index:99999";document.body.appendChild(a);a.select();try{document.execCommand("copy")}catch(_){}document.getElementById("devN").textContent="select all & copy";a.onblur=()=>a.remove()}};
  document.getElementById("devClr").onclick=()=>{DEV.log=[];DEV.lag=[];devN()};devN()});
/* ===== end DEV ONLY ===== */
function runCheck(audio,ayah){const id=++reqId,t0=performance.now(),au=audio.length/16000;return new Promise((res,rej)=>{pending[id]={res:r=>{if(DEVM)devLog("check",au,performance.now()-t0,r);res(r)},rej};worker.postMessage({type:"check",id,audio,surah:SUR,ayah,strict:$("strict").checked,passes:chkPasses()},[audio.buffer])})}

async function toPCM16k(blob){
  const ac=new (window.AudioContext||window.webkitAudioContext)();
  let buf;try{buf=await ac.decodeAudioData(await blob.arrayBuffer())}finally{ac.close&&ac.close()}
  const n=Math.ceil(buf.duration*16000),oc=new OfflineAudioContext(1,n,16000),s=oc.createBufferSource();
  s.buffer=buf;s.connect(oc.destination);s.start();const r=await oc.startRendering();
  return trim(r.getChannelData(0).slice());
}
function trim(a){const W=320,n=Math.floor(a.length/W),R=new Float32Array(n);let on=[],pk=0;
  for(let i=0;i<n;i++){let s=0;for(let j=i*W;j<(i+1)*W;j++)s+=a[j]*a[j];R[i]=Math.sqrt(s/W);if(R[i]>pk)pk=R[i]}
  /* the silence level follows how loud the recording is: a fixed 0.01 cut the soft start off a quietly said word (raw mic), leaving only its last letter */
  const thr=Math.min(0.01,Math.max(0.0015,pk*0.06));
  for(let i=0;i<n;i++)if(R[i]>thr)on.push(i);
  if(!on.length)return a.slice(0,0);
  const s=Math.max(0,on[0]*W-4800),e=Math.min(a.length,(on[on.length-1]+1)*W+4800);return a.slice(s,e)}

async function send(blob){
  const ay=cur,chk=()=>{if(CHKRUN.stopped)throw new Error("stopped")};$("mic").disabled=true;chkBegin("Preparing audio…","");
  try{
    state("Preparing audio…","");
    const pcm=await toPCM16k(blob);chk();
    if(pcm.length<16000*0.6)throw new Error("No recitation heard. Hold the phone closer and try again.");
    if(pcm.length>16000*302)throw new Error("Recording is too long. Recite one āyah at a time (up to 5 minutes).");
    if(engineState!=="ready")state("Waiting for the checker to finish downloading…","");
    await engineReady();chk();
    state("Checking your recitation…","Runs on your phone — nothing is uploaded.");
    const j=await runCheck(pcm.slice(),ay+1);lastPCM=pcm;
    if(ay===cur)render(j);
    state("Done",`Checked in ${(j.ms/1000).toFixed(1)} s. Tap any word for its tajweed feedback.`);
  }catch(e){jovHide();if(CHKRUN.stopped)state("Check stopped","Your recording is kept. Change the Checker if you like and tap ↻ Re-check last recording, or tap 🎙 to record again.");else state("Couldn't check",String(e.message||e))}
  finally{jovHide();$("mic").disabled=false}
}

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function render(j){
  result=j;const W=j.words||[],ok=W.filter(w=>w.ok).length;
  $("pct").textContent=j.score+"%";
  $("sumTxt").textContent=ok===W.length?"Every word correct — mā shāʾ Allāh.":`${ok} of ${W.length} words correct. Tap a red word to see why.`;
  $("words").innerHTML=W.map((w,i)=>`<button class="w ${w.ok?"ok":"bad"}" data-i="${i}"><span class="a">${esc(w.word)}</span><span class="h">${w.ok?"✓":(n=>n?n+(n>1?" notes":" note"):"✗")(w.notes.length)}</span></button>`).join("");
  const first=W.findIndex(w=>!w.ok);detail(first<0?0:first);
  $("res").style.display="block";blind(false);
  if(best[cur]==null||j.score>best[cur]){best[cur]=j.score;store.set(bestKey(),best);nav()}
  $("res").scrollIntoView({behavior:"smooth",block:"start"});
}
function detail(i){
  const w=result&&result.words[i];if(!w)return;drillCancel();
  document.querySelectorAll(".w").forEach(b=>b.classList.toggle("sel",+b.dataset.i===i));
  const madd=w.madd.map(m=>`<li><b>${esc(m.name)}</b>: held ${esc(m.heard)} count${m.heard==1?"":"s"}${m.expected!=null?` (expected ${esc(m.expected)})`:""}</li>`).join("");
  const notes=w.notes.map(n=>`<li>${esc(n)}</li>`).join("");
  const cmp=(w.expected||w.heard)?`<div class="small" style="margin-top:10px;display:grid;grid-template-columns:auto 1fr;gap:2px 10px;align-items:baseline"><span>Expected</span><span dir="rtl" style="font:20px/1.6 Amiri,serif;color:var(--ink)">${esc(w.expected)}</span><span>Heard</span><span dir="rtl" style="font:20px/1.6 Amiri,serif;color:var(--ink)">${esc(w.heard)||"— nothing —"}</span></div>`:"";
  const btns=`<div class="row" style="margin:4px 0 10px;gap:8px"><button data-play="b" data-w="${i}" class="play" style="min-width:0">▶ Qari, then you</button><button data-play="q" data-w="${i}">▶ Qari</button><button data-play="m" data-w="${i}" ${w.t?"":"disabled"}>▶ You</button>${w.ok?"":`<button data-drl="${i}">🎯 Practise this word</button>`}</div><div class="small" id="pq"></div><div class="small" id="drl" aria-live="polite"></div>`;
  $("fb").innerHTML=`<h3>${esc(w.word)}</h3>${btns}<ul>${notes||(w.ok?"<li>No mistake found.</li>":"<li>This word didn't match what was expected.</li>")}${madd}</ul>${cmp}`;
}
$("words").addEventListener("click",e=>{const b=e.target.closest(".w");if(b)detail(+b.dataset.i)});
/* word-by-word compare: qari vs you */
let actx=null,curSrc=null;const qari={};
function ac(){if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();if(actx.state==="suspended")actx.resume();return actx}
function stopAll(){bismCancel();try{curSrc&&curSrc.stop()}catch(e){}curSrc=null;au.pause();try{stopTr()}catch(e){}}
function playBuf(buf,t0,t1){return new Promise(r=>{const c=ac(),s=c.createBufferSource();s.buffer=buf;s.connect(c.destination);s.onended=r;curSrc=s;s.start(0,Math.max(0,t0),Math.max(0.1,t1-t0))})}
function pcmBuf(pcm){const c=ac(),b=c.createBuffer(1,pcm.length,16000);b.copyToChannel(pcm,0);return b}
function qariUrls(rec,n){return [`https://everyayah.com/data/${rec}/${pad3(SUR)}${pad3(n)}.mp3`,`https://cdn.islamic.network/quran/audio/128/${ALT[rec]}/${globalAyah(n)}.mp3`]}
async function qariFor(n){
  const rec=$("rec").value,key=rec+":"+SUR+":"+n;if(qari[key])return qari[key];
  const p=(async()=>{
    for(const u of qariUrls(rec,n)){
      try{
        const r=await fetch(u);if(!r.ok)continue;
        const buf=await ac().decodeAudioData(await r.arrayBuffer());
        const oc=new OfflineAudioContext(1,Math.ceil(buf.duration*16000),16000),s=oc.createBufferSource();s.buffer=buf;s.connect(oc.destination);s.start();
        const pcm=(await oc.startRendering()).getChannelData(0).slice();
        await engineReady();const t=await ask({type:"align",audio:pcm,surah:SUR,ayah:n},[pcm.buffer]);
        return {mode:"exact",buf,t};
      }catch(e){}
    }
    await engineReady();
    return {mode:"approx",url:qariUrls(rec,n)[0],f:await ask({type:"fractions",surah:SUR,ayah:n})};
  })();
  qari[key]=p;p.catch(()=>delete qari[key]);return p;
}
function playApprox(q,i){return new Promise(res=>{
  const go=()=>{const d=au.duration,lead=0.25,body=Math.max(0.5,d-lead-0.3),[a,b]=q.f[i];
    const t0=Math.max(0,lead+a*body-0.15),t1=lead+b*body+0.15;au.currentTime=t0;au.play().catch(()=>res());
    const tick=()=>{if(au.paused)return res();if(au.currentTime>=t1){au.pause();return res()}requestAnimationFrame(tick)};requestAnimationFrame(tick)};
  if(au.getAttribute("src")!==q.url){au.src=q.url;au.addEventListener("loadedmetadata",go,{once:true});au.load()}else if(isFinite(au.duration))go();else au.addEventListener("loadedmetadata",go,{once:true});
})}
async function playQari(i,n,st,btn){n=n||cur+1;st=st||$("pq");st.textContent="Loading qari…";ldOn(btn);
  try{const q=await qariFor(n);ldOff(btn);stopAll();st.textContent=q.mode==="exact"?"":"Approximate cut (reciter audio couldn't be analysed)";
    if(q.mode==="exact"&&q.t[i])await playBuf(q.buf,q.t[i][0],q.t[i][1]);else await playApprox(q.mode==="exact"?{...q,mode:"approx",url:qariUrls($("rec").value,n)[0],f:await ask({type:"fractions",surah:SUR,ayah:n})}:q,i)}
  catch(e){ldOff(btn);st.textContent="Couldn't load the qari's audio."}
}
async function playMe(i){const w=result&&result.words[i];if(!lastPCM||!w||!w.t){$("pq").textContent="This word wasn't found in your recording.";return}stopAll();await playBuf(pcmBuf(lastPCM),w.t[0],w.t[1])}
async function playBoth(i,btn){await playQari(i,undefined,undefined,btn);await new Promise(r=>setTimeout(r,450));await playMe(i)}
function ayDrill(k,btn){const st=$("drl"),ay=cur,W=hzWords(ay),i0=Math.max(0,k-1),i1=Math.min(W.length-1,k+1);
  const phrase=W.slice(i0,i1+1).map((w,j)=>i0+j===k?`<b>${escH(w)}</b>`:escH(w)).join(" ");
  drillToggle(btn,st,async a=>{const y=await ask({type:"winCheck",surah:SUR,ayah:ay+1,i0,i1,k,audio:a,strict:$("strict").checked},[a.buffer]),sub=(y&&y.sub)||[i0,i1],mid=y&&y.words&&y.words[k-sub[0]];
    drillShow(mid,st,()=>{const w=result&&result.words[k];if(w){w.ok=true;w.notes=[]}const b=document.querySelector(`#words .w[data-i="${k}"]`);if(b){b.classList.remove("bad");b.classList.add("ok");const h=b.querySelector(".h");h&&(h.textContent="✓")}});
    if(mid&&(sub[0]!==i0||sub[1]!==i1))st.insertAdjacentHTML("beforeend",`<div class="small" style="opacity:.75">Judged on the part you said: ${sub[0]===k&&sub[1]===k?"the word alone":"the word with one neighbour"}.</div>`)},phrase)}
$("fb").addEventListener("click",e=>{const dr=e.target.closest("[data-drl]");if(dr){ayDrill(+dr.dataset.drl,dr);return}const b=e.target.closest("[data-play]");if(!b)return;const i=+b.dataset.w;({q:(i,b)=>playQari(i,undefined,undefined,b),m:playMe,b:playBoth})[b.dataset.play](i,b)});

blind(false);   /* always start with the text visible */
/* ONE template for the checker controls — Checker (accuracy), Passes (algorithm) and ↻ Re-check last recording — used by Āyah by āyah, Full surah (hifz) and the Practise sheet */
function chkCtlHTML(kind){return `<div class="hzsel"><label class="small"><span>Checker</span><select class="chkQ" aria-label="Recitation checker quality"><option value="std">Standard</option><option value="high">High (slower)</option></select></label><label class="small"><span>Passes</span><select class="chkP" aria-label="How many passes the final check makes"><option value="2">Double run</option><option value="1">One go</option></select></label></div><div class="hzre"><button type="button" data-chkre="${kind}" title="Runs the last recording again over its whole length with the Checker and Passes chosen here">↻ Re-check last recording</button></div>`}
function chkCtlFill(root){(root||document).querySelectorAll(".chkctl[data-kind]:empty").forEach(d=>d.innerHTML=chkCtlHTML(d.dataset.kind))}
const CHKRE={};   /* kind → function that runs that mode's saved recording again; filled in where each mode lives */
document.addEventListener("click",e=>{const b=e.target.closest("[data-chkre]");if(!b||CHKRUN.on)return;const f=CHKRE[b.dataset.chkre];f&&f()});
chkCtlFill();
document.addEventListener("change",e=>{if(e.target.classList&&e.target.classList.contains("chkP")){store.set("chk-passes",e.target.value);document.querySelectorAll(".chkP").forEach(x=>x.value=e.target.value)}});
document.querySelectorAll(".chkP").forEach(c=>c.value=String(chkPasses()));
chkSync();document.addEventListener("change",e=>{const c=e.target;if(!c.classList||!c.classList.contains("chkQ"))return;if(live||CHKRUN.on||(typeof PT!=="undefined"&&PT.rec)||(typeof HZ!=="undefined"&&HZ.rec)){c.value=chkQ();return}chkSet(c.value)});
document.querySelectorAll(".micFilter").forEach(c=>{c.checked=store.get("mic-filter")===true;c.addEventListener("change",()=>{store.set("mic-filter",c.checked);document.querySelectorAll(".micFilter").forEach(o=>o.checked=c.checked)})});
