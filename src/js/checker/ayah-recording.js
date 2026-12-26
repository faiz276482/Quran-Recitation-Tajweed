/* Āyah by āyah: the 🎙 button (record, stop, wait for the checker first) */
async function startRec(){
  try{stream=await getMic()}
  catch(e){state("Microphone permission denied","Tap the icon left of the address → Permissions → Microphone → Allow, then reload.");return}
  au.pause();blind(true);$("res").style.display="none";chunks=[];
  const type=["audio/webm;codecs=opus","audio/mp4","audio/ogg"].find(t=>MediaRecorder.isTypeSupported(t))||"";
  mr=new MediaRecorder(stream,type?{mimeType:type,audioBitsPerSecond:128000}:{audioBitsPerSecond:128000});
  mr.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());lastBlob=new Blob(chunks,{type:mr.mimeType||"audio/webm"});
    $("mine").src=URL.createObjectURL(lastBlob);$("mine").style.display="block";send(lastBlob)};
  mr.start();live=true;ui();state("Listening…","Recite this āyah, then tap Stop. Nothing leaves your phone."+micWarn());
  RC.t0=performance.now();clearTimeout(window._tick);window._tick=setTimeout(()=>{if(live)state("Listening…","Almost 5 minutes: it stops by itself soon.")},270000);
  clearTimeout(window._lim);window._lim=setTimeout(()=>{if(live)stopRec()},300000);
}
function stopRec(){live=false;ui();clearTimeout(window._tick);clearTimeout(window._lim);try{mr&&mr.state!=="inactive"&&mr.stop()}catch(e){}}
let recWait=false;   /* tapped the mic while the checker is still loading: recording starts only once it is ready */
$("mic").addEventListener("click",async()=>{if(live)return stopRec();
  if(recWait){recWait=false;state("Cancelled","Tap the mic when you are ready.");return}
  if(canRec&&engineState!=="ready"){recWait=true;
    state("Preparing the checker…","Recording starts as soon as it is ready"+(engineState==="idle"?" — the first time this downloads it ("+chkMB()+")":"")+". Tap the mic again to cancel.");
    const poll=setInterval(()=>{if(recWait&&engineState!=="ready"&&$("engTxt")&&$("engTxt").textContent)state("Preparing the checker…",$("engTxt").textContent+" — recording starts when it is ready.")},600);
    try{await engineReady()}catch(e){clearInterval(poll);if(recWait){recWait=false;state(...engFail(e))}return}
    clearInterval(poll);if(!recWait)return;recWait=false}
  startRec()});
$("strict").checked=store.get("fatiha-strict")!==false;$("strict").addEventListener("change",()=>{store.set("fatiha-strict",$("strict").checked);if(lastBlob&&engineState==="ready")send(lastBlob)});
