/* — Tasbīḥ counter — */
const TSB_SECS=["dhikr","praises","after"];let TSB=null;
function tsbLoad(){return Object.assign({target:33,count:0,total:0,rounds:0,mode:"digital",vib:true,dhikr:"",dh:250,hist:[]},store.get("tsb")||{})}
function tsbSave(){store.set("tsb",TSB);if(TSB&&TSB.dhikr){NZC[TSB.dhikr]=TSB.count;duSave()}}
function tsbList(){const seen=new Set(),out=[];for(const id of TSB_SECS){const s=DSEC.find(x=>x.id===id);if(!s)continue;const L=[];
  for(const k of s.items){if(k.startsWith("q:")||seen.has(k)||!nzd()[k])continue;seen.add(k);L.push({k,n:(s.cnt||{})[k]||nzd()[k].n||DCOUNT[k]||0})}out.push({s,L})}return out}
function tsbCount(k){for(const g of tsbList()){const x=g.L.find(y=>y.k===k);if(x)return x.n}return 0}
function renderTasbih(h){TSB=tsbLoad();
  const m=String(h||"").match(/^#tasbih\/([^\/]+)(?:\/(\d+))?$/);   /* opened from a dhikr card: #tasbih/<key>/<count> */
  if(m&&nzd()[m[1]]){const n=+m[2]||tsbCount(m[1]);TSB.dhikr=m[1];if(n>0)TSB.target=n;TSB.count=nzcGet(m[1],n>0?n:0);TSB.rounds=0;TSB.hist=[];tsbSave();try{history.replaceState(null,"","#tasbih")}catch(e){}}$("toolView").innerHTML=`<div id="tsbRoot"></div><div id="tsbSh"></div>`;tsbDraw()}
const SEG={0:"abcdef",1:"bc",2:"abdeg",3:"abcdg",4:"bcfg",5:"acdfg",6:"acdefg",7:"abc",8:"abcdefg",9:"abcdfg"},SEGP={a:"6,2 24,2 21,6 9,6",b:"26,4 26,24 23,21 23,7",c:"26,28 26,48 23,45 23,31",d:"6,50 24,50 21,46 9,46",e:"4,28 4,48 7,45 7,31",f:"4,4 4,24 7,21 7,7",g:"6,26 9,23 21,23 24,26 21,29 9,29"};
function tsbSeg(n){const t=String(n),p=t.padStart(Math.max(6,t.length),"x");
  return p.split("").map(c=>`<svg viewBox="0 0 30 52" class="sg" aria-hidden="true">${Object.keys(SEGP).map(k=>`<polygon points="${SEGP[k]}"${c!=="x"&&SEG[c].includes(k)?' class="on"':""}/>`).join("")}</svg>`).join("")}
/* the chosen dhikr, always shown above the counter: Arabic, transliteration, meaning, reference */
function tsbMaxH(){return Math.max(140,Math.round(innerHeight*.68))}
function tsbVars(){const h=Math.min(tsbMaxH(),Math.max(90,Math.round(+TSB.dh||250)));if(!TSB.dhikr||!nzd()[TSB.dhikr])return `--tsbh:84px;--tsbmax:400px`;   /* no dhikr chosen: the box is small, so the counter gets the room */
  return `--tsbh:${h}px`}
function tsbDhikr(){const S=TSB,k=S.dhikr,x=k&&nzd()[k];
  if(!x)return `<div class="panel tsbdh" style="height:auto"><button class="lkgo lkfull" data-tsb="list">Choose a dhikr to say</button></div>`;
  let h=nzDhikr(k,{n:0,nolink:1});const m=h.match(/<div class="hdplay">[\s\S]*?<\/div>/);
  if(m)h=h.replace(m[0],"").replace(/<div class="acacts">[\s\S]*?<\/div>/,`<div class="acacts"><button type="button" data-tsb="list">${icn("search")}Change</button><button type="button" data-dshare="${k}">${icn("share")}Share</button></div>`+m[0]);
  return `<div class="panel tsbdh"><div class="tsbdt"><b>${escH(dTitle(k))}</b></div><div class="tsbdbody">${h}</div><div class="tsbgrip" role="separator" aria-label="Drag to make the dhikr box taller or shorter" title="Drag to resize"></div></div>`}
/* drag the grip under the dhikr box (like a text area): the box gets taller or shorter and the counter takes what is left */
let TSB_DRAG=null;
$("toolView").addEventListener("pointerdown",e=>{const g=e.target.closest(".tsbgrip");if(!g||!TSB)return;e.preventDefault();
  TSB_DRAG={y:e.clientY,h:g.parentNode.getBoundingClientRect().height,id:e.pointerId,g};try{g.setPointerCapture(e.pointerId)}catch(_){}});
$("toolView").addEventListener("pointermove",e=>{if(!TSB_DRAG||e.pointerId!==TSB_DRAG.id)return;
  TSB.dh=Math.min(tsbMaxH(),Math.max(90,TSB_DRAG.h+e.clientY-TSB_DRAG.y));$("tsbRoot").style.setProperty("--tsbh",Math.round(TSB.dh)+"px")});
const tsbDragEnd=e=>{if(TSB_DRAG&&e.pointerId===TSB_DRAG.id){TSB_DRAG=null;tsbSave()}};
$("toolView").addEventListener("pointerup",tsbDragEnd);$("toolView").addEventListener("pointercancel",tsbDragEnd);
function tsbDraw(){const S=TSB,r=$("tsbRoot");if(!r)return;r.setAttribute("style",tsbVars());document.body.classList.toggle("tsbfull",S.mode==="full");
  if(S.mode==="full"){
    r.innerHTML=`<div class="tsbfs"><div class="tsbfsb"><button type="button" class="lkic" data-tsb="exit" aria-label="Leave full screen">✕</button><span>All together: <b data-tsbv="total"></b></span><button type="button" class="lkic" data-tsb="set" aria-label="Settings">${icn("gear")}</button></div>
     ${tsbDhikr()}
     <button type="button" class="tsbtap" data-tsb="tap" aria-label="Count"><span data-tsbv="count"></span><b>of <span data-tsbv="target"></span> <span class="tsbmsg" data-tsbv="msg"></span></b><small>Tap anywhere</small></button>
     <div class="tsbrow"><button type="button" class="lksec" data-tsb="undo">${icn("undo",18)} Undo</button><button type="button" class="lksec" data-tsb="edit">${icn("pen",18)} Target</button><button type="button" class="lksec" data-tsb="reset" aria-label="Reset this round to 0">${icn("redo",18)} Reset</button></div></div>`}
  else{
    r.innerHTML=`${lkHead("Tasbīḥ",{s:"All together: ",x:`<button class="lkic" data-tsb="set" aria-label="Settings">${icn("gear")}</button>`}).replace("All together: ",`All together: <span data-tsbv="total"></span>`)}
     ${tsbDhikr()}
     ${S.mode==="ring"?`<button type="button" class="tsbring" data-tsb="tap" aria-label="Count"><span><b data-tsbv="count"></b><small>of <span data-tsbv="target"></span></small><small class="tsbmsg" data-tsbv="msg"></small></span></button>`:`<div class="tsbdev"><svg class="tsbsvg" viewBox="0 0 285 347" aria-hidden="true"><defs><linearGradient id="tsbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a8f70"/><stop offset=".55" stop-color="#1f6a50"/><stop offset="1" stop-color="#0f3d2d"/></linearGradient><linearGradient id="tsbH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>
      <path d="M142 0C205 0 256 30 275 82C290 122 288 152 279 192C271 226 262 252 250 282C236 319 205 347 142 347C80 347 49 319 35 282C23 252 14 226 6 192C-3 152 -5 122 10 82C29 30 80 0 142 0Z" fill="url(#tsbG)"/>
      <path d="M142 0C205 0 256 30 275 82C290 122 288 152 279 192C271 226 262 252 250 282C236 319 205 347 142 347C80 347 49 319 35 282C23 252 14 226 6 192C-3 152 -5 122 10 82C29 30 80 0 142 0Z" fill="url(#tsbH)"/>
      <path d="M142 6C200 6 249 34 268 84" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"/></svg>
      <div class="tsblcd" data-tsbv="lcd" role="img"></div><div class="tsbprog"><i data-tsbv="bar"></i></div><p class="small tsbmsg" data-tsbv="msg"></p>
      <p class="tsbof">of <span data-tsbv="target"></span></p><button class="tsbbtn" data-tsb="tap" aria-label="Count">Tap</button></div>`}
     <div class="tsbrow"><button type="button" class="lksec" data-tsb="undo">${icn("undo",18)} Undo</button><button type="button" class="lksec" data-tsb="edit">${icn("pen",18)} Target</button><button type="button" class="lksec" data-tsb="reset" aria-label="Reset this round to 0">${icn("redo",18)} Reset</button></div>`}
  refLinks(r);tsbUpd()}
function tsbUpd(){const S=TSB,q=k=>document.querySelectorAll(`[data-tsbv=${k}]`);
  q("total").forEach(e=>e.textContent=S.total);q("target").forEach(e=>e.textContent=S.target);q("count").forEach(e=>e.textContent=S.count);
  const s=String(S.count);q("lcd").forEach(e=>{e.innerHTML=tsbSeg(S.count);e.setAttribute("aria-label",String(S.count))});
  document.querySelectorAll(".tsbring").forEach(e=>e.style.setProperty("--p",Math.min(100,S.count/S.target*100)+"%"));
  q("bar").forEach(e=>e.style.width=Math.min(100,S.count/S.target*100)+"%");
  q("msg").forEach(e=>e.textContent=S.count>=S.target?"✓ Target reached":(S.rounds?`Round ${S.rounds+1}`:""))}
function tsbPush(){TSB.hist.push([TSB.count,TSB.rounds,TSB.total]);if(TSB.hist.length>200)TSB.hist.shift()}
function tsbTap(){const S=TSB;tsbPush();if(S.count>=S.target){S.count=0;S.rounds++}S.count++;S.total++;tsbSave();tsbUpd();
  if(S.vib&&navigator.vibrate)try{navigator.vibrate(S.count>=S.target?[120,70,120,70,200]:40)}catch(e){}}
function tsbSheet(h){$("tsbSh").innerHTML=`<div class="tsbbd" data-tsb="close"></div><div class="tsbsh" role="dialog" aria-modal="true"><button class="tsbx" data-tsb="close" aria-label="Close" title="Close">✕</button>${h}</div>`}
function tsbClick(e){const b=e.target.closest("[data-tsb]");if(!b||!TSB||!/^#tasbih(\/|$)/.test(location.hash))return;const a=b.dataset.tsb,S=TSB;
  if(a==="tap")return tsbTap();
  if(a==="undo"){const h=S.hist.pop();if(h){[S.count,S.rounds,S.total]=h;tsbSave();tsbUpd()}return}
  if(a==="reset"){tsbPush();S.count=0;S.rounds=0;tsbSave();tsbUpd();return}
  if(a==="rtotal"){$("tsbSh").innerHTML="";colAsk("Reset the total?","The total count goes back to 0.","Reset",()=>{tsbPush();S.total=0;tsbSave();tsbUpd()});return}
  if(a==="close"){$("tsbSh").innerHTML="";return}
  if(a==="exit"){S.mode="digital";tsbSave();tsbDraw();return}
  if(a==="mode"){S.mode=b.dataset.m;tsbSave();$("tsbSh").innerHTML="";tsbDraw();return}
  if(a==="vib"){S.vib=b.checked;tsbSave();return}
  if(a==="vtest"){const m=$("tsbVM");if(!navigator.vibrate){m.textContent="This browser can’t vibrate (iPhone and some browsers don’t allow it).";return}
    let ok=false;try{ok=navigator.vibrate([80,60,80])}catch(e){}m.textContent=ok?"Sent. If you felt nothing, turn on touch vibration in your phone’s sound settings and turn off battery saver.":"The browser refused to vibrate.";return}
  if(a==="edit"){tsbSheet(`<h2>How many times?</h2>
     <div class="tsbpre">${[3,10,33,34,99,100,500,1000].map(n=>`<button data-tsb="tgt" data-n="${n}"${n===S.target?' aria-pressed="true"':""}>${n}</button>`).join("")}</div>
     <label class="lkfld" style="margin-top:14px">Or another number<input id="tsbN" type="number" inputmode="numeric" min="1" max="100000" value="${S.target}"></label>
     <div class="lkpair" style="margin-top:12px"><button class="lkgo" data-tsb="tgtok">Save</button><button class="lksec" data-tsb="close">Cancel</button></div>`);return}
  if(a==="tgt"||a==="tgtok"){const n=a==="tgt"?+b.dataset.n:Math.round(+$("tsbN").value);if(!(n>=1&&n<=100000))return;S.target=n;tsbSave();$("tsbSh").innerHTML="";tsbUpd();return}
  if(a==="set"){const M=(m,e,t,s)=>`<button type="button" class="lkr lkn" data-tsb="mode" data-m="${m}" aria-pressed="${S.mode===m}"><span class="lki" aria-hidden="true">${e}</span><span><b>${t}</b><small>${s}</small></span>${S.mode===m?`<span class="lktag">Chosen</span>`:""}</button>`;
    tsbSheet(`<h2>Tasbīḥ settings</h2><div class="lkbox">${M("digital","📟","Digital counter","A hand counter with a screen")}${M("ring","⭕","Big circle","The ring fills up to your target")}${M("full","📱","Full screen","Tap anywhere, without looking")}</div>
     <div class="lkbox"><label class="ntr"><span><b>Shake at each tap</b><small>A longer one at the end of a round, on phones that can</small></span><input type="checkbox" data-tsb="vib"${S.vib?" checked":""}></label><button type="button" class="lkr" data-tsb="vtest"><span class="lki" aria-hidden="true">📳</span><span><b>Test it</b><small id="tsbVM"></small></span></button></div>
     <div class="lkbox">${lkRow({e:"🔊",t:"Voice and qari",at:"data-dset"})}${lkRow({e:"🗑️",t:"Set “all together” back to 0",at:'data-tsb="rtotal"'})}</div>
     <p class="small">Your count is saved on this phone only.</p><button data-tsb="close" class="lkgo lkfull">Done</button>`);return}
  if(a==="list"){setTimeout(()=>{const on=document.querySelector("#tsbSh .tsbit.on");if(on)on.scrollIntoView({block:"center"})},40);tsbSheet(`<h2>What will you say?</h2><p class="small" style="margin:0 0 8px">From the Duʿāʾ &amp; Dhikr section. Picking one sets the target to its usual count.</p>
     <input class="search" id="tsbQ" type="search" placeholder="Search: English, Urdu, Arabic or subhanallah" aria-label="Search the dhikr" autocomplete="off" enterkeyhint="search"><p class="small hide" id="tsbNo" role="status">Nothing found. Try fewer letters.</p>
     <button class="tsbit" data-tsb="pick" data-k=""><b>No dhikr — just count</b></button>
     ${tsbList().map(g=>`<h3 class="tsbgh">${escH(g.s.t)}</h3>${g.L.map(x=>`<button class="tsbit${x.k===S.dhikr?" on":""}" data-tsb="pick" data-k="${x.k}"><span class="tsbih"><b>${escH(dTitle(x.k))}</b>${x.n?`<span class="small">×${x.n}</span>`:""}</span><span class="tsbar" lang="ar" dir="rtl">${escH(nzd()[x.k].ar)}</span><span class="tsben">${escH(NZ_EN[x.k]||nzd()[x.k].en||"")}</span></button>`).join("")}`).join("")}
     <button data-tsb="close" style="margin-top:10px;width:100%">Close</button>`);return}
  if(a==="pick"){const k=b.dataset.k;S.dhikr=k;const n=k?tsbCount(k):0;if(n>0)S.target=n;S.count=k?nzcGet(k,n):0;S.rounds=0;S.hist=[];tsbSave();$("tsbSh").innerHTML="";tsbDraw();return}}
$("toolView").addEventListener("click",tsbClick);
/* the search box of the dhikr list: every typed word, or all of it written together (“subhanallah”), in the title, Arabic, transliteration, English or Urdu */
const tsbKey=s=>fold(String(s||"").replace(/\{[^:{}]*:([^{}]*)\}/g,"$1")).replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/[^\p{L}\p{N}]/gu,"");let TSB_T={};
function tsbFind(q){const W=q.trim().split(/\s+/).map(tsbKey).filter(Boolean),all=W.join("");let n=0;
  document.querySelectorAll("#tsbSh .tsbit").forEach(b=>{const k=b.dataset.k,x=k&&nzd()[k];if(x&&!TSB_T[k])TSB_T[k]=[dTitle(k),x.ar,x.tr,NZ_EN[k]||x.en,x.ur].map(tsbKey);
    const T=k&&TSB_T[k],hit=!all||!!T&&(T.some(t=>t.includes(all))||W.every(w=>T.some(t=>t.includes(w))));b.classList.toggle("hide",!hit);if(hit)n++});
  document.querySelectorAll("#tsbSh .tsbgh").forEach(h=>{let e=h.nextElementSibling,on=false;while(e&&e.matches(".tsbit")){on=on||!e.classList.contains("hide");e=e.nextElementSibling}h.classList.toggle("hide",!on)});$("tsbNo").classList.toggle("hide",n>0)}
$("toolView").addEventListener("input",e=>{if(e.target.id==="tsbQ")tsbFind(e.target.value)});
