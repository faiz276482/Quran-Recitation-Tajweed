/* small things used on many screens (functions only: they can be called from any part, also at start-up) */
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
