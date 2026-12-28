/* playback with the app in the background or the screen off (owner, 2026-12-25). Three parts:
   1. the next āyāt are already on the phone (audAhead, saved-audio.js), so nothing has to be fetched between two āyāt;
   2. a very quiet 12-second sound loops while a recitation runs (KA): short āyāt alone do not count as “playing media” for a phone, and it freezes
      the page between them; the loop keeps the page awake. It stops a moment after the recitation does (fpUpdate asks at every change, also when the phone's own voice ends: that one sends no event);
   3. the lock screen / notification shows the āyah, with pause, next, previous and stop (Media Session).
   Also here: 🌙 the sleep timer. */
var KA={el:null,off:0},SLP={at:0,one:false};
function kaClip(){const r=8000,n=r*12,b=new DataView(new ArrayBuffer(44+n*2)),w=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
  w(0,"RIFF");b.setUint32(4,36+n*2,true);w(8,"WAVEfmt ");b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,r,true);b.setUint32(28,r*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,"data");b.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)b.setInt16(44+i*2,Math.round(22*Math.sin(2*Math.PI*30*i/r)),true);   /* 30 Hz, about −63 dB: a phone's speaker cannot be heard playing it */
  return URL.createObjectURL(new Blob([b],{type:"audio/wav"}))}
const dPlayOn=()=>{const p=document.getElementById("dPlayAll");return !!(p&&p.dataset.on)};   /* Play all between two duʿāʾ (review, 2026-12-28): still playing */
const kaBusy=()=>FPX?!FPX.m.paused:dPlayOn()||!au.paused||!ta.paused||!cpa.paused||TRT.say&&!TRT.held||!fpHeld&&(fullOn||CP.on||BQ.on);   /* FPX: a duʿāʾ or hadith in the player (fpOwn) */
function kaOn(){clearTimeout(KA.off);KA.off=0;if(!KA.el){KA.el=new Audio(kaClip());KA.el.loop=true;KA.el.id="kaQuiet"}if(KA.el.paused)KA.el.play().catch(()=>{});msDraw()}
function kaCheck(){if(!KA||!KA.el||kaBusy())return;msDraw();if(!KA.off)KA.off=setTimeout(()=>{KA.off=0;if(kaBusy())return;KA.el.pause();if(!fpHeld&&!FPX){slpSet(0);msEnd()}},1500)}
/* nothing plays and nothing is paused: let go of every player, or the phone keeps an empty card in its notifications (owner, 2026-12-27) */
function msEnd(){for(const m of [KA.el,au,ta,cpa,TTS.au,TTS.pa,DQP.a])if(m&&m.paused&&m.getAttribute("src")){m.removeAttribute("src");m.load()}KA.el=null;msDraw.k="";
  if("mediaSession" in navigator){navigator.mediaSession.metadata=null;msPos.k="";try{navigator.mediaSession.setPositionState()}catch(e){}navigator.mediaSession.playbackState="none"}}
for(const m of [au,ta,cpa]){m.addEventListener("play",kaOn);m.addEventListener("pause",()=>setTimeout(kaCheck,0));m.addEventListener("ended",()=>setTimeout(kaCheck,0))}
/* lock screen */
function msDraw(){if(!("mediaSession" in navigator)||typeof MediaMetadata==="undefined")return;const M=navigator.mediaSession,i=(fullOn||view!=="ayah")&&fullIdx>=0?fullIdx:cur,tr=trOn();
  const t=FPX?FPX.lbl()||"Playing":BQ.on?"Bismillāh":CP.on?cpLabel():SURAHS[SUR-1][1]+" "+SUR+":"+(i+1),by=FPX?"":tr?"Translation":qdRecName($("rec").value);
  if(msDraw.k!==t+by){msDraw.k=t+by;M.metadata=new MediaMetadata({title:t,artist:by,album:"Quran Tajweed Reader",artwork:[{src:"/icons/icon-192.png",sizes:"192x192",type:"image/png"},{src:"/icons/icon-512.png",sizes:"512x512",type:"image/png"}]})}
  M.playbackState=kaBusy()?"playing":fpHeld||FPX?"paused":"none"}
/* the clock and the bar of that card (owner, 2026-12-27): with two sounds at once (the recitation and the quiet one) the phone shows 00:00, so the app says where it is;
   the phone counts on by itself, so tell it only at a new recording, a pause, another speed or a jump */
function msPos(m){if(!("mediaSession" in navigator)||!navigator.mediaSession.setPositionState)return;const d=m.duration,t=Math.min(d,Math.max(0,m.currentTime||0)),on=kaBusy(),k=[d,on,fpRate,m.srcOf&&m.srcOf.u].join(),P=msPos,now=performance.now();
  if(P.k===k&&Math.abs(P.t+(on?(now-P.at)/1000*fpRate:0)-t)<.8)return;P.k=k;P.t=t;P.at=now;try{navigator.mediaSession.setPositionState({duration:d,position:t,playbackRate:fpRate})}catch(e){}}
function msStep(d){if(FPX){const m=FPX.m;if(d<0)m.currentTime=0;else if(m instanceof HTMLMediaElement&&isFinite(m.duration))m.currentTime=m.duration-.05;return}   /* a duʿāʾ: back = from its start, next = the next āyah of a Quran duʿāʾ; never the reader's */
  if(CP.on){if(d>0){if(cpa.onended)cpa.onended()}else cpa.currentTime=0}else if(fullOn&&fullIdx>=0){const n=fullIdx+d;if(n>=0&&n<AY.length)playAyah(n,true)}else if(cur+d>=0&&cur+d<AY.length){show(cur+d);$("playB").click()}}
if("mediaSession" in navigator)for(const [k,f] of [["play",()=>{if(!kaBusy()||fpHeld)$("fpPause").click()}],["pause",()=>{if(kaBusy())$("fpPause").click()}],["stop",()=>$("fpStop").click()],["nexttrack",()=>msStep(1)],["previoustrack",()=>msStep(-1)],["seekto",e=>{const m=fpMedia();if(isFinite(m.duration)){m.currentTime=Math.min(m.duration-.05,Math.max(0,e.seekTime));fpSeekUpdate()}}]]){try{navigator.mediaSession.setActionHandler(k,f)}catch(e){}}
/* back on the screen: the Muṣḥaf shows the page being recited */
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&fullOn&&fullIdx>=0&&view==="mus")musMark(fullIdx)});

/* 🌙 sleep timer: at the time it ends, the āyah being read is finished, then playback stops (never in the middle of an āyah) */
function slpSet(min){SLP.one=min<0;SLP.at=min>0?Date.now()+min*6e4:0;slpDraw()}
function slpDraw(){const b=$("fpSlpB"),on=SLP.one||SLP.at>0,left=Math.max(0,Math.ceil((SLP.at-Date.now())/6e4));if(!b)return;const o1=FPX&&FPX.slp1||"1 āyah",t=SLP.one?o1:SLP.at?left+" min":"";if(b.dataset.t!==t){b.dataset.t=t;b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="${on?"currentColor":"none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>${t?`<small>${t}</small>`:""}`};b.setAttribute("aria-label",on?"Sleep timer: "+(SLP.one?(FPX&&FPX.slp1?"after this one":"after this āyah"):left+" minutes left"):"Sleep timer");b.classList.toggle("on",on)}
/* asked when a recording of the player m has ended (null = the phone's voice): is it time to stop? */
function slpDue(m){if(m&&m!==au&&m!==ta&&m!==cpa||BQ.on)return false;if(SLP.one)return !(m===au&&LMODE==="both");return SLP.at>0&&Date.now()>=SLP.at}
/* the same timer for a duʿāʾ, a hadith or a Quran duʿāʾ (owner, 2026-12-28), asked when one of them ends by itself: “This one” (“1 āyah” for a
   Quran duʿāʾ) = stop there; minutes = stop at the end of the duʿāʾ, hadith or āyah being read once the time is up. Play all stops too */
function slpFpx(){return SLP.one||SLP.at>0&&Date.now()>=SLP.at}
function slpFpxStop(){slpSet(0);const p=$("dPlayAll");if(p&&p.dataset.on)p.click();try{ttsStop();dQuranStop()}catch(e){}fpUpdate();audNote("🌙 Sleep timer: playback stopped.")}
function slpStop(){slpSet(0);$("fpStop").click();audNote("🌙 Sleep timer: playback stopped.")}
function slpOpen(o){$("fpSlp").classList.toggle("hide",!o);$("fpSlpB").setAttribute("aria-expanded",String(o));if(o)fpSpdOpen(false);fpPad()}
$("fpSlpB").addEventListener("click",()=>slpOpen($("fpSlp").classList.contains("hide")));
$("fpSlp").addEventListener("click",e=>{const b=e.target.closest("button[data-m]");if(!b)return;slpSet(+b.dataset.m);slpOpen(false);const w=FPX&&FPX.slp1?"the one being read":"the āyah";audNote(SLP.one?`🌙 Stops after ${FPX&&FPX.slp1?"this one":"this āyah"}.`:SLP.at?`🌙 Stops in ${b.dataset.m} minutes, at the end of ${w}.`:"🌙 Sleep timer off.")});
$("fpSpdB").addEventListener("click",()=>slpOpen(false));setInterval(()=>{if(SLP.at&&!document.hidden)slpDraw()},15000);slpOpen(false);slpDraw();
