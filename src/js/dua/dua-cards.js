/* DUʿĀʾ SWIPE CARDS (owner's redesign, 2026-12-26): a section is a list; tapping a duʿāʾ (#dua-s-<section>/<key>) shows the same list as cards side
   by side, swiped left and right. Same markup, same players: css/dua.css lays it out. The texts are filled in when a card comes near.
   Today's counts of the morning and evening adhkār are kept (dua-cnt = {p: half of the day, c: {key: count}}) and start again at the next half. */
const DU_DAY=["morning","evening"],DU_CNT=[...DU_DAY,"after"];   /* DU_CNT: said and counted one after the other, with ticks in the list */
function duHalf(){const d=new Date();return khDate(d)+(d.getHours()<14?"a":"b")}
function duLoad(){const x=store.get("dua-cnt"),p=duHalf();if(!x||x.p!==p){if(DU_P&&DU_P!==p)for(const s of DU_DAY)for(const k of DSEC.find(y=>y.id===s).items)delete NZC[k];DU_P=p;return}
  if(DU_P!==p){DU_P=p;for(const k in x.c)if(!NZC[k])NZC[k]=x.c[k]}}
let DU_P="";
function duSave(){const c={};for(const s of DU_DAY)for(const k of DSEC.find(y=>y.id===s).items)if(NZC[k])c[k]=NZC[k];store.set("dua-cnt",{p:duHalf(),c})}
/* how often k is said in section s */
function duMax(k,s){return k.startsWith("q:")?DQ[k.slice(2)].n||1:(s.cnt||{})[k]||(nzd()[k]||{}).n||DCOUNT[k]||1}
function duDone(s){duLoad();return s.items.filter(k=>nzcGet(k)>=duMax(k,s)).length}
/* the green card on the duʿāʾ page: what is said at this time of the day */
function duNow(){const h=new Date().getHours(),id=h>=4&&h<14?"morning":h>=14&&h<20?"evening":"sleep",s=DSEC.find(x=>x.id===id);if(!s)return "";const day=DU_DAY.includes(id),n=day?duDone(s):0;
  return `<a class="qcont dunow" href="#dua-s-${id}"><span><small>Now</small><b>${escH(s.t)}</b>${day?`<span class="pwbar" aria-hidden="true"><i style="width:${100*n/s.items.length}%"></i></span>`:""}<small>${day?`${n} of ${s.items.length} done`:`${s.items.length} duʿāʾ`}</small></span><i>Go on</i></a>`}
/* the count button at the foot of a card in the morning and evening adhkār, also when it is said once */
const duCntB=(k,n)=>{const v=nzcGet(k,n);return `<button type="button" class="rlmid rlcnt${v>=n?" done":""}" data-nzc="${k}" data-max="${n}" data-c="${v}" style="--v:${v/n}"><i></i><span class="rlb"><b>${v}</b> / ${n}</span><small>${n>1?"Tap to count":"Tap when said"}</small></button>`};
function duCnt(k,n){const v=nzcGet(k,n);return `<div class="nzcw"><button type="button" class="nzcnt${v>=n?" done":""}" data-nzc="${k}" data-max="${n}" data-c="${v}">${n>1?"Tap to count":"Tap when said"} · <b>${v}</b> / ${n}</button><button type="button" class="lkic" data-nzr="${k}" aria-label="Start the count again">${icn("redo")}</button></div>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-nzr]");if(b){delete NZC[b.dataset.nzr];nzcSync();duSave()}});
function duTick(s){duLoad();document.querySelectorAll(".dsec:not(.cards)>li").forEach((li,i)=>{const k=s.items[i],n=duMax(k,s),v=nzcGet(k);li.classList.toggle("ok",v>=n);const x=li.querySelector(".dx");if(x)x.textContent=v?`${Math.min(v,n)} / ${n}`:n>1?"×"+n:""})}
/* swipe cards, shared by the duʿāʾ sections, “The prayer, step by step” and the hadith of a chapter: ol.rail > li > (details >) .dbody. fill(i) = the html of card i, asked for when
   it is next to the one on the screen; at = the first card; hash(i) = its address, which follows the card ·
   bar(i) = the bottom bar for card i (railNav, or a counter) · pick() = its middle button · out(d) = Before on the first / Next on the last card · done(el, i) = after a card is filled */
const railNav=(i,n,note,t)=>`<button type="button" data-rl="-1">${icn("left")}Before</button><button type="button" class="rlmid" data-rl="pick"><i style="width:${100*Math.min(i+1,n)/n}%"></i><b>${t||`${i+1} / ${n}`}</b><small>${note}</small></button><button type="button" data-rl="1">${icn("right")}Next</button>`;
function railCards(ol,{at,fill,hash,bar,pick,out,done}){const L=[...ol.children],one=i=>{const b=L[i]&&L[i].querySelector(".dbody");if(!b||b.innerHTML)return false;b.innerHTML=fill(i);done?done(b,i):refLinks(b);return true},
  /* the two beside it now, the next ones while the phone is idle, so that fast swiping never meets an empty card */
  near=()=>{for(const d of[0,1,-1])one(at+d);const on=()=>whenIdle(()=>{if(ol.isConnected&&[2,-2,3,-3].some(d=>one(at+d)))on()});on()};
  const N=bar&&document.createElement("nav"),draw=()=>{ol.dataset.at=at;L.forEach((l,i)=>l.classList.toggle("on",i===at));if(!N)return;N.innerHTML=bar(at);for(const [d,k] of [[-1,-1],[1,L.length]]){const b=N.querySelector(`[data-rl="${d}"]`);if(b)b.disabled=at+d===k&&!(out&&out(d,1))}};
  if(N){N.className="rlbar";N.setAttribute("aria-label","Cards");ol.after(N);N.onclick=e=>{const b=e.target.closest("[data-rl]");if(!b)return;const d=+b.dataset.rl;if(!d)return pick();if(L[at+d])go(at+d,1);else if(out)out(d)}}
  ol.style.setProperty("--rt",Math.round(ol.getBoundingClientRect().top+scrollY)+"px");
  L.forEach(l=>{if(l.querySelector("details"))l.firstElementChild.open=true});near();draw();
  const go=(i,sm)=>{const li=L[i];if(li)ol.scrollTo({left:li.offsetLeft-ol.offsetLeft-(ol.clientWidth-li.clientWidth)/2,behavior:sm?"smooth":"instant"})};ol.railGo=go;
  requestAnimationFrame(()=>go(at));setTimeout(()=>{if(ol.isConnected&&!ol.dataset.moved)go(at)},120);let t=0;
  ol.addEventListener("scroll",()=>{ol.dataset.moved=1;clearTimeout(t);t=setTimeout(()=>{const m=ol.scrollLeft+ol.clientWidth/2;let b=0,bd=1e9;L.forEach((li,i)=>{const x=Math.abs(li.offsetLeft-ol.offsetLeft+li.clientWidth/2-m);if(x<bd){bd=x;b=i}});
    if(b!==at){at=b;near();draw();history.replaceState(null,"",hash(at))}},90)},{passive:true});
  /* another page opened: take the cards away, or their layout (no footer, no scroll buttons) would stay on every page; coming back draws them again */
  const gone=()=>setTimeout(()=>{if(ol.isConnected&&ol.offsetParent)return;removeEventListener("hashchange",gone);ol.remove();N&&N.remove()},0);addEventListener("hashchange",gone);
  ol.addEventListener("keydown",e=>{if(e.target!==ol)return;if(e.key==="ArrowRight")go(at+1,1);if(e.key==="ArrowLeft")go(at-1,1)})}
/* a section that is said again and again (after every prayer): when all of it was counted, it starts again at 0 */
function duFresh(s){if(!DU_DAY.includes(s.id)&&s.items.every(k=>nzcGet(k)>=duMax(k,s)))for(const k of s.items)delete NZC[k]}
function duCards(ol,s,open){duLoad();duFresh(s);railCards(ol,{at:Math.max(0,s.items.indexOf(open)),fill:i=>dCard(s.items[i],s.id),hash:i=>`#dua-s-${s.id}/${encodeURIComponent(s.items[i])}`,
   /* every duʿāʾ has its counter at the bottom, also one said once (owner, 2026-12-26: 0 / N, never the card's number, which stands on the card) */
   bar:i=>{const k=s.items[i],n=duMax(k,s);return `<button type="button" data-nzr="${k}" aria-label="Start the count again">${icn("redo")}Reset</button>${duCntB(k,n)}${n>1&&!k.startsWith("q:")?`<a class="nzcl" href="#tasbih/${k}/${n}" aria-label="Count it in the Tasbīḥ counter"><span aria-hidden="true">📿</span>Tasbīḥ</a>`:`<button type="button" data-rl="1">${icn("right")}Next</button>`}`}});
  if(DPA.go===s.id){DPA.go="";setTimeout(()=>dPlayAll(s),300)}}
document.addEventListener("click",e=>{if(!e.target.closest("[data-nzc],[data-nzr]"))return;setTimeout(()=>{duSave();const m=/^#dua-s-(morning|evening|after)|^#namaz-(after)/.exec(location.hash);if(m&&!document.querySelector(".dsec.rail"))duTick(DSEC.find(x=>x.id===(m[1]||m[2])))},0)});
