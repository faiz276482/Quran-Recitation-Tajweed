/* blind mode */
const blind=v=>{$("blindT").checked=v;$("card").classList.toggle("blind",v);store.set("fatiha-blind",v);rdUpd()};
$("blindT").addEventListener("change",e=>{blind(e.target.checked);if(e.target.checked){const r=document.querySelector(".recite");if(r)setTimeout(()=>r.scrollIntoView({behavior:"smooth",block:"start"}),50)}});
$("card").addEventListener("click",e=>{if(!$("card").classList.contains("blind"))return;if(e.target.closest(".ar,.tr")){$("card").classList.remove("blind");setTimeout(()=>{if($("blindT").checked)$("card").classList.add("blind")},2500)}});

/* audio */
const au=$("au");busyMedia(au,"Loading the qari’s recitation…",()=>typeof view!=="undefined"&&view==="full"?[$("fullPlay"),fullIdx>=0&&$("fa"+fullIdx)&&$("fa"+fullIdx).querySelector("[data-fa=play]")]:[$("playB")]);
const setPlay=p=>$("playB").textContent=p?"❚❚ Pause":"▶ Listen";
$("rec").value=store.get("fatiha-rec")||"Alafasy_128kbps";if(!$("rec").value)$("rec").value="Alafasy_128kbps";
$("rec").addEventListener("change",()=>{store.set("fatiha-rec",$("rec").value);au.pause();au.removeAttribute("src");setPlay(false)});
const ALT={Husary_128kbps:"ar.husary",Husary_Muallim_128kbps:"ar.husarymujawwad",Alafasy_128kbps:"ar.alafasy",Abdul_Basit_Murattal_192kbps:"ar.abdulbasitmurattal","Abdurrahmaan_As-Sudais_192kbps":"ar.abdurrahmaansudais","Saood_ash-Shuraym_128kbps":"ar.saoodshuraym",Maher_AlMuaiqly_64kbps:"ar.mahermuaiqly",Hudhaify_128kbps:"ar.hudhaify",Muhammad_Ayyoub_128kbps:"ar.muhammadayyoub",Minshawy_Murattal_128kbps:"ar.minshawi",Minshawy_Mujawwad_192kbps:"ar.minshawimujawwad","Abu_Bakr_Ash-Shaatree_128kbps":"ar.shaatree"};
/* the āyah on the card: the qari, then (Listen plays: both) the translation, then repeat / the next āyah / stop */
let ayUrl="";   /* the address ▶ Listen last played: tapping it again after a pause carries on there */
function ayPlay(){const M=$("audioMsg");ldSay(M,"Loading recitation…");
  playClip(au,cpUrls(SUR,cur+1),{load:(u,k)=>{ayUrl=u;if(k===2)M.textContent=AUD_OTHER},started:(u,k)=>{if(k!==2)M.textContent="";if(LMODE==="both")audAhead([[SUR,cur+1]],"tr");if($("contPlay").checked)audAhead([[SUR,cur+2],[SUR,cur+3]])},
    fail:e=>{M.textContent=audFail(e);setPlay(false)},
    done:()=>{rdClear();const then=()=>{if($("loop").checked){au.currentTime=0;au.play().catch(()=>{})}else if(!nextAuto())setPlay(false)};
      if(LMODE==="both"){setPlay(true);playTranslation(cur,then)}else then();return true}})}
$("playB").addEventListener("click",()=>{
  if(TRT.held||fpHeld==="ta"){$("fpPause").click();return}   /* translation paused in the player: carry on */
  if(trOn()){stopTr();setPlay(false);return}   /* while the translation plays the button reads Pause and stops it */
  if(LMODE==="tr"){
    au.pause();setPlay(true);$("audioMsg").textContent="";
    playTranslation(cur,()=>{const ok=trPlayed();setPlay(false);if(ok){if($("loop").checked)$("playB").click();else nextAuto()}});return}
  if(BQ.on){bismCancel();return}
  if(!au.paused){au.pause();return}
  if(au.getAttribute("src")&&au.srcOf&&au.srcOf.u===ayUrl&&au.srcOf.src===au.getAttribute("src")&&au.currentTime>0&&!au.ended){au.play().catch(()=>{});return}
  if(cur===0&&LMODE!=="tr"&&bismNeeded(SUR)&&!$("loop").checked&&!BQ.skip){setPlay(true);$("audioMsg").textContent="";bismPlay(()=>{BQ.skip=true;$("playB").click();BQ.skip=false});return}
  ayPlay();
});
au.addEventListener("playing",()=>{setPlay(true);if(typeof view!=="undefined"&&view==="full")return;
  /* the muṣḥaf follows the word on its own page (only with Focus on); never on the hidden āyah-by-āyah text */
  if(typeof view!=="undefined"&&view==="mus"){const m=fullIdx>=0&&musFocus()?$("ma"+fullIdx):null;if(m)rdFollowMedia(au,m,true,0.25,0.35,au.currentSrc||au.src);else rdClear();return}
  rdFollowMedia(au,$("ar"),true,0.25,0.35,au.currentSrc||au.src)});
au.addEventListener("play",()=>{if(CP.on)cpStop()});ta.addEventListener("play",()=>{if(CP.on)cpStop()});
au.addEventListener("pause",()=>setPlay(false));ta.addEventListener("playing",()=>setPlay(true));ta.addEventListener("ended",()=>setTimeout(()=>{if(au.paused&&ta.paused)setPlay(false)},0));
/* "keep playing to the end of the surah": after this āyah (and its translation, if chosen) go on to the next one */
function nextAuto(){if(!$("contPlay").checked||cur>=AY.length-1)return false;show(cur+1);$("card").scrollIntoView({behavior:"smooth",block:"start"});$("playB").click();return true}

/* recording -> server */
let mr=null,chunks=[],stream=null,lastBlob=null,live=false,result=null,lastPCM=null;
const canRec=!!(window.isSecureContext&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
$("micHint").textContent=canRec?"Recite one āyah per recording (up to 5 minutes). Checking runs on your phone.":"Recording needs Chrome on an https:// link.";
if(!canRec){$("mic").disabled=true;$("mic").style.opacity=.4}
function ui(){$("mic").classList.toggle("live",live);$("mic").textContent=live?"■":"🎙";$("mic").setAttribute("aria-label",live?"Stop recording":"Start recording")}
const state=(t,h)=>{ldSay($("micState"),t);if(h!=null)$("micHint").textContent=h;jovText(t,h)};
