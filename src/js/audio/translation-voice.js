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
   speed measured on the parts already read. rate() = the speed chosen in the player. Returns a function that stops it. For the player it
   also looks like an <audio>: .duration and .currentTime (seconds at normal speed, worked out the same way; set it to jump to that word),
   .ontimeupdate, and .hold() / .go() = pause / carry on, two words back so none is lost (phones cannot pause their voice reliably, nor
   change its speed while it reads: hold + go does that too). */
function urSpeak(raw,el,done,started,rate=()=>1){const t=raw.replace(/[()]/g," ");let off=false,k=0,told=false,run=0,held=false;   /* same length as the text on screen: the word positions must match; k = the word being read */
  const end=()=>{if(off)return;off=true;rdClear();done&&done()};
  const stop=()=>{off=true;rdClear();try{speechSynthesis.cancel()}catch(e){}};
  const v=ttsVoice("ur"),parts=rdChunks(t,180),all=rdTokens({textContent:t},false),sum=[0];all.forEach((x,i)=>sum.push(sum[i]+rdW(x,false)));
  const at=w=>{const e=el();if(!w)return;if(e)rdSet("rdw",e,w.s,w.e);const i=all.indexOf(w);if(i!==k){k=i;stop.ontimeupdate()}};
  const say=()=>{if(off)return;if(k>=all.length){end();return}
    const me=++run,dead=()=>off||me!==run,r=rate(),from=k,s=all[k].s,P=parts.find(p=>p.e>s),toks=all.slice(k).filter(x=>x.e<=P.e),W=toks.reduce((a,x)=>a+rdW(x,false),0),u=new SpeechSynthesisUtterance(t.slice(s,P.e));let t0=0;
    const sec=()=>(performance.now()-t0)/1000,follow=()=>{if(dead()||told)return;at(rdAt(toks,false,sec()*TR_SPEED*r/W));RD.raf=requestAnimationFrame(follow)};
    u.lang=v?v.lang:"ur-PK";if(v)u.voice=v;u.rate=0.95*r;
    u.onstart=()=>{if(dead())return;started&&started();t0=performance.now();follow()};
    u.onboundary=ev=>{if(dead()||ev.name&&ev.name!=="word"||!ev.charIndex)return;told=true;   /* some voices send one event at 0 and no more: that is no word report */
      at(toks.find(x=>x.e>s+ev.charIndex))};
    u.onend=()=>{if(dead())return;cancelAnimationFrame(RD.raf);const q=t0?W/sec()/r:0;if(W>=15&&q>4&&q<40)TR_SPEED=q;k=from+Math.max(1,toks.length);say()};
    u.onerror=()=>{if(!dead())end()};speechSynthesis.speak(u)};
  const quiet=()=>{run++;cancelAnimationFrame(RD.raf);try{speechSynthesis.cancel()}catch(e){}};
  const jump=i=>{if(off)return;quiet();at(all[Math.min(all.length-1,Math.max(0,i))]);if(!held)say()};
  stop.ontimeupdate=()=>{};stop.hold=()=>{held=true;quiet()};stop.go=()=>{held=false;jump(k-2)};
  Object.defineProperties(stop,{duration:{get:()=>sum[all.length]/TR_SPEED},currentTime:{get:()=>sum[Math.min(k,all.length)]/TR_SPEED,set:x=>jump(sum.filter(y=>y<=x*TR_SPEED+1e-6).length-1)}});
  if(!all.length){setTimeout(end,0);return stop}
  rdClear();rdBox(el());quiet();say();return stop}
