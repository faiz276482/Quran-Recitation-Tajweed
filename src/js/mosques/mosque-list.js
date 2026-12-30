/* ===== 🕌 Mosque Finder (#mosque-finder): masjids around the user's place, nearest first. The list is the app's own (no map server): Overture Maps' open places data,
   filtered by scripts/make_mosques.py into small area files /data/mosques/<MF_V>/<south>_<west>_<size>.json = [[id, name, second name, lat, lon, address, flags: 1 ʿīdgāh + 2 low score = “Location not confirmed”]].
   Only the files around the place are fetched (from this site) and the service worker keeps them; distances are worked out on the phone. Jamāʿat times have no open
   source, so the user notes them (localStorage "mf-jam"); a time is never guessed: a masjid without noted times shows none. ===== */
const MF_V="20261225b",MF_FILES=413,MF_KM=[1,3,5,10],MF_PAGE=25;   /* MF_FILES = files in the folder (t115 checks it) */
const MF={tok:0,L:null,n:MF_PAGE,tm:0,ix:null,T:{}};
const MF_P=[["fajr","Fajr"],["dhuhr","Dhuhr"],["asr","ʿAṣr"],["maghrib","Maghrib"],["isha","ʿIshāʾ"],["jumuah","Jumuʿah"],["jumuah2","2nd Jumuʿah"]],MF_J=k=>k==="jumuah"||k==="jumuah2";   /* jumuah2 = second Jumuʿah jamāʿat, only at masjids that have one (owner, 2026-12-23) */
function mfOn(){return location.hash==="#mosque-finder"}
function mfKm(){const r=+store.get("mf-km");return MF_KM.includes(r)?r:3}
function mfJam(){const J=store.get("mf-jam");return J&&typeof J==="object"&&!Array.isArray(J)?J:{}}
/* the user's own (primary) masjid, "mf-home": the planner plans around its jamāʿat times and Mosque Finder shows it first. {} = none; before this key the planner kept its own choice */
function mfHome(){const h=store.get("mf-home")||(store.get("planner")||{}).m;return h&&typeof h.id==="string"&&Number.isFinite(h.la)&&Number.isFinite(h.lo)?h:null}
function mfSetHome(m){store.set("mf-home",m?{id:m.id,n:m.n||"",la:m.la,lo:m.lo,ad:m.ad||""}:{});const X=store.get("planner");if(X&&X.m){X.m=null;store.set("planner",X)}try{ntArm()}catch(e){}}
function mfIsHome(m,h=mfHome()){return !!h&&(h.id===m.id||mfSame(h,m))}
function mfDist(a,b,c,d){const x=Math.sin(qRad(c-a)/2)**2+Math.cos(qRad(a))*Math.cos(qRad(c))*Math.sin(qRad(d-b)/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(x)))}
function mfDir(a,b,c,d){const y=Math.sin(qRad(d-b))*Math.cos(qRad(c)),x=Math.cos(qRad(a))*Math.sin(qRad(c))-Math.sin(qRad(a))*Math.cos(qRad(c))*Math.cos(qRad(d-b));return QDIRS[Math.round(((Math.atan2(y,x)*180/Math.PI+360)%360)/45)%8]}
function mfKmT(d){return d<1?Math.max(10,Math.round(d*100)*10)+" m":d.toFixed(1)+" km"}
function mfGet(f){return fetch(`/data/mosques/${MF_V}/${f}.json`).then(r=>{if(!r.ok)throw new Error("mf");return r.json()})}
function mfIndex(){if(!MF.ix)MF.ix=mfGet("index").then(async x=>{
    try{const c=await caches.open("data-v1");for(const k of await c.keys()){const p=new URL(k.url).pathname;if(p.startsWith("/data/mosques/")&&!p.startsWith(`/data/mosques/${MF_V}/`))c.delete(k)}}catch(e){} // drop an older list
    return x}).catch(e=>{MF.ix=null;throw e});return MF.ix}
function mfFile(t){const f=t.slice(0,3).join("_");return MF.T[f]||(MF.T[f]=mfGet(f).then(L=>L.map(m=>({id:m[0],n:m[1],n2:m[2],la:m[3],lo:m[4],ad:m[5],eid:(m[6]||0)&1,un:(m[6]||0)&2}))).catch(e=>{delete MF.T[f];throw e}))}
/* every masjid in the area files that touch the square of ±km around the place */
function mfPick(ix,P,km){const a=km/111,b=a/Math.max(.05,Math.cos(qRad(P.lat)));return ix.t.filter(([s,w,z])=>s<=P.lat+a&&s+z>=P.lat-a&&[-360,0,360].some(o=>w+o<=P.lon+b&&w+o+z>=P.lon-b))}
async function mfFetch(P,km){return (await Promise.all(mfPick(await mfIndex(),P,km).map(mfFile))).flat()}
/* Storage → ⤓ Download: only the user's place (owner's rule: never the whole world), out to the widest distance choice.
   mfNear = the paths that needs, worked out from the index if it is already saved (never fetched just to look), else null */
async function mfSave(){const P=nzPlace();if(!P)throw new Error("choose your place in Mosque Finder first");const ix=await mfGet("index");await Promise.all(mfPick(ix,P,Math.max(...MF_KM)).map(t=>mfGet(t.slice(0,3).join("_"))))}
async function mfNear(){MF.near=null;const P=nzPlace();if(!P)return;try{const r=await caches.match(`/data/mosques/${MF_V}/index.json`);if(r)MF.near=new Set(mfPick(await r.json(),P,Math.max(...MF_KM)).map(t=>`/data/mosques/${MF_V}/${t.slice(0,3).join("_")}.json`))}catch(e){}}
