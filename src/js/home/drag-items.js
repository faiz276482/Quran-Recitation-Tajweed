/* drag tiles AND blocks straight on the home screen (opened from the Customize sheet) */
const HMED={on:false,drag:null};
function hmGridSave(){const g=$("hmGrid"),C=hmCfg(),ks=[],hs=[];[...g.children].forEach(e=>{const k=hmKey(e);if(!k)return;if(!ks.includes(k))ks.push(k);if(e.classList.contains("hmx")&&!hs.includes(k))hs.push(k)});
  store.set("home-cfg",{o:ks,h:hs.concat(C.h.includes("weather")?["weather"]:[])})}
function hmEdit(on){const mv=$("menuView"),g=$("hmGrid");if(!mv||!g)return;HMED.on=on;mv.classList.toggle("hmedit",on);
  const old=$("hmBar");if(old)old.remove();mv.querySelectorAll(".hmtg,.hmov").forEach(x=>x.remove());
  if(!on){document.removeEventListener("keydown",hmEsc);return}
  const bar=document.createElement("div");bar.className="hmbar";bar.id="hmBar";bar.innerHTML=`<span><b>Hold and drag to move</b><small>✕ hides it, ＋ brings it back</small></span><button type="button" id="hmEdDone">Done</button>`;
  mv.insertBefore(bar,g);const {M}=hmItems();
  [...g.children].forEach(e=>{const k=hmKey(e);if(!k)return;
    const inert=e.matches(":empty,.hide,[hidden]")||(e.id==="hmInstall"&&![...e.children].some(c=>!c.hidden));if(inert)return;
    if(!e.classList.contains("mt")){const o=document.createElement("span");o.className="hmov";o.innerHTML=icn("grip",18,3)+`<span>${escH(M[k]?M[k].l:k)}</span>`;(e.querySelector(":scope>summary")||e).appendChild(o)}
    const t=document.createElement("button");t.type="button";t.className="hmtg";t.setAttribute("aria-label","Hide or show this item");t.textContent=e.classList.contains("hmx")?"＋":"✕";(e.querySelector(":scope>summary")||e).appendChild(t)});
  document.addEventListener("keydown",hmEsc);bar.scrollIntoView({block:"start",behavior:"smooth"})}
function hmEsc(e){if(e.key==="Escape")hmEdit(false)}
document.addEventListener("click",e=>{const T=e.target&&e.target.closest?e.target:null;if(!T)return;
  if(T.closest("#hmCfg")){hmOpen();return}
  if(T.closest("#hmEdDone")){hmEdit(false);return}
  if(T.closest("#hmTiles")){const sh=$("hmSheet");if(sh)sh.remove();hmEdit(true);return}
  if(!HMED.on){const it=T.closest("#hmGrid>.hmnw");if(it)hmMarkSeen(it);return}
  const tg=T.closest(".hmtg");
  if(tg){e.preventDefault();e.stopPropagation();const a=tg.closest("#hmGrid>*");a.classList.toggle("hmx");tg.textContent=a.classList.contains("hmx")?"＋":"✕";hmGridSave();return}
  if(T.closest("#hmGrid>*")){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener("pointerdown",e=>{if(!HMED.on||!e.target.closest||e.target.closest(".hmtg"))return;const it=e.target.closest("#hmGrid>*");if(!it)return;
  {const r0=it.getBoundingClientRect();HMED.g=[e.clientX-r0.left,e.clientY-r0.top]}HMED.drag=it;dragOn(true);it.classList.add("hmdrag");dragFollow(it,e,HMED.g,1.06);try{it.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()});
document.addEventListener("pointermove",e=>{const d=HMED.drag;if(!d)return;d.style.pointerEvents="none";const el=document.elementFromPoint(e.clientX,e.clientY);d.style.pointerEvents="";
  const o=el&&el.closest&&el.closest("#hmGrid>*");
  if(o&&o!==d){const r=o.getBoundingClientRect(),wide=!o.classList.contains("mt")||!d.classList.contains("mt"),
      after=wide?e.clientY>r.top+r.height/2:(e.clientY>r.bottom-r.height*.35||(e.clientY>r.top+r.height*.35&&e.clientX>r.left+r.width/2)),ref=after?o.nextSibling:o;
    if(ref!==d&&ref!==d.nextSibling){const sn=flipSnap([...d.parentNode.children].filter(x=>x!==d));o.parentNode.insertBefore(d,ref);flipPlay(sn)}}
  dragFollow(d,e,HMED.g,1.06);
  if(e.clientY<90)scrollBy(0,-14);else if(e.clientY>innerHeight-90)scrollBy(0,14)});
const hmDrop=()=>{const d=HMED.drag;if(!d)return;dragOn(false);d.classList.remove("hmdrag");dragSettle(d);HMED.drag=null;hmGridSave()};
document.addEventListener("pointerup",hmDrop);document.addEventListener("pointercancel",hmDrop);
try{hmSeenInit(hmItems().ord)}catch(e){}
