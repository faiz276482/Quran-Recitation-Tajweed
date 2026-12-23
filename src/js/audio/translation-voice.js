/* reading a text aloud with its highlight, shared by the reader, the Muṣḥaf and the āyah search */
/* play one clip from the first address that works. el() = the text on screen: tinted while it plays, and the word moves if `same`
   (the clip reads the words shown). Returns a function that stops it (done is then not called). */
function playUrls(media,us,{el,same=true,ar=false,done,fail}){let k=0,off=false;
  const fin=()=>{off=true;media.onended=media.onerror=null;rdClear();done&&done()};
  const next=async()=>{if(off)return;if(k>=us.length){fail&&fail();return fin()}
    const my=++k,again=()=>{if(my===k)next()};let u=us[my-1];
    if(u.startsWith("api:")){try{const j=await (await fetch(u.slice(4))).json();u=j.data.audio||j.data.audioSecondary&&j.data.audioSecondary[0]}catch(e){u=""}if(off)return;if(!u)return again()}
    media.onerror=again;media.onended=()=>{if(!off)fin()};media.src=u;
    media.play().then(()=>{if(off||my!==k)return;const e=el&&el();if(same)rdFollowMedia(media,e,ar,ar?0.25:0.3,ar?0.35:0.3,ar?u:"");else{rdClear();rdBox(e)}}).catch(again)};
  next();return ()=>{off=true;media.onended=media.onerror=null;media.pause();rdClear()}}
/* does the phone's own voice read the Urdu translation? (Settings → Urdu translation audio, and the phone has an Urdu voice) */
const urVoice=()=>LANG==="ur"&&UR_AU==="tts"&&"speechSynthesis" in window&&ttsVoices("ur").length>0;
let TR_SPEED=13;   /* letters a second of the phone's Urdu voice: a first guess, then measured */
/* the phone's Urdu voice reads `raw`, the text of el(). It is read in short parts, so the word lines up again at each part. Many Urdu
   voices never report the word they are on (no boundary events): then the word is worked out from the time, the word lengths and the
   speed measured on the parts already read. Returns a function that stops it. */
function urSpeak(raw,el,done,started){const t=raw.replace(/[()]/g," ");let off=false,n=0,told=false;   /* same length as the text on screen: the word positions must match */
  const end=()=>{if(off)return;off=true;rdClear();done&&done()};
  if(!t.trim()){setTimeout(end,0);return ()=>{off=true}}
  const v=ttsVoice("ur"),parts=rdChunks(t,180),all=rdTokens({textContent:t},false),at=w=>{const e=el();if(e&&w)rdSet("rdw",e,w.s,w.e)};
  const say=()=>{if(off)return;if(n>=parts.length){end();return}
    const P=parts[n++],toks=all.filter(x=>x.s>=P.s&&x.e<=P.e),W=toks.reduce((a,x)=>a+rdW(x,false),0),u=new SpeechSynthesisUtterance(t.slice(P.s,P.e));let t0=0;
    const sec=()=>(performance.now()-t0)/1000,follow=()=>{if(off||told)return;at(rdAt(toks,false,sec()*TR_SPEED/W));RD.raf=requestAnimationFrame(follow)};
    u.lang=v?v.lang:"ur-PK";if(v)u.voice=v;u.rate=0.95;
    u.onstart=()=>{if(off)return;started&&started();t0=performance.now();follow()};
    u.onboundary=ev=>{if(off||ev.name&&ev.name!=="word"||!ev.charIndex)return;told=true;   /* some voices send one event at 0 and no more: that is no word report */
      at(toks.find(x=>x.e>P.s+ev.charIndex))};
    u.onend=()=>{if(off)return;cancelAnimationFrame(RD.raf);const k=t0?W/sec():0;if(W>=15&&k>4&&k<40)TR_SPEED=k;say()};
    u.onerror=end;speechSynthesis.speak(u)};
  rdClear();rdBox(el());try{speechSynthesis.cancel()}catch(e){}say();
  return ()=>{off=true;rdClear();try{speechSynthesis.cancel()}catch(e){}}}
