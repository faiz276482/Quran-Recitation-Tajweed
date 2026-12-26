/* A ROW THAT OPENS AS A SHEET but stays where it is in the page (owner's drawing, 2026-12-26): a <details class="shd">, so everything inside keeps working
   (listeners of the page, live results). shdIn(title, html, button) = its inside; lkShd = the whole thing, as lkFold. Closed by ✕, the button, a tap beside it,
   a link inside it or another page. Never write "open" into it when it is drawn: it would jump up by itself. */
const shdIn=(t,html,ok="Done")=>`<div class="lkfb"><div class="cshd"><h3>${t}</h3><button type="button" data-shx class="csx" aria-label="Close">✕</button></div><div class="shb">${html}</div>${ok?`<button type="button" data-shx class="csdone">${ok}</button>`:""}</div>`;
const lkShd=({e,t,s="",cls="",at="",ok},html)=>`<details class="lkbox lkf shd ${cls}" ${at}><summary class="lkr"><span class="lki" aria-hidden="true">${e}</span><span><b>${escH(t)}</b>${s?`<small>${escH(s)}</small>`:""}</span></summary>${shdIn(escH(t),html,ok)}</details>`;
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;const d=t.closest(".shd[open]");if(d&&(t.closest("[data-shx]")||t.closest(".lkfb a[href^='#']")))setTimeout(()=>{d.open=false},0)});
addEventListener("keydown",e=>{if(e.key==="Escape"&&!document.querySelector(".pop")){const L=document.querySelectorAll(".shd[open]");if(L.length)L[L.length-1].open=false}});
document.addEventListener("toggle",e=>{const d=e.target;if(d.classList&&d.classList.contains("shd"))document.documentElement.classList.toggle("shdon",!!document.querySelector(".shd[open]"))},true);
addEventListener("hashchange",()=>{document.querySelectorAll(".shd[open]").forEach(d=>d.open=false);document.documentElement.classList.remove("shdon")});
