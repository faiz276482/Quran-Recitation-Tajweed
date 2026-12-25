/* ⏰ Set alarm (owner, 2026-12-26). A web app cannot set an alarm itself: Chrome opens only screens marked BROWSABLE, and the clock's alarm screen is not one. So the app writes the sentence and Gemini / Siri sets it.
   al on a task = until when the alarm it was copied for can ring: a day, "r" = a repeating one, "" = none (the app cannot see alarms, it only reminds: dpCalTell) */
function dpHasAl(al){return al==="r"||!!al&&al>=dpToday()}
/* when it rings, on the PHONE's clock (alarms know no other), minus the task's own “min before” */
function dpAlAt(X,t,ds){const T=dpTimes(X,ds);return new Date(T.abs(dpBase(T,t)-(t.a&&t.r2>0?t.r2:0)))}
/* the sentence. at = Date on the phone's clock, w = weekdays of a repeating alarm (null = this one time), now = Date */
function dpAlSay(n,at,w,now){const h=at.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"}).replace(/\s/g," "),k=(dpDayNo(at)-dpDayNo(now));
  const W=w&&w.slice().sort(),on=!W?k===0?"":k===1?" tomorrow":" on "+at.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}):W.length===7?" every day":W.join()==="1,2,3,4,5"?" every weekday":" every "+W.map(d=>DP_WD[d]).join(", ").replace(/, ([^,]*)$/," and $1");
  return `Set an alarm for ${h}${on} called ${n.replace(/\s+/g," ")}`}
function dpDayNo(d){return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
function dpAlarm(t,ds){if(ds<dpToday())ds=dpNext(t);const at=dpAlAt(dpGet(),t,ds),sh=dpDayNo(at)-dpDayNo(dpD(ds)),wk=t.r==="week"?t.w.map(d=>(d+sh+7)%7):null;let rep=!!wk;
  const el=csOpen("Set alarm",`<p style="margin:0 0 10px"><b>${escH(t.n)}</b></p>
   <label class="csr"><span>Rings at</span><input type="time" id="alT" value="${dpHM(at.getHours()*60+at.getMinutes())}"></label>
   ${wk?`<div class="dp2" id="alR"><button type="button" data-v="1">${dpRep(t).replace(/^./,c=>c.toUpperCase())}</button><button type="button" data-v="">Only ${escH(dpSay(khDate(at),{weekday:"short",day:"numeric",month:"short"}))}</button></div>`:""}
   <p class="dpal" id="alS"></p><p class="small khbad" id="alM" role="alert"></p>
   <button type="button" class="play khline" id="alC">📋 Copy this</button>
   <ol class="small"><li>Android: open Gemini, paste, send. iPhone: say it to Siri.</li><li>Then look in your clock app that the alarm is there.</li></ol>
   <p class="small">This app cannot set an alarm by itself. You can also type the time and the name into your clock app.${t.a?"":" An alarm keeps one clock time, but the prayer moves through the year: for a repeating alarm, set it again every week or so."}</p>`);el.classList.add("dpsh");
  const draw=()=>{const m=mfHM($("alT").value);if(m!=null)at.setHours(Math.floor(m/60),m%60,0,0);$("alS").textContent=dpAlSay(t.n,at,rep?wk:null,new Date());$("alM").textContent=!rep&&at<=Date.now()?"This time has already passed.":"";$("alC").disabled=!!$("alM").textContent;pressed(el.querySelectorAll("#alR button"),b=>!!b.dataset.v===rep)};
  $("alT").addEventListener("change",draw);el.querySelectorAll("#alR button").forEach(b=>b.onclick=()=>{rep=!!b.dataset.v;draw()});
  $("alC").onclick=async()=>{try{await navigator.clipboard.writeText($("alS").textContent)}catch(e){audNote("Could not copy. Hold the text above to copy it.");return}
    const X=dpGet(),q=X.t.find(q=>q.i===t.i);if(q){q.al=rep?"r":ds;dpSave(X)}audNote("✓ Copied. Now paste it into Gemini, or say it to Siri.")};draw()}
