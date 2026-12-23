/* switch between the two memory checks: check after the āyah (āyah view) or live word-by-word (hifz practice, full view) */
document.addEventListener("click",e=>{const b=e.target.closest(".mswitch [data-hm]");if(!b||b.getAttribute("aria-pressed")==="true")return;
  if(b.dataset.hm==="live"||b.dataset.hm==="read"){const n=cur+1;hzVis(b.dataset.hm==="read");setView("full");hzEnter();$("hzFrom").value=n;hzState(b.dataset.hm==="read"?"Read along · live":"Hifz practice · live",null)}
  else{const n=Math.max(1,parseInt(($("hzFrom")||{}).value,10)||(HZ.ay||0)+1);hzExit();setView("ayah");show(Math.min(AY.length,n)-1);blind(true);
    const r=document.querySelector(".recite");if(r)setTimeout(()=>r.scrollIntoView({behavior:"smooth",block:"start"}),60)}});
/* collapse / expand the hifz bar (remembered); it always shrinks while recording */
function hzMinSet(m){$("hzBar").classList.toggle("min",m);$("hzMin").textContent=m?"▾ More":"▴ Less";$("hzMin").setAttribute("aria-expanded",String(!m));store.set("hz-min",m)}
document.addEventListener("click",e=>{if(e.target.closest("#hzMin"))hzMinSet(!$("hzBar").classList.contains("min"))});
setTimeout(()=>{try{hzMinSet(store.get("hz-min")===true)}catch(e){}},0);
/* Hifz practice (full-surah view): every word is hidden and revealed as the reciter says it.
   Audio is checked every ~2 s from the last revealed word; a word is only revealed once the next one has begun. */
const hzWords=i=>AY[i].ar.split(" ");
function hzHTML(i){const st=HZ.st[i]||[];return hzWords(i).map((w,k)=>{const x=st[k];
  return `<span class="hw${x?" rev "+x.c:""}" data-a="${i}" data-w="${k}"${x&&x.n?` title="${escH(x.n)}"`:""}>${escH(w)}</span>`}).join(" ")+` <span class="hwe${(st.length&&st.filter(Boolean).length===hzWords(i).length)?" rev":""}">﴿${toAr(i+1)}﴾</span>`}
function hzSet(i,k,c,n){(HZ.st[i]=HZ.st[i]||[])[k]={c,n};const el=document.querySelector(`#fa${i} .hw[data-w="${k}"]`);
  if(el){el.className="hw rev "+c;el.title=n||""}hzScore()}
function hzScore(){let ok=0,bad=0,mb=0;for(const i in HZ.st)for(const x of HZ.st[i])if(x){if(x.c==="ok")ok++;else if(x.c==="bad")bad++;else if(x.c==="maybe")mb++}
  $("hzScore").textContent=ok+bad+mb?`${ok} correct · ${bad} mistake${bad===1?"":"s"}${mb?` · ${mb} unsure`:""}`:""}
function hzState(t,h){$("hzState").textContent=t;if(h!=null)$("hzHint").innerHTML=h;jovText(t,h!=null?$("hzHint").textContent:null)}
function hzEnter(){try{stopFull()}catch(e){}HZ.on=true;$("hzBar").classList.remove("hide");$("hifzB").classList.add("hide");$("hzFrom").max=AY.length;
  $("hzFrom").value=Math.max(1,(fullIdx>=0?fullIdx:cur)+1);renderFull();hzState("Hifz practice");$("hzBar").scrollIntoView({behavior:"smooth",block:"start"})}
/* text visible while reading: words are shown from the start and coloured as they are checked; the next word to say is underlined */
function hzVis(v){const c=$("hzShow");if(c)c.checked=!!v;$("fullList").classList.toggle("hzvis",!!v);
  document.querySelectorAll("#hzBar .mswitch [data-hm]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.hm==="end"?false:(x.dataset.hm==="read")===!!v)))}
$("hzShow").addEventListener("change",()=>hzVis($("hzShow").checked));
/* the underline keeps pace with your voice: from the last word the checker confirmed, it moves on by your own speed (seconds per letter,
   measured from the confirmed words) for as long as you are actually sounding, and snaps back to the truth with each check */
function hzVAt(t){const a=HZ.vc||[];let lo=0,hi=a.length-1,r=0;while(lo<=hi){const m=(lo+hi)>>1;if(a[m][0]<=t){r=a[m][1];lo=m+1}else hi=m-1}return r}
function hzPred(){const ws=hzWords(HZ.ay);if(!ws.length)return HZ.w;let rem=Math.max(0,(HZ.voiced||0)-(HZ.anchorV||0)),k=HZ.w;const spw=HZ.spw||0.11;
  while(k<ws.length-1&&k<HZ.w+4){const c=Math.max(0.25,rdW({w:ws[k]},true)*spw);if(rem<c)break;rem-=c;k++}return k}
function hzCursor(){document.querySelectorAll(".hw.nx").forEach(x=>x.classList.remove("nx"));if(!HZ.on||!HZ.rec)return;
  let pk=Math.max(HZ.w,hzPred());if(HZ.shownAy!==HZ.ay||pk>=HZ.shown)HZ.shown=pk;else HZ.shown=Math.max(pk,HZ.shown-1);HZ.shownAy=HZ.ay;HZ.shown=Math.max(HZ.shown,HZ.w);
  const el=document.querySelector(`#fa${HZ.ay} .hw[data-w="${HZ.shown}"]`);el&&el.classList.add("nx")}
setInterval(()=>{if(HZ.on)hzCursor()},120);
hzVis(false);
function hzExit(){hzStop(true);HZ.on=false;$("hzBar").classList.add("hide");$("hifzB").classList.remove("hide");renderFull()}
function hzReset(){hzStop(true);HZ.st={};HZ.res={};HZ.jq=null;HZ.judging=0;HZ.ending=null;HZ.next=0;hzScore();renderFull();hzState("Hifz practice",`Tap 🎙 and recite from āyah <input type="number" id="hzFrom" min="1" max="${AY.length}" value="${Math.max(1,cur+1)}" aria-label="Start from āyah"> (or tap “Start from here” on any āyah) — words appear as you recite them.`)}
function hzSeg(from){const out=new Float32Array(HZ.len-from);let o=0,p=0;for(const c of HZ.chunks){const e=p+c.length;if(e>from){const s=Math.max(0,from-p);out.set(c.subarray(s),o);o+=c.length-s}p=e}return out}
function hzToRate(a){return HZ.rs?HZ.rs(a):a}
async function hzStart(){
  if(!canRec){hzState("Recording needs Chrome on an https:// link");return}
  const from=$("hzFrom")?Math.min(AY.length,Math.max(1,parseInt($("hzFrom").value,10)||1))-1:Math.min(AY.length-1,HZ.next||0); /* after a check the box is gone: carry on where the last recording stopped */
  hzState("Preparing the checker…",engineState==="ready"?"":"The first time this downloads the recitation checker ("+chkMB()+") — please wait.");
  try{await engineReady()}catch(e){hzState("The checker couldn't load","Check your connection and tap 🎙 again.");return}
  try{HZ.stream=await getMic()}
  catch(e){hzState("Microphone permission denied","Allow the microphone for this site, then tap 🎙 again.");return}
  try{au.pause()}catch(e){}
  let src;const AC=window.AudioContext||window.webkitAudioContext;
  try{HZ.ctx=new AC({sampleRate:16000});src=HZ.ctx.createMediaStreamSource(HZ.stream)}
  catch(e){try{HZ.ctx&&HZ.ctx.close()}catch(_){}HZ.ctx=new AC();src=HZ.ctx.createMediaStreamSource(HZ.stream)} // some browsers only record at the phone's own rate
  HZ.rate=HZ.ctx.sampleRate;HZ.rs=HZ.rate===16000?null:mkResampler(HZ.rate);
  fullEnsure(from);HZ.vc=[];HZ.voiced=0;HZ.nf=0;HZ.anchorT=0;HZ.anchorV=0;HZ.shown=0;HZ.shownAy=-1;HZ.chunks=[];HZ.len=0;HZ.cut=0;HZ.ayStart=0;HZ.lastSent=0;HZ.ay=from;HZ.w=0;const doneAy=(HZ.st[from]||[]).filter(x=>x&&x.c!=="pend").length>=hzWords(from).length;if(doneAy){HZ.ay=Math.min(AY.length-1,from+1)}
  if(HZ.st[HZ.ay]&&HZ.st[HZ.ay].some(x=>x&&x.c==="pend")){HZ.st[HZ.ay]=[];renderFull()}
  // one recording holds up to 10 āyāt or about 60 words (at least one āyah)
  HZ.sessFrom=HZ.ay;{let n=0,k=HZ.ay;for(;k<AY.length&&k<HZ.ay+10;k++){n+=hzWords(k).length;if(n>60&&k>HZ.ay)break}HZ.limitAy=Math.max(HZ.ay,k-1)}
  const push=d=>{if(!HZ.rec)return;d=hzToRate(d);HZ.chunks.push(d);HZ.len+=d.length;
    let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]*d[i];const rms=Math.sqrt(s/(d.length/4));HZ.lvl=Math.max(HZ.lvl*0.6,Math.min(1,rms*6));
    HZ.nf=rms<(HZ.nf||0.004)?(HZ.nf||0.004)*0.8+rms*0.2:(HZ.nf||0.004)*1.002;if(rms>Math.max(0.01,HZ.nf*2.5))HZ.voiced+=d.length/16000;(HZ.vc=HZ.vc||[]).push([HZ.len/16000,HZ.voiced]);if(HZ.vc.length>6000)HZ.vc.splice(0,2000);
    if(!HZ.raf)HZ.raf=requestAnimationFrame(()=>{HZ.raf=0;const b=$("hzLvl");if(b)b.style.width=Math.round(HZ.lvl*100)+"%"})};HZ.lvl=0;
  try{
    // AudioWorklet: audio is captured on the audio thread, so nothing is lost when the page is busy
    const code=`class C extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0}process(i){const c=i[0]&&i[0][0];if(c){this.b.push(c.slice());this.n+=c.length;if(this.n>=2048){const o=new Float32Array(this.n);let p=0;for(const x of this.b){o.set(x,p);p+=x.length}this.port.postMessage(o,[o.buffer]);this.b=[];this.n=0}}return true}}registerProcessor("hzcap",C)`;
    await HZ.ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([code],{type:"application/javascript"})));
    HZ.proc=new AudioWorkletNode(HZ.ctx,"hzcap");HZ.proc.port.onmessage=e=>push(e.data);
    src.connect(HZ.proc);
  }catch(e){
    HZ.proc=HZ.ctx.createScriptProcessor(4096,1,1);HZ.proc.onaudioprocess=ev=>push(new Float32Array(ev.inputBuffer.getChannelData(0)));
    src.connect(HZ.proc);HZ.proc.connect(HZ.ctx.destination)}
  HZ.rec=true;HZ.t0=performance.now();$("hzBar").classList.add("rec");$("hzMic").classList.add("live");$("hzMic").textContent="■";$("hzMic").setAttribute("aria-label","Stop");
  hzState(`Listening — āyah ${HZ.ay+1}`,"Recite at your normal pace — words appear a moment after you say them. If a word hasn’t appeared yet, keep going; don’t repeat it. Tap ■ when you finish."+micWarn());
  hzFocus();clearTimeout(HZ.timer);HZ.gap=250;const loop=async()=>{if(!HZ.rec)return;await hzTick(false);if(HZ.rec)HZ.timer=setTimeout(loop,HZ.gap)};HZ.timer=setTimeout(loop,HZ.gap);
}
function hzFocus(){fullEnsure(HZ.ay);const el=$("fa"+HZ.ay);if(el){document.querySelectorAll(".fa.hznow").forEach(x=>x.classList.remove("hznow"));el.classList.add("hznow");el.scrollIntoView({behavior:"smooth",block:"center"})}}
function hzDiag(){const d=$("hzDiag");if(!d||!HZ.rec)return;const wall=(performance.now()-HZ.t0)/1000,aud=HZ.len/16000;
  d.textContent=`${micInfo()} · recording ${HZ.rate} Hz · ${aud.toFixed(1)} s of sound in ${wall.toFixed(1)} s`+(wall>4&&(aud/wall<0.8||aud/wall>1.25)?" ⚠️ mismatch":"")}
async function hzTick(final){hzDiag();
  if(HZ.ending&&!final){if(hzQuietTail(0.7)||performance.now()-HZ.ending.t>5000){const m=HZ.ending.msg;HZ.ending=null;hzFinish(m)}return}
  if(HZ.busy||HZ.ay>=AY.length)return;const avail=HZ.len-HZ.cut;
  if(!final&&(avail<16000*0.8||HZ.len-HZ.lastSent<16000*0.5))return;if(avail<3200)return;
  const t0=performance.now();
  HZ.busy=true;$("hzBar").classList.add("busy");HZ.lastSent=HZ.len;HZ.ayCut0=HZ.cut;const seg=hzSeg(HZ.cut),dur=seg.length/16000,ay=HZ.ay,start=HZ.w;
  let r;try{r=await(window.__hzFollow?window.__hzFollow(SUR,ay+1,start,dur):ask({type:"follow",surah:SUR,ayah:ay+1,start,audio:seg,strict:false},[seg.buffer]))}
  catch(e){HZ.busy=false;$("hzBar").classList.remove("busy");hzState("Couldn't check that part","Keep reciting — it will try again.");return}
  HZ.busy=false;$("hzBar").classList.remove("busy");const lat=performance.now()-t0;HZ.gap=Math.min(2000,Math.max(250,0.25*lat));
  if(!HZ.on||ay!==HZ.ay||start!==HZ.w)return;
  let W=r.words||[];const total=hzWords(ay).length-start,done=r.covered>=total&&total>0;
  let take=done?W.length:Math.max(0,W.length-1),lastEnd=null;
  if(done&&!final){const t=W[W.length-1]&&W[W.length-1].t;if(!t)take=W.length-1}
  // safety net: only the last word is left, something was said since the previous word, then a pause → reveal it (the check after ■ judges it)
  if(take===0&&total===1&&hzSaidThenPaused(HZ.cut,final)){take=1;W=[{heard:true,t:[0,Math.max(0.1,dur-(final?0:0.3))]}]}
  let finished=take>0&&start+take>=hzWords(ay).length,pauseAt=null;
  if(finished){const le=W[take-1].t?W[take-1].t[1]:null;
    if(le!=null){const a=HZ.cut+Math.round(Math.max(0,le-0.1)*16000),b=Math.min(HZ.len,HZ.cut+Math.round((le+2.0)*16000));
      if(HZ.len>=HZ.cut+Math.round((le+0.5)*16000))pauseAt=hzPause(a,b)}}
  let dsum=0,wsum=0;for(let k=0;k<take;k++){const w=W[k];if(w.t){if(w.word){dsum+=Math.min(1.5,Math.max(0.05,w.t[1]-w.t[0]));wsum+=rdW({w:w.word},true)}lastEnd=w.t[1];if(DEVM)devLag("hifz",(performance.now()-HZ.t0)/1000-(HZ.cut/16000+w.t[1]))}hzSet(ay,start+k,"pend","")}
  if(dsum>0&&wsum>0){const s=dsum/wsum;HZ.spw=Math.min(0.3,Math.max(0.04,HZ.spw?0.6*HZ.spw+0.4*s:s))}
  if(take>0&&lastEnd!=null){HZ.anchorT=HZ.cut/16000+lastEnd;HZ.anchorV=hzVAt(HZ.anchorT);
    const nx=take<W.length&&W[take].t?W[take].t[0]:(r.next&&!finished?r.next[0]:null);
    if(finished&&pauseAt!=null)HZ.cut=pauseAt;
    else{const at=finished?Math.min(dur,lastEnd+0.3):(nx!=null&&nx>lastEnd?(lastEnd+nx)/2:Math.max(0,lastEnd-0.05));HZ.cut+=Math.round(at*16000)}}
  if(take>0)HZ.w+=take;
  if(finished){const el=$("fa"+ay);el&&el.querySelector(".hwe")&&el.querySelector(".hwe").classList.add("rev");
    HZ.ay++;HZ.w=0;
    if(HZ.ay>=AY.length){hzEnding("Surah complete — checking your recitation…");return}
    if(HZ.ay>HZ.limitAy){HZ.hitLimit=true;hzEnding(`That’s ${HZ.ay-HZ.sessFrom} āyāt for one recording — checking them now.`);return}
    hzState(`Listening — āyah ${HZ.ay+1}`,"Keep going — don’t repeat words that haven’t appeared yet. Your recitation is checked when you tap ■.");hzFocus()}
  else if(take===0&&dur>22){HZ.cut=Math.max(HZ.cut,HZ.len-16000*6);hzState(`Listening — āyah ${HZ.ay+1}`,"Couldn’t match the last part to the next word. Continue from the next hidden word, or tap 💡 Hint.")}
}
/* was something recited since sample a (≥0.35 s of voice), followed by a pause (≥0.4 s quiet)? On Stop the pause isn't needed. */
function hzSaidThenPaused(a,final){const F=320,n=Math.floor((HZ.len-a)/F);if(n<25)return false;const seg=hzSegRange(a,a+n*F),e=[];
  for(let i=0;i<n;i++){let s=0;for(let j=i*F;j<(i+1)*F;j+=2)s+=seg[j]*seg[j];e.push(Math.sqrt(s/(F/2)))}
  const mx=Math.max(...e);if(mx<0.01)return false;const thr=Math.max(0.006,mx*0.25),voiced=e.filter(x=>x>=thr).length*0.02;
  if(voiced<0.35)return false;if(final)return true;return e.slice(-20).every(x=>x<thr)}
/* the quietest stretch (the breath between āyāt) inside [a,b): returns its middle sample, or null */
function hzPause(a,b){const F=320,n=Math.floor((b-a)/F);if(n<5)return null;const seg=hzSegRange(a,a+n*F),e=[];
  for(let i=0;i<n;i++){let s=0;for(let j=i*F;j<(i+1)*F;j++)s+=seg[j]*seg[j];e.push(Math.sqrt(s/F))}
  const sorted=[...e].sort((x,y)=>x-y),med=sorted[Math.floor(n/2)],thr=Math.max(0.006,Math.min(0.03,med*0.35));
  // the FIRST quiet stretch of at least 0.15 s after the āyah's last word — not the longest one, which may lie inside the next āyah
  let run=0;for(let i=0;i<=n;i++){if(i<n&&e[i]<thr)run++;else{if(run>=8)return a+(i-run+Math.floor(run/2))*F;run=0}}
  return null}
/* judge a finished āyah on its whole recording with the regular checker (the same one as single-āyah practice) */
async function hzJudge(ay,a,b,b2){const el=$("fa"+ay);el&&el.querySelector(".hwe")&&el.querySelector(".hwe").classList.add("rev");
  const ends=[b];if(b2!=null&&Math.abs(b2-b)>16000*0.15&&b2>a)ends.push(b2);
  let best=null;
  for(const end of ends){const audio=trim(hzSegRange(a,end));if(audio.length<4800)continue;const keep=audio.slice();
    try{const r=window.__hzCheck?await window.__hzCheck(SUR,ay+1,audio):await ask({type:"check",surah:SUR,ayah:ay+1,audio,strict:$("strict").checked},[audio.buffer]);
      if(!best||r.score>best.r.score)best={pcm:keep,r};if(r.score===100)break}catch(e){}}
  if(!best){hzMark(ay,null);return}(HZ.res=HZ.res||{})[ay]=best;hzMark(ay,best.r)}
/* after checking: hear the whole āyah — the qari, then your own recitation of it — to judge words that join into each other */
function hzAySpan(ay){const res=HZ.res&&HZ.res[ay];if(!res)return null;const r=res.r,d=res.pcm.length/16000;
  if(r.span&&r.span[1]>r.span[0])return [Math.max(0,r.span[0]-0.15),Math.min(d,r.span[1]+0.25)];
  const t=(r.words||[]).filter(w=>w.t).map(w=>w.t);return t.length?[Math.max(0,Math.min(...t.map(x=>x[0]))-0.15),Math.min(d,Math.max(...t.map(x=>x[1]))+0.25)]:null}
function hzAyBar(ay){if(!(HZ.res&&HZ.res[ay]))return "";
  return `<div class="hzay row"><button data-hzay="q" data-a="${ay}">▶ Qari — whole āyah</button><button data-hzay="m" data-a="${ay}"${hzAySpan(ay)?"":" disabled"}>▶ You — whole āyah</button><span class="small hzays"></span></div>`}
function hzAyDraw(ay){const el=$("fa"+ay);if(!el)return;const old=el.querySelector(".hzay");if(old)old.remove();const p=el.querySelector(".hzar");p&&p.insertAdjacentHTML("afterend",hzAyBar(ay))}
let hzAyOn=null;
function hzAyStop(){if(hzAyOn){hzAyOn.classList.remove("on");ldOff(hzAyOn);hzAyOn.textContent=hzAyOn.dataset.lbl;hzAyOn=null}}
async function hzAyPlay(btn){const ay=+btn.dataset.a,st=btn.parentNode.querySelector(".hzays");
  if(HZ.rec){st.textContent="Stop reciting (■) to listen.";return}
  if(hzAyOn===btn){stopAll();hzAyStop();return}
  stopAll();hzAyStop();btn.dataset.lbl=btn.dataset.lbl||btn.textContent;btn.textContent="⏹ Stop";btn.classList.add("on");hzAyOn=btn;st.textContent="";if(btn.dataset.hzay==="q")ldOn(btn);
  try{if(btn.dataset.hzay==="m"){const sp=hzAySpan(ay);if(!sp)st.textContent="This āyah wasn't found in your recording.";else await playBuf(pcmBuf(HZ.res[ay].pcm),sp[0],sp[1])}
    else await new Promise(res=>{const urls=qariUrls($("rec").value,ay+1);let k=0;st.textContent="Loading qari…";
      let att=0;const done=()=>{au.removeEventListener("ended",done);au.removeEventListener("pause",done);au.onerror=null;res()};
      const tryU=()=>{const x=++att;if(k>=urls.length){au.onerror=null;st.textContent="Couldn't load the qari's audio.";return res()}
        const fail=()=>{if(x===att)tryU()};au.src=urls[k++];au.onerror=fail;au.play().then(()=>{if(x!==att)return;ldOff(btn);st.textContent="";au.addEventListener("ended",done);au.addEventListener("pause",done)}).catch(fail)};
      tryU()})}
  finally{if(hzAyOn===btn)hzAyStop()}}
/* flags the model is known to be weak on (tested with three professional qaris): a tanwīn/nūn merged into lām and its shadda — shown as unsure, not as a mistake */
function hzSoft(notes){const n=notes||[];return n.length>0&&n.every(x=>/idgham: the nun was pronounced|shadda on ل was not pronounced|pronounced ن instead of م/.test(x))}
function hzMark(ay,r){hzAyDraw(ay);const n=r&&r.words&&r.words.length?r.words.length:(HZ.st[ay]||[]).filter(Boolean).length;
  for(let k=0;k<n;k++){const w=r&&r.words&&r.words[k];const soft=w&&!w.ok&&!w.maybe&&hzSoft(w.notes);const c=!w?"unk":w.ok?"ok":(w.maybe||soft)?"maybe":"bad";const note=!w?"Not checked — the recording of this āyah was too short or unclear":w.maybe?"Unsure — it sounded right when listened to again together with the words around it. First listen: "+(w.notes||[]).join(" · "):soft?"Unsure — the checker is weak on a joined nūn/tanwīn into lām, so this is not counted as a mistake. "+(w.notes||[]).join(" · "):(w.notes||[]).join(" · ");
    hzSet(ay,k,c,note)}
  if(r&&r.words){const el=$("fa"+ay);if(el)el.dataset.score=r.score}
}
function hzSegRange(a,b){const out=new Float32Array(Math.max(0,b-a));let o=0,p=0;for(const c of HZ.chunks){const e=p+c.length;if(e>a&&p<b){const s=Math.max(0,a-p),z=Math.min(c.length,b-p);out.set(c.subarray(s,z),o);o+=z-s}p=e}return out}
function hzStop(silent){const was=HZ.rec;HZ.rec=false;$("hzBar").classList.remove("rec");if(HZ.ending){HZ.finMsg=HZ.finMsg||HZ.ending.msg;HZ.ending=null}clearTimeout(HZ.timer);{const b=$("hzLvl");if(b)b.style.width="0"}$("hzBar").classList.remove("busy");$("hzMic").classList.remove("live");$("hzMic").textContent="🎙";$("hzMic").setAttribute("aria-label","Start reciting");
  try{HZ.stream&&HZ.stream.getTracks().forEach(t=>t.stop())}catch(e){}try{HZ.proc&&HZ.proc.disconnect();HZ.ctx&&HZ.ctx.close()}catch(e){}HZ.stream=HZ.proc=HZ.ctx=null;
  if(was&&!silent){hzState("Finishing…");const fin=()=>HZ.busy?setTimeout(fin,250):hzTick(true).then(()=>hzJudgeAll());fin()}}
function hzFinish(msg){HZ.finMsg=msg;hzStop(false)}
/* the last word of the session was recognised: keep listening until the reciter pauses (max 5 s), so the word isn't cut off */
/* after a recording stopped at its 10-āyah limit: offer to carry on with the next āyāt */
function hzAskContinue(first){const old=$("hzCont");if(old)old.remove();const done=HZ.ay-first,left=AY.length-HZ.ay;
  const el=document.createElement("div");el.id="hzCont";el.setAttribute("role","dialog");el.setAttribute("aria-label","Continue reciting?");
  el.innerHTML=`<div class="hzc"><b>✅ ${done} āyāt checked</b><p class="small" style="margin:6px 0 12px">${left} more āyāt in this sūrah. Continue reciting from āyah ${HZ.ay+1}?</p>
   <button class="hzcgo">🎙 Continue from āyah ${HZ.ay+1}</button><button class="hzcno">Review first</button></div>`;
  el.addEventListener("click",e=>{if(e.target.closest(".hzcgo")){el.remove();HZ.next=HZ.ay;hzStart()}else if(e.target.closest(".hzcno")||e.target===el)el.remove()});
  document.body.appendChild(el);el.querySelector(".hzcgo").focus()}
function hzEnding(msg){HZ.ending={msg,t:performance.now()};HZ.gap=300;hzState("Finish the word — stopping when you pause…","")}
function hzQuietTail(sec){const F=320,n=Math.floor(Math.min(HZ.len,16000*3)/F);if(n<Math.ceil(sec*50)+10)return false;
  const seg=hzSegRange(HZ.len-n*F,HZ.len),e=[];for(let i=0;i<n;i++){let s=0;for(let j=i*F;j<(i+1)*F;j+=2)s+=seg[j]*seg[j];e.push(Math.sqrt(s/(F/2)))}
  const thr=Math.max(0.006,Math.max(...e)*0.2);return e.slice(-Math.ceil(sec*50)).every(x=>x<thr)}
/* after Stop: the whole recording is checked in one pass (see judge_many) */
async function hzJudgeAll(){
  const first=HZ.sessFrom,full=HZ.ay-1,partial=HZ.ay<AY.length?HZ.w:0,last=full;
  const nextMsg=()=>{if(HZ.ay<AY.length){HZ.next=HZ.ay;hzState(`Checked — continue from āyah ${HZ.ay+1}`,`Tap 🎙 to recite the next part${HZ.w?" (start this āyah again from its beginning)":""}.`);$("hzFrom")&&($("hzFrom").value=HZ.ay+1);if(HZ.hitLimit){HZ.hitLimit=false;hzAskContinue(first)}}
    else hzState("Surah complete — mā shāʾ Allāh!","Tap a word to hear the qari and yourself. Tap ↺ to practise again.")};
  if(last<first&&!partial){HZ.finMsg=null;if(HZ.ay===first&&!HZ.w){hzState("Nothing was heard","No words were recognised, so there are no results. Hold the phone closer, recite a little louder, and tap 🎙 to try again."+micWarn());return}nextMsg();return}
  const pcm=hzSegRange(0,HZ.len);if(DEVM&&pcm.length>=16000*0.6)devSess(pcm,first,last,partial);if(pcm.length<16000*0.6){hzState("Recording too short","Nothing to check — tap 🎙 and recite again."+micWarn());return}
  HZ.lastRun={pcm,first,last,partial,surah:SUR};
  await hzRunJudge(HZ.lastRun,false,nextMsg)}
/* run the final check on a saved recording. A re-check runs it again over the whole recording with the Checker / Passes now chosen. */
const hzSc=rs=>{let ok=0,n=0;for(const r of rs)for(const w of r.words||[]){n++;if(w.ok)ok++}return[ok,n]};
const hzCfg=()=>(chkQ()==="high"?"High accuracy":"Standard")+" · "+(chkPasses()===1?"one go":"double run");
async function hzRunJudge(run,recheck,nextMsg){
  drillCancel();const {pcm,first,last,partial}=run,passes=chkPasses(),lbl=recheck?"Re-checking the last recording…":(HZ.finMsg||"Checking your recitation…");
  chkBegin(lbl,"This takes a few seconds — it runs on your phone.");
  hzState(lbl,"This takes a few seconds.");HZ.finMsg=null;HZ.judgingAll=true;
  let res;try{if(!window.__hzJudgeMany)await engineReady();res=window.__hzJudgeMany?await window.__hzJudgeMany(run.surah,first+1,last+1,partial):await ask({type:"judgeMany",surah:run.surah,first:first+1,last:last+1,partial,audio:pcm.slice(),strict:$("strict").checked,passes})}
  catch(e){jovHide();HZ.judgingAll=false;
    if(CHKRUN.stopped){hzState("Check stopped","Your recording is kept. Change Checker or Passes above and tap ↻ Re-check last recording, or tap 🎙 to record again.");return}
    hzState("Couldn't check this recording",recheck?"Tap ↻ Re-check last recording to try again.":"Tap 🎙 to try again from āyah "+(first+1)+".");return}
  jovHide();HZ.judgingAll=false;HZ.res=HZ.res||{};
  if(!res.some(r=>r.words&&r.words.length)){if(!recheck)HZ.next=first;hzState("Couldn’t hear a clear recitation","Nothing could be checked, so there are no results. Hold the phone closer, recite a little louder, and tap 🎙 to try again from āyah "+(first+1)+"."+micWarn());return}
  for(const r of res){const ay=r.ayah-1;HZ.res[ay]={pcm,r};hzMark(ay,r)}
  const sc=hzSc(res),was=HZ.lastSc;HZ.lastSc={s:sc,cfg:hzCfg()};
  if(recheck){document.querySelectorAll(".hzdet").forEach(x=>x.remove());hzScore();
    hzState("Re-checked · "+hzCfg()+": "+sc[0]+" of "+sc[1]+" words right",was&&was.s[1]===sc[1]?"Before ("+was.cfg+"): "+was.s[0]+" of "+was.s[1]+". Change Checker or Passes above and tap ↻ to compare again.":"Change Checker or Passes above and tap ↻ to compare again.");return}
  if(partial){HZ.st[HZ.ay]=(HZ.st[HZ.ay]||[]).map((x,k)=>k<partial?x:null);HZ.w=0}
  if(DEVM)devSnap();nextMsg()}
$("jovStop").addEventListener("click",()=>{if(JOVSTOP)JOVSTOP()});
CHKRE.hz=()=>{if(HZ.rec||HZ.judgingAll)return;const r=HZ.lastRun;
  if(!r||r.surah!==SUR||!r.pcm||!r.pcm.length){hzState("Nothing to re-check yet","Record and finish a recitation first, then tap ↻ to run it again.");return}
  hzRunJudge(r,true)};
CHKRE.ay=()=>{if(live)return;if(!lastBlob){state("Nothing to re-check yet","Record and finish a recitation first, then tap ↻ to run it again.");return}send(lastBlob)};
$("hifzB").addEventListener("click",()=>{hzVis(false);hzEnter()});
/* 🧪 Experimental tag: ONE component (button.hzexpT with aria-controls + p.hzexp), used by hifz (#hzExpT) and smart hadith search (#hssExpT) */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button.hzexpT[aria-controls]");if(!b)return;const x=$(b.getAttribute("aria-controls"));if(!x)return;const o=x.classList.toggle("hide");b.setAttribute("aria-expanded",String(!o))});
$("hzExit").addEventListener("click",hzExit);
$("hzReset").addEventListener("click",hzReset);
document.addEventListener("change",e=>{if(e.target.id==="hzFrom"&&!HZ.rec){const v=parseInt(e.target.value,10);if(v)fullEnsure(Math.min(AY.length,Math.max(1,v))-1)}});
$("hzMic").addEventListener("click",()=>{if(HZ.rec)hzStop(false);else{if(HZ.ay>=AY.length){HZ.ay=0}hzStart()}});
$("hzHintB").addEventListener("click",()=>{let i=HZ.ay,k=HZ.w;if(!HZ.rec){const f=Math.max(1,parseInt(($("hzFrom")||{}).value,10)||1)-1;i=f;k=(HZ.st[f]||[]).filter(Boolean).length}
  const el=document.querySelector(`#fa${i} .hw[data-w="${k}"]`);if(!el)return;el.classList.add("hzpeek");el.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(()=>el.classList.remove("hzpeek"),2500)});
/* tap a checked word: what was wrong, and Qari / You / both, as in Recite from memory */
function hzDetail(ay,k){drillCancel();const res=HZ.res&&HZ.res[ay],w=res&&res.r&&res.r.words&&res.r.words[k],el=$("fa"+ay);if(!el)return;
  let box=el.querySelector(".hzdet");if(!box){el.insertAdjacentHTML("beforeend",`<div class="hzdet panel"></div>`);box=el.querySelector(".hzdet")}
  document.querySelectorAll(".hifz .hw.sel").forEach(x=>x.classList.remove("sel"));const we=el.querySelector(`.hw[data-w="${k}"]`);we&&we.classList.add("sel");
  if(!w){box.innerHTML=`<b>${escH(hzWords(ay)[k])}</b><p class="small">Not checked yet — this āyah is checked as a whole when you finish it.</p>`;return}
  const notes=(w.notes||[]).map(n=>`<li>${escH(n)}</li>`).join(""),madd=(w.madd||[]).map(m=>`<li><b>${escH(m.name)}</b>: held ${escH(m.heard)} count${m.heard==1?"":"s"}</li>`).join("");
  const cmp=(w.expected||w.heard)?`<div class="small hzcmp"><span>Expected</span><span dir="rtl">${escH(w.expected||"")}</span><span>Heard</span><span dir="rtl">${escH(w.heard||"")||"— nothing —"}</span></div>`:"";
  box.innerHTML=`<div class="hzdh"><b dir="rtl">${escH(w.word)}</b> <span class="small hzst">${w.ok?"✓ correct":"needs attention"}</span><button class="x" data-hzx aria-label="Close">✕</button></div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0"><button data-hzp="b" data-a="${ay}" data-w="${k}" class="play" style="min-width:0">▶ Qari, then you</button><button data-hzp="q" data-a="${ay}" data-w="${k}">▶ Qari</button><button data-hzp="m" data-a="${ay}" data-w="${k}" ${w.t?"":"disabled"}>▶ You</button>${w.ok?"":`<button data-hzd="1" data-a="${ay}" data-w="${k}">🎯 Practise this word</button>`}</div>
    <div class="small hzpq"></div><div class="small hzdrill" aria-live="polite"></div><div class="hzold">${notes||madd?`<ul class="small" style="margin:6px 0 0;padding-left:18px">${notes}${madd}</ul>`:""}${cmp}</div>`}
/* ===== practise one failed word: tap 🎯, say it together with the word before and after, tap ■ — it is judged on its own short stretch ===== */
async function clipRec(){
  const stream=await getMic(),AC=window.AudioContext||window.webkitAudioContext;let ctx,src,proc;
  try{ctx=new AC({sampleRate:16000});src=ctx.createMediaStreamSource(stream)}catch(e){try{ctx&&ctx.close()}catch(_){}ctx=new AC();src=ctx.createMediaStreamSource(stream)}
  const rs=ctx.sampleRate===16000?null:mkResampler(ctx.sampleRate),ch=[];let n=0;const push=d=>{d=rs?rs(d):d;ch.push(d);n+=d.length};
  try{const code=`class C extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0}process(i){const c=i[0]&&i[0][0];if(c){this.b.push(c.slice());this.n+=c.length;if(this.n>=2048){const o=new Float32Array(this.n);let p=0;for(const x of this.b){o.set(x,p);p+=x.length}this.port.postMessage(o,[o.buffer]);this.b=[];this.n=0}}return true}}registerProcessor("clipcap",C)`;
    await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([code],{type:"application/javascript"})));
    proc=new AudioWorkletNode(ctx,"clipcap");proc.port.onmessage=e=>push(e.data);src.connect(proc)}
  catch(e){proc=ctx.createScriptProcessor(4096,1,1);proc.onaudioprocess=ev=>push(new Float32Array(ev.inputBuffer.getChannelData(0)));src.connect(proc);proc.connect(ctx.destination)}
  return{stop(){try{proc.disconnect()}catch(e){}try{stream.getTracks().forEach(t=>t.stop())}catch(e){}try{ctx.close()}catch(e){}const o=new Float32Array(n);let p=0;for(const c of ch){o.set(c,p);p+=c.length}return o}}}
let DRILL=null;
function drillCancel(){if(!DRILL)return;const d=DRILL;DRILL=null;clearTimeout(d.tm);try{d.rec.stop()}catch(e){}d.btn.textContent=d.label;d.btn.classList.remove("live")}
async function drillToggle(btn,st,check,phrase){
  if(DRILL&&DRILL.btn===btn){const d=DRILL;DRILL=null;clearTimeout(d.tm);btn.textContent=d.label;btn.classList.remove("live");const a=trim(d.rec.stop());
    if(a.length<4800){st.textContent="Nothing heard — hold the phone closer and try again.";return}
    st.textContent="Checking…";try{await engineReady();await check(a,st)}catch(e){st.textContent="Couldn't check: "+(e&&e.message||e)}return}
  if(DRILL||live||HZ.rec||PT.rec||CHKRUN.on){st.textContent="Finish the other recording first.";return}
  if(!canRec){st.textContent="Recording needs Chrome on an https:// link";return}
  stopAll();try{ttsStop()}catch(e){}
  st.textContent="Preparing the checker…";try{await engineReady()}catch(e){st.textContent="The checker couldn't load. Check your connection and try again.";return}
  let rec;try{rec=await clipRec()}catch(e){st.textContent="Microphone permission denied — allow it for this site.";return}
  DRILL={btn,rec,label:btn.textContent,tm:setTimeout(()=>{if(DRILL&&DRILL.btn===btn)drillToggle(btn,st,check,phrase)},15000)};btn.textContent="■ Stop";btn.classList.add("live");
  st.innerHTML=`Listening — say these words together, then tap ■:<br><span dir="rtl" lang="ar" style="font-size:1.3em">${phrase}</span>`}
function drillShow(mid,st,fixed){
  if(!mid){st.textContent="That word wasn't found in what you said. Say it together with the word before and after it, then try again.";return}
  if(mid.ok){fixed();st.innerHTML="<b>This try:</b> ✓ correct — mā shāʾ Allāh. Say it once more to make it stick."}
  else{const n=(mid.notes||[]).map(x=>`<li>${escH(x)}</li>`).join("");st.innerHTML=`<b>This try:</b> not right yet — listen to ▶ Qari and try again.${n?`<ul style="margin:4px 0 0;padding-left:18px">${n}</ul>`:""}`+((mid.expected||mid.heard)?`<div class="small hzcmp"><span>Expected</span><span dir="rtl">${escH(mid.expected||"")}</span><span>Heard</span><span dir="rtl">${escH(mid.heard||"")||"— nothing —"}</span></div>`:"")}}
function hzDrill(ay,k,btn){const st=btn.closest(".hzdet").querySelector(".hzdrill"),W=hzWords(ay),i0=Math.max(0,k-1),i1=Math.min(W.length-1,k+1);
  const phrase=W.slice(i0,i1+1).map((w,j)=>i0+j===k?`<b>${escH(w)}</b>`:escH(w)).join(" ");
  drillToggle(btn,st,async a=>{const y=await ask({type:"winCheck",surah:SUR,ayah:ay+1,i0,i1,k,audio:a,strict:$("strict").checked},[a.buffer]),sub=(y&&y.sub)||[i0,i1],mid=y&&y.words&&y.words[k-sub[0]];
    drillShow(mid,st,()=>{const res=HZ.res&&HZ.res[ay],w=res&&res.r&&res.r.words&&res.r.words[k];if(w){w.ok=true;w.maybe=0;w.notes=[];w.fixed=1;hzMark(ay,res.r);hzScore()}const bx=btn.closest(".hzdet");if(bx){const h=bx.querySelector(".hzst"),o=bx.querySelector(".hzold");h&&(h.textContent="✓ correct (practised)");o&&(o.style.display="none")}});
    if(mid&&(sub[0]!==i0||sub[1]!==i1))st.insertAdjacentHTML("beforeend",`<div class="small" style="opacity:.75">Judged on the part you said: ${sub[0]===k&&sub[1]===k?"the word alone":"the word with one neighbour"}.</div>`)},phrase)}
async function hzPlay(mode,ay,k,st,btn){if(HZ.rec){st.textContent="Stop reciting (■) to listen.";return}
  const res=HZ.res&&HZ.res[ay],w=res&&res.r.words[k];
  const me=async()=>{if(!res||!w||!w.t){st.textContent="This word wasn't found in your recording.";return}stopAll();st.textContent="";await playBuf(pcmBuf(res.pcm),w.t[0],w.t[1])};
  const q=()=>playQari(k,ay+1,st,btn);
  if(mode==="m")await me();else if(mode==="q")await q();else{await q();await new Promise(r=>setTimeout(r,450));await me()}}
$("fullList").addEventListener("click",e=>{
  const ab=e.target.closest("[data-hzay]");if(ab){hzAyPlay(ab);return}
  const dr=e.target.closest("[data-hzd]");if(dr){hzDrill(+dr.dataset.a,+dr.dataset.w,dr);return}
  const p=e.target.closest("[data-hzp]");if(p){hzPlay(p.dataset.hzp,+p.dataset.a,+p.dataset.w,p.closest(".hzdet").querySelector(".hzpq"),p);return}
  if(e.target.closest("[data-hzx]")){drillCancel();const b=e.target.closest(".hzdet");b&&b.remove();document.querySelectorAll(".hifz .hw.sel").forEach(x=>x.classList.remove("sel"));return}
  const w=e.target.closest(".hifz .hw.rev");if(w)hzDetail(+w.dataset.a,+w.dataset.w)});

