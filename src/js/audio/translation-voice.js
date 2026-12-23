/* reading a text aloud with its highlight, shared by the reader, the Muṣḥaf and the āyah search */
/* play one clip from the first address that works. el() = the text on screen: tinted while it plays, and the word moves if `same`
   (the clip reads the words shown). Returns a function that stops it (done is then not called). */
function playUrls(media,us,{el,same=true,ar=false,done,fail}){
  const end=()=>{rdClear();done&&done()},free=playClip(media,us,{load:ar?audOther:null,done:end,fail:e=>{fail&&fail(e);end()},
    started:u=>{const e=el&&el();if(same)rdFollowMedia(media,e,ar,ar?0.25:0.3,ar?0.35:0.3,ar?u:"");else{rdClear();rdBox(e)}}});
  return ()=>{free();media.pause();rdClear()}}
/* does the phone's own voice read the Urdu translation? (Settings → Urdu translation audio, and the phone has an Urdu voice) */
const urVoice=()=>LANG==="ur"&&UR_AU==="tts"&&"speechSynthesis" in window&&ttsVoices("ur").length>0;
let TR_SPEED=13;   /* letters a second of the phone's Urdu voice: a first guess, then measured */
/* the phone's Urdu voice reads `raw`, the text of el(). It is read in short parts, so the word lines up again at each part. Many Urdu
   voices never report the word they are on (no boundary events): then the word is worked out from the time, the word lengths and the
   speed measured on the parts already read. rate() = the speed chosen in the player, used from the next part on.
   Returns a function that stops it; its .hold() pauses and .go() carries on from the start of the part it was in (phones cannot pause
   their voice reliably). */
function urSpeak(raw,el,done,started,rate=()=>1){const t=raw.replace(/[()]/g," ");let off=false,n=0,told=false,run=0;   /* same length as the text on screen: the word positions must match */
  const end=()=>{if(off)return;off=true;rdClear();done&&done()};
  const stop=()=>{off=true;rdClear();try{speechSynthesis.cancel()}catch(e){}};stop.hold=stop.go=()=>{};
  if(!t.trim()){setTimeout(end,0);return stop}
  const v=ttsVoice("ur"),parts=rdChunks(t,180),all=rdTokens({textContent:t},false),at=w=>{const e=el();if(e&&w)rdSet("rdw",e,w.s,w.e)};
  const say=()=>{if(off)return;if(n>=parts.length){end();return}
    const me=++run,dead=()=>off||me!==run,r=rate(),P=parts[n++],toks=all.filter(x=>x.s>=P.s&&x.e<=P.e),W=toks.reduce((a,x)=>a+rdW(x,false),0),u=new SpeechSynthesisUtterance(t.slice(P.s,P.e));let t0=0;
    const sec=()=>(performance.now()-t0)/1000,follow=()=>{if(dead()||told)return;at(rdAt(toks,false,sec()*TR_SPEED*r/W));RD.raf=requestAnimationFrame(follow)};
    u.lang=v?v.lang:"ur-PK";if(v)u.voice=v;u.rate=0.95*r;
    u.onstart=()=>{if(dead())return;started&&started();t0=performance.now();follow()};
    u.onboundary=ev=>{if(dead()||ev.name&&ev.name!=="word"||!ev.charIndex)return;told=true;   /* some voices send one event at 0 and no more: that is no word report */
      at(toks.find(x=>x.e>P.s+ev.charIndex))};
    u.onend=()=>{if(dead())return;cancelAnimationFrame(RD.raf);const k=t0?W/sec()/r:0;if(W>=15&&k>4&&k<40)TR_SPEED=k;say()};
    u.onerror=()=>{if(!dead())end()};speechSynthesis.speak(u)};
  rdClear();rdBox(el());try{speechSynthesis.cancel()}catch(e){}say();
  stop.hold=()=>{run++;n=Math.max(0,n-1);cancelAnimationFrame(RD.raf);try{speechSynthesis.cancel()}catch(e){}};stop.go=say;return stop}
