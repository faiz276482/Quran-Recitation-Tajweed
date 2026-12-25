/* — Reminders: prayer times, sunrise, āyah of the day, duʿāʾ of the day. All opt-in (browser permission first, then each kind on its own), all local — no server.
   A browser cannot wake a closed web app at an exact time, so three layers are used: (1) scheduled notifications where the browser supports them (showTrigger),
   (2) timers while the app is open or recently used, (3) a catch-up when the app is opened and, where Chrome allows it, a periodic background sync that
   lets the service worker show what is due. Āyah and duʿāʾ text comes from the app’s own data. — */
const NT={t:[],pool:null,items:[]};
const NT_DEF={on:false,pr:{fajr:0,dhuhr:0,asr:0,maghrib:0,isha:0},sr:0,lead:0,ayOn:0,ayS:"random",ay:"08:00",duOn:0,du:"20:00",khOn:0,kh:"20:00",rvOn:0,rv:"20:00",plOn:1,snd:""};
const NT_DUA_SEC=["morning","evening","istighfar","quranic","iman"];   /* general daily duʿāʾ only — not the ones for a particular need */
const NT_PR=[["fajr","Fajr"],["sunrise","Sunrise"],["dhuhr","Dhuhr"],["asr","ʿAṣr"],["maghrib","Maghrib"],["isha","ʿIshāʾ"]];
function ntCfg(){const c=store.get("nt-cfg")||{};return Object.assign({},NT_DEF,c,{pr:Object.assign({},NT_DEF.pr,c.pr||{})})}
function ntSupported(){return "Notification" in window&&"serviceWorker" in navigator}
function ntOK(){return ntSupported()&&Notification.permission==="granted"}
function ntDayNum(off){const d=nzPlace()?nzDay(off||0):new Date(Date.now()+(off||0)*864e5);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
function ntAt(hhmm,off){const [h,m]=String(hhmm||"08:00").split(":").map(Number),d=new Date();d.setDate(d.getDate()+(off||0));d.setHours(h||0,m||0,0,0);return +d}
/* one random pick per day, kept so the notification does not change each time the app re-checks (Math.random, as asked) */
function ntPick(dn){const P=store.get("nt-pick")||{};
  if(!P[dn]){let tot=0;for(const x of SURAHS)tot+=x[4];let r=Math.floor(Math.random()*tot),i=0;while(r>=SURAHS[i][4]){r-=SURAHS[i][4];i++}
    const pool=ntDuaPool();P[dn]={ay:[i+1,r+1],du:pool.length?pool[Math.floor(Math.random()*pool.length)]:null};
    for(const k in P)if(+k<dn-3)delete P[k];store.set("nt-pick",P)}
  return P[dn]}
async function ntAyah(n){let t,s,a,b;
  if(ntCfg().ayS==="famous"){const F=FAMOUS[n%FAMOUS.length];t=F[0];s=F[1];a=F[2];b=F[3]}else{[s,a]=ntPick(n).ay;b=a;t=SURAHS[s-1][1]+" "+s+":"+a}
  await loadSurah(s);const k=Math.min(b,a+2),T=TEXTS[s];let ar="",en="";
  for(let i=a;i<=k;i++){ar+=T[i-1].ar+" ﴿"+toAr(i)+"﴾ ";en+=((TR.en[s]||[])[i-1]||T[i-1].en||"")+" "}
  return {title:"📖 Āyah of the day — "+t,body:ar.trim()+"\n"+en.trim().slice(0,220)+"\n— "+SURAHS[s-1][1]+" "+s+":"+a+(b>a?"–"+b:""),url:"#surah-"+s+"-"+a}}
function ntDuaPool(){if(NT.pool)return NT.pool;const seen=new Set(),p=[];
  for(const sc of DSEC)if(NT_DUA_SEC.includes(sc.id))for(const k of sc.items||[])if(!k.startsWith("q:")&&!seen.has(k)&&nzd()[k]&&nzd()[k].ar){seen.add(k);p.push(k)}
  return NT.pool=p}
function ntDua(n){const P=ntDuaPool(),k=ntPick(n).du||P[n%P.length],x=nzd()[k];if(!k)return null;
  return {title:"🤲 Duʿāʾ of the day — "+dTitle(k),body:x.ar+"\n"+(NZ_EN[k]||x.en||"").slice(0,220)+(x.ref?"\n— "+x.ref.slice(0,90):""),url:"#dua-"+k}}
async function ntPlan(){const C=ntCfg(),out=[],now=Date.now();
  const any=C.sr||Object.values(C.pr).some(Boolean);
  if(any&&nzPlace()){try{NZ.a=await nzLoad();
    for(const off of [0,1]){const t=nzTimes(nzDay(off)),dn=ntDayNum(off);
      for(const [k,nm] of NT_PR){if(k==="sunrise"?!C.sr:!C.pr[k])continue;const at=+t[k]-C.lead*6e4,tm=nzT(t[k]);
        out.push({key:k+dn,at,late:12e5,title:(k==="sunrise"?"☀️ Sunrise":"🕌 "+nm)+(C.lead?" in "+C.lead+" min":k==="sunrise"?" now":" time"),body:(k==="sunrise"?"Sunrise":nm)+" at "+tm,url:"#namaz"})}}}catch(e){}}
  for(const off of [0,1]){const dn=ntDayNum(off);
    if(C.plOn){try{out.push(...await dpNote(off))}catch(e){}}
    if(C.ayOn){try{out.push(Object.assign({key:"ay"+dn,at:ntAt(C.ay,off),late:216e5},await ntAyah(dn)))}catch(e){}}
    if(C.duOn){try{const d=ntDua(dn);if(d)out.push(Object.assign({key:"du"+dn,at:ntAt(C.du,off),late:216e5},d))}catch(e){}}
    if(C.rvOn){const d=rvNote(off);if(d)out.push(Object.assign({key:"rv"+dn,at:ntAt(C.rv,off),late:216e5},d))}
    if(C.khOn){const d=khNote(off);if(d)out.push(Object.assign({key:"kh"+dn,at:ntAt(C.kh,off),late:216e5},d))}}
  return out.filter(x=>x.at>now-x.late).sort((a,b)=>a.at-b.at)}
function ntShown(){return store.get("nt-shown")||{}}
function ntMark(key){const S=ntShown(),n=Date.now();S[key]=n;for(const k in S)if(n-S[k]>3*864e5)delete S[k];store.set("nt-shown",S)}
async function ntShow(it,trig){const reg=await navigator.serviceWorker.ready,o={body:it.body,tag:it.key,icon:"/icons/icon-192.png",badge:"/icons/icon-192.png",dir:"auto",data:{url:it.url||"#home"}};
  if(trig)o.showTrigger=new TimestampTrigger(it.at);await reg.showNotification(it.title,o)}
async function ntArm(){NT.t.forEach(clearTimeout);NT.t=[];const C=ntCfg();if(!C.on||!ntOK())return;
  const items=await ntPlan();NT.items=items;
  try{const c=await caches.open("nt-v1");await c.put("/__nt-plan",new Response(JSON.stringify(items)))}catch(e){}
  const now=Date.now(),S=ntShown(),trig="TimestampTrigger" in window&&"showTrigger" in Notification.prototype;
  for(const it of items){if(S[it.key])continue;const d=it.at-now;
    if(d<=0){ntMark(it.key);ntShow(it).catch(()=>{});ntMaybeSound(it)}   /* due while the app was closed: show it now */
    else{if(trig)ntShow(it,true).catch(()=>{});
      if(d<2e9)NT.t.push(setTimeout(()=>{if(!ntShown()[it.key]){ntMark(it.key);ntShow(it).catch(()=>{});ntMaybeSound(it)}},d))}}
  ntPeriodic()}
async function ntPeriodic(){try{const reg=await navigator.serviceWorker.ready;if(!reg.periodicSync)return;
  const st=await navigator.permissions.query({name:"periodic-background-sync"});if(st.state==="granted")await reg.periodicSync.register("nt-refresh",{minInterval:3*36e5})}catch(e){}}
async function ntEnable(){if(!ntSupported())return false;let p=Notification.permission;if(p==="default")try{p=await Notification.requestPermission()}catch(e){}
  if(p!=="granted")return false;const C=ntCfg();C.on=true;store.set("nt-cfg",C);ntArm();return true}
function ntDisable(){ntSndStop();const C=ntCfg();C.on=false;store.set("nt-cfg",C);NT.t.forEach(clearTimeout);NT.t=[];try{caches.delete("nt-v1")}catch(e){}
  navigator.serviceWorker.ready.then(r=>r.getNotifications({includeTriggered:true}).then(l=>l.forEach(n=>n.close()))).catch(()=>{})}
function ntCardHTML(){if(!ntSupported())return `<div class="panel small">🔔 This browser can’t show notifications.</div>`;
  const C=ntCfg(),perm=Notification.permission,on=C.on&&perm==="granted",ck=v=>v?" checked":"",dis=on?"":" disabled";
  const st=perm==="denied"?"blocked — allow notifications for this app in your browser or phone settings":on?"on":"off";
  return `<details class="panel ntc" id="ntCard"${NT.open?" open":""}><summary><b>🔔 Reminders</b> <span class="small">(${st})</span></summary>
   <p class="small">Opt-in. Nothing is sent to a server — your phone shows the notifications itself. Choose only what you want.</p>
   ${perm==="denied"?"":`<button class="bm" id="ntOn">${on?"Turn reminders off":"Turn on reminders (asks permission)"}</button>`}
   <div class="nth">Prayer times${nzPlace()?"":" — set your place under Times first"}</div>
   ${NT_PR.filter(x=>x[0]!=="sunrise").map(([k,nm])=>`<label class="ntr"><input type="checkbox" data-ntp="${k}"${ck(C.pr[k])}${dis}> ${nm}</label>`).join("")}
   <label class="ntr"><input type="checkbox" data-ntp="sr"${ck(C.sr)}${dis}> Sunrise</label>
   <label class="ntr">Remind me<select id="ntLead"${dis}>${[0,5,10,15].map(m=>`<option value="${m}"${C.lead===m?" selected":""}>${m?m+" min before":"at the time"}</option>`).join("")}</select></label>
   ${ntSndHTML(C,dis)}
   <div class="nth">Every day</div>
   <label class="ntr"><input type="checkbox" data-ntp="ayOn"${ck(C.ayOn)}${dis}> Āyah of the day <input type="time" id="ntAy" value="${C.ay}"${dis}></label>
   <label class="ntr"><input type="checkbox" data-ntp="duOn"${ck(C.duOn)}${dis}> Duʿāʾ of the day <input type="time" id="ntDu" value="${C.du}"${dis}></label>
   <label class="ntr"><input type="checkbox" data-ntp="khOn"${ck(C.khOn)}${dis}> Khatm reading (<a href="#khatm">needs a plan</a>) <input type="time" id="ntKh" value="${C.kh}"${dis}></label>
   <label class="ntr"><input type="checkbox" data-ntp="rvOn"${ck(C.rvOn)}${dis}> Hifz revision (<a href="#hifz-plan">needs a plan</a>) <input type="time" id="ntRv" value="${C.rv}"${dis}></label>
   <label class="ntr"><input type="checkbox" data-ntp="plOn"${ck(C.plOn)}${dis}> <span><a href="#planner">Deen &amp; Duniya planner</a>: the tasks you set a reminder for</span></label>
   <label class="ntr">Which āyah<select id="ntAyS"${dis}><option value="random"${C.ayS!=="famous"?" selected":""}>Random, from the whole Qurʾān</option><option value="famous"${C.ayS==="famous"?" selected":""}>A famous āyah</option></select></label>
   <p class="small">Picked at random once a day. The duʿāʾ is drawn from the app’s authentic morning, evening, istighfār, Qurʾānic and īmān duʿāʾ, with its reference; the Arabic of both is copied from the app’s data.</p>
   <button class="bm" id="ntTest"${dis}>Send a test notification</button>
   <p class="small"><b>Please note:</b> a web app cannot wake itself at an exact time once it is fully closed. Reminders are most reliable while the app is open or was used recently; on Android, installing the app lets Chrome check in the background every few hours, and anything due is shown when you open the app.</p></details>`}
function ntBind(){const card=$("ntCard");if(!card)return;
  const redraw=()=>{const o=card.open;NT.open=o;card.outerHTML=ntCardHTML();ntBind()};
  const on=$("ntOn");if(on)on.onclick=async()=>{if(ntCfg().on&&ntOK()){ntDisable();redraw();return}NT.open=true;const ok=await ntEnable();redraw()};
  card.querySelectorAll("[data-ntp]").forEach(c=>c.onchange=()=>{const C=ntCfg(),k=c.dataset.ntp;if(k in C.pr)C.pr[k]=c.checked?1:0;else C[k]=c.checked?1:0;store.set("nt-cfg",C);ntArm()});
  ntSndBind(card,redraw);
  const AS=$("ntAyS");if(AS)AS.onchange=()=>{const C=ntCfg();C.ayS=AS.value;store.set("nt-cfg",C);ntArm()};
  const L=$("ntLead");if(L)L.onchange=()=>{const C=ntCfg();C.lead=+L.value;store.set("nt-cfg",C);ntArm()};
  for(const [id,k] of [["ntAy","ay"],["ntDu","du"],["ntKh","kh"],["ntRv","rv"]]){const e=$(id);if(e)e.onchange=()=>{const C=ntCfg();C[k]=e.value||C[k];store.set("nt-cfg",C);ntArm()}}
  const T=$("ntTest");if(T)T.onclick=()=>ntShow({key:"nt-test",at:Date.now(),title:"🔔 Reminders are working",body:"This is a test notification from Quran Tajweed Reader.",url:"#namaz"}).catch(()=>{})}
/* once, in the installed app, after a place is set: ask — then let the user pick what to receive */
function ntAsk(){try{if(!isPWA()||!ntSupported()||Notification.permission!=="default"||store.get("nt-ask")||!nzPlace()||document.querySelector(".ntask"))return;
  store.set("nt-ask",1);const d=document.createElement("div");d.className="ntask";
  d.innerHTML=`<b>🔔 Reminders?</b><span class="small">Prayer times, sunrise, an āyah and a duʿāʾ of the day — only the ones you choose. They stay on your phone; no account.</span><div><button class="bm" id="ntAskY">Choose…</button><button class="bm" id="ntAskN">Not now</button></div>`;
  document.body.appendChild(d);$("ntAskN").onclick=()=>d.remove();
  $("ntAskY").onclick=async()=>{d.remove();NT.open=true;if(await ntEnable()){location.hash="#namaz"}}}catch(e){}}
/* — Adhan sound (opt-in). One sound is kept on the phone (Cache `adhan-v1`): picked from the online list (downloaded when chosen) or the
   user's own audio file. It plays through the page only while the app is open when a prayer reminder is due — a web notification cannot carry a sound. — */
const NT_SND=[["aaqib","Call to prayer — Aaqib Azeez","https://upload.wikimedia.org/wikipedia/commons/7/7d/The_Adhan_-_Muslim_Call_to_Prayer_-_Aaqib_Azeez.mp3","audio/mpeg",1.4,"Atcovi","CC0"],["madinah","Prophet’s Mosque, Madīnah — ejaz215","https://upload.wikimedia.org/wikipedia/commons/7/7c/33937_ejaz215_call-to-prayer-from-the-prophet-s-mo.ogg","audio/ogg; codecs=vorbis",3,"ejaz215 (via Freesound)","CC BY 3.0"],["jarih","Adhan — Jarih","https://upload.wikimedia.org/wikipedia/commons/1/16/Adhan_wiki.oga","audio/ogg; codecs=vorbis",0.2,"Jarih","CC BY-SA 3.0"],["isaac","Call to prayer — Isaacayodele32","https://upload.wikimedia.org/wikipedia/commons/6/68/Call_to_prayer.ogg","audio/ogg; codecs=vorbis",0.6,"Isaacayodele32","CC BY-SA 4.0"]];   /* id, label, url, mime, MB, author, licence — all CC0 / CC BY / CC BY-SA files on Wikimedia Commons */
const NT_SND_KEY="/__adhan/cur";
function ntSndList(){const a=new Audio();return NT_SND.filter(x=>a.canPlayType(x[3]))}
function ntSndMeta(){return store.get("nt-snd")||null}
async function ntSndBlob(){try{const c=await caches.open("adhan-v1"),r=await c.match(NT_SND_KEY);return r?await r.blob():null}catch(e){return null}}
async function ntSndSave(blob,meta){const c=await caches.open("adhan-v1");await c.put(NT_SND_KEY,new Response(blob,{headers:{"Content-Type":blob.type||"audio/mpeg"}}));store.set("nt-snd",meta)}
function ntSndLast(){const m=store.get("nt-snd-last"),id=m&&/^w:/.test(m)?m.slice(2):"";return NT_SND.find(x=>x[0]===id)||null}   /* the online sound Storage deleted (Download brings it back) */
async function ntSndDrop(){try{await caches.delete("adhan-v1")}catch(e){}const M=ntSndMeta();store.set("nt-snd-last",M&&M.id||null);store.set("nt-snd",null);ntSndStop();const C=ntCfg();if(C.snd){C.snd="";store.set("nt-cfg",C)}}   /* no sound kept = “Off — notification only” */
let ntSndAc=null;DL.stop["adhan sound"]=()=>{if(ntSndAc)ntSndAc.abort()};
async function ntSndGet(x){ntSndAc=new AbortController();const r=await fetch(x[2],{signal:ntSndAc.signal});if(!r.ok)throw new Error("HTTP "+r.status);
  let b;try{b=await dlRead("adhan sound",r,x[4]*1048576)}finally{dlHide()}if(!b.size)throw new Error("empty");await ntSndSave(b,{id:"w:"+x[0],name:x[1],size:b.size,cr:x[5]+", "+x[6],at:Date.now()});return b}
function ntSndStop(){if(NT.au){try{NT.au.pause()}catch(e){}if(NT.auU)URL.revokeObjectURL(NT.auU);NT.au=null;NT.auU=null}const b=$("ntPlayBar");if(b)b.remove();const p=$("ntSndPv");if(p)p.textContent="▶ Play"}
async function ntSndPlay(label){ntSndStop();const b=await ntSndBlob();if(!b)return false;
  const u=URL.createObjectURL(b),a=new Audio(u);NT.au=a;NT.auU=u;a.onended=ntSndStop;a.onerror=ntSndStop;
  try{await a.play()}catch(e){ntSndStop();return false}
  const bar=document.createElement("div");bar.id="ntPlayBar";bar.className="ntask";bar.innerHTML=`<b>🔊 ${label||"Adhan"}</b><div><button class="bm" id="ntPlayX">■ Stop</button></div>`;document.body.appendChild(bar);$("ntPlayX").onclick=ntSndStop;
  const p=$("ntSndPv");if(p)p.textContent="■ Stop";return true}
/* a prayer reminder (not sunrise, not “5 min before”) that fires on time while the app is open also plays the sound */
function ntMaybeSound(it){const C=ntCfg();if(!C.snd||C.lead||!/^(fajr|dhuhr|asr|maghrib|isha)\d/.test(it.key)||document.visibilityState!=="visible"||Math.abs(Date.now()-it.at)>9e4)return;
  const m=ntSndMeta();ntSndPlay(m?m.name:"Adhan").catch(()=>{})}
function ntSndSize(n){return n>=1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB"}
async function ntSndPaint(msg){const st=$("ntSndSt");if(!st)return;const C=ntCfg();let m=ntSndMeta();
  if(m&&!(await ntSndBlob())){store.set("nt-snd",null);m=null}
  ldSay(st,msg||(m?"Saved on this phone: "+m.name+" ("+ntSndSize(m.size)+") — plays without internet."+(m.cr?" Credit: "+m.cr+" (Wikimedia Commons).":""):C.snd?"":"No sound saved."));
  const pv=$("ntSndPv"),rm=$("ntSndRm");if(pv)pv.hidden=!m;if(rm)rm.hidden=!m}
function ntSndHTML(C,dis){const m=ntSndMeta(),sel=C.snd||"";
  return `<div class="nth">Adhan sound</div>
   <label class="ntr">Sound<select id="ntSnd"${dis}><option value=""${sel?"":" selected"}>Off — notification only</option>${ntSndList().map(x=>`<option value="w:${x[0]}"${sel==="w:"+x[0]?" selected":""}>${x[1]} (${x[4]} MB, ${x[6]})</option>`).join("")}<option value="c"${sel==="c"?" selected":""}>My own audio file…</option></select></label>
   <input type="file" id="ntSndF" accept="audio/*" hidden>
   <div class="ntr"><button class="bm" id="ntSndPv" hidden>▶ Play</button><button class="bm" id="ntSndRm" hidden>Remove from phone</button><button class="bm" id="ntSndPick" ${sel==="c"?"":"hidden"}>Choose a file…</button></div>
   <div class="small" id="ntSndSt"></div>
   <p class="small">Choosing an adhan downloads it once and keeps it on your phone. It plays only when a prayer reminder (“at the time”) comes while the app is open — a web notification cannot carry its own sound, so when the app is closed the notification uses your phone’s normal sound. The online adhans are freely licensed recordings from Wikimedia Commons (CC0, CC BY or CC BY-SA; credits under Sources &amp; credits).</p>`}
function ntSndBind(card,redraw){const S=$("ntSnd"),F=$("ntSndF");if(!S)return;ntSndPaint();
  const setC=v=>{const C=ntCfg();C.snd=v;store.set("nt-cfg",C)};
  S.onchange=async()=>{const v=S.value;ntSndStop();
    if(!v){setC("");await ntSndDrop();redraw();return}
    if(v==="c"){const m=ntSndMeta();if(!(m&&m.id==="c")){setC(ntCfg().snd);$("ntSndPick").hidden=false;ntSndPaint("Choose an audio file from your phone (up to 15 MB).");F.click();return}setC("c");redraw();return}
    const x=NT_SND.find(y=>"w:"+y[0]===v),m=ntSndMeta();if(m&&m.id===v){setC(v);redraw();return}
    S.disabled=true;ntSndPaint("Downloading "+x[1]+" (~"+x[4]+" MB)…");
    try{await ntSndGet(x);setC(v);redraw()}catch(e){S.disabled=false;S.value=ntCfg().snd||"";ntSndPaint(dlGone(e)?"Download stopped.":"Could not download — check your internet and try again.")}};
  const pick=$("ntSndPick");if(pick)pick.onclick=()=>F.click();
  F.onchange=async()=>{const f=F.files&&F.files[0];if(!f)return;
    if(!(f.type.startsWith("audio/")||/\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(f.name))){ntSndPaint("That is not an audio file.");return}
    if(f.size>15*1048576){ntSndPaint("File is too big (max 15 MB).");return}
    try{await ntSndSave(f,{id:"c",name:f.name,size:f.size,at:Date.now()});setC("c");redraw()}catch(e){ntSndPaint("Could not save the file on this phone.")}};
  const pv=$("ntSndPv");if(pv)pv.onclick=async()=>{if(NT.au){ntSndStop();return}const m=ntSndMeta();if(!(await ntSndPlay(m?m.name:"Adhan")))ntSndPaint("Could not play this file.")};
  const rm=$("ntSndRm");if(rm)rm.onclick=async()=>{await ntSndDrop();const C=ntCfg();C.snd="";store.set("nt-cfg",C);redraw()}}
addEventListener("load",()=>setTimeout(()=>{try{ntArm()}catch(e){}},4000));
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){try{ntArm()}catch(e){}}});
setInterval(()=>{try{ntArm()}catch(e){}},30*60*1000);
