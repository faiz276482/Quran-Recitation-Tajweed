/* microphone: by default the phone's call filters (noise suppression, echo cancellation, auto volume) are OFF —
   they fade long madd/ghunnah and soft word endings. "Noise filter" turns them back on for noisy rooms. */
const micOpts=()=>{const f=store.get("mic-filter")===true;return {audio:{echoCancellation:f,noiseSuppression:f,autoGainControl:f,channelCount:1}}};
/* A Bluetooth headset / earbuds / car kit microphone records at phone-call quality (8–16 kHz, heavily filtered): ص sounds like س, ط like ت.
   Open the microphone; if it turns out to be a Bluetooth one, switch to a built-in input when the browser lists one, otherwise warn. */
const MIC={label:"",bt:false,hz:0},BT_RE=/bluetooth|airpods|buds|hands-?free|\bsco\b|a2dp|\bbt\b/i,narrow=tr=>{const r=tr&&tr.getSettings&&tr.getSettings().sampleRate;return !!r&&r<=16000};
async function getMic(){
  let s=await navigator.mediaDevices.getUserMedia(micOpts());
  try{const tr=s.getAudioTracks()[0];MIC.label=(tr&&tr.label)||"";MIC.hz=(tr&&tr.getSettings&&tr.getSettings().sampleRate)||0;MIC.bt=BT_RE.test(MIC.label)||narrow(tr);
    if(MIC.bt){const devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="audioinput"&&d.deviceId&&!BT_RE.test(d.label)&&!/^(default|communications)$/.test(d.deviceId));
      const pick=devs.find(d=>/built-?in|internal|phone|microphone|mic\b/i.test(d.label))||devs[0];
      if(pick){const o=micOpts();o.audio.deviceId={exact:pick.deviceId};
        try{const s2=await navigator.mediaDevices.getUserMedia(o);tr.stop();s=s2;const t2=s2.getAudioTracks()[0];MIC.label=(t2&&t2.label)||pick.label;MIC.hz=(t2&&t2.getSettings&&t2.getSettings().sampleRate)||0;MIC.bt=BT_RE.test(MIC.label)||narrow(t2)}catch(e){}}}
  }catch(e){}
  return s}
const micInfo=()=>"🎙 "+(MIC.label||"mic")+(MIC.hz?" · "+MIC.hz+" Hz":"");
const micWarn=()=>MIC.bt?" ⚠️ A Bluetooth or low-quality microphone is in use ("+(MIC.label||"low sample rate")+") — it records phone-call quality and blurs letters like ص/س and ط/ت, so correct words can be marked wrong. Disconnect it or switch Bluetooth off, then try again.":""
/* streaming resampler to 16 kHz with an anti-aliasing low-pass (Blackman-windowed sinc), used only if the phone won't record at 16 kHz */
function mkResampler(rate){const R=rate/16000,N=64,fc=7600/rate,h=new Float32Array(N+1);let sum=0;
  for(let i=0;i<=N;i++){const m=i-N/2,sc=m===0?2*fc:Math.sin(2*Math.PI*fc*m)/(Math.PI*m),w=0.42-0.5*Math.cos(2*Math.PI*i/N)+0.08*Math.cos(4*Math.PI*i/N);h[i]=sc*w;sum+=h[i]}
  for(let i=0;i<=N;i++)h[i]/=sum;const H=N+1;let hist=new Float32Array(H),pos=0;
  const f=(x,k)=>{let y=0;for(let i=0;i<=N;i++)y+=h[i]*x[k-i];return y};
  return a=>{const x=new Float32Array(H+a.length);x.set(hist);x.set(a,H);const out=[];
    while(pos+1<a.length){const k=H+Math.floor(pos),fr=pos-Math.floor(pos),y0=f(x,k),y1=f(x,k+1);out.push(y0+(y1-y0)*fr);pos+=R}
    pos-=a.length;hist=x.slice(x.length-H);return Float32Array.from(out)}}
/* checker quality: Standard = 8-bit model (23 MB), High = full-precision model (83 MB, slower, more memory); both also need the engine that runs them, 55 MB */
const chkQ=()=>store.get("chk-q")==="high"?"high":"std";
const chkMB=()=>chkQ()==="high"?"about 138 MB":"about 78 MB";
function chkSync(){document.querySelectorAll(".chkQ").forEach(x=>x.value=chkQ());document.querySelectorAll(".chkMB").forEach(x=>x.textContent=chkMB())}
function engStop(why){try{worker&&worker.terminate()}catch(e){}worker=null;engineState="idle";engineWaiters.splice(0).forEach(f=>f.rej(new Error(why)));
  Object.keys(pending).forEach(k=>{pending[k].rej(new Error(why));delete pending[k]});$("eng").style.display="none";dlHide();document.querySelectorAll("button.mic,#rdRec").forEach(b=>b.classList.remove("ld"))}
function chkSet(q,why){store.set("chk-q",q);chkSync();engStop(why||"Checker changed")}
const chkPasses=()=>store.get("chk-passes")==="1"?1:2;
