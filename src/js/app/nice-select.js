/* A PHONE'S OWN DROPDOWN NEVER SHOWS IN A SHEET (owner's drawing, 2026-12-26). Nothing to call: popUp() watches every sheet (selWatch).
   A <select> stays in the page as it was (its value, its change event, its code), only hidden; in front of it stand
   pills when there are 2–4 short choices, else a button with the chosen name that opens the list (pickSheet).
   Code that sets a value without a change event calls selPaint(el) afterwards. data-plain on a select leaves it alone. */
function selNice(s){const O=[...s.options],pl=O.length>1&&O.length<5&&O.every(o=>o.textContent.trim().length<(O.length<4?20:17))&&!(s.closest(".ntr")&&O.map(o=>o.textContent.trim()).join("").length>16);   /* beside its label in one row there is no room for long pills */
 let b=s.nextElementSibling;
  if(!b||!b.classList.contains("pk")){b=document.createElement("span");b.className="pk";s.after(b);s.classList.add("lkhid");s.tabIndex=-1}
  b.classList.toggle("pkp",pl);const cur=s.selectedOptions[0],lab=escH(s.getAttribute("aria-label")||"");
  const h=pl?O.map((o,i)=>`<button type="button" data-pki="${i}" aria-pressed="${o===cur}"${s.disabled?" disabled":""}>${escH(o.textContent.trim())}</button>`).join("")
    :`<button type="button" data-pkl aria-haspopup="dialog"${lab?` aria-label="${lab}: ${escH(cur?cur.textContent.trim():"")}"`:""}${s.disabled?" disabled":""}><span>${escH(cur?cur.textContent.trim():"")}</span></button>`;
  if(b._h!==h){b._h=h;b.innerHTML=h}}
function selPaint(root){root.querySelectorAll("select:not([data-plain])").forEach(selNice)}
function selWatch(el){selPaint(el);const m=new MutationObserver(L=>{if(L.some(r=>!(r.target.closest&&r.target.closest(".pk"))&&![...r.addedNodes].every(n=>n.classList&&n.classList.contains("pk"))))selPaint(el)});m.observe(el,{childList:true,subtree:true})}
function selPut(s,i){if(s.selectedIndex===i)return;s.selectedIndex=i;s.dispatchEvent(new Event("change",{bubbles:true}));if(s.isConnected)selNice(s)}
/* the list of choices, over the sheet it was opened from */
function pickSheet(s){const t=s.getAttribute("aria-label")||(s.closest(".csr,label")||{innerText:""}).innerText.split("\n")[0]||"Choose",O=[...s.options];
  const el=popUp("pickSheet",t,`<div class="cs"><div class="cshd"><h3>${escH(t)}</h3><button data-csx class="csx" aria-label="Close">✕</button></div><div class="csb">${O.length>12?`<input type="search" class="pkq" placeholder="Search" aria-label="Search">`:""}${O.map((o,i)=>{const g=o.parentNode.label||"",n=!i||g!==(O[i-1].parentNode.label||"");return (n?(i?"</div>":"")+(g?`<p class="lklab">${escH(g)}</p>`:"")+`<div class="lkbox">`:"")+`<button type="button" class="lkr pko" data-i="${i}" aria-pressed="${i===s.selectedIndex}"><span><b>${escH(o.textContent.trim())}</b></span></button>`}).join("")}</div></div></div>`,{close:"[data-csx]"});
  const q=el.querySelector(".pkq");if(q)q.oninput=()=>el.querySelectorAll(".pko").forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(q.value.trim().toLowerCase()));
  const on=el.querySelector("[aria-pressed=true]");if(on)on.scrollIntoView({block:"center"});
  el.addEventListener("click",e=>{const b=e.target.closest(".pko");if(b){el.remove();selPut(s,+b.dataset.i)}})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".pk button");if(!b)return;e.preventDefault();const s=b.closest(".pk").previousElementSibling;b.dataset.pki!==undefined?selPut(s,+b.dataset.pki):pickSheet(s)});
document.addEventListener("change",e=>{if(e.target.matches&&e.target.matches("select.lkhid"))selNice(e.target)});
