/* ===== the ONE loading look (owner, 2026-12-24): every place that loads or works uses one of these, never its own =====
   ldSay(el, text)   a status line: text with “…” gets the turning ring, any other text is plain (so the same call also ends it)
   ldLine(html)      the same as HTML, for a box that is being filled          ldPage(text, sub)  the big one, for a whole page or list
   ldOn / ldOff(btn) the ring inside a button                                  busyStart(text)    the small pill at the top; returns “done”
   dlShow / dlHide   the download bar at the top (name, {got, total, cached})  dlRead             reads a file and moves that bar
   DL.stop[name] = how to give up that download: then the bar has ■ Stop, which asks first (dlAsk)
   barSet(bar, got, total)  any .dlbar; without a total it keeps moving        jovShow…           the full-screen card with ■ Stop */
const SPIN=`<span class="spin" aria-hidden="true"></span>`,LD_WORK=/^(?!Record|Listen|Finish the word)(?:(?![.!?✓]\s).)*…/;
function ldSay(el,t){if(!el)return;t=t||"";if(!LD_WORK.test(t)){el.textContent=t;return}
  let x=el.querySelector(":scope>.ldt");if(!x){el.innerHTML=SPIN+`<span class="ldt"></span>`;x=el.lastChild}x.textContent=t}
const ldLine=h=>`<p class="small" role="status">${SPIN}${h}</p>`;
const ldPage=(t,sub)=>`<div class="hdload" role="status" aria-live="polite"><span class="spin big" aria-hidden="true"></span><b>${escH(t)}</b>${sub?`<small>${escH(sub)}</small>`:""}</div>`;
function barSet(bar,got,total){if(!bar)return;bar.classList.toggle("ind",!total);bar.firstElementChild.style.width=total?Math.min(100,100*got/total)+"%":""}
/* full-screen “checking” card while a recitation is being judged */
let jovOn=false;
const CHKRUN={stopped:false,on:false};   /* the one final check that is running now (any mode): ■ Stop checking sets .stopped and ends the checker */
/* ONE full-screen card (#jov) with ONE ■ Stop button, shared: the recitation checker (chkBegin) and smart hadith search
   (hssRun) each register what Stop does and its label with jovStopBtn; jovHide clears it */
let JOVSTOP=null,JOVDL=null;   /* JOVDL = the downloads this card may be waiting for: Stop then asks first, like the bar */
function jovStopBtn(label,fn,dl){JOVSTOP=fn;JOVDL=dl;const b=$("jovStop");b.textContent=label;b.classList.remove("hide")}
function chkBegin(t,h){CHKRUN.stopped=false;CHKRUN.on=true;jovShow(t,h,"Checking");jovStopBtn("■ Stop checking",chkStopNow,/checker/)}
function chkStopNow(){if(!CHKRUN.on)return;CHKRUN.stopped=true;engStop("stopped")}
function jovShow(t,h,aria){jovOn=true;const j=$("jov");if(aria)j.setAttribute("aria-label",aria);j.classList.remove("hide");barSet($("jovBar"));jovText(t,h)}
function jovText(t,h){if(!jovOn)return;if(t)$("jovT").textContent=t;if(h!=null)$("jovS").textContent=h}
/* part i of n of a long recording: the bar on the card shows how far it is; no part = it just keeps moving */
function jovPart(p){if(p&&p[1]>1)barSet($("jovBar"),p[0]-0.5,p[1]);else barSet($("jovBar"))}
function jovHide(){CHKRUN.on=false;jovOn=false;JOVSTOP=null;$("jov").classList.add("hide");$("jovStop").classList.add("hide")}
/* fetch(url,{quiet:1}) = no pill: for everything fetched ahead or in the background, where nobody waits */
/* small “loading…” pill for anything fetched from the network: hadith, tafsir, Dorar, translations, surah data, recitation audio */
const BUSY={m:new Map(),id:0,t:0};
function busyStart(label){const id=++BUSY.id;BUSY.m.set(id,label);busyDraw();let done=false;return ()=>{if(done)return;done=true;BUSY.m.delete(id);busyDraw()}}
function busyDraw(){const el=$("busyPill");if(!el)return;clearTimeout(BUSY.t);
  if(BUSY.m.size){BUSY.t=setTimeout(()=>{if(BUSY.m.size){$("busyTx").textContent=[...BUSY.m.values()].pop();el.classList.add("on")}},300)}else el.classList.remove("on")}
function busyLabel(u){u=String(u||"");
  if(/hadith-api/.test(u))return "Loading hadith…";if(/tafsir_api/.test(u))return "Loading tafsīr…";if(/dorar/.test(u))return "Searching Dorar…";
  if(/alquran\.cloud|api\.alquran/.test(u))return "Loading translation…";if(/everyayah|islamic\.network/.test(u))return "Loading the qari’s recitation…";
  if(/data\/surahs/.test(u))return "Loading surah…";if(/^blob:|^data:/.test(u))return null;return "Loading…"}
{const _f=window.fetch.bind(window);window.fetch=function(u,o){if(o&&o.quiet)return _f(u,o);const lb=busyLabel(typeof u==="string"?u:u&&u.url);if(!lb)return _f(u,o);const done=busyStart(lb);
  return _f(u,o).then(r=>{const ct=r.headers.get("content-type")||"";if(!r.ok||!/json|text/.test(ct)){done();return r}
    const c=r.clone();c.text().then(done,done);return r},e=>{done();throw e})}}
/* recitation and translation audio: show “loading” while the player is buffering */
function ldOn(b){b&&b.classList&&b.classList.add("ld")}function ldOff(b){b&&b.classList&&b.classList.remove("ld")}
/* ask the browser to keep the app's saved files (models, hadith…) when the phone runs low on space */
function keepData(){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
/* start a worker from its text blocks in the page; the shared download part (js-dl) always comes first */
const workerOf=(...ids)=>new Worker(URL.createObjectURL(new Blob([["js-dl",...ids].map(id=>document.getElementById(id).textContent).join("\n")],{type:"text/javascript"})));
/* any download can be given up midway (owner, 2026-12-24): ■ Stop asks once, says what is lost, then ends it. stop[name] = how;
   keep[name] = what to say when nothing is lost. The code that waited for the download gets the error “stopped” (dlGone) */
const DL={name:"",on:false,stop:{},keep:{}},dlGone=e=>/^stopped|abort/i.test(e&&(e.name==="AbortError"?"abort":e.message)||e||"");
function dlAsk(name){colAsk("Stop this download?",DL.keep[name]||`The ${escH(name)} has not finished downloading. If you stop now, <b>its progress is lost</b>: the next time it starts from the beginning.`,"■ Stop the download",()=>DL.stop[name](),{id:"dlAsk",no:"Keep downloading"})}
document.addEventListener("click",e=>{if(e.target.id==="dlX")dlAsk(DL.name)});
/* the one text for a model's download; after the last byte it says so, because starting the model still takes a moment */
const dlMB=x=>(x/1e6).toFixed(x<1e7?1:0),dlDone=m=>!m.cached&&!m.n&&m.total>0&&m.got>=m.total;
const dlText=(name,m)=>m.cached?`Loading the ${name} from this phone…`:dlDone(m)?`Download finished. Getting the ${name} ready…`:`Downloading the ${name} (one time): ${dlMB(m.got)} of ${dlMB(Math.max(m.total,m.got))} MB`;
/* download bar for any model (recitation checker, natural voice) */
function dlShow(name,m){const el=document.getElementById("dlToast");if(!el)return;const tot=Math.max(m.total||0,m.got||0),ind=!!m.cached||!tot||dlDone(m);
  document.getElementById("dlTx").textContent=m.n?`Saving the ${name}`:dlText(name,m).split(":")[0];
  document.getElementById("dlPc").textContent=m.n?`${m.n[0]} / ${m.n[1]} āyāt`:ind?"":`${dlMB(m.got)} / ${dlMB(tot)} MB · ${Math.min(100,Math.round(100*m.got/tot))}%`;
  DL.name=name;DL.on=!m.cached&&!!DL.stop[name];$("dlX").classList.toggle("hide",!DL.on);
  barSet(document.getElementById("dlFill").parentNode,m.n?m.n[0]:m.got,m.n?m.n[1]:ind?0:tot);el.classList.add("on")}
/* read a fetched file; a slow one (= really downloading, over half a second) shows on the download bar. G = {n:{},t:start}: files that share one bar */
async function dlRead(name,r,guess,G,key){G=G||{n:{},t:performance.now()};if(!r.body||!r.body.getReader)return r.blob();const rd=r.body.getReader(),parts=[];let got=0;
  for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;G.n[key||""]=got;
    if(performance.now()-G.t>500){const g=Object.values(G.n).reduce((a,x)=>a+x,0);dlShow(name,{got:g,total:Math.max(g,guess)})}}
  return new Blob(parts,{type:r.headers.get("content-type")||""})}
function dlHide(){DL.on=false;const q=$("dlAsk");if(q)q.remove();const el=document.getElementById("dlToast");el&&el.classList.remove("on")}
function busyMedia(el,label,btns){let done=null,held=[];const on=()=>{if(!done)done=busyStart(label);if(btns){try{held=btns().filter(Boolean)}catch(e){held=[]}held.forEach(ldOn)}},off=()=>{if(done){done();done=null}held.forEach(ldOff);held=[]};
  el.addEventListener("loadstart",()=>{if(el.getAttribute("src"))on()});el.addEventListener("waiting",on);
  ["playing","canplay","pause","error","ended","emptied","abort"].forEach(ev=>el.addEventListener(ev,off))}

