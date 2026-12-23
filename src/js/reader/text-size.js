/* text size (all reader views): Arabic and translation, 70–200 % */
const FS_STEPS=[0.7,0.8,0.9,1,1.1,1.2,1.35,1.5,1.7,2];
function fsGet(k){const v=+store.get("fs-"+k);return FS_STEPS.includes(v)?v:1}
function fsApply(){$("reader").style.setProperty("--arfs",fsGet("ar"));$("reader").style.setProperty("--trfs",fsGet("tr"));$("surahView").style.setProperty("--arfs",fsGet("ar"))}
function fsRow(k,l){return `<div class="csr"><span>${l}</span><span class="csfs"><button type="button" data-fs="${k}" data-d="-1" aria-label="Smaller">−</button><output data-fso="${k}">${Math.round(fsGet(k)*100)}%</output><button type="button" data-fs="${k}" data-d="1" aria-label="Bigger">＋</button></span></div>`}
function fsBind(el){el.addEventListener("click",e=>{const b=e.target.closest("[data-fs]");if(!b)return;const k=b.dataset.fs,i=FS_STEPS.indexOf(fsGet(k)),n=FS_STEPS[Math.max(0,Math.min(FS_STEPS.length-1,i+ +b.dataset.d))];
  store.set("fs-"+k,n);fsApply();el.querySelector(`[data-fso="${k}"]`).textContent=Math.round(n*100)+"%"})}
fsApply();
