/* blind mode */
const blind=v=>{$("blindT").checked=v;$("card").classList.toggle("blind",v);store.set("fatiha-blind",v)};
$("blindT").addEventListener("change",e=>{blind(e.target.checked);if(e.target.checked){const r=document.querySelector(".recite");if(r)setTimeout(()=>r.scrollIntoView({behavior:"smooth",block:"start"}),50)}});
$("card").addEventListener("click",e=>{if(!$("card").classList.contains("blind"))return;if(e.target.closest(".ar,.tr")){$("card").classList.remove("blind");setTimeout(()=>{if($("blindT").checked)$("card").classList.add("blind")},2500)}});

/* audio */
const au=$("au");busyMedia(au,"Loading the qari’s recitation…",()=>typeof view!=="undefined"&&view==="full"?[$("fullPlay"),fullIdx>=0&&$("fa"+fullIdx)&&$("fa"+fullIdx).querySelector("[data-fa=play]")]:[$("playB")]);
const setPlay=p=>$("playB").textContent=p?"❚❚ Pause":"▶ Listen";
$("rec").value=store.get("fatiha-rec")||"Alafasy_128kbps";if(!$("rec").value)$("rec").value="Alafasy_128kbps";
$("rec").addEventListener("change",()=>{store.set("fatiha-rec",$("rec").value);au.pause();au.removeAttribute("src");setPlay(false)});
const ALT={Husary_128kbps:"ar.husary",Husary_Muallim_128kbps:"ar.husarymujawwad",Alafasy_128kbps:"ar.alafasy",Abdul_Basit_Murattal_192kbps:"ar.abdulbasitmurattal","Abdurrahmaan_As-Sudais_192kbps":"ar.abdurrahmaansudais","Saood_ash-Shuraym_128kbps":"ar.saoodshuraym",Maher_AlMuaiqly_64kbps:"ar.mahermuaiqly",Hudhaify_128kbps:"ar.hudhaify",Muhammad_Ayyoub_128kbps:"ar.muhammadayyoub",Minshawy_Murattal_128kbps:"ar.minshawi",Minshawy_Mujawwad_192kbps:"ar.minshawimujawwad","Abu_Bakr_Ash-Shaatree_128kbps":"ar.shaatree"};
let srcs=[],si=0,tok=0;
function failSrc(k){if(k!==tok)return;si++;tryPlay()}
function tryPlay(){
  if(si>=srcs.length){$("audioMsg").textContent="Audio couldn't load. If you opened this inside the Claude app or a file viewer, open it in Chrome instead (see the yellow note at the top).";setPlay(false);return}
  const k=++tok;au.dataset.k=k;if(si===2)$("audioMsg").textContent=`This qari's recording couldn't load — playing al-ʿAfāsī instead.`;
  au.src=srcs[si];au.play().catch(err=>{if(err&&err.name==="NotAllowedError"){$("audioMsg").textContent="Playback was blocked by this viewer — open the file in Chrome."}else failSrc(k)});
}
$("playB").addEventListener("click",()=>{
  if(!ta.paused){stopTr();setPlay(false);return}   /* while the translation plays the button reads Pause and stops it */
  if(LMODE==="tr"){
    au.pause();setPlay(true);$("audioMsg").textContent="";
    playTranslation(cur,()=>{const ok=trPlayed();setPlay(false);if(ok){if($("loop").checked)$("playB").click();else nextAuto()}});return}
  if(BQ.on){bismCancel();return}
  if(!au.paused){au.pause();return}
  if(au.getAttribute("src")&&srcs[si]===au.getAttribute("src")&&au.currentTime>0&&!au.ended){au.play();return}
  if(cur===0&&LMODE!=="tr"&&bismNeeded(SUR)&&!$("loop").checked&&!BQ.skip){setPlay(true);$("audioMsg").textContent="";bismPlay(()=>{BQ.skip=true;$("playB").click();BQ.skip=false});return}
  const n=cur+1;
  srcs=[`https://everyayah.com/data/${$("rec").value}/${pad3(SUR)}${pad3(n)}.mp3`,
        `https://cdn.islamic.network/quran/audio/128/${ALT[$("rec").value]}/${globalAyah(n)}.mp3`,
        `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalAyah(n)}.mp3`];
  si=0;$("audioMsg").textContent="Loading recitation…";tryPlay();
});
au.addEventListener("playing",()=>{setPlay(true);if(si!==2)$("audioMsg").textContent="";if(typeof view!=="undefined"&&view==="full")return;
  /* the muṣḥaf follows the word on its own page (only with Focus on); never on the hidden āyah-by-āyah text */
  if(typeof view!=="undefined"&&view==="mus"){const m=fullIdx>=0&&musFocus()?$("ma"+fullIdx):null;if(m)rdFollowMedia(au,m,true,0.25,0.35,au.currentSrc||au.src);else rdClear();return}
  rdFollowMedia(au,$("ar"),true,0.25,0.35,au.currentSrc||au.src)});
au.addEventListener("play",()=>{if(CP.on)cpStop()});ta.addEventListener("play",()=>{if(CP.on)cpStop()});
au.addEventListener("pause",()=>setPlay(false));ta.addEventListener("playing",()=>setPlay(true));ta.addEventListener("ended",()=>setTimeout(()=>{if(au.paused&&ta.paused)setPlay(false)},0));
/* "keep playing to the end of the surah": after this āyah (and its translation, if chosen) go on to the next one */
function nextAuto(){if(!$("contPlay").checked||cur>=AY.length-1)return false;show(cur+1);$("card").scrollIntoView({behavior:"smooth",block:"start"});$("playB").click();return true}
au.addEventListener("ended",()=>{rdClear();if(typeof view!=="undefined"&&view!=="ayah")return;   /* full surah and muṣḥaf: playAyah goes on by itself */
  const done=()=>{if($("loop").checked){au.currentTime=0;au.play()}else if(!nextAuto())setPlay(false)};
  if(LMODE==="both"){setPlay(true);playTranslation(cur,done)}else done()});
au.addEventListener("error",()=>{if(au.getAttribute("src")&&srcs.length)failSrc(+au.dataset.k)});

/* recording -> server */
let mr=null,chunks=[],stream=null,lastBlob=null,live=false,result=null,lastPCM=null;
const canRec=!!(window.isSecureContext&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
$("micHint").textContent=canRec?"Recite one āyah per recording (up to 5 minutes). Checking runs on your phone.":"Recording needs Chrome on an https:// link.";
if(!canRec){$("mic").disabled=true;$("mic").style.opacity=.4}
function ui(){$("mic").classList.toggle("live",live);$("mic").textContent=live?"■":"🎙";$("mic").setAttribute("aria-label",live?"Stop recording":"Start recording")}
const state=(t,h)=>{$("micState").textContent=t;if(h!=null)$("micHint").textContent=h;jovText(t,h)};
