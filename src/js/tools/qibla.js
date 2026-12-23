/* Qibla: great-circle direction from your location to the Kaʿbah, shown on a live compass */
const KAABA=[21.422487,39.826206];
const QB={on:false,h:null,sm:null,brg:null,last:0,got:false,al:false,ev:null,tmo:0};
function qRad(d){return d*Math.PI/180}
function qBearing(la,lo){const f1=qRad(la),f2=qRad(KAABA[0]),dl=qRad(KAABA[1]-lo);
  return (Math.atan2(Math.sin(dl)*Math.cos(f2),Math.cos(f1)*Math.sin(f2)-Math.sin(f1)*Math.cos(f2)*Math.cos(dl))*180/Math.PI+360)%360}
function qDist(la,lo){const R=6371,a=Math.sin(qRad(KAABA[0]-la)/2)**2+Math.cos(qRad(la))*Math.cos(qRad(KAABA[0]))*Math.sin(qRad(KAABA[1]-lo)/2)**2;return 2*R*Math.asin(Math.sqrt(a))}
const QDIRS=["N","NE","E","SE","S","SW","W","NW"];
function qDialSVG(){let t="";for(let d=0;d<360;d+=10){const L=d%90===0?14:d%30===0?9:5,r1=118,r2=r1-L,a=qRad(d);
    t+=`<line x1="${130+r1*Math.sin(a)}" y1="${130-r1*Math.cos(a)}" x2="${130+r2*Math.sin(a)}" y2="${130-r2*Math.cos(a)}" stroke="currentColor" stroke-width="${d%90===0?3:1.5}" opacity="${d%30===0?.9:.5}"/>`}
  QDIRS.forEach((n,k)=>{const a=qRad(k*45),r=k%2?86:92;t+=`<text x="${130+r*Math.sin(a)}" y="${130-r*Math.cos(a)+5}" text-anchor="middle" font-size="${k%2?11:16}" font-weight="700" fill="${n==="N"?"#d9534f":"currentColor"}">${n}</text>`});
  return `<svg viewBox="0 0 260 260" class="qsvg"><circle cx="130" cy="130" r="124" fill="none" stroke="currentColor" stroke-width="2" opacity=".35"/>${t}<g id="qK"><line x1="130" y1="130" x2="130" y2="40" stroke="var(--acc)" stroke-width="4" stroke-linecap="round"/><text x="130" y="34" text-anchor="middle" font-size="24">🕋</text></g><circle cx="130" cy="130" r="6" fill="var(--acc)"/></svg>`}
function renderQibla(){const v=$("qiblaView");if(!v.dataset.built){v.dataset.built=1;
  v.innerHTML=`<a class="back" href="#home">← Home</a><h1 style="margin:8px 0 2px">Qibla</h1><p class="small" style="margin:0 0 10px">Direction of the Kaʿbah from where you are.</p>
  <div class="qwrap"><div class="qptr" aria-hidden="true">▲</div><div class="qdial" id="qDial">${qDialSVG()}</div></div>
  <p class="qbig" id="qMsg" aria-live="polite">Tap “Find Qibla” to start.</p><p class="small qinfo" id="qInfo"></p>
  <div class="row2" style="justify-content:center;flex-wrap:wrap"><button class="play" id="qStart" style="min-width:0">🧭 Find Qibla</button><button id="qLoc">📍 Update my location</button></div>
  <details class="small" style="margin-top:14px"><summary><b>How to use &amp; accuracy</b></summary><ul>
   <li>Hold the phone flat, screen up, top pointing away from you. Turn until the 🕋 sits under the ▲ — it turns green.</li>
   <li>Phone compasses can be off by 5–15°, especially near metal, magnets, cars or electrical wiring. If the dial jumps around, move the phone in a figure-8 a few times to calibrate it.</li>
   <li>Check against a mosque nearby when you can. The scholars explain that someone far from the Kaʿbah must face its direction as best they can, so a small error after doing your best does not harm the prayer.</li>
   <li>The direction is the shortest path over the globe (great circle) to the Kaʿbah, at ${KAABA[0]}° N, ${KAABA[1]}° E. Your location stays on your phone.</li></ul></details>`;
  $("qStart").onclick=()=>qStart(false);$("qLoc").onclick=()=>qLocate(true)}
  const L=store.get("qibla-loc");if(L)qSetLoc(L[0],L[1],L[2]);else $("qInfo").textContent="";
  if(QB.on)qStart(true)}
function qSetLoc(la,lo,t){QB.brg=qBearing(la,lo);$("qK").setAttribute("transform",`rotate(${QB.brg} 130 130)`);
  $("qInfo").innerHTML=`Qibla is <b>${Math.round(QB.brg)}°</b> from North (${QDIRS[Math.round(QB.brg/45)%8]}) · ${Math.round(qDist(la,lo)).toLocaleString()} km to Makkah${t?` · location from ${new Date(t).toLocaleDateString()}`:""}`;qDraw()}
function qLocate(force){return new Promise(res=>{if(!navigator.geolocation){$("qMsg").textContent="This browser can’t give your location.";return res(false)}
  $("qMsg").textContent="Finding your location…";const done=busyStart("Finding your location…");
  navigator.geolocation.getCurrentPosition(p=>{done();const la=p.coords.latitude,lo=p.coords.longitude;store.set("qibla-loc",[la,lo,Date.now()]);qSetLoc(la,lo);if(!QB.got)$("qMsg").textContent="Location found.";res(true)},
    e=>{done();$("qMsg").textContent=e.code===1?"Location permission was denied — allow location for this site in your browser settings, then tap 📍 again.":"Couldn’t get your location — check that location is on, then tap 📍 again.";res(false)},
    {enableHighAccuracy:false,timeout:20000,maximumAge:force?0:6*3600e3})})}
function qOnOri(e){let h=null;
  if(typeof e.webkitCompassHeading==="number"&&!isNaN(e.webkitCompassHeading))h=e.webkitCompassHeading;
  else if((e.absolute||e.type==="deviceorientationabsolute")&&e.alpha!=null)h=(360-e.alpha)%360;
  if(h==null)return;const so=(screen.orientation&&screen.orientation.angle)||window.orientation||0;h=(h+so+360)%360;
  QB.got=true;QB.h=h;if(QB.sm==null)QB.sm=h;else{let d=((h-QB.sm+540)%360)-180;QB.sm=(QB.sm+d*0.25+360)%360}
  const n=performance.now();if(n-QB.last>40){QB.last=n;qDraw()}}
function qDraw(){if(QB.sm==null||QB.brg==null)return;$("qDial").style.transform=`rotate(${-QB.sm}deg)`;
  const d=((QB.brg-QB.sm+540)%360)-180,ok=Math.abs(d)<=5;$("qiblaView").classList.toggle("qok",ok);
  $("qMsg").textContent=ok?"✓ You are facing the Qibla":`Turn ${d>0?"right ↻":"left ↺"} ${Math.round(Math.abs(d))}°`;
  if(ok&&!QB.al){QB.al=true;try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}}else if(!ok&&Math.abs(d)>10)QB.al=false}
async function qStart(resume){
  if(!resume&&typeof DeviceOrientationEvent!=="undefined"&&typeof DeviceOrientationEvent.requestPermission==="function"){
    try{QB.perm=await DeviceOrientationEvent.requestPermission()}catch(e){QB.perm="error"}}
  if(!store.get("qibla-loc"))await qLocate(false);else if(!resume)qLocate(false);
  qStop();QB.on=true;QB.got=false;QB.ev="ondeviceorientationabsolute" in window?"deviceorientationabsolute":"deviceorientation";
  addEventListener(QB.ev,qOnOri,true);$("qStart").textContent="🧭 Compass on";
  clearTimeout(QB.tmo);QB.tmo=setTimeout(()=>{if(QB.on&&!QB.got&&QB.brg!=null)$("qMsg").innerHTML=`${QB.perm==="denied"?"Motion &amp; orientation access was not allowed, so the compass can’t run.":"No compass found on this device."} Face <b>${Math.round(QB.brg)}°</b> from North using a compass, or check with a nearby mosque.`},3500)}
function qStop(){if(QB.ev)removeEventListener(QB.ev,qOnOri,true);QB.ev=null;clearTimeout(QB.tmo)}
addEventListener("hashchange",()=>{if(location.hash!=="#qibla"){qStop();QB.on=false;const b=$("qStart");if(b)b.textContent="🧭 Find Qibla"}});
