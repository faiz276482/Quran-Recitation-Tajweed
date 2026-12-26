/* small things used on many screens (functions only: they can be called from any part, also at start-up) */
/* Netlify puts its badge over the bottom right corner on its own addresses only: css/netlify-badge.css makes room for it */
function nlBadge(host){return /\.netlify\.app$/i.test(host)}
if(nlBadge(location.hostname))document.documentElement.classList.add("nl");
/* a row of buttons where the chosen ones are pressed: pressed(buttons, b => is it chosen) */
function pressed(els,on){els.forEach(b=>b.setAttribute("aria-pressed",String(!!on(b))))}
/* a button that removes something with a note asks once: the first tap shows msg and returns false, the second returns true */
function sureTap(b,msg){if(b.dataset.sure)return true;b.dataset.sure=1;b.textContent=msg;return false}
/* a tick box of the settings: get() at start, set(v) saves and redraws */
function tickBox(id,on,set){$(id).checked=on;$(id).addEventListener("change",()=>set($(id).checked))}
/* a file to the phone's downloads */
function saveFile(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
/* one prayer / Hijri setting (nz-set) */
function nzPut(k,v){const S=nzSet();S[k]=v;store.set("nz-set",S)}
/* the ONE pop-up over the page (settings sheet, Share, What's new, Customize home, “Continue reciting?”). close = what closes it, besides a tap
   outside and Esc (Esc closes only the top one). Its box gets its look from #id / cls in the styles; a new one with the same id replaces the old. */
function popUp(id,label,html,{cls="",close}={}){const old=$(id);if(old)old.remove();const el=document.createElement("div");el.id=id;el.className=("pop "+cls).trim();
  el.setAttribute("role","dialog");el.setAttribute("aria-label",label);el.innerHTML=html;document.body.appendChild(el);if(id!=="pickSheet")selWatch(el);
  el.addEventListener("click",e=>{if(e.target===el||close&&e.target.closest(close))el.remove()});
  const esc=e=>{if(!el.isConnected)removeEventListener("keydown",esc);else if(e.key==="Escape"&&[...document.querySelectorAll(".pop")].pop()===el){el.remove();removeEventListener("keydown",esc)}};addEventListener("keydown",esc);return el}
/* search pages opened in a new tab: the words must be Arabic for Dorar */
/* small work for a moment when the phone has nothing else to do */
function whenIdle(f){return window.requestIdleCallback?requestIdleCallback(f,{timeout:300}):setTimeout(f,30)}
function dorarURL(q){return "https://dorar.net/hadith/search?q="+encodeURIComponent(q)}
function googleURL(q){return "https://www.google.com/search?q="+encodeURIComponent(q)}
/* bring something into view and tint it for a moment */
function flashAt(el,cls="duhl",block="start"){el.scrollIntoView({block});el.classList.add(cls);setTimeout(()=>el.classList.remove(cls),2500)}
