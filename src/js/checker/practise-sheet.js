/* Read along / recite from memory for duʿāʾ and hadith: the same recitation checker, on ordinary vowelled Arabic.
   Words are followed live; clear mistakes (a wrong, missing or added letter or vowel) are marked at the end. Experimental. */
const PT={on:false,rec:false,busy:false,toks:[],A:0,w:0,n:0,st:{},res:null,chunks:[],len:0,cut:0,lastSent:0,ctx:null,proc:null,stream:null,timer:null,gap:1500,mode:store.get("pt-mode")||"read",card:null,lvl:0,rate:16000};
const PT_RE=/[ء-يٱ]/,PT_MAX=60;
function ptEl(){let s=$("ptSheet");if(s)return s;s=document.createElement("div");s.id="ptSheet";s.className="ptsheet hide";s.setAttribute("role","dialog");s.setAttribute("aria-modal","true");
  s.innerHTML=`<div class="ptbox"><div class="pthead"><b id="ptTitle">Practise</b><button id="ptClose" aria-label="Close">✕</button></div>
  <div class="mswitch" role="group" aria-label="Practice mode"><span>Mode:</span><button data-pm="read" aria-pressed="true">📖 Read along · text visible</button><button data-pm="mem" aria-pressed="false">🧠 From memory · text hidden</button></div>
  <div class="ptrow"><button class="mic" id="ptMic" aria-label="Start reciting">🎙</button><div style="flex:1;min-width:0"><b id="ptState">Ready</b><div class="ptlvl"><i id="ptLvl"></i></div><div class="small" id="ptHint"></div><div class="small" id="ptDiag" style="opacity:.65"></div></div></div>
  <p class="ptar" id="ptText" dir="rtl" lang="ar"></p>
  <div class="ptrow2"><button id="ptListen">🔊 Listen first</button><button id="ptPeek">💡 Hint</button><button id="ptAgain">↺ Start again</button><span class="small" id="ptScore"></span></div>
  <div class="chkctl">${chkCtlHTML("pt")}</div>
  <div id="ptDet"></div>
  <p class="small ptnote">🧪 Experimental. The checker (<a href="#sources">HisnLabs tajweed-v2</a>) was built for the Qurʾān; here it follows ordinary vowelled Arabic and marks only clear mistakes — a wrong, missing or added letter or vowel — not tajweed fine points. It can miss a mistake or mark a correct word: confirm with your teacher. Tap a word to start from there.</p></div>`;
  document.body.append(s);try{chkSync();s.querySelectorAll(".chkP").forEach(x=>x.value=String(chkPasses()))}catch(e){}return s}
CHKRE.pt=()=>{if(PT.rec)return;if(!PT.last){ptState("Nothing to re-check yet","Record and finish a recitation first, then tap ↻ to run it again.");return}ptRun(PT.last.text,PT.last.pcm,PT.last.A,PT.last.n,true)};
function ptState(t,h){const a=$("ptState");if(a)a.textContent=t;const b=$("ptHint");if(b&&h!=null)b.textContent=h}
function ptWin(){return PT.toks.slice(PT.A,PT.A+PT.n).join(" ")}
function ptRender(){const root=ptEl();root.classList.toggle("mem",PT.mode==="mem");root.classList.toggle("read",PT.mode!=="mem");
  root.querySelectorAll("[data-pm]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.pm===PT.mode)));
  $("ptText").innerHTML=PT.toks.map((w,i)=>{const x=PT.st[i],inw=i>=PT.A&&i<PT.A+PT.n;return `<span class="pw${inw?"":" out"}${x?" rev "+x.c:""}" data-i="${i}">${escH(w)}</span>`}).join(" ");ptCursor()}
function ptSet(i,c){PT.st[i]={c};const el=document.querySelector(`#ptText .pw[data-i="${i}"]`);if(el)el.className="pw rev "+c}
function ptCursor(){document.querySelectorAll("#ptText .pw.nx").forEach(x=>x.classList.remove("nx"));if(PT.rec){const el=document.querySelector(`#ptText .pw[data-i="${PT.A+PT.w}"]`);el&&el.classList.add("nx")}}
function ptReset(a){ptStop(true);PT.A=Math.max(0,Math.min(PT.toks.length-1,a||0));PT.n=Math.min(PT_MAX,PT.toks.length-PT.A);PT.w=0;PT.st={};PT.res=null;$("ptScore").textContent="";$("ptDet").innerHTML="";ptRender();
  ptState("Ready",`Tap 🎙 and ${PT.mode==="mem"?"recite from memory":"read aloud"}${PT.A?` from word ${PT.A+1}`:""} — words are marked as you say them.`)}
function ptOpen(card){const el=card.querySelector(".nzar,.hdar");if(!el)return;const text=el.textContent;
  PT.card=card;PT.toks=text.split(/\s+/).filter(x=>PT_RE.test(x));if(!PT.toks.length)return;
  try{ttsStop()}catch(e){}try{au.pause()}catch(e){}
  const s=ptEl();$("ptTitle").textContent="Practise · "+pfTitle(card).trim().slice(0,60);s.classList.remove("hide");PT.on=true;ptReset(0)}
function ptClose(){drillCancel();ptStop(true);PT.on=false;try{ttsStop()}catch(e){}const s=$("ptSheet");if(s)s.classList.add("hide")}
async function ptStart(){
  if(!canRec){ptState("Recording needs Chrome on an https:// link");return}
  if(PT.res)ptReset(PT.A);
  ptState("Preparing the checker…",engineState==="ready"?"":"The first time this downloads the recitation checker ("+chkMB()+") — please wait.");
  const poll=setInterval(()=>{if(engineState!=="ready"&&$("engTxt"))ptState("Preparing the checker…",$("engTxt").textContent)},600);
  try{await engineReady()}catch(e){clearInterval(poll);ptState("The checker couldn't load","Check your connection and tap 🎙 again.");return}
  clearInterval(poll);
  try{PT.stream=await getMic()}catch(e){ptState("Microphone permission denied","Allow the microphone for this site, then tap 🎙 again.");return}
  try{ttsStop()}catch(e){}try{au.pause()}catch(e){}
  let src;const AC=window.AudioContext||window.webkitAudioContext;
  try{PT.ctx=new AC({sampleRate:16000});src=PT.ctx.createMediaStreamSource(PT.stream)}
  catch(e){try{PT.ctx&&PT.ctx.close()}catch(_){}PT.ctx=new AC();src=PT.ctx.createMediaStreamSource(PT.stream)}
  PT.rate=PT.ctx.sampleRate;PT.rs=PT.rate===16000?null:mkResampler(PT.rate);
  PT.chunks=[];PT.len=0;PT.cut=0;PT.lastSent=0;PT.w=0;PT.st={};PT.res=null;PT.lvl=0;ptRender();
  const push=d=>{if(!PT.rec)return;d=PT.rs?PT.rs(d):d;PT.chunks.push(d);PT.len+=d.length;
    let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]*d[i];PT.lvl=Math.max(PT.lvl*0.6,Math.min(1,Math.sqrt(s/(d.length/4))*6));
    if(!PT.raf)PT.raf=requestAnimationFrame(()=>{PT.raf=0;const b=$("ptLvl");if(b)b.style.width=Math.round(PT.lvl*100)+"%"})};
  try{
    const code=`class C extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0}process(i){const c=i[0]&&i[0][0];if(c){this.b.push(c.slice());this.n+=c.length;if(this.n>=2048){const o=new Float32Array(this.n);let p=0;for(const x of this.b){o.set(x,p);p+=x.length}this.port.postMessage(o,[o.buffer]);this.b=[];this.n=0}}return true}}registerProcessor("ptcap",C)`;
    await PT.ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([code],{type:"application/javascript"})));
    PT.proc=new AudioWorkletNode(PT.ctx,"ptcap");PT.proc.port.onmessage=e=>push(e.data);src.connect(PT.proc);
  }catch(e){PT.proc=PT.ctx.createScriptProcessor(4096,1,1);PT.proc.onaudioprocess=ev=>push(new Float32Array(ev.inputBuffer.getChannelData(0)));src.connect(PT.proc);PT.proc.connect(PT.ctx.destination)}
  PT.rec=true;PT.done=false;PT.t0=performance.now();$("ptMic").classList.add("live");$("ptMic").textContent="■";$("ptMic").setAttribute("aria-label","Stop");
  ptState(PT.mode==="mem"?"Listening — recite from memory":"Listening — read aloud","Words are marked a moment after you say them. Don’t repeat a word that hasn’t been marked yet. Tap ■ when you finish."+micWarn());ptCursor();
  clearTimeout(PT.timer);PT.gap=1500;const loop=async()=>{if(!PT.rec)return;await ptTick(false);if(PT.rec)PT.timer=setTimeout(loop,PT.gap)};PT.timer=setTimeout(loop,PT.gap)}
function ptSeg(from){const out=new Float32Array(PT.len-from);let o=0,p=0;for(const c of PT.chunks){const e=p+c.length;if(e>from){const s=Math.max(0,from-p);out.set(c.subarray(s),o);o+=c.length-s}p=e}return out}
function ptDiag(){const d=$("ptDiag");if(!d||!PT.rec)return;const wall=(performance.now()-PT.t0)/1000,aud=PT.len/16000;
  d.textContent=`🎙 ${MIC.label||"mic"}${MIC.hz?" · "+MIC.hz+" Hz":""} · recording ${PT.rate} Hz · ${aud.toFixed(1)} s of sound in ${wall.toFixed(1)} s`+(wall>4&&(aud/wall<0.8||aud/wall>1.25)?" ⚠️ mismatch":"")}
async function ptTick(final){ptDiag();
  if(PT.busy||PT.w>=PT.n)return;const avail=PT.len-PT.cut;
  if(!final&&(avail<16000||PT.len-PT.lastSent<11200))return;if(avail<3200)return;
  const t0=performance.now();PT.busy=true;PT.lastSent=PT.len;const seg=ptSeg(PT.cut),dur=seg.length/16000,start=PT.w;let r;
  try{r=await ask({type:"ptfollow",text:ptWin(),start,audio:seg},[seg.buffer])}catch(e){PT.busy=false;ptState("Couldn't check that part","Keep reciting — it will try again.");return}
  PT.busy=false;PT.gap=Math.min(6000,Math.max(1500,1.2*(performance.now()-t0)));
  if(!PT.on||start!==PT.w)return;
  const W=r.words||[],total=PT.n-start,done=r.covered>=total&&total>0;let take=done?W.length:Math.max(0,W.length-1),lastEnd=null;
  if(done&&!final){const x=W[W.length-1]&&W[W.length-1].t;if(!x&&W[W.length-1]&&W[W.length-1].heard!==null)take=W.length-1}
  for(let k=0;k<take;k++){const w=W[k];if(w.t){lastEnd=w.t[1];if(DEVM)devLag("practise",(performance.now()-PT.t0)/1000-(PT.cut/16000+w.t[1]))}ptSet(PT.A+start+k,w.heard===null?"skip":"pend")}
  if(take>0&&lastEnd!=null){const nx=take<W.length&&W[take].t?W[take].t[0]:(r.next&&!(start+take>=PT.n)?r.next[0]:null);
    const at=start+take>=PT.n?Math.min(dur,lastEnd+0.3):(nx!=null&&nx>lastEnd?(lastEnd+nx)/2:Math.max(0,lastEnd-0.05));PT.cut+=Math.round(at*16000)}
  if(take>0)PT.w+=take;ptCursor();
  if(PT.w>=PT.n){PT.done=true;ptStop(false)}
  else if(take===0&&dur>22){PT.cut=Math.max(PT.cut,PT.len-16000*6);ptState("Couldn’t match the last part","Continue from the next unmarked word, or tap 💡 Hint.")}}
function ptRelease(){PT.rec=false;clearTimeout(PT.timer);try{PT.proc&&PT.proc.disconnect()}catch(e){}try{PT.stream&&PT.stream.getTracks().forEach(x=>x.stop())}catch(e){}try{PT.ctx&&PT.ctx.close()}catch(e){}PT.proc=PT.stream=PT.ctx=null;
  const m=$("ptMic");if(m){m.classList.remove("live");m.textContent="🎙";m.setAttribute("aria-label","Start reciting")}const l=$("ptLvl");if(l)l.style.width="0"}
async function ptStop(silent){
  if(!PT.rec){if(silent){PT.busy=false}return}
  ptRelease();if(silent){PT.chunks=[];PT.len=0;return}
  ptState("Finishing…","");const t0=performance.now();while(PT.busy&&performance.now()-t0<15000)await new Promise(r=>setTimeout(r,100));
  await ptTick(true);while(PT.busy&&performance.now()-t0<30000)await new Promise(r=>setTimeout(r,100));
  const n=PT.w;if(n<1){ptState("Nothing heard","Hold the phone closer, tap 🎙 and try again.");ptRender();return}
  const audio=trim(ptSeg(0)),text=PT.toks.slice(PT.A,PT.A+n).join(" ");
  if(audio.length<4800){ptState("Couldn't check","No recitation heard. Hold the phone closer and try again.");return}
  await ptRun(text,audio,PT.A,n,false)}
/* judge a finished recording (or run the saved one again, with the Checker now chosen); the recording is kept for ↻ Re-check */
async function ptRun(text,keep,A,n,re){
  drillCancel();PT.last={text,pcm:keep,A,n};
  ptState(re?"Re-checking the last recording…":"Checking your recitation…","Runs on your phone — nothing is uploaded.");chkBegin(re?"Re-checking the last recording…":"Checking your recitation…","This takes a few seconds — it runs on your phone.");
  try{await engineReady();if(CHKRUN.stopped)throw new Error("stopped");
    if(re){PT.A=A;PT.n=Math.min(PT_MAX,PT.toks.length-A);PT.w=n;PT.st={};PT.res=null;ptRender();$("ptDet").innerHTML=""}
    const a=keep.slice(),r=await ask({type:"ptcheck",text,audio:a,strict:false,passes:chkPasses()},[a.buffer]);PT.res={r,pcm:keep};
    r.words.forEach((w,k)=>ptSet(PT.A+k,w.ok===null?"skip":w.ok?"ok":"bad"));
    const j=r.words.filter(w=>w.ok!==null),ok=j.filter(w=>w.ok).length,cfg=(chkQ()==="high"?"High":"Standard"),was=PT.lastSc;PT.lastSc={ok,n:j.length,cfg};
    $("ptScore").textContent=`${ok} of ${j.length} words right`;
    ptState(re?`Re-checked · ${cfg}: ${ok} of ${j.length} words right`:(ok===j.length?"Every word right — mā shāʾ Allāh":`${j.length-ok} word${j.length-ok===1?"":"s"} to fix`),
      re?(was&&was.n===j.length?`Before (${was.cfg}): ${was.ok} of ${was.n}. Change Checker or Passes and tap ↻ to compare.`:"Change Checker or Passes and tap ↻ to compare."):(PT.done&&PT.A+PT.n<PT.toks.length?"Tap the next word to carry on from there.":"Tap a red word to see why, and to hear yourself."));
    const bad=r.words.findIndex(w=>w.ok===false);if(bad>=0)ptDetail(PT.A+bad)}
  catch(e){if(CHKRUN.stopped)ptState("Check stopped","Your recording is kept. Change Checker or Passes and tap ↻ Re-check last recording, or tap 🎙 to record again.");else ptState("Couldn't check",String(e.message||e))}
  finally{jovHide()}}
/* read just one word aloud with the same voice the cards use (natural voice if chosen, else the phone's) */
function ptSayWord(btn,i){const same=TTS.btn===btn;ttsStop();if(same)return;
  const el=document.querySelector(`#ptText .pw[data-i="${i}"]`),card=PT.card;if(!el||!card)return;
  if(ttsUsePiper())piperSay(btn,card,el);else phoneSay(btn,card,"ar",el)}
function ptDrill(i,btn){const st=$("ptDr"),i0=Math.max(0,i-1),i1=Math.min(PT.toks.length-1,i+1),T=(a,b)=>PT.toks.slice(a,b+1).join(" "),
    subs=[[i0,i1],[i,i1],[i0,i],[i,i]].filter((x,j,a)=>a.findIndex(y=>y[0]===x[0]&&y[1]===x[1])===j),
    phrase=PT.toks.slice(i0,i1+1).map((w,j)=>i0+j===i?`<b>${escH(w)}</b>`:escH(w)).join(" ");
  drillToggle(btn,st,async a=>{const r=await ask({type:"ptcheck",alts:subs.map(x=>T(x[0],x[1])),audio:a,strict:false},[a.buffer]);let bi=0,bd=9;
    (r.alts||[]).forEach((y,j)=>{const ex=y.expected?y.expected.length:0,hd=y.heard?y.heard.length:0,d=ex?Math.abs(Math.log((hd||1)/ex)):9;if(j===0||d<bd-0.08){bi=j;bd=d}});
    const y=(r.alts||[])[bi],sub=subs[bi],mid=y&&y.words&&y.words[i-sub[0]];
    drillShow(mid&&mid.ok===null?null:mid,st,()=>{ptSet(i,"ok");const w=PT.res&&PT.res.r.words[i-PT.A];if(w){w.ok=true;w.notes=[]}});
    if(mid&&(sub[0]!==i0||sub[1]!==i1))st.insertAdjacentHTML("beforeend",`<div class="small" style="opacity:.75">Judged on the part you said: ${sub[0]===i&&sub[1]===i?"the word alone":"the word with one neighbour"}.</div>`)},phrase)}
function ptDetail(i){drillCancel();const w=PT.res&&PT.res.r.words[i-PT.A];if(!w||w.ok===null){$("ptDet").innerHTML=w&&w.ok===null?`<div class="ptdet small">This word's spelling can't be read by the checker, so it isn't judged.</div>`:"";return}
  document.querySelectorAll("#ptText .pw.sel").forEach(x=>x.classList.remove("sel"));const el=document.querySelector(`#ptText .pw[data-i="${i}"]`);el&&el.classList.add("sel");
  const notes=w.notes.map(n=>`<li>${escH(n)}</li>`).join(""),cmp=(w.expected||w.heard)?`<div class="small" style="display:grid;grid-template-columns:auto 1fr;gap:2px 10px;align-items:baseline"><span>Expected</span><span dir="rtl" style="font:20px/1.6 Amiri,serif;color:var(--ink)">${escH(w.expected)}</span><span>Heard</span><span dir="rtl" style="font:20px/1.6 Amiri,serif;color:var(--ink)">${escH(w.heard)||"— nothing —"}</span></div>`:"";
  $("ptDet").innerHTML=`<div class="ptdet"><h3>${escH(w.word)}</h3><div class="row" style="margin:4px 0 8px"><button data-ptme="${i}" ${w.t?"":"disabled"}>▶ You</button><button data-ptsay="${i}">🔊 Hear this word</button>${w.ok?"":`<button data-ptd="${i}">🎯 Practise this word</button>`}</div><div class="small" id="ptDr" aria-live="polite"></div><ul>${notes||(w.ok?"<li>No clear mistake found.</li>":"<li>This word didn't match what was expected.</li>")}</ul>${cmp}<div class="small" id="ptPq"></div></div>`}
document.addEventListener("click",e=>{
  const pb=e.target.closest("[data-ptpractice]");if(pb){const c=pb.closest(".hd,.nzdk");if(c)ptOpen(c);return}
  const s=$("ptSheet");if(!s||!s.contains(e.target)){return}
  if(e.target===s){if(!PT.rec)ptClose();return}
  if(e.target.closest("#ptClose")){ptClose();return}

  const m=e.target.closest("[data-pm]");if(m){PT.mode=m.dataset.pm;store.set("pt-mode",PT.mode);if(PT.rec){ptRender()}else ptReset(PT.A);return}
  if(e.target.closest("#ptMic")){if(PT.rec)ptStop(false);else ptStart();return}
  if(e.target.closest("#ptAgain")){ptReset(PT.A);return}
  if(e.target.closest("#ptListen")){if(PT.rec)return;const b=PT.card&&PT.card.querySelector('[data-hsay="ar"]');if(b)b.click();return}
  const sy=e.target.closest("[data-ptsay]");if(sy){if(PT.rec)return;ptSayWord(sy,+sy.dataset.ptsay);return}
  if(e.target.closest("#ptPeek")){const el=document.querySelector(`#ptText .pw[data-i="${PT.rec?PT.A+PT.w:PT.A+((Object.keys(PT.st).length)||0)}"]`);if(el){el.classList.add("ptpeek");setTimeout(()=>el.classList.remove("ptpeek"),2500)}return}
  const pd=e.target.closest("[data-ptd]");if(pd){if(PT.rec)return;ptDrill(+pd.dataset.ptd,pd);return}
  const me=e.target.closest("[data-ptme]");if(me){const w=PT.res&&PT.res.r.words[+me.dataset.ptme-PT.A];if(w&&w.t){stopAll();playBuf(pcmBuf(PT.res.pcm),w.t[0],w.t[1])}return}
  const w=e.target.closest(".pw");if(w){const i=+w.dataset.i;if(PT.rec)return;if(PT.res&&PT.st[i]&&PT.st[i].c!=="skip"){ptDetail(i);return}ptReset(i);ptState("Start from word "+(i+1),`Tap 🎙 and ${PT.mode==="mem"?"recite from memory":"read aloud"} from here.`)}});
addEventListener("hashchange",()=>{if(PT.on)ptClose()});
