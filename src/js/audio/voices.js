/* split text into speakable chunks, keeping each chunk's position in the original text */
function rdChunks(tx,max,first){const re=/\S+/g,out=[];let m,s0=-1,e0=-1;
  while((m=re.exec(tx))){const s=m.index,e=s+m[0].length,lim=out.length?max:(first||max);
    if(s0>=0&&e-s0>lim){out.push({s:s0,e:e0});s0=-1}
    if(s0<0)s0=s;e0=e;
    if(/[.!?؟،,؛:۔]$/.test(m[0])&&e0-s0>=40){out.push({s:s0,e:e0});s0=-1}}
  if(s0>=0)out.push({s:s0,e:e0});return out}
/* read a hadith aloud. Arabic: a natural voice model run on the phone (Piper "Kareem", one-time download) or the phone's own voice.
   Urdu/English: the phone's own voices, with a chooser so the most natural installed voice can be picked. */
const TTS={btn:null,tok:0,ctx:null,srcs:[],next:0,left:0};
const TTS_NAMES={ar:"Arabic",ur:"Urdu",en:"English"},TTS_LANG={ar:"ar-SA",ur:"ur-PK",en:"en-US"};
function ttsVoices(l){try{return speechSynthesis.getVoices().filter(x=>x.lang&&x.lang.toLowerCase().replace("_","-").startsWith(l))}catch(e){return[]}}
function ttsRank(v){const n=(v.name+" "+v.voiceURI).toLowerCase();return (/natural|neural|online|network|enhanced|premium|wavenet/.test(n)?4:0)+(v.localService===false?2:0)+(/pk|sa|eg/.test(v.lang.toLowerCase())?1:0)}
function ttsVoice(l){const vs=ttsVoices(l),want=store.get("tts-voice-"+l);if(want&&want!=="piper"){const v=vs.find(x=>x.voiceURI===want);if(v)return v}
  return vs.slice().sort((a,b)=>ttsRank(b)-ttsRank(a))[0]||null}
function ttsUsePiper(){return store.get("tts-voice-ar")==="piper"}
/* only the copy sent to the voice is changed: vowel marks for the ṣalawāt / raḍiya-llāh formulas (printed without them) and the long ā of “Allāh” */
function arSpeak(t){return t.replace(/[‎‏ـ]/g,"").replace(/\[رقم:?\s*\d*\]،?/g,"")
  .replace(/صلى\s+الله\s+عليه\s+و\s?سلم/g,"صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ")
  .replace(/رض[ىي]\s+الله\s+عن(هما|هم|ها|ه)/g,(m,p)=>"رَضِيَ اللّٰهُ "+({"ه":"عَنْهُ","ها":"عَنْهَا","هما":"عَنْهُمَا","هم":"عَنْهُمْ"}[p]))
  .replace(/لَّهُمَّ/g,"لّٰهُمَّ").replace(/لَّه([ُِ]?)(?=[^ء-ْٰ]|$)/g,"لّٰه$1").replace(/(^|\s)ح(?=\s)/g,"$1")}
function ttsChunks(tx,max){const out=[];let cur="";for(const p of tx.replace(/\s+/g," ").trim().split(/(?<=[.!?؟،,؛:۔])\s+/)){if((cur+" "+p).length>max&&cur){out.push(cur);cur=p}else cur=cur?cur+" "+p:p;
  while(cur.length>max+40){let k=cur.lastIndexOf(" ",max);if(k<40)k=max;out.push(cur.slice(0,k));cur=cur.slice(k).trim()}}if(cur)out.push(cur);return out}
/* a real recorded recitation of the duʿāʾ (when its wording matches the text shown exactly) */
function recSay(btn,card,el,url){ttsOn(btn);const tok=TTS.tok,a=TTS.au||(TTS.au=new Audio());a.src=url;a.onended=()=>{if(tok===TTS.tok)ttsStop()};
  a.onerror=()=>{if(tok!==TTS.tok)return;ttsStop();ttsMsg(card,"Couldn’t load the recording — using the voice instead.");(ttsUsePiper()?piperSay:((b,c,e)=>phoneSay(b,c,"ar",e)))(btn,card,el)};
  a.play().then(()=>{if(tok===TTS.tok){ldOff(btn);rdFollowMedia(a,el,true,0.4,0.4)}}).catch(()=>a.onerror())}
function ttsStop(){TTS.tok++;rdClear();try{TTS.au&&TTS.au.pause()}catch(e){}try{speechSynthesis.cancel()}catch(e){}for(const s of TTS.srcs){try{s.stop()}catch(e){}}TTS.srcs=[];
  if(arW)arW.postMessage({type:"stop"});if(TTS.btn){TTS.btn.classList.remove("on");ldOff(TTS.btn);TTS.btn.textContent=TTS.btn.dataset.lbl}TTS.btn=null}
function ttsMsg(card,m,html){let el=card.querySelector(".hdsay");if(!m){if(el)el.remove();return}if(!el){el=document.createElement("p");el.className="small hdsay";card.querySelector(".hdplay").after(el)}
  if(html)el.innerHTML=m;else el.textContent=m;return el}
function ttsOn(btn){btn.dataset.lbl=btn.dataset.lbl||btn.textContent;btn.textContent="⏹ Stop";btn.classList.add("on");ldOn(btn);TTS.btn=btn}
function hSay(btn){
  const same=TTS.btn===btn;ttsStop();if(same)return;
  const card=btn.closest(".hd,.nzdk"),l=btn.dataset.hsay,el=card.classList.contains("nzdk")?card.querySelector(l==="ar"?".nzar":l==="ur"?".nzur":".nzen"):card.querySelector(l==="ar"?".hdar":`.hdtr[data-tl="${l}"]`);if(!el)return;
  if(l==="ar"&&card.dataset.au&&store.get("tts-userec")!==false){recSay(btn,card,el,card.dataset.au);return}
  if(l==="ar"&&store.get("tts-voice-ar")==null){ttsMsg(card,`<b>Natural Arabic voice?</b> It runs on this phone after a one-time download of about 82 MB, and sounds much less robotic than the phone voice. <span class="row2" style="margin-top:6px"><button class="bm" data-hvdl="piper">⬇ Download &amp; play</button><button class="bm" data-hvdl="phone">Use phone voice</button></span>`,true);
    card.querySelectorAll("[data-hvdl]").forEach(b=>b.onclick=()=>{store.set("tts-voice-ar",b.dataset.hvdl==="piper"?"piper":"");ttsMsg(card,"");hSay(btn)});return}
  if(l==="ar"&&ttsUsePiper()){piperSay(btn,card,el);return}
  phoneSay(btn,card,l,el)}
function phoneSay(btn,card,l,el){
  if(!("speechSynthesis" in window)){ttsMsg(card,"This browser can’t read text aloud.");return}
  const go=()=>{const v=ttsVoice(l);
    ttsMsg(card,v?"":`No ${TTS_NAMES[l]} voice found on this phone — trying anyway. If you hear nothing, install the ${TTS_NAMES[l]} voice: phone Settings → Text-to-speech (Google “Speech Services”), or iPhone Settings → Accessibility → Spoken Content → Voices. Then pick it with ⚙ Voice.`);
    ttsOn(btn);const tok=TTS.tok,tx=el.textContent,parts=rdChunks(tx,180),toks=rdTokens(el,false);let i=0;
    const next=()=>{if(tok!==TTS.tok)return;if(i>=parts.length){ttsStop();return}
      const P=parts[i++],raw=tx.slice(P.s,P.e),say=l==="ar"?arSpeak(raw):raw;
      const u=new SpeechSynthesisUtterance(say);u.lang=v?v.lang:TTS_LANG[l];if(v)u.voice=v;u.rate=l==="ar"?0.85:0.95;
      rdSet("rdc",el,P.s,P.e);rdSet("rdw",el,0,0);
      if(l!=="ar")u.onboundary=ev=>{if(tok!==TTS.tok||ev.name&&ev.name!=="word")return;const c=P.s+ev.charIndex,t=toks.find(t=>t.e>c&&t.s<=c+1);if(t)rdSet("rdw",el,t.s,t.e)};
      u.onstart=()=>ldOff(btn);u.onend=next;u.onerror=ev=>{if(tok!==TTS.tok)return;if(ev.error!=="interrupted"&&ev.error!=="canceled")ttsMsg(card,`The phone couldn’t read this (${ev.error}). Check that a ${TTS_NAMES[l]} voice is installed.`);ttsStop()};
      speechSynthesis.speak(u)};
    next()};
  if(speechSynthesis.getVoices().length)go();else{let done=false;const f=()=>{if(done)return;done=true;go()};speechSynthesis.onvoiceschanged=f;setTimeout(f,700)}}
/* the natural Arabic voice runs in its own worker */
let arW=null,arWState="idle",arWWait=[],arWId=0,arWOn={},arWLast=0,arWDog=null,arWTries=0,arWStage="";
/* if the voice stops making progress while loading (seen on phones), restart it once by itself instead of needing a reload */
function arWatch(){clearInterval(arWDog);arWDog=setInterval(()=>{if(arWState!=="loading"){clearInterval(arWDog);return}
  if(performance.now()-arWLast>(arWStage?90000:40000)){try{arW.terminate()}catch(e){}arW=null;arWState="idle";
    if(arWTries++<1){arWorker()}else{clearInterval(arWDog);arWWait.splice(0).forEach(w=>w.rej(new Error("the voice took too long to load")))}}},3000)}
function arWorker(){if(arW)return;arWLast=performance.now();arWStage="";try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
  arW=new Worker(URL.createObjectURL(new Blob([document.getElementById("js-tts").textContent],{type:"text/javascript"})));arWState="loading";
  arW.onmessage=({data:m})=>{const f=arWOn.fn;arWLast=performance.now();if(m.type==="stage")arWStage=m.text;if(m.type==="progress")dlShow("Arabic voice",m);else if(m.type==="ready"||m.type==="error"||m.type==="pcm")dlHide();
    if(m.type==="ready"){arWState="ready";arWTries=0;clearInterval(arWDog);arWWait.splice(0).forEach(w=>w.res())}
    else if(m.type==="error"&&m.id==null){arWState="idle";arW.terminate();arW=null;arWWait.splice(0).forEach(w=>w.rej(new Error(m.message)))}
    else if(f)f(m)};
  arW.onerror=e=>{dlHide();arWState="idle";try{arW.terminate()}catch(_){}arW=null;arWWait.splice(0).forEach(w=>w.rej(new Error(e.message||"voice worker failed")))};
  arW.postMessage({type:"init"});arWatch()}
/* if the natural voice is chosen, start loading it as soon as the hadith pages open, so it's ready by the first tap */
function arPrewarm(){if(store.get("tts-voice-ar")==="piper"&&!arW&&arWState==="idle")setTimeout(()=>{try{arWorker()}catch(e){}},1500)}
function arReady(){if(arWState==="ready")return Promise.resolve();arWorker();return new Promise((res,rej)=>arWWait.push({res,rej}))}
async function piperSay(btn,card,el){const tx=el.textContent,parts=rdChunks(tx,160,80),text=arSpeak(tx);TTS.sched=[];
  ttsOn(btn);const tok=TTS.tok,id=++arWId,mb=x=>(x/1048576).toFixed(0);
  try{TTS.ctx=TTS.ctx||new (window.AudioContext||window.webkitAudioContext)();if(TTS.ctx.state==="suspended")TTS.ctx.resume()}catch(e){}
  arWOn.fn=m=>{if(tok!==TTS.tok)return;
    if(m.type==="progress")ttsMsg(card,m.cached?"Loading the Arabic voice from this phone…":`Downloading the Arabic voice (one time): ${mb(m.got)} of ~${mb(Math.max(m.total,m.got))} MB`);
    else if(m.type==="stage")ttsMsg(card,m.text);
    else if(m.type==="pcm"&&m.id===id){ttsMsg(card,"");ldOff(btn);const c=TTS.ctx,b=c.createBuffer(1,m.pcm.length,m.sr);b.getChannelData(0).set(m.pcm);
      const s=c.createBufferSource();s.buffer=b;s.connect(c.destination);const at=Math.max(c.currentTime+0.05,TTS.next);s.start(at);TTS.next=at+b.duration;TTS.srcs.push(s);
      const P=parts[m.i];if(P)TTS.sched.push({at,d:b.duration,P,toks:rdTokens(el,true).filter(t=>t.s>=P.s&&t.e<=P.e)});
      if(!RD.raf){const f=()=>{if(tok!==TTS.tok)return;const t=c.currentTime,x=TTS.sched.find(q=>t>=q.at&&t<q.at+q.d);
        if(x){rdSet("rdc",el,x.P.s,x.P.e);if(x.toks.length){const w=rdAt(x.toks,true,(t-x.at-0.1)/Math.max(0.3,x.d-0.3));rdSet("rdw",el,w.s,w.e)}}
        RD.raf=requestAnimationFrame(f)};RD.raf=requestAnimationFrame(f)}
      if(m.i===m.n-1)s.onended=()=>{if(tok===TTS.tok)ttsStop()}}
    else if(m.type==="error"&&m.id===id){ttsMsg(card,"The Arabic voice failed ("+m.message+") — using the phone voice.");ttsStop();phoneSay(btn,card,"ar",el)}};
  let tick=null;if(arWState!=="ready"){const t0=performance.now();ttsMsg(card,arWStage||"Starting the Arabic voice…");
    tick=setInterval(()=>{if(tok!==TTS.tok||arWState==="ready"){clearInterval(tick);return}const el=card.querySelector(".hdsay"),sec=Math.round((performance.now()-t0)/1000);
      if(el&&!/MB/.test(el.textContent))el.textContent=(arWStage||"Starting the Arabic voice…").replace(/…$/,"")+`… ${sec} s (the first time after opening the app can take up to a minute)`},1000)}
  try{await arReady()}catch(e){clearInterval(tick);if(tok!==TTS.tok)return;ttsStop();ttsMsg(card,"Couldn’t load the natural Arabic voice ("+e.message+"). Check your connection, or choose the phone voice under ⚙ Voice.");return}
  clearInterval(tick);if(tok!==TTS.tok)return;TTS.next=0;
  arW.postMessage({type:"say",id,chunks:parts.map(P=>arSpeak(tx.slice(P.s,P.e)))})}
/* ⚙ Voice: choose the voice per language */
function hVoicePanel(btn){const card=btn.closest(".hd");let p=card.querySelector(".hdvoice");if(p){p.remove();return}
  const tl=card.querySelector("[data-hsay=ur]")?"ur":"en";
  const opt=(l)=>{const cur=store.get("tts-voice-"+l)||"",vs=ttsVoices(l);let h=`<option value="">${vs.length?"Phone: best available":"Phone default (no "+TTS_NAMES[l]+" voice installed)"}</option>`;
    if(l==="ar")h=`<option value="piper"${cur==="piper"?" selected":""}>Natural voice — on this phone (~82 MB once)</option>`+h;
    for(const v of vs)h+=`<option value="${escH(v.voiceURI)}"${cur===v.voiceURI?" selected":""}>${escH(v.name)}${v.localService===false?" (online)":""}</option>`;return h};
  p=document.createElement("div");p.className="hdvoice";
  p.innerHTML=`<label class="small">Arabic voice<select data-hvsel="ar">${opt("ar")}</select></label><label class="small">${TTS_NAMES[tl]} voice<select data-hvsel="${tl}">${opt(tl)}</select></label>
    <p class="small">Phone voices come from your phone’s text-to-speech settings; “online” ones usually sound most natural. Missing Urdu? Android: Settings → Text-to-speech → Google Speech Services → install voice data → Urdu. iPhone: Settings → Accessibility → Spoken Content → Voices.</p>`;
  card.querySelector(".hdplay").after(p);
  p.querySelectorAll("[data-hvsel]").forEach(s=>s.onchange=()=>{store.set("tts-voice-"+s.dataset.hvsel,s.value);ttsStop();arPrewarm()})}
try{speechSynthesis.getVoices();speechSynthesis.addEventListener&&speechSynthesis.addEventListener("voiceschanged",()=>{})}catch(e){}
addEventListener("hashchange",ttsStop);
document.addEventListener("click",e=>{const b=e.target.closest(".nzdk [data-hsay]");if(b){e.preventDefault();hSay(b)}});
function hRefresh(id){const c=id&&$(id),off=c?c.getBoundingClientRect().top:0,y=scrollY;H_KEEP=1;
  renderHadith().then(()=>{H_KEEP=0;const n=id&&$(id);if(n)scrollBy(0,n.getBoundingClientRect().top-off);else scrollTo(0,y)},()=>{H_KEEP=0})}
