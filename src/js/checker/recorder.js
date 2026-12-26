/* the ONE recorder of the checker (Full surah, the Practise sheet, “Practise this word”). X = the mode's own state (HZ, PT):
   X.chunks = the pieces so far, X.len = their length in samples, always 16 kHz mono */
/* open the microphone and hand every piece to push(); throws when the microphone is refused. {rate, close()} */
async function recOpen(push){
  const stream=await getMic(),AC=window.AudioContext||window.webkitAudioContext;let ctx,src,proc;
  try{ctx=new AC({sampleRate:16000});src=ctx.createMediaStreamSource(stream)}
  catch(e){try{ctx&&ctx.close()}catch(_){}ctx=new AC();src=ctx.createMediaStreamSource(stream)}   // some browsers only record at the phone's own rate
  const rate=ctx.sampleRate,rs=rate===16000?null:mkResampler(rate),got=d=>push(rs?rs(d):d);
  try{   // AudioWorklet: audio is captured on the audio thread, so nothing is lost when the page is busy
    const code=`class C extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0}process(i){const c=i[0]&&i[0][0];if(c){this.b.push(c.slice());this.n+=c.length;if(this.n>=2048){const o=new Float32Array(this.n);let p=0;for(const x of this.b){o.set(x,p);p+=x.length}this.port.postMessage(o,[o.buffer]);this.b=[];this.n=0}}return true}}registerProcessor("reccap",C)`;
    await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([code],{type:"application/javascript"})));
    proc=new AudioWorkletNode(ctx,"reccap");proc.port.onmessage=e=>got(e.data);src.connect(proc)}
  catch(e){proc=ctx.createScriptProcessor(4096,1,1);proc.onaudioprocess=ev=>got(new Float32Array(ev.inputBuffer.getChannelData(0)));src.connect(proc);proc.connect(ctx.destination)}
  return {rate,close(){try{proc.disconnect()}catch(e){}try{stream.getTracks().forEach(t=>t.stop())}catch(e){}try{ctx.close()}catch(e){}}}}
/* keep a piece and move the level bar (#bar); returns how loud the piece is */
function recAdd(X,d,bar){X.chunks.push(d);X.len+=d.length;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]*d[i];
  const rms=Math.sqrt(s/(d.length/4));X.lvl=Math.max((X.lvl||0)*0.6,Math.min(1,rms*6));
  if(!X.raf)X.raf=requestAnimationFrame(()=>{X.raf=0;const b=$(bar);if(b)b.parentNode.style.setProperty("--lv",X.lvl.toFixed(2))});return rms}
/* the samples a … b (to the end when b is left out) */
function recPart(X,a,b){if(b==null)b=X.len;const out=new Float32Array(Math.max(0,b-a));let o=0,p=0;
  for(const c of X.chunks){const e=p+c.length;if(e>a&&p<b){const s=Math.max(0,a-p),z=Math.min(c.length,b-p);out.set(c.subarray(s,z),o);o+=z-s}p=e}return out}
function recStop(X){X.rec=false;clearTimeout(X.timer);if(X.mic)X.mic.close();X.mic=null}
/* the line under the recorder: microphone, rate, and whether sound was lost */
function recDiag(X,el){if(!el||!X.rec)return;const wall=(performance.now()-X.t0)/1000,aud=X.len/16000;
  el.textContent=`${micInfo()} · recording ${X.rate} Hz · ${aud.toFixed(1)} s of sound in ${wall.toFixed(1)} s`+(wall>4&&(aud/wall<0.8||aud/wall>1.25)?" ⚠️ mismatch":"")}
/* loudness (RMS) of every frame of F samples; step 2 looks at every second sample */
function rmsOf(a,F,step=1){const n=Math.floor(a.length/F),e=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=i*F;j<(i+1)*F;j+=step)s+=a[j]*a[j];e[i]=Math.sqrt(s/(F/step))}return e}
/* the sounds a word should have next to the ones heard (the checker's own signs, not Qurʾān text); "" when there are none */
const sndCmp=w=>w.expected||w.heard?`<div class="small hzcmp"><span>Expected sounds</span><span dir="rtl">${escH(w.expected||"")}</span><span>Heard sounds</span><span dir="rtl">${escH(w.heard||"")||"— nothing —"}</span></div>`:"";
/* what the microphone recorded (▶ Your recording) and the sounds the model heard in it, added to host; no pcm = the text alone */
function meRow(host,pcm,heard){const d=document.createElement("div"),L="▶ Your recording";d.className="merow small";
  d.innerHTML=(pcm?`<button type="button">${L}</button>`:"")+(heard?`<span>What the checker heard (its own sound signs, <b>not Qurʾān text</b>):</span><span dir="rtl" lang="ar" class="meh">${escH(heard)}</span>`:"");host.append(d);
  const b=pcm&&d.querySelector("button");let on=false;if(b)b.onclick=async()=>{if(on){stopAll();return}if(DRILL||live||HZ.rec||PT.rec){audNote("Stop recording (■) first, then listen.");return}
    stopAll();try{ttsStop()}catch(e){}on=true;b.textContent="■ Stop";try{await playBuf(pcmBuf(pcm),0,pcm.length/16000)}finally{on=false;b.textContent=L}}}
/* 🎙 tapped: load the checker first (recording never starts before it is ready), then open the microphone; null after say() told why not */
async function recBegin(say,push){
  if(!canRec){say("Recording needs Chrome on an https:// link");return null}
  const P="Preparing the checker…";say(P,engineState==="ready"?"":"The first time this downloads the recitation checker ("+chkMB()+") — please wait.");
  const poll=setInterval(()=>{if(engineState!=="ready"&&$("engTxt"))say(P,$("engTxt").textContent)},600);
  try{await engineReady()}catch(e){say(...engFail(e));return null}finally{clearInterval(poll)}
  try{return await recOpen(push)}catch(e){say("Microphone permission denied","Allow the microphone for this site, then tap 🎙 again.");return null}}
/* listen again and again while recording; tick() sets X.gap = the pause before the next listen */
function recLoop(X,tick,gap){clearTimeout(X.timer);X.gap=gap;const loop=async()=>{if(!X.rec)return;await tick(false);if(X.rec)X.timer=setTimeout(loop,X.gap)};X.timer=setTimeout(loop,X.gap)}
/* second at which the next listen starts, after word take−1 ended at lastEnd: half way to the next word; fin = nothing more to come */
function recNext(W,take,fin,r,lastEnd,dur){if(fin)return Math.min(dur,lastEnd+0.3);
  const nx=take<W.length&&W[take].t?W[take].t[0]:r.next?r.next[0]:null;return nx!=null&&nx>lastEnd?(lastEnd+nx)/2:Math.max(0,lastEnd-0.05)}
