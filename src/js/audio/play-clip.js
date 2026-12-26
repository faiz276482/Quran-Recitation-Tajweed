/* the ONE way to play a recording (reader, Full surah, Muṣḥaf, collections, Bismillāh, translations, duʿāʾ, āyah search, hifz).
   Tries the addresses us one after another on the player m until one plays ("api:…" = ask that page for the address first).
     load(u, k)     address number k is being tried          started(u, k)  it plays
     done()         played to the end (return true to stay in charge, for a repeat)      fail(e)  none could be played
   Returns a function that lets go of the player (it does not pause it). Setting m.onerror = null lets go too.
   Pausing while it still loads is NOT a failure: it stays paused and m.play() carries on. */
function playClip(m,us,{load,started,done,fail}={}){let k=0,off=false,own=null;
  const free=()=>{off=true;if(own&&m.onerror===own)m.onerror=m.onended=m.onplaying=null},lost=e=>{free();fail&&fail(e)};
  const next=async()=>{if(off)return;if(k>=us.length)return lost();
    const my=++k;let u=us[my-1],told=false;
    if(u.startsWith("api:")&&!audReady(u)){try{const j=await (await fetch(u.slice(4))).json();u=j.data.audio||j.data.audioSecondary&&j.data.audioSecondary[0]}catch(e){u=""}if(off||my!==k)return;if(!u)return next()}
    const mine=()=>!off&&my===k&&m.onerror===again,go=()=>{if(told||!mine())return;told=true;started&&started(u,my-1)},
      again=e=>{if(!mine()||e&&e.name==="AbortError")return;if(e&&e.name==="NotAllowedError")lost(e);else next()};
    own=m.onerror=again;m.onplaying=go;m.onended=()=>{if(mine()&&slpDue(m)){free();slpStop();return}if(mine()&&!(done&&done()))if(m.onerror===again)free()};
    let src=audReady(us[my-1]);if(src&&src.then){load&&load(u,my-1);src=await src;if(off||my!==k)return}else load&&load(u,my-1);
    m.src=src||u;m.srcOf={u,src:src||u};m.play().then(go,again)};
  next();return free}
/* a short note at the bottom of the screen about the audio (it goes away by itself) */
/* act = [label, function]: a button in the message, such as Undo */
function audNote(t,act){let e=$("audNote");if(!e){e=document.createElement("div");e.id="audNote";e.setAttribute("role","status");document.body.append(e)}
  e.textContent=t;if(act){const b=document.createElement("button");b.type="button";b.textContent=act[0];b.onclick=()=>{e.remove();act[1]()};e.append(b)}clearTimeout(audNote.t);audNote.t=setTimeout(()=>e.remove(),6000)}
/* why no address could be played */
const audFail=e=>e&&e.name==="NotAllowedError"?"Your browser blocked the sound. Tap play again.":navigator.onLine===false?"You are offline. Recitation audio needs the internet.":"The audio couldn’t load. Check your internet and try again.";
/* cpUrls: number 2 is al-ʿAfāsī, played when the chosen qari can't be loaded; always say so */
const AUD_OTHER="This qari’s recording couldn’t load, so al-ʿAfāsī plays instead.",audOther=(u,k)=>{if(k===2)audNote(AUD_OTHER)};
/* stop the reader's qari player and whatever waited on it */
function auStop(){au.onended=au.onerror=au.onplaying=null;au.pause();try{if(fpHeld==="au")fpHeld=null}catch(e){}}
