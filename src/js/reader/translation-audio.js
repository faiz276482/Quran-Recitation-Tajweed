/* what “Listen” plays: the qari only, the translation only, or the qari and then the translation */
let LMODE=(()=>{const v=store.get("lmode");return v==="tr"||v==="both"||v==="qari"?v:(store.get("trAfter")?"both":"qari")})();
function setLmode(v){LMODE=v;store.set("lmode",v);["lmode","fullLmode"].forEach(id=>{const e=document.getElementById(id);if(e)e.value=v})}
let LANG=(()=>{try{return JSON.parse(localStorage.getItem("lang"))||"en"}catch(e){return "en"}})();
/* Urdu = Maulana Muhammad Junagarhi (TR.ur, Tanzil text via fawazahmed0/quran-api, built in; owner's choice 2026-12-21: the
   translation the Ahl-e-Hadith use). It replaced the live Jalandhry (alquran.cloud) + offline Maududi pair; the old urj-* caches are cleared. */
/* Settings → Urdu translation (ur-tr): "jg" Junagarhi (default) or "jl" Fateh Muhammad Jalandhry, the wording the Urdu recording reads;
   Jalandhry comes per sūrah from /data/ur-jalandhry/N.json (scripts/make_ur_jalandhry.py), Junagarhi shows until it has loaded.
   Settings → Urdu translation audio (ur-au): "rec" Shamshad Ali Khan's recording (default) or "tts" the phone's Urdu voice reading the
   Urdu text on screen. Test: t114. */
let UR_TR=store.get("ur-tr")==="jl"?"jl":"jg",UR_AU=store.get("ur-au")==="tts"?"tts":"rec";const URJL={};
function trText(i){if(LANG==="en")return [TR.en[SUR]?TR.en[SUR][i]:AY[i].en,"Saheeh International"];
  if(UR_TR==="jl"){if(URJL[SUR])return [URJL[SUR][i]||"","Fateh Muhammad Jalandhry"];loadJL(SUR)}
  return [TR.ur[SUR]?TR.ur[SUR][i]:"","Muhammad Junagarhi"]}
function loadJL(n){if(URJL["p"+n])return;URJL["p"+n]=1;
  fetch(`/data/ur-jalandhry/${n}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(a=>{URJL[n]=a;if(SUR===n&&LANG==="ur"&&UR_TR==="jl"){show(cur);if(view==="full")renderFull();else if(view==="mus")renderMus()}}).catch(()=>{URJL["p"+n]=0})}
function setUrTr(v){UR_TR=v==="jl"?"jl":"jg";store.set("ur-tr",UR_TR);stopTr();show(cur);if(view==="full")renderFull();else if(view==="mus")renderMus()}
function setUrAu(v){UR_AU=v==="tts"?"tts":"rec";store.set("ur-au",UR_AU);stopTr()}
try{Object.keys(localStorage).filter(k=>k.startsWith("urj-")).forEach(k=>localStorage.removeItem(k))}catch(e){}
const cpa=new Audio(),CP={on:false,col:null,items:[],i:0,r:1,a:1,tok:0,nb:false};
/* Bismillāh before a surah: the recitation of 1:1 (same qari), played on cpa, then `then()`. Not before 1 (its āyah 1 IS the Bismillāh) or 9 (has none). */
const BQ={on:false,tok:0};
function bismNeeded(s){return s!==1&&s!==9}
function bismPlay(then){const us=cpUrls(1,1),t=++BQ.tok;BQ.on=true;let k=0;
  const fin=()=>{if(t!==BQ.tok)return;BQ.on=false;cpa.onended=null;cpa.onerror=null;try{fpUpdate()}catch(e){}then()};
  const next=()=>{if(t!==BQ.tok)return;if(k>=us.length){fin();return}const my=++k;cpa.onerror=()=>{if(my===k)next()};cpa.src=us[my-1];cpa.play().catch(()=>{if(my===k)next()})};
  cpa.onended=fin;try{fpUpdate()}catch(e){}next()}
function bismCancel(){if(!BQ.on)return;BQ.tok++;BQ.on=false;cpa.onended=null;cpa.onerror=null;try{cpa.pause()}catch(e){}try{setPlay(false);fpHeld=null;fpUpdate()}catch(e){}}
const ta=new Audio();let taStop=null;busyMedia(ta,"Loading translation audio…",()=>[$("trB")]);
function trAudioUrls(n,S=SUR,lg=LANG){const g=gid(S,n),s3=String(S).padStart(3,"0")+String(n).padStart(3,"0");
  return lg==="en"?[`api:https://api.alquran.cloud/v1/ayah/${g}/en.walk`,`https://cdn.islamic.network/quran/audio/192/en.walk/${g}.mp3`,`https://everyayah.com/data/English/Sahih_Intnl_Ibrahim_Walk_192kbps/${s3}.mp3`]
    :[`api:https://api.alquran.cloud/v1/ayah/${g}/ur.khan`,`https://cdn.islamic.network/quran/audio/64/ur.khan/${g}.mp3`,`https://everyayah.com/data/translations/urdu_shamshad_ali_khan_46kbps/${s3}.mp3`]}
function stopTr(){rdClear();ta.onended=null;ta.onerror=null;ta.pause();if(taStop){const f=taStop;taStop=null;f()}}
const TRT={ok:false,say:false};const trOn=()=>!ta.paused||TRT.say;   // say: the phone's voice is reading (ta stays paused then)
const trPlayed=()=>ta.currentTime>0||TRT.ok;   // did the translation actually play (recording or phone voice)?
/* the translation text on screen for āyah i (the muṣḥaf shows none: there the āyah itself stays marked) */
function trEl(i){const fe=$("fa"+i);return view==="full"?fe&&fe.querySelector("p.en"):view==="ayah"?$("en"):null}
/* owner, 2026-12-24: the text is always tinted while its translation plays; the word moves only if the voice reads the words on screen
   (the Urdu recording reads Jalandhry, so with Junagarhi on screen nothing moves) */
const trSame=i=>LANG!=="ur"||/Jalandhry/.test(trText(i)[1]);
let TR_SPEED=13;   /* letters a second of the phone's Urdu voice: a first guess, then measured */
function playTranslation(i,done){
  stopTr();TRT.ok=false;
  if(LANG==="ur"&&UR_AU==="tts"&&"speechSynthesis" in window&&ttsVoices("ur").length){const t=(trText(i)[0]||"").replace(/[()]/g," ");let off=false;   /* same length as the text on screen: the word positions must match */
    const end=()=>{if(off)return;off=true;taStop=null;TRT.say=false;rdClear();done&&done()};
    TRT.say=true;taStop=()=>{off=true;TRT.say=false;try{speechSynthesis.cancel()}catch(e){}};
    if(!t.trim()){end();return}
    /* read in short parts, so the word lines up again at each part. Many Urdu voices never report the word they are on (no boundary
       events): then the word is worked out from the time, the word lengths and the speed measured on the parts already read */
    const v=ttsVoice("ur"),parts=rdChunks(t,180),all=rdTokens({textContent:t},false);let n=0,told=false;
    const at=w=>{const el=trEl(i);if(el&&w)rdSet("rdw",el,w.s,w.e)};
    const say=()=>{if(off)return;if(n>=parts.length){end();return}
      const P=parts[n++],toks=all.filter(x=>x.s>=P.s&&x.e<=P.e),W=toks.reduce((a,x)=>a+rdW(x,false),0),u=new SpeechSynthesisUtterance(t.slice(P.s,P.e));let t0=0;
      const sec=()=>(performance.now()-t0)/1000,follow=()=>{if(off||told)return;at(rdAt(toks,false,sec()*TR_SPEED/W));RD.raf=requestAnimationFrame(follow)};
      u.lang=v?v.lang:"ur-PK";if(v)u.voice=v;u.rate=0.95;
      u.onstart=()=>{TRT.ok=true;t0=performance.now();follow()};
      u.onboundary=ev=>{if(off||ev.name&&ev.name!=="word"||!ev.charIndex)return;told=true;   /* some voices send one event at 0 and no more: that is no word report */
        at(toks.find(x=>x.e>P.s+ev.charIndex))};
      u.onend=()=>{if(off)return;cancelAnimationFrame(RD.raf);const k=t0?W/sec():0;if(W>=15&&k>4&&k<40)TR_SPEED=k;say()};
      u.onerror=end;speechSynthesis.speak(u)};
    rdBox(trEl(i));try{speechSynthesis.cancel()}catch(e){}say();return}
  if(LANG==="ur"&&UR_AU==="tts"){const m=document.getElementById("audioMsg");if(m)m.textContent="This phone has no Urdu voice, so the Urdu recording plays instead."}
  const us=trAudioUrls(i+1);let k=0;taStop=()=>{};
  const fin=()=>{taStop=null;ta.onended=null;ta.onerror=null;done&&done()};
  const next=async()=>{if(k>=us.length){const m=document.getElementById("audioMsg");if(m)m.textContent="Translation audio couldn't load.";return fin()}
    let u=us[k++];
    if(u.startsWith("api:")){try{const j=await (await fetch(u.slice(4))).json();u=j.data.audio||j.data.audioSecondary&&j.data.audioSecondary[0];if(!u)return next()}catch(e){return next()}}
    ta.src=u;ta.onerror=next;ta.onended=()=>{rdClear();fin()};ta.play().then(()=>{if(trSame(i))rdFollowMedia(ta,trEl(i),false,0.3,0.3);else{rdClear();rdBox(trEl(i))}}).catch(()=>next())};
  next();
}
const JUZN=[["Alif Lām Mīm","الٓمٓ"],["Sayaqūl","سَيَقُولُ"],["Tilka r-Rusul","تِلْكَ ٱلرُّسُلُ"],["Lan Tanālū","لَن تَنَالُوا۟"],["Wal-Muḥṣanāt","وَٱلْمُحْصَنَٰتُ"],["Lā Yuḥibbullāh","لَا يُحِبُّ ٱللَّهُ"],["Wa Idhā Samiʿū","وَإِذَا سَمِعُوا۟"],["Wa Law Annanā","وَلَوْ أَنَّنَا"],["Qālal-Malaʾ","قَالَ ٱلْمَلَأُ"],["Waʿlamū","وَٱعْلَمُوٓا۟"],["Yaʿtadhirūn","يَعْتَذِرُونَ"],["Wa Mā Min Dābbah","وَمَا مِن دَآبَّةٍ"],["Wa Mā Ubarriʾu","وَمَآ أُبَرِّئُ"],["Rubamā","رُبَمَا"],["Subḥānalladhī","سُبْحَٰنَ ٱلَّذِىٓ"],["Qāla Alam","قَالَ أَلَمْ"],["Iqtaraba","ٱقْتَرَبَ"],["Qad Aflaḥa","قَدْ أَفْلَحَ"],["Wa Qālalladhīna","وَقَالَ ٱلَّذِينَ"],["Amman Khalaqa","أَمَّنْ خَلَقَ"],["Utlu Mā Ūḥiya","ٱتْلُ مَآ أُوحِىَ"],["Wa Man Yaqnut","وَمَن يَقْنُتْ"],["Wa Mā Liya","وَمَا لِىَ"],["Fa Man Aẓlamu","فَمَنْ أَظْلَمُ"],["Ilayhi Yuraddu","إِلَيْهِ يُرَدُّ"],["Ḥā Mīm","حمٓ"],["Qāla Fa Mā Khaṭbukum","قَالَ فَمَا خَطْبُكُمْ"],["Qad Samiʿallāh","قَدْ سَمِعَ ٱللَّهُ"],["Tabārakalladhī","تَبَٰرَكَ ٱلَّذِى"],["ʿAmma","عَمَّ"]];
let HOME=(()=>{try{return JSON.parse(localStorage.getItem("home-mode"))||"surah"}catch(e){return "surah"}})();
let BMS=(()=>{try{return JSON.parse(localStorage.getItem("bookmarks"))||[]}catch(e){return []}})();
let COLS=(()=>{try{return JSON.parse(localStorage.getItem("collections"))||[]}catch(e){return []}})();
function saveBM(){try{localStorage.setItem("bookmarks",JSON.stringify(BMS))}catch(e){}}
