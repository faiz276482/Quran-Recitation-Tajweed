/* split text into speakable chunks, keeping each chunk's position in the original text */
function rdChunks(tx,max,first){const re=/\S+/g,out=[];let m,s0=-1,e0=-1;
  while((m=re.exec(tx))){const s=m.index,e=s+m[0].length,lim=out.length?max:(first||max);
    if(s0>=0&&e-s0>lim){out.push({s:s0,e:e0});s0=-1}
    if(s0<0)s0=s;e0=e;
    if(/[.!?؟،,؛:۔]$/.test(m[0])&&e0-s0>=40){out.push({s:s0,e:e0});s0=-1}}
  if(s0>=0)out.push({s:s0,e:e0});return out}
/* read a hadith aloud. Arabic: a natural voice model run on the phone (Piper "Kareem", one-time download) or the phone's own voice.
   Urdu/English: the phone's own voices, with a chooser so the most natural installed voice can be picked. */
const TTS={btn:null,tok:0,ctx:null,srcs:[],next:0,left:0,say:null,urls:[]};
/* a duʿāʾ or hadith read to its end (not stopped): the 🌙 sleep timer is asked first (owner, 2026-12-28) */
function ttsEnd(){const due=slpFpx();ttsStop();if(due)slpFpxStop()}
/* what plays a duʿāʾ, a hadith or a Quran duʿāʾ in the bottom player (seek bar, pause, speed): fpOwn / fpFree in floating-player.js */
let FPX=null;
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
/* a real recorded recitation of the duʿāʾ (when its wording matches the text shown exactly) */
function recSay(btn,card,el,url){ttsOn(btn);const tok=TTS.tok,a=TTS.au||(TTS.au=new Audio()),mine=f=>()=>{if(tok===TTS.tok)f()};
  playClip(a,[url],{started:mine(()=>{ldOff(btn);rdFollowMedia(a,el,true,0.4,0.4);fpOwn({m:a,stop:ttsStop,lbl:()=>sayLbl(btn,card),slp1:"This one"})}),done:mine(ttsEnd),
    fail:mine(()=>{ttsStop();ttsMsg(card,"Couldn’t load the recording — using the voice instead.");if(ttsUsePiper())piperSay(btn,card,el);else phoneSay(btn,card,"ar",el)})})}
function ttsStop(){TTS.tok++;TTS.wait=null;rdClear();const c=TTS.say;TTS.say=null;if(c)c();fpFree(TTS.au);fpFree(c);fpFree(TTS.pc);try{TTS.au&&TTS.au.pause()}catch(e){}
  const pa=TTS.pa;if(pa){pa.onended=pa.onpause=pa.onplay=null;pa._seq=(pa._seq||0)+1;pa.pause();pa.removeAttribute("src");delete pa.dataset.u;pa.load()}TTS.urls.splice(0).forEach(u=>URL.revokeObjectURL(u));try{speechSynthesis.cancel()}catch(e){}for(const s of TTS.srcs){try{s.stop()}catch(e){}}TTS.srcs=[];
  if(arW)arW.postMessage({type:"stop"});if(TTS.btn){TTS.btn.classList.remove("on");ldOff(TTS.btn);TTS.btn.textContent=TTS.btn.dataset.lbl}TTS.btn=null}
function ttsMsg(card,m,html){let el=card.querySelector(".hdsay");if(!m){if(el)el.remove();return}if(!el){el=document.createElement("p");el.className="small hdsay";const at=card.querySelector(".hdplay");if(at)at.after(el);else card.append(el)}
  if(html)el.innerHTML=m;else ldSay(el,m);return el}
function ttsOn(btn){btn.dataset.lbl=btn.dataset.lbl||btn.textContent;btn.textContent="⏹ Stop";btn.classList.add("on");ldOn(btn);TTS.btn=btn;TTS.wait=null}
/* the line on the bottom player while a duʿāʾ or hadith is read */
function sayLbl(btn,card){const b=document.querySelector("#dFocusBar .dfl"),pt=$("ptSheet"),t=pt&&!pt.classList.contains("hide")?$("ptTitle").textContent:b?b.textContent.replace(/^🔊\s*/,"").trim():card.closest(".hd,.nzdk")?pfTitle(card).trim():"";
  return (TTS_NAMES[btn.dataset.hsay]||"")+(t?" · "+t:"")}
/* Arabic printed without vowel marks (al-Adab al-Mufrad, at-Targhīb, al-Jāmiʿ aṣ-Ṣaghīr): the phone's voice reads it, because it adds the vowels itself as
   for any Arabic text; the natural voice says only what is written ("wmn" for "wa man"). Without an Arabic voice on the phone the natural one reads after all (owner, 2027-01-01) */
const arBare=t=>(t.match(/[\u064b-\u0652]/g)||[]).length<0.1*(t.match(/[\u0621-\u064a]/g)||[]).length;
const AR_BARE="This Arabic has no vowel marks: your phone’s voice adds the vowels itself and can get one wrong.";
/* o.el = read this text instead of the card's (the practise sheet), o.box = where the voice's messages go, o.all = Play all asks, not the user's finger */
function hSay(btn,o={}){
  if(!o.all)dByHand();const same=TTS.btn===btn;ttsStop();if(same)return;
  const card=btn.closest(".hd,.nzdk"),l=btn.dataset.hsay,el=o.el||(card.classList.contains("nzdk")?card.querySelector(l==="ar"?".nzar":l==="ur"?".nzur":".nzen"):card.querySelector(l==="ar"?".hdar":`.hdtr[data-tl="${l}"]`));if(!el)return;
  const box=o.box||card;
  if(l==="ar"&&card.dataset.au&&store.get("tts-userec")!==false){recSay(btn,box,el,card.dataset.au);return}
  if(l==="ar"&&arBare(el.textContent)&&(ttsVoices("ar").length||!ttsVoices("").length)){phoneSay(btn,box,l,el,AR_BARE);return}
  /* TTS.wait = this button reads as soon as the question is answered (or the phone's voices are known): Play all waits there (owner, 2026-12-28) */
  if(l==="ar"&&store.get("tts-voice-ar")==null){TTS.wait=btn;const q=ttsMsg(box,`<b>Natural Arabic voice?</b> It runs on this phone after a one-time download of about 112 MB (82 MB if the recitation checker is already on this phone), and sounds much less robotic than the phone voice. <span class="row2" style="margin-top:6px"><button class="bm" data-hvdl="piper">⬇ Download &amp; play</button><button class="bm" data-hvdl="phone">Use phone voice</button></span>`,true);if(o.all)q.scrollIntoView({block:"nearest"});
    box.querySelectorAll("[data-hvdl]").forEach(b=>b.onclick=()=>{store.set("tts-voice-ar",b.dataset.hvdl==="piper"?"piper":"");const all=o.all&&TTS.wait===btn;ttsMsg(box,"");hSay(btn,{...o,all})});return}
  if(l==="ar"&&ttsUsePiper()){piperSay(btn,box,el);return}
  phoneSay(btn,box,l,el)}
function phoneSay(btn,card,l,el,note=""){
  if(!("speechSynthesis" in window)){ttsMsg(card,"This browser can’t read text aloud.");return}
  const go=()=>{const v=ttsVoice(l);
    ttsMsg(card,v?note:`No ${TTS_NAMES[l]} voice found on this phone — trying anyway. If you hear nothing, install the ${TTS_NAMES[l]} voice: phone Settings → Text-to-speech (Google “Speech Services”), or iPhone Settings → Accessibility → Spoken Content → Voices. Then pick it with ⚙ Voice.`);
    ttsOn(btn);const tok=TTS.tok,mine=f=>(...a)=>{if(tok===TTS.tok)f(...a)};
    let c=null;   /* a voice may say it started before urSpeak has returned: the player is told a moment later */
    const own=mine(()=>{ldOff(btn);if(c)fpOwn({m:c,stop:ttsStop,lbl:()=>sayLbl(btn,card),slp1:"This one"});else setTimeout(own,0)});
    c=TTS.say=urSpeak(el.textContent,()=>el,mine(ttsEnd),own,()=>fpRate,{lang:l,conv:l==="ar"?arSpeak:null,
      err:mine(e=>{if(e!=="interrupted"&&e!=="canceled")ttsMsg(card,`The phone couldn’t read this (${e}). Check that a ${TTS_NAMES[l]} voice is installed.`)})});
    c.ontimeupdate=()=>{if(FPX&&FPX.m===c)fpSeekUpdate()}};
  if(speechSynthesis.getVoices().length)go();else{let done=false;const tok=TTS.tok,f=()=>{if(done)return;done=true;if(tok===TTS.tok)go()};TTS.wait=btn;speechSynthesis.onvoiceschanged=f;setTimeout(f,700)}}
/* the natural Arabic voice runs in its own worker */
let arW=null,arWState="idle",arWWait=[],arWId=0,arWOn={},arWLast=0,arWDog=null,arWTries=0,arWStage="";
/* if the voice stops making progress while loading (seen on phones), restart it once by itself instead of needing a reload */
function arWatch(){clearInterval(arWDog);arWDog=setInterval(()=>{if(arWState!=="loading"){clearInterval(arWDog);return}
  if(performance.now()-arWLast>(arWStage?90000:40000)){try{arW.terminate()}catch(e){}arW=null;arWState="idle";
    if(arWTries++<1){arWorker()}else{clearInterval(arWDog);arWWait.splice(0).forEach(w=>w.rej(new Error("the voice took too long to load")))}}},3000)}
function arWorker(){if(arW)return;arWLast=performance.now();arWStage="";keepData();
  arW=workerOf("js-tts");arWState="loading";
  arW.onmessage=({data:m})=>{const f=arWOn.fn;arWLast=performance.now();if(m.type==="stage")arWStage=m.text;if(m.type==="progress")dlShow("Arabic voice",m);else if(m.type==="ready"||m.type==="error"||m.type==="pcm")dlHide();
    if(m.type==="ready"){arWState="ready";arWTries=0;clearInterval(arWDog);arWWait.splice(0).forEach(w=>w.res())}
    else if(m.type==="error"&&m.id==null){arWState="idle";arW.terminate();arW=null;arWWait.splice(0).forEach(w=>w.rej(new Error(m.message)))}
    else if(f)f(m)};
  arW.onerror=e=>{dlHide();arWState="idle";try{arW.terminate()}catch(_){}arW=null;arWWait.splice(0).forEach(w=>w.rej(new Error(e.message||"voice worker failed")))};
  arW.postMessage({type:"init"});arWatch()}
/* the natural voice is not used any more: the phone's voice is stored and shown in every voice row on the screen */
function arPhone(){store.set("tts-voice-ar","");document.querySelectorAll('[data-csv="ar"]').forEach(s=>{s.value="";try{selNice(s)}catch(_){}})}
/* ■ Stop on the download bar: end the voice's download and go back to the phone's own voice (or the next page would start it again) */
DL.stop["Arabic voice"]=()=>{clearInterval(arWDog);try{arW&&arW.terminate()}catch(e){}arW=null;arWState="idle";arWTries=0;dlHide();if(ttsUsePiper())arPhone();
  arWWait.splice(0).forEach(w=>w.rej(new Error("stopped")))};
/* the natural voice was just chosen in a ⚙ (owner, 2026-12-28): download it now, with the download bar; if that fails, say so and go back to
   the phone's voice, so the row never shows a voice that is not there */
function arChoose(){audNote("Downloading the natural Arabic voice… you can keep reading.");arReady().then(()=>audNote("✓ The natural Arabic voice is ready."),e=>{if(dlGone(e))return;arPhone();audNote("Couldn’t download the natural Arabic voice ("+e.message+"). Your phone’s voice reads for now; choose the natural voice again to try again.")})}
/* if the natural voice is chosen, start loading it as soon as the hadith pages open, so it's ready by the first tap */
function arPrewarm(){if(store.get("tts-voice-ar")==="piper"&&!arW&&arWState==="idle")setTimeout(()=>{try{arWorker()}catch(e){}},1500)}
function arReady(){if(arWState==="ready")return Promise.resolve();arWorker();return new Promise((res,rej)=>arWWait.push({res,rej}))}
/* the natural voice's parts, played one after another by an <audio> (owner, 2026-12-28: speed for this voice too, its pitch kept by the
   browser's preservesPitch; a sound card's buffer would change the pitch). Each part becomes a short WAV as it arrives, so a speed change or
   a jump never waits for the text to be made again. As one clip for the bottom player: duration, currentTime (the parts before + this part),
   paused, hold() / go(), and .media = the <audio> (its speed is set with the others: fpApplyRate). */
function pcmWav(pcm,sr){const n=pcm.length,b=new DataView(new ArrayBuffer(44+n*2)),w=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
  w(0,"RIFF");b.setUint32(4,36+n*2,true);w(8,"WAVEfmt ");b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,sr,true);b.setUint32(28,sr*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,"data");b.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)b.setInt16(44+i*2,Math.max(-32768,Math.min(32767,Math.round(pcm[i]*32767))),true);return new Blob([b],{type:"audio/wav"})}
/* the natural voice's <audio>, started inside the tap with a moment of silence: iPhones play sound later only on an element a tap started (review, 2026-12-28) */
function piperUnlock(){const a=TTS.pa||(TTS.pa=new Audio());a.preservesPitch=true;piperUnlock.u=piperUnlock.u||URL.createObjectURL(pcmWav(new Float32Array(800),16000));
  if(!a.dataset.u){a._ours=true;a.src=piperUnlock.u;a.play().catch(()=>{})}}
function piperCtl(parts,end){const a=TTS.pa||(TTS.pa=new Audio()),L=TTS.sched,off=i=>L.filter(y=>y.i<i).reduce((s,y)=>s+y.d,0);let held=false,k=0,want=0;
  a.preservesPitch=true;a.defaultPlaybackRate=fpRate;
  const play=()=>a.play().catch(e=>{if(e&&e.name==="NotAllowedError"){held=true;fpUpdate();audNote(audFail(e))}});   /* the phone refused: shown paused, one tap on ▶ plays */
  /* play part i from second t; a part not made yet starts when it arrives (have). a._seq: a wait for a part's start that a newer jump or text replaced does nothing */
  const at=(i,t=0)=>{k=i;want=t;const me=a._seq=(a._seq||0)+1,x=L.find(y=>y.i===i);if(!x){a._ours=true;a.pause();return}if(a.dataset.u!==x.u){a._ours=true;a.dataset.u=x.u;a.src=x.u;a.playbackRate=fpRate}
    const go=()=>{if(a._seq!==me)return;try{a.currentTime=Math.min(Math.max(0,want),Math.max(0,x.d-0.05))}catch(e){}if(!held)play()};if(a.readyState>=1)go();else a.addEventListener("loadedmetadata",go,{once:true})};
  a.onended=()=>{if(k+1>=TTS.pn)end();else at(k+1)};
  /* a pause that is not ours (a call, another app took the sound): the player and the lock screen show it paused, one tap goes on */
  a.onpause=()=>{const mine=a._ours;a._ours=false;if(mine||a.ended||held||a.dataset.u!==(P.part()||{}).u)return;held=true;fpUpdate()};
  a.onplay=()=>{a._ours=false;if(held&&!a.paused&&a.dataset.u===(P.part()||{}).u){held=false;fpUpdate()}};   /* the phone went on by itself after the call: shown playing again */
  const P={media:a,part:()=>L.find(y=>y.i===k),have(i){if(i===k&&(a.dataset.u!==(this.part()||{}).u||a.paused&&!held))at(k,want)},
    hold(){held=true;a._ours=true;a.pause()},go(){held=false;at(k,a.dataset.u===(P.part()||{}).u?a.currentTime:want)},
    get paused(){return held},
    get duration(){const d=L.reduce((s,x)=>s+x.d,0),n=L.reduce((s,x)=>s+x.P.e-x.P.s,0),all=parts.reduce((s,p)=>s+p.e-p.s,0);return L.length&&n?d*all/n:NaN},   /* parts still being made: guessed from their length */
    get currentTime(){return off(k)+(a.dataset.u===(P.part()||{}).u?a.currentTime:want)},
    set currentTime(v){const S=L.slice().sort((x,y)=>x.i-y.i);if(!S.length)return;let x=S.find(y=>v<off(y.i)+y.d)||S[S.length-1];at(x.i,v-off(x.i))}};
  return P}
async function piperSay(btn,card,el){const tx=el.textContent,parts=rdChunks(tx,160,80),text=arSpeak(tx);TTS.sched=[];TTS.pc=null;
  ttsOn(btn);const tok=TTS.tok,id=++arWId;piperUnlock();
  arWOn.fn=m=>{if(tok!==TTS.tok)return;
    if(m.type==="progress")ttsMsg(card,dlText("Arabic voice",m));
    else if(m.type==="stage")ttsMsg(card,m.text);
    else if(m.type==="pcm"&&m.id===id){ttsMsg(card,"");ldOff(btn);TTS.pn=m.n;const u=URL.createObjectURL(pcmWav(m.pcm,m.sr));TTS.urls.push(u);
      const P=parts[m.i];TTS.sched.push({i:m.i,u,d:m.pcm.length/m.sr,P:P||{s:0,e:0},toks:P?rdTokens(el,true).filter(t=>t.s>=P.s&&t.e<=P.e):[]});
      if(!TTS.pc){TTS.pc=piperCtl(parts,()=>{if(tok===TTS.tok)ttsEnd()});fpOwn({m:TTS.pc,stop:ttsStop,lbl:()=>sayLbl(btn,card),slp1:"This one"})}
      TTS.pc.have(m.i);
      /* one soft tint behind the whole text, like the other voices: a tint per part painted a block per word, with gaps and darker bands where lines met (owner's screenshot, 2026-12-28) */
      if(!RD.raf){rdBox(el);const f=()=>{if(tok!==TTS.tok)return;const x=TTS.pc.part(),a=TTS.pa;
        if(x&&x.toks.length&&a.dataset.u===x.u){const w=rdAt(x.toks,true,(a.currentTime-0.1)/Math.max(0.3,x.d-0.3));rdSet("rdw",el,w.s,w.e)}
        RD.raf=requestAnimationFrame(f)};RD.raf=requestAnimationFrame(f)}}
    else if(m.type==="error"&&m.id===id){ttsMsg(card,"The Arabic voice failed ("+m.message+") — using the phone voice.");ttsStop();phoneSay(btn,card,"ar",el)}};
  let tick=null;if(arWState!=="ready"){const t0=performance.now();ttsMsg(card,arWStage||"Starting the Arabic voice…");
    tick=setInterval(()=>{if(tok!==TTS.tok||arWState==="ready"){clearInterval(tick);return}const el=card.querySelector(".hdsay"),sec=Math.round((performance.now()-t0)/1000);
      if(el&&!/MB/.test(el.textContent))ldSay(el,(arWStage||"Starting the Arabic voice…").replace(/…$/,"")+`… ${sec} s (the first time after opening the app can take up to a minute)`)},1000)}
  try{await arReady()}catch(e){clearInterval(tick);if(tok!==TTS.tok)return;ttsStop();ttsMsg(card,dlGone(e)?"Download stopped. The phone’s own voice is used now; you can choose the natural voice again under ⚙.":"Couldn’t load the natural Arabic voice ("+e.message+"). Check your connection, or choose the phone voice under ⚙ Voice.");return}
  clearInterval(tick);if(tok!==TTS.tok)return;
  arW.postMessage({type:"say",id,chunks:parts.map(P=>arSpeak(tx.slice(P.s,P.e)))})}
try{speechSynthesis.getVoices();speechSynthesis.addEventListener&&speechSynthesis.addEventListener("voiceschanged",()=>{})}catch(e){}
addEventListener("hashchange",ttsStop);
document.addEventListener("click",e=>{const b=e.target.closest(".nzdk [data-hsay]");if(b){e.preventDefault();hSay(b)}});
function hRefresh(id){const c=id&&$(id),off=c?c.getBoundingClientRect().top:0,y=scrollY;H_KEEP=1;
  renderHadith().then(()=>{H_KEEP=0;const n=id&&$(id);if(n)scrollBy(0,n.getBoundingClientRect().top-off);else scrollTo(0,y)},()=>{H_KEEP=0})}
