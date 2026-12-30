/* 🗓️ Deen & Duniya planner, the working part (owner, 2026-12-25; screens: planner-page.js). Owner's rule: the day is planned around the five prayers, not the prayers around the day.
   localStorage "planner" = {n: next id, t: [task], d: {day: {task id: 1 done | 2 let go, f: 1 = the fast of that day}}, f: {mt, wd, yr, nt} (Monday + Thursday fasts, white days, ʿArafah + ʿĀshūrāʾ, reminder the evening before), sg: sunnah suggestions on (sunnah.js), no: {fast: day until which “Not now” holds},
     m: the old masjid choice, now mfHome() ("mf-home"), kh / hz: part of the day of the khatm and hifz lines (-1 = hidden), ask: day the leftovers were last offered, hj, um: the Ḥajj and ʿUmrah savings (hajj-savings.js)}.
   task = {i, n: name, k: "d" deen | "w" duniya, p: part of the day (DP_P), a, z: "HH:MM" or "" (a clock time beats p), r: once | week | month | year | hyear, w: weekdays, s: first day, e: last day or "",
     c: "g" = Google Calendar was opened for it, a day = it was in the calendar file saved on that day, "" = neither (the app cannot see the calendar, it only reminds: dpCalTell); the planner's own c = {mt, wd, yr}: the same for the fasts,
     zk, zi: a zakat date (zakat-dates.js), x: skipped days, u: id of the sunnah act it came from (DP_SUN), r2: reminder: -1 none, else minutes before}. Days are the calendar days of the user's place (nzPlace). A long task is cut at each prayer (dpDay). */
const DP_P=[["pre","Before Fajr"],["fajr","After Fajr"],["sunrise","After sunrise"],["dhuhr","After Dhuhr"],["asr","After ʿAṣr"],["maghrib","After Maghrib"],["isha","After ʿIshāʾ"]];
const DP_WD=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const dpD=ds=>new Date(ds+"T12:00:00"),dpHM=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
function dpToday(){return khDate(nzDay(0))}
function dpAdd(ds,n){const d=dpD(ds);d.setDate(d.getDate()+n);return khDate(d)}
/* only the expected shapes pass: the data can come from a backup file */
function dpGet(){const x=store.get("planner")||{},T=Array.isArray(x.t)?x.t:[],D=v=>/^\d{4}-\d\d-\d\d$/.test(v),H=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v)?v:"",I=(v,a,b,z)=>Number.isInteger(v)&&v>=a&&v<=b?v:z,f=x.f||{},m=x.m;
  const t=T.filter(t=>t&&Number.isInteger(t.i)&&typeof t.n==="string"&&D(t.s)).map(t=>({i:t.i,n:t.n.slice(0,120),k:t.k==="d"?"d":"w",p:I(t.p,0,6,1),a:H(t.a),z:H(t.a)&&H(t.z)!==H(t.a)?H(t.z):"",r:["week","month","year","hyear"].includes(t.r)?t.r:"once",
    w:Array.isArray(t.w)?t.w.filter(v=>I(v,0,6,-1)>=0):[],s:t.s,e:D(t.e)?t.e:"",x:Array.isArray(t.x)?t.x.filter(D):[],r2:I(t.r2,0,1440,-1),u:DP_SUN.some(a=>a.id===t.u)?t.u:"",c:t.c==="g"||D(t.c)?t.c:"",...(["sav","new","gold","trade","live","crop"].includes(t.zk)?{zk:t.zk,zi:(Array.isArray(t.zi)?t.zi:[]).filter(z=>typeof z==="string"&&z).slice(0,20).map(z=>z.slice(0,120))}:{})}));
  return {n:Math.max(+x.n||1,...t.map(t=>t.i+1)),t,d:x.d&&typeof x.d==="object"?x.d:{},f:{mt:f.mt?1:0,wd:f.wd?1:0,yr:f.yr?1:0,nt:f.nt?1:0},sg:x.sg===0?0:1,c:Object.fromEntries(["mt","wd","yr"].filter(k=>x.c&&(x.c[k]==="g"||D(x.c[k]))).map(k=>[k,x.c[k]])),no:Object.fromEntries(["mt","wd","yr"].filter(k=>x.no&&D(x.no[k])).map(k=>[k,x.no[k]])),m:m&&typeof m.id==="string"&&isFinite(m.la)&&isFinite(m.lo)?{id:m.id,n:String(m.n||"Masjid"),la:+m.la,lo:+m.lo}:null,kh:I(x.kh,-1,6,1),hz:I(x.hz,-1,6,6),ask:D(x.ask)?x.ask:"",hj:hjGet(x.hj,D,"hj"),um:hjGet(x.um,D,"um")}}
function dpSave(X){const old=dpAdd(dpToday(),-400);for(const d in X.d)if(d<old||!Object.keys(X.d[d]).length)delete X.d[d];store.set("planner",X);try{ntArm()}catch(e){}}
function dpMark(X,ds,id,v){const o=X.d[ds]=X.d[ds]||{};if(v)o[id]=v;else delete o[id]}

/* — which day has which task — */
function dpOn(t,ds,d=dpD(ds),H){if(ds<t.s||t.e&&ds>t.e||t.x.includes(ds))return false;
  if(t.r==="once")return ds===t.s;if(t.r==="week")return t.w.includes(d.getDay());
  const s=dpD(t.s),last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),dom=d.getDate()===Math.min(s.getDate(),last);   /* the 31st in a shorter month = its last day */
  if(t.r==="month")return dom;if(t.r==="year")return dom&&d.getMonth()===s.getMonth();
  const h=H||hjOf(d),q=hjOf(s);return !!h.y&&h.m===q.m&&(h.d===q.d||q.d===30&&h.d===29&&hjOf(dpD(dpAdd(ds,1))).d===1)}
/* the chosen fasts on a day. Never on the two ʿĪds or the days of tashrīq (al-Bukhārī 1990; Abū Dāwūd 2419), and not in Ramaḍān, where the fast is the obligatory one */
function dpFast(X,ds,d=dpD(ds),H=hjOf(d)){if(H.m===9||H.m===10&&H.d===1||H.m===12&&H.d>=10&&H.d<=13)return "";const w=d.getDay(),o=[];
  if(X.f.yr){if(H.m===12&&H.d===9)o.push("Day of ʿArafah");if(H.m===1&&(H.d===9||H.d===10))o.push(H.d===9?"The day before ʿĀshūrāʾ":"ʿĀshūrāʾ")}
  if(X.f.mt&&(w===1||w===4))o.push(DP_WD[w]);if(X.f.wd&&H.d>=13&&H.d<=15)o.push("White day");return o.join(" · ")}

/* — the times of a day, in minutes after midnight on the place's clock. S = where each part starts, B = where it is free (after the jamāʿat, if a masjid is chosen) — */
function dpMasjid(){const h=mfHome();if(!h)return null;const own=mfJam()[h.id];if(own&&own.t)return own.t;const R=jtRec(h);if(!R)return null;const t={};
  for(const [k] of MF_P){const x=jtOne(R,k);if(x.c&&!x.no)t[k]=k==="maghrib"?x.c[0]:jtHM(x.c[0])}return t}
function dpTimes(X,ds){const d=dpD(ds),P=nzPlace(),t=nzTimes(d),J=dpMasjid()||{},m={};for(const [k] of DP_P)if(k!=="pre")m[k]=mfMin(t[k],P.tz);if(m.isha<m.maghrib)m.isha=1439;
  const S=DP_P.map(([k])=>k==="pre"?0:m[k]),B=S.slice(),j=[];
  DP_P.forEach(([k],p)=>{if(k==="pre"||k==="sunrise")return;const v=k==="maghrib"?(typeof J.maghrib==="number"?m.maghrib+J.maghrib:null):mfHM(k==="dhuhr"&&d.getDay()===5&&J.jumuah||J[k]);
    if(v!=null&&v>=S[p]&&v<(S[p+1]||1440)){j[p]=v;B[p]=v}});   /* a jamāʿat outside its prayer's time = an old time of another season: not used */
  return {d,t,m,S,B,j,end:p=>p<6?S[p+1]:1440,abs:x=>+t.dhuhr+(x-m.dhuhr)*6e4}}
function dpPart(T,x){let p=6;while(p>0&&T.S[p]>x)p--;return p}
/* the minutes in which one prays: from the adhan to 15 minutes after the jamāʿat (20 after the adhan when it is not known) */
function dpPrays(T,x){return [1,3,4,5,6].find(p=>x>=T.S[p]&&x<(T.j[p]!=null?T.j[p]+15:T.S[p]+20))||0}
/* when an untimed task begins: after the prayer; after sunrise only 20 minutes later, because one does not pray while the sun is rising (al-Bukhārī 583) */
function dpBase(T,t){if(t.a)return mfHM(t.a);const p=t.p;return p===0?Math.max(0,T.S[1]-60):p===2?Math.min(T.end(2)-1,T.S[2]+20):Math.min(T.end(p)-1,T.j[p]!=null?T.j[p]+15:T.S[p]+30)}

/* — one day: L[part] = the lines of that part; a task longer than its part goes on after the next prayer — */
function dpDay(X,ds){const T=dpTimes(X,ds),L=DP_P.map(()=>[]),H=hjOf(T.d),dn=X.d[ds]||{};
  const cut=(t,key,a,z,from)=>{const C=[];for(let p=0;p<7;p++){const lo=Math.max(a,T.S[p]),hi=Math.min(z,T.end(p));if(lo<hi&&hi>(p?T.B[p]:0))C.push({p,lo:Math.max(lo,p&&lo===T.S[p]?T.B[p]:lo),hi})}
    if(!C.length)C.push({p:dpPart(T,a),lo:a,hi:z});C.forEach((c,i)=>L[c.p].push({t,ds:key,lo:c.lo,hi:c.hi,first:!i&&!from,last:i===C.length-1,from,done:(X.d[key]||{})[t.i]===1}))};
  const y=dpAdd(ds,-1),yd=dpD(y);
  for(const t of X.t){const a=mfHM(t.a),z=mfHM(t.z);
    if(a!=null&&z!=null&&z<a&&z>0&&dpOn(t,y,yd)&&(X.d[y]||{})[t.i]!==2)cut(t,y,0,z,1);   /* a night shift: its second half */
    if(!dpOn(t,ds,T.d,H)||dn[t.i]===2)continue;
    if(a==null)L[t.p].push({t,ds,lo:-1,hi:-1,first:true,last:true,done:dn[t.i]===1});
    else if(z==null)L[dpPart(T,a)].push({t,ds,lo:a,hi:-1,first:true,last:true,done:dn[t.i]===1});
    else cut(t,ds,a,z>a?z:1440,0)}
  L.forEach(l=>l.sort((a,b)=>(a.lo<0?1e4+a.t.i:a.lo)-(b.lo<0?1e4+b.t.i:b.lo)));
  return {T,L,H,fast:dpFast(X,ds,T.d,H),fastOn:dn.f===1}}
/* free minutes of a part: its length less the timed tasks in it */
function dpFree(D,p){let at=D.T.B[p],n=0;for(const x of D.L[p])if(x.hi>=0){n+=Math.max(0,x.lo-at);at=Math.max(at,x.hi)}return n+Math.max(0,D.T.end(p)-at)}
/* not ticked on an earlier day and not coming again today (at most once per task; repeating ones only from the last 7 days) */
function dpLeft(X){const td=dpToday(),o=[];for(const t of X.t){if(dpOn(t,td))continue;const v=ds=>(X.d[ds]||{})[t.i];
    if(t.r==="once"){if(t.s<td&&!v(t.s))o.push({t,ds:t.s});continue}
    for(let i=1;i<=7;i++){const ds=dpAdd(td,-i);if(dpOn(t,ds)){if(!v(ds))o.push({t,ds});break}}}return o}
function dpMove(X,t,ds){const td=dpToday();if(t.r==="once"){t.s=td;return}dpMark(X,ds,t.i,2);X.t.push({...t,i:X.n++,r:"once",s:td,e:"",x:[],w:[],c:"",zk:"",zi:[]})}

/* — 🔔 reminders: the lines ntPlan asks for (reminders.js); off = 0 today, 1 tomorrow — */
const dpKey=(t,ds)=>"pl"+t.i+"_"+ds;
async function dpNote(off){const X=dpGet();if(!nzPlace()||!X.t.some(t=>t.r2>=0)&&!X.f.nt)return [];NZ.a=await nzLoad();return dpNotes(X,khDate(nzDay(off)))}
function dpNotes(X,ds){const T=dpTimes(X,ds),out=[];
  for(const t of X.t)if(t.r2>=0&&dpOn(t,ds)&&!(X.d[ds]||{})[t.i]){const b=dpBase(T,t);
    out.push({key:dpKey(t,ds)+"_"+dpHM(b)+"_"+t.r2,at:T.abs(b-(t.a?t.r2:0)),late:72e5,title:"🗓️ "+t.n,body:(t.a?mfClock(b)+(t.z?" to "+mfClock(mfHM(t.z)):""):DP_P[t.p][1])+(t.k==="d"?" · Deen":" · Duniya"),url:"#planner"})}
  const tm=dpAdd(ds,1),f=X.f.nt?dpFast(X,tm):"";if(f)out.push({key:"plf_"+tm,at:T.abs(Math.min(1439,T.B[6]+30)),late:144e5,title:"🌙 Fast tomorrow, if you wish",body:`${f}. Fajr is at ${mfClock(dpTimes(X,tm).m.fajr)}.`,url:"#planner"});return out}
function dpNoteOff(t,ds){if(!ntOK())return;const k=dpKey(t,ds)+"_";navigator.serviceWorker.ready.then(r=>r.getNotifications({includeTriggered:true})).then(l=>l.forEach(n=>{if(n.tag.startsWith(k))n.close()})).catch(()=>{})}

/* — 📅 calendar: a Google Calendar link (one tap, Google shows it before saving) or a calendar file. The app itself sends nothing. — */
const dpC=(ds,m)=>{const d=m>=1440?dpAdd(ds,1):ds;return d.replace(/-/g,"")+"T"+dpHM(m%1440).replace(":","")+"00"},dpU=ms=>new Date(ms).toISOString().replace(/[-:]|\.\d+/g,"");
function dpSpan(T,t){const a=dpBase(T,t),z=mfHM(t.z);return [a,z==null?a+30:z>a?z:z+1440]}
/* the repeat in calendar language ("" = once; a Hijri date has none, calendars count by the English year) */
function dpRule(t){const s=dpD(t.s),n=s.getDate(),dom=n>28?`BYMONTHDAY=${[28,29,30,31].filter(x=>x<=n).join(",")};BYSETPOS=-1`:"BYMONTHDAY="+n,u=t.e?";UNTIL="+t.e.replace(/-/g,"")+"T235959Z":"";
  return t.r==="week"?(t.w.length===7?"FREQ=DAILY":"FREQ=WEEKLY;BYDAY="+t.w.slice().sort().map(d=>DP_WD[d].slice(0,2).toUpperCase()).join(","))+u:t.r==="month"?"FREQ=MONTHLY;"+dom+u:t.r==="year"?`FREQ=YEARLY;BYMONTH=${s.getMonth()+1};${dom}${u}`:""}
function dpGoogle(o){const q=new URLSearchParams({action:"TEMPLATE",text:o.n,dates:o.a+"/"+o.z,details:o.d||""});if(o.tz)q.set("ctz",o.tz);if(o.rule)q.set("recur","RRULE:"+o.rule);return "https://calendar.google.com/calendar/render?"+q}
function dpGTask(X,t,ds){const T=dpTimes(X,ds),[a,z]=dpSpan(T,t);return dpGoogle({n:t.n,a:dpC(ds,a),z:dpC(ds,z),tz:nzPlace().tz||nzTZ(),rule:dpRule(t),d:(t.a?"":DP_P[t.p][1]+" on this day. ")+"Planned with Quran Tajweed Reader."})}
function dpGFast(ds){return dpGoogle({n:"Fast (Monday and Thursday)",a:ds.replace(/-/g,""),z:dpAdd(ds,1).replace(/-/g,""),rule:"FREQ=WEEKLY;BYDAY=MO,TH",d:"Not on the ʿĪd days or the days of tashrīq. Planned with Quran Tajweed Reader."})}
/* the calendar file: every single day of the next `days` days with its own time, so “after Maghrib” is right on each of them */
function dpICS(X,days,only){const E=[],I=new Set(),td=dpToday(),esc=s=>s.replace(/[\\;,]/g,"\\$&").replace(/\r?\n/g,"\\n"),now=dpU(Date.now()),ev=(id,n,from,more="")=>E.push("BEGIN:VEVENT","UID:"+id+"@quran-tajweed-reader","DTSTAMP:"+now,...from,"SUMMARY:"+esc(n),...(more?[more]:[]),"END:VEVENT");
  for(let i=0;i<days;i++){const ds=dpAdd(td,i),d=dpD(ds),H=hjOf(d),T=dpTimes(X,ds);
    for(const t of only&&only!=="f"?X.t.filter(t=>t.i===only):only?[]:X.t){if(!dpOn(t,ds,d,H)||(X.d[ds]||{})[t.i])continue;const [a,z]=dpSpan(T,t);I.add(t.i);
      ev(t.i+"-"+ds,t.n,["DTSTART:"+dpU(T.abs(a)),"DTEND:"+dpU(T.abs(z))],t.r2>=0?`BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${esc(t.n)}\r\nTRIGGER:-PT${t.a?t.r2:0}M\r\nEND:VALARM`:"")}
    const f=only&&only!=="f"?"":dpFast(X,ds,d,H);if(f)ev("fast-"+ds,"Fast: "+f,["DTSTART;VALUE=DATE:"+ds.replace(/-/g,""),"DTEND;VALUE=DATE:"+dpAdd(ds,1).replace(/-/g,"")])}
  /* a line holds at most 75 bytes */
  const fold1=l=>{let o="",n=0;for(const c of l){const b=new Blob([c]).size;if(c==="\n")n=-1;else if(n+b>73){o+="\r\n ";n=1}o+=c;n+=b}return o};
  return {i:[...I],n:E.filter(x=>x==="BEGIN:VEVENT").length,s:["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Quran Tajweed Reader//Planner//EN",...E.map(fold1),"END:VCALENDAR",""].join("\r\n")}}
/* is a copy still in a calendar? 2 = perhaps in Google's, 1 = perhaps in a calendar file (it holds 30 days), 0 = no */
function dpInCal(c){return c==="g"?2:c&&dpAdd(c,30)>dpToday()?1:0}
/* the next day of a task from today on (its first day if there is none) */
function dpNext(t){let td=dpToday();const ds=t.s;if(t.r==="once"||ds>=td&&dpOn(t,ds))return ds;if(ds>td)td=ds;for(let i=0;i<800;i++){const d=dpAdd(td,i);if(dpOn(t,d))return d}return ds}
