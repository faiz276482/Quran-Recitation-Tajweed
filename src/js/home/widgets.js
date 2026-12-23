/* weather: Open-Meteo forecast (current conditions), the place's coordinates rounded to 2 decimals; cached 30 min */
const WX={0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],45:["Fog","🌫️"],48:["Freezing fog","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Heavy drizzle","🌦️"],56:["Freezing drizzle","🌧️"],57:["Freezing drizzle","🌧️"],61:["Light rain","🌧️"],63:["Rain","🌧️"],65:["Heavy rain","🌧️"],66:["Freezing rain","🌧️"],67:["Freezing rain","🌧️"],71:["Light snow","🌨️"],73:["Snow","🌨️"],75:["Heavy snow","❄️"],77:["Snow grains","🌨️"],80:["Rain showers","🌦️"],81:["Rain showers","🌦️"],82:["Violent rain showers","⛈️"],85:["Snow showers","🌨️"],86:["Snow showers","🌨️"],95:["Thunderstorm","⛈️"],96:["Thunderstorm, hail","⛈️"],99:["Thunderstorm, hail","⛈️"]};
async function wxGet(P){const key=P.lat.toFixed(2)+","+P.lon.toFixed(2),c=store.get("wx-cache");if(c&&c.k===key&&Date.now()-c.t<18e5)return c;
  try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${P.lat.toFixed(2)}&longitude=${P.lon.toFixed(2)}&current=temperature_2m,weather_code,is_day`);if(!r.ok)throw 0;
    const j=(await r.json()).current,n={k:key,t:Date.now(),T:j.temperature_2m,c:j.weather_code,d:j.is_day};store.set("wx-cache",n);return n}catch(e){return c&&c.k===key?Object.assign({},c,{old:1}):null}}
async function drawWx(P){const c=await wxGet(P),w=$("tdW");if(!w)return;
  if(!c||typeof c.T!=="number"){w.innerHTML=`<span class="small">Weather unavailable</span>`;return}
  const x=WX[c.c]||["",""],ic=!c.d&&(c.c===0||c.c===1)?"🌙":x[1];w.innerHTML=`<div class="tdt">${c.T.toFixed(1)}°C</div><div class="small">${ic} ${escH(x[0])}${c.old?" · offline":""}</div>`}
const TZ_FIX={Calcutta:"Kolkata",Katmandu:"Kathmandu",Rangoon:"Yangon",Saigon:"Ho Chi Minh City",Dacca:"Dhaka"};
function tzCity(tz){tz=String(tz||"");if(!tz.includes("/"))return "";const c=tz.split("/").pop().replace(/_/g," ");return TZ_FIX[c]||c}
function drawToday(){const box=$("tdBox"),P=nzPlace();if(!box)return;if(!P){box.innerHTML="";return}if(hmCfg().h.includes("s:today"))return;
  const day=nzDay(0),H=hjOf(day),ar=hjAr(new Date(+day+(+nzSet().hijri||0)*864e5),{day:"numeric",month:"long",year:"numeric"}),name=P.city?P.name:(tzCity(P.tz)||"Your location"),off=hmCfg().h.includes("weather");
  box.innerHTML=`<div class="tdcard"><div class="tdl"><div class="tdn"><b>${escH(name)}</b><button type="button" class="tdloc" id="tdLoc" aria-label="Update my location" title="Update my location">📍</button></div><a class="tdlink" href="#hijri" aria-label="Open the Hijri calendar"><div class="tdd">${escH(day.toLocaleDateString([],{weekday:"long",day:"numeric",month:"short",year:"numeric"}))}</div><div class="tdh">${H.d?`${H.d} ${HJ_MON[H.m-1]} ${H.y} AH`:""}${ar?` · <span lang="ar" dir="rtl">${escH(ar)}</span>`:""}</div></a><div class="small" id="tdMsg" aria-live="polite"></div></div><div class="tdw${off?" hmx":""}" data-hs="weather" id="tdW"></div></div>`;
  if(!off)drawWx(P)}
function homeLocate(){const done=busyStart("Finding your location…"),say=t=>{const m=$("tdMsg");if(m){m.textContent=t;setTimeout(()=>{if($("tdMsg")===m&&m.textContent===t)m.textContent=""},5000)}const h=$("hmLocMsg");if(h)h.textContent=t;const x=$("hmLocT");if(x)x.textContent=hmLocText()};
  if(!navigator.geolocation){done();say("This browser can’t give your location.");return}
  navigator.geolocation.getCurrentPosition(p=>{done();store.set("qibla-loc",[p.coords.latitude,p.coords.longitude,Date.now()]);store.set("nz-place",null);store.set("wx-cache",null);homeWidgets();const P=nzPlace();say("Location updated: "+(tzCity(P&&P.tz)||"your location"))},
    e=>{done();say(e.code===1?"Location permission was denied — allow it for this site in your browser settings.":"Couldn’t get your location — check that location is on and try again.")},{timeout:20000,maximumAge:0})}
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#tdLoc"))homeLocate()});
/* both widgets stay hidden until a place is set (own location or a chosen city) */
function homeWidgets(){if(!$("tdBox"))return;drawToday();if(!nzPlace()){drawPray();return}if(hmCfg().h.includes("s:prayers")){drawPray();return}attInit().then(()=>drawPray())}
setInterval(()=>{const mv=$("menuView");if(mv&&!mv.classList.contains("hide")&&$("pwBox")&&$("pwBox").firstChild&&!document.hidden)drawPray()},3e4);
document.addEventListener("visibilitychange",()=>{const mv=$("menuView");if(!document.hidden&&mv&&!mv.classList.contains("hide"))try{homeWidgets()}catch(e){}});
