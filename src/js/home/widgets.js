/* weather: Open-Meteo forecast (current conditions), the place's coordinates rounded to 2 decimals; cached 30 min */
const WX={0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],45:["Fog","🌫️"],48:["Freezing fog","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Heavy drizzle","🌦️"],56:["Freezing drizzle","🌧️"],57:["Freezing drizzle","🌧️"],61:["Light rain","🌧️"],63:["Rain","🌧️"],65:["Heavy rain","🌧️"],66:["Freezing rain","🌧️"],67:["Freezing rain","🌧️"],71:["Light snow","🌨️"],73:["Snow","🌨️"],75:["Heavy snow","❄️"],77:["Snow grains","🌨️"],80:["Rain showers","🌦️"],81:["Rain showers","🌦️"],82:["Violent rain showers","⛈️"],85:["Snow showers","🌨️"],86:["Snow showers","🌨️"],95:["Thunderstorm","⛈️"],96:["Thunderstorm, hail","⛈️"],99:["Thunderstorm, hail","⛈️"]};
async function wxGet(P){const key=P.lat.toFixed(2)+","+P.lon.toFixed(2),c=store.get("wx-cache");if(c&&c.k===key&&Date.now()-c.t<18e5)return c;
  try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${P.lat.toFixed(2)}&longitude=${P.lon.toFixed(2)}&current=temperature_2m,weather_code,is_day`);if(!r.ok)throw 0;
    const j=(await r.json()).current,n={k:key,t:Date.now(),T:j.temperature_2m,c:j.weather_code,d:j.is_day};store.set("wx-cache",n);return n}catch(e){return c&&c.k===key?Object.assign({},c,{old:1}):null}}
async function drawWx(P){const c=await wxGet(P),w=$("tdW");if(!w)return;
  if(!c||typeof c.T!=="number"){w.innerHTML=`<span class="small">Weather unavailable</span>`;return}
  const x=WX[c.c]||["",""],ic=!c.d&&(c.c===0||c.c===1)?"🌙":x[1];w.innerHTML=`<i aria-hidden="true">${ic}</i><b class="tdt">${Math.round(c.T)}°C</b>${escH(x[0])}${c.old?" · offline":""}`}
const TZ_FIX={Calcutta:"Kolkata",Katmandu:"Kathmandu",Rangoon:"Yangon",Saigon:"Ho Chi Minh City",Dacca:"Dhaka"};
function tzCity(tz){tz=String(tz||"");if(!tz.includes("/"))return "";const c=tz.split("/").pop().replace(/_/g," ");return TZ_FIX[c]||c}
const homePlace=()=>{ramHome();const x=$("hmLocT");if(x)x.innerHTML=hmLocHTML()};
function drawToday(){const box=$("tdBox"),P=nzPlace();if(!box)return;if(hmCfg().h.includes("s:today"))return;
  if(!P){box.innerHTML=`<div class="lkbox tdask"><div><span class="lki">${icn("pin")}</span><span><b>Where are you?</b><span class="small">For prayer times, the Hijri date, weather and Ramaḍān</span></span></div><button type="button" class="lkgo" data-place>Set my place</button></div>`;return}
  const day=nzDay(0),H=hjOf(day),ar=hjAr(new Date(+day+(+nzSet().hijri||0)*864e5),{day:"numeric",month:"long",year:"numeric"}),name=P.city?P.name:(tzCity(P.tz)||"Your location"),off=hmCfg().h.includes("weather");
  box.innerHTML=`<div class="tdcard"><div class="tdl"><div class="tdn"><b>${escH(name)}</b><button type="button" class="tdloc" id="tdLoc" data-place aria-label="Change place" title="Change place">${icn("pin",20)}</button></div><a class="tdlink" href="#hijri" aria-label="Open the Hijri calendar"><div class="tdd">${escH(day.toLocaleDateString([],{weekday:"long",day:"numeric",month:"long",year:"numeric"}))}</div><div class="tdh">${H.d?`${H.d} ${HJ_MON[H.m-1]} ${H.y} AH`:""}${ar?` <span lang="ar" dir="rtl">${escH(ar)}</span>`:""}</div></a></div><div class="tdw${off?" hmx":""}" data-hs="weather" id="tdW"></div></div>`;
  if(!off){if(!(store.get("wx-cache")||{}).k)$("tdW").innerHTML=SPIN;drawWx(P)}}
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-place]"))placeSheet(homePlace)});
/* without a place the date card asks for one, and the prayers stay hidden */
function homeWidgets(){if(!$("tdBox"))return;khHome();drawToday();if(!nzPlace()){drawPray();return}if(hmCfg().h.includes("s:prayers")){drawPray();return}attInit().then(()=>drawPray())}
setInterval(()=>{const mv=$("menuView");if(mv&&!mv.classList.contains("hide")&&$("pwBox")&&$("pwBox").firstChild&&!document.hidden)drawPray()},3e4);
document.addEventListener("visibilitychange",()=>{const mv=$("menuView");if(!document.hidden&&mv&&!mv.classList.contains("hide"))try{homeWidgets()}catch(e){}});
