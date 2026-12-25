/* what “Listen” plays: the qari only, the translation only, or the qari and then the translation */
let LMODE=(()=>{const v=store.get("lmode");return v==="tr"||v==="both"||v==="qari"?v:(store.get("trAfter")?"both":"qari")})();
function setLmode(v){LMODE=v;store.set("lmode",v);["lmode","fullLmode"].forEach(id=>{const e=document.getElementById(id);if(e)e.value=v})}
let LANG=store.get("lang")||"en";
/* Urdu = Maulana Muhammad Junagarhi (TR.ur, Tanzil text via fawazahmed0/quran-api, built in; owner's choice 2026-12-21: the
   translation the Ahl-e-Hadith use). It replaced the live Jalandhry (alquran.cloud) + offline Maududi pair; the old urj-* caches are cleared. */
/* Settings → Urdu translation (ur-tr): "jg" Junagarhi (default) or "jl" Fateh Muhammad Jalandhry, the wording the Urdu recording reads;
   Jalandhry comes per sūrah from /data/ur-jalandhry/N.json (scripts/make_ur_jalandhry.py), Junagarhi shows until it has loaded.
   Settings → Urdu translation audio (ur-au): "rec" Shamshad Ali Khan's recording (default) or "tts" the phone's Urdu voice reading the
   Urdu text on screen. Test: t114. */
/* a text setting changed: draw the āyah and the open view again */
function rdRedraw(){show(cur);if(view==="full")renderFull();else if(view==="mus")renderMus()}
let UR_TR=store.get("ur-tr")==="jl"?"jl":"jg",UR_AU=store.get("ur-au")==="tts"?"tts":"rec";const URJL={};
function trText(i){if(LANG==="en")return [TR.en[SUR]?TR.en[SUR][i]:AY[i].en,"Saheeh International"];
  if(UR_TR==="jl"){if(URJL[SUR])return [URJL[SUR][i]||"","Fateh Muhammad Jalandhry"];loadJL(SUR)}
  return [TR.ur[SUR]?TR.ur[SUR][i]:"","Muhammad Junagarhi"]}
/* Jalandhry's text of sūrah n, fetched once (null when it can't be loaded; then it is tried again next time) */
function jlGet(n){return URJL["p"+n]||(URJL["p"+n]=fetch(`/data/ur-jalandhry/${n}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(a=>URJL[n]=a).catch(()=>{delete URJL["p"+n];return null}))}
function loadJL(n){if(!URJL["p"+n])jlGet(n).then(a=>{if(a&&SUR===n&&LANG==="ur"&&UR_TR==="jl")rdRedraw()})}
function setUrTr(v){UR_TR=v==="jl"?"jl":"jg";store.set("ur-tr",UR_TR);stopTr();rdRedraw()}
function setUrAu(v){UR_AU=v==="tts"?"tts":"rec";store.set("ur-au",UR_AU);stopTr()}
try{Object.keys(localStorage).filter(k=>k.startsWith("urj-")).forEach(k=>localStorage.removeItem(k))}catch(e){}
const cpa=new Audio(),CP={on:false,col:null,items:[],i:0,r:1,a:1,tok:0,nb:false};busyMedia(cpa,"Loading the recitation…",()=>BQ.on?[$("playB"),$("fullPlay")]:[]);
/* Bismillāh before a surah: the recitation of 1:1 (same qari), played on cpa, then `then()`. Not before 1 (its āyah 1 IS the Bismillāh) or 9 (has none). */
const BQ={on:false,tok:0};
function bismNeeded(s){return s!==1&&s!==9}
function bismPlay(then){const t=++BQ.tok;BQ.on=true;
  const fin=()=>{if(t!==BQ.tok)return;BQ.on=false;try{fpUpdate()}catch(e){}then()};
  playClip(cpa,cpUrls(1,1),{done:fin,fail:fin});try{fpUpdate()}catch(e){}}
function bismCancel(){if(!BQ.on)return;BQ.tok++;BQ.on=false;cpa.onended=null;cpa.onerror=null;try{cpa.pause()}catch(e){}try{setPlay(false);fpHeld=null;fpUpdate()}catch(e){}}
const ta=new Audio();let taStop=null;busyMedia(ta,"Loading translation audio…",()=>[$("trB")]);
function trAudioUrls(n,S=SUR,lg=LANG){const g=gid(S,n),s3=String(S).padStart(3,"0")+String(n).padStart(3,"0");
  return lg==="en"?[`api:https://api.alquran.cloud/v1/ayah/${g}/en.walk`,`https://cdn.islamic.network/quran/audio/192/en.walk/${g}.mp3`,`https://everyayah.com/data/English/Sahih_Intnl_Ibrahim_Walk_192kbps/${s3}.mp3`]
    :[`api:https://api.alquran.cloud/v1/ayah/${g}/ur.khan`,`https://cdn.islamic.network/quran/audio/64/ur.khan/${g}.mp3`,`https://everyayah.com/data/translations/urdu_shamshad_ali_khan_46kbps/${s3}.mp3`]}
function stopTr(){rdClear();ta.onended=null;ta.onerror=null;ta.pause();try{if(fpHeld==="ta")fpHeld=null}catch(e){}if(taStop){const f=taStop;taStop=null;f()}}
const TRT={ok:false,say:false,held:false,ctl:null};const trOn=()=>!ta.paused||TRT.say;   // say: the phone's voice is reading (ta stays paused then); held: paused in the player; ctl: its stop / hold / go (urSpeak)
const trPlayed=()=>ta.currentTime>0||TRT.ok;   // did the translation actually play (recording or phone voice)?
/* the translation text on screen for āyah i (the muṣḥaf shows none: there the āyah itself stays marked) */
function trEl(i){const fe=$("fa"+i);return view==="full"?fe&&fe.querySelector("p.en"):view==="ayah"?$("en"):null}
/* owner, 2026-12-24: the text is always tinted while its translation plays; the word moves only if the voice reads the words on screen
   (the Urdu recording reads Jalandhry, so with Junagarhi on screen nothing moves) */
const trSame=i=>LANG!=="ur"||/Jalandhry/.test(trText(i)[1]);
function playTranslation(i,done){
  stopTr();TRT.ok=false;if(CP.on)cpStop();const el=()=>trEl(i),fin=()=>{const spoke=TRT.say&&TRT.ok;taStop=null;TRT.say=TRT.held=false;setTimeout(fpUpdate,0);if(spoke&&slpDue(null)){slpStop();return}done&&done()},msg=t=>{const m=$("audioMsg");if(m)m.textContent=t};
  if(urVoice()){TRT.say=true;const c=TRT.ctl=urSpeak(trText(i)[0]||"",el,fin,()=>{TRT.ok=true},()=>fpRate);c.ontimeupdate=fpSeekUpdate;taStop=()=>{TRT.say=TRT.held=false;c();setTimeout(fpUpdate,0)};fpUpdate();kaOn();return}
  if(LANG==="ur"&&UR_AU==="tts")msg("This phone has no Urdu voice, so the Urdu recording plays instead.");
  taStop=playUrls(ta,trAudioUrls(i+1),{el,same:trSame(i),done:fin,fail:e=>{msg(audFail(e));if(view!=="ayah")audNote(audFail(e))}})}
const JUZN=[["Alif Lām Mīm","الٓمٓ"],["Sayaqūl","سَيَقُولُ"],["Tilka r-Rusul","تِلْكَ ٱلرُّسُلُ"],["Lan Tanālū","لَن تَنَالُوا۟"],["Wal-Muḥṣanāt","وَٱلْمُحْصَنَٰتُ"],["Lā Yuḥibbullāh","لَا يُحِبُّ ٱللَّهُ"],["Wa Idhā Samiʿū","وَإِذَا سَمِعُوا۟"],["Wa Law Annanā","وَلَوْ أَنَّنَا"],["Qālal-Malaʾ","قَالَ ٱلْمَلَأُ"],["Waʿlamū","وَٱعْلَمُوٓا۟"],["Yaʿtadhirūn","يَعْتَذِرُونَ"],["Wa Mā Min Dābbah","وَمَا مِن دَآبَّةٍ"],["Wa Mā Ubarriʾu","وَمَآ أُبَرِّئُ"],["Rubamā","رُبَمَا"],["Subḥānalladhī","سُبْحَٰنَ ٱلَّذِىٓ"],["Qāla Alam","قَالَ أَلَمْ"],["Iqtaraba","ٱقْتَرَبَ"],["Qad Aflaḥa","قَدْ أَفْلَحَ"],["Wa Qālalladhīna","وَقَالَ ٱلَّذِينَ"],["Amman Khalaqa","أَمَّنْ خَلَقَ"],["Utlu Mā Ūḥiya","ٱتْلُ مَآ أُوحِىَ"],["Wa Man Yaqnut","وَمَن يَقْنُتْ"],["Wa Mā Liya","وَمَا لِىَ"],["Fa Man Aẓlamu","فَمَنْ أَظْلَمُ"],["Ilayhi Yuraddu","إِلَيْهِ يُرَدُّ"],["Ḥā Mīm","حمٓ"],["Qāla Fa Mā Khaṭbukum","قَالَ فَمَا خَطْبُكُمْ"],["Qad Samiʿallāh","قَدْ سَمِعَ ٱللَّهُ"],["Tabārakalladhī","تَبَٰرَكَ ٱلَّذِى"],["ʿAmma","عَمَّ"]];
let HOME=store.get("home-mode")||"surah";
let BMS=store.get("bookmarks")||[];
let COLS=store.get("collections")||[];
function saveBM(){store.set("bookmarks",BMS)}
