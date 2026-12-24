/* the ONE “where am I”: asks the phone, saves it as qibla-loc and returns [lat, lon], or null after say(text, code) told why
   (code 1 = permission denied). age = how old a fix may be (ms); fine = GPS; here = forget a searched city, use the phone's place.
   (Two places ask on their own on purpose: the Suggest-a-masjid form and jtNear, which must not save or send it.) */
const LOC_DENIED="Location permission was denied — allow location for this site in your browser settings and try again.",LOC_FAIL="Couldn’t get your location — check that location is on and try again.",LOC_NONE="This browser can’t give your location.";
function askLocation({say=()=>{},age=0,fine=false,here=false}={}){return new Promise(res=>{
  if(!navigator.geolocation){say(LOC_NONE,0);return res(null)}
  const done=busyStart("Finding your location…");say("Finding your location…");
  navigator.geolocation.getCurrentPosition(p=>{done();const L=[p.coords.latitude,p.coords.longitude];store.set("qibla-loc",[...L,Date.now()]);if(here)store.set("nz-place",null);res(L)},
    e=>{done();say(e.code===1?LOC_DENIED:LOC_FAIL,e.code);res(null)},{enableHighAccuracy:fine,timeout:20000,maximumAge:age})})}
