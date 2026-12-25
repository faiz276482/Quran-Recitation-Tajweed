/* floating pause / resume / stop */
let fpHeld=null;
/* keep the playing āyah clear of the player: scroll-padding-bottom = the player height */
function fpPad(){const f=$("floatP");document.documentElement.style.setProperty("--fpH",f.classList.contains("hide")?"0px":(f.offsetHeight+86)+"px")}
function fpUpdate(){const playing=!au.paused||!ta.paused||!cpa.paused||TRT.say&&!TRT.held,show=playing||TRT.say||fpHeld||fullOn||CP.on||BQ.on;
  $("floatP").classList.toggle("hide",!show);if(!show){fpPad();return}
  const pb=$("fpPause"),st=playing?"Pause":"Resume";if(pb.title!==st){pb.title=st;pb.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${playing?"M7 5h3.6v14H7zM13.4 5H17v14h-3.6z":"M8 5v14l11-7z"}" fill="currentColor"/></svg><span class="vh">${st}</span>`}
  const i=(fullOn||view==="full")&&fullIdx>=0?fullIdx:cur;$("fpLbl").textContent=BQ.on?"Bismillāh":CP.on?cpLabel():(trOn()||fpHeld==="ta"?"Translation · ":"")+"Āyah "+((i>=0?i:0)+1);fpSeekUpdate();fpPad()}
au.addEventListener("play",()=>{fpHeld=null});ta.addEventListener("play",()=>{fpHeld=null});
["play","playing","pause","ended"].forEach(ev=>{au.addEventListener(ev,()=>setTimeout(fpUpdate,0));ta.addEventListener(ev,()=>setTimeout(fpUpdate,0));cpa.addEventListener(ev,()=>setTimeout(fpUpdate,0))});
/* speed: 0.5×–2×, kept for next time; setting src resets playbackRate to defaultPlaybackRate, so both are set */
const FP_RATES=[0.5,0.75,1,1.25,1.5,2];let fpRate=+store.get("play-rate")||1;if(!FP_RATES.includes(fpRate))fpRate=1;
function fpApplyRate(){[au,ta,cpa].forEach(m=>{try{m.defaultPlaybackRate=fpRate;if(m.playbackRate!==fpRate)m.playbackRate=fpRate;m.preservesPitch=true}catch(e){}});
  document.querySelectorAll("#fpSpd button").forEach(b=>b.classList.toggle("on",+b.dataset.r===fpRate));$("fpSpdB").textContent=fpRate+"×"}
$("fpSpd").addEventListener("click",e=>{const b=e.target.closest("button[data-r]");if(!b)return;fpRate=+b.dataset.r;store.set("play-rate",fpRate);fpApplyRate();fpSpdOpen(false);if(TRT.say&&!TRT.held){TRT.ctl.hold();TRT.ctl.go()}});   // the phone’s voice takes a new speed only when it starts again
function fpSpdOpen(o){$("fpSpd").classList.toggle("hide",!o);$("fpSpdB").setAttribute("aria-expanded",String(o));fpPad()}
$("fpSpdB").addEventListener("click",()=>fpSpdOpen($("fpSpd").classList.contains("hide")));fpSpdOpen(false);
[au,ta,cpa].forEach(m=>["loadstart","play"].forEach(ev=>m.addEventListener(ev,fpApplyRate)));fpApplyRate();
/* seeker: drag to jump, or ±5 s, in whichever clip is current (the qari, the translation, or the phone’s Urdu voice: urSpeak’s result acts like an <audio>) */
let fpDrag=false;const fpMedia=()=>CP.on||BQ.on?cpa:TRT.say?TRT.ctl:(!ta.paused||fpHeld==="ta")?ta:au,fpFmt=t=>{t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
function fpSeekUpdate(){const m=fpMedia(),d=m.duration,ok=isFinite(d)&&d>0;$("fpSeek").classList.toggle("off",!ok);if(!ok)return;
  $("fpD").textContent=fpFmt(d);if(fpDrag)return;$("fpT").textContent=fpFmt(m.currentTime);$("fpRange").value=String(Math.round(m.currentTime/d*1000));fpFill()}
function fpFill(){$("fpRange").style.setProperty("--p",($("fpRange").value/10)+"%")}
["timeupdate","durationchange","loadedmetadata","seeked"].forEach(ev=>{au.addEventListener(ev,fpSeekUpdate);ta.addEventListener(ev,fpSeekUpdate);cpa.addEventListener(ev,fpSeekUpdate)});
$("fpRange").addEventListener("input",()=>{fpDrag=true;fpFill();const m=fpMedia();$("fpT").textContent=fpFmt($("fpRange").value/1000*m.duration)});
$("fpRange").addEventListener("change",()=>{const m=fpMedia();if(isFinite(m.duration))m.currentTime=$("fpRange").value/1000*m.duration;fpDrag=false;fpSeekUpdate()});
const fpJump=d=>{const m=fpMedia();if(!isFinite(m.duration))return;m.currentTime=Math.min(m.duration-0.05,Math.max(0,m.currentTime+d))};
$("fpBack").addEventListener("click",()=>fpJump(-5));$("fpFwd").addEventListener("click",()=>fpJump(5));
$("fpPause").addEventListener("click",()=>{
  if(CP.on||BQ.on){if(!cpa.paused){cpa.pause();fpHeld="cp"}else{fpHeld=null;cpa.play().catch(()=>{})}fpUpdate();return}
  if(TRT.say){TRT.held=!TRT.held;if(TRT.held)TRT.ctl.hold();else TRT.ctl.go();setPlay(!TRT.held);fpUpdate();return}   // the phone’s voice
  if(!ta.paused){ta.pause();fpHeld="ta";setPlay(false)}else if(!au.paused){au.pause();fpHeld="au"}
  else if(fpHeld==="ta"){fpHeld=null;ta.play().catch(()=>{})}else if(fpHeld==="au"){fpHeld=null;au.play().catch(()=>{})}
  else if(fullOn&&fullIdx>=0){playAyah(fullIdx,true)}
  fpUpdate()});
$("fpStop").addEventListener("click",()=>{fpHeld=null;bismCancel();if(CP.on)cpStop();else if(fullOn)stopFull();else{auStop();try{stopTr()}catch(e){}setPlay(false);$("trB").textContent="▶ Translation"}fpUpdate()});$("fullTr").addEventListener("change",renderFull);
$("fullPlay").addEventListener("click",()=>{if(fullOn)return stopFull();fullOn=true;$("fullPlay").textContent="■ Stop";playAyah(Math.min(AY.length,Math.max(1,parseInt($("fullFrom").value,10)||1))-1,true,true)});
$("contPlay").checked=!!store.get("contPlay");$("fullCont").checked=$("contPlay").checked;
[$("contPlay"),$("fullCont")].forEach(c=>c.addEventListener("change",()=>{store.set("contPlay",c.checked);$("contPlay").checked=$("fullCont").checked=c.checked}));
$("fullList").addEventListener("click",e=>{const sb=e.target.closest("[data-sec]");if(sb){fullGo(+sb.dataset.sec);return}const b=e.target.closest("[data-fa]");if(!b)return;const i=+b.dataset.i;
  if(b.dataset.fa==="set"){qSettings($("fa"+i));return}
  if(b.dataset.fa==="share"){shareAyah(i);return}
  if(b.dataset.fa==="col"){colAyahSheet(SUR,i+1);return}
  if(b.dataset.fa==="bm"){if(getNote(SUR,i+1)&&!sureTap(b,"Tap again — removes the note too")){b.classList.add("warn");return}toggleBM(SUR,i+1);renderFull();return}
  if(b.dataset.fa==="note"){fullNote(i);return}
  if(b.dataset.fa==="play"){const c=$("fullCont").checked;fullOn=c;$("fullPlay").textContent=c?"■ Stop":"▶ Play whole surah";$("fullFrom").value=i+1;playAyah(i,c,true)}
  if(b.dataset.fa==="go"||b.dataset.fa==="hzfrom"){if(HZ.rec)return;if(!HZ.on)hzEnter();HZ.next=i;delete (HZ.res||{})[i];HZ.st[i]=[];const f=$("hzFrom");if(f)f.value=i+1;renderFull();hzState("Ready — start from āyah "+(i+1));$("hzBar").scrollIntoView({behavior:"smooth",block:"start"});return}
  if(b.dataset.fa==="one"){if(HZ.on)hzExit();setView("ayah");blind(false);show(i);$("card").scrollIntoView({behavior:"smooth",block:"start"})}});
addEventListener("hashchange",()=>{if(HZ.on)hzExit();if(view==="full"&&$("surahView")&&!$("surahView").classList.contains("hide"))setView("full");else stopFull()});
setView(view);



