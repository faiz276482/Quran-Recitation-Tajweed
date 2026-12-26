/* text size, 70–200 %: ar = Arabic and tr = translation in the reader views, ha / ht = Arabic / translation of a hadith, mus = the Muṣḥaf's own Arabic size (owner, 2026-12-24:
   pinching there changes only the Muṣḥaf); until it is set it follows ar */
const FS_STEPS=[0.7,0.8,0.9,1,1.1,1.2,1.35,1.5,1.7,2];
function fsGet(k){const v=+(store.get("fs-"+k)??(k==="mus"?store.get("fs-ar"):0));return FS_STEPS.includes(v)?v:1}
function fsApply(){$("reader").style.setProperty("--arfs",fsGet("ar"));$("reader").style.setProperty("--trfs",fsGet("tr"));$("surahView").style.setProperty("--arfs",fsGet("ar"));$("musView").style.setProperty("--arfs",fsGet("mus"));$("hadithView").style.setProperty("--hafs",fsGet("ha"));$("hadithView").style.setProperty("--htfs",fsGet("ht"))}
function fsSet(k,n,a){const m=k==="mus"&&view==="mus";if(m&&!a)a=musAnchor();store.set("fs-"+k,n);fsApply();if(m)musResize(a)}   /* a = the place to keep (musAnchor) */
function fsRow(k,l){return `<div class="csr"><span>${l}</span><span class="csfs"><button type="button" data-fs="${k}" data-d="-1" aria-label="Smaller">−</button><output data-fso="${k}">${Math.round(fsGet(k)*100)}%</output><button type="button" data-fs="${k}" data-d="1" aria-label="Bigger">＋</button></span></div>`}
function fsBind(el){el.addEventListener("click",e=>{const b=e.target.closest("[data-fs]");if(!b)return;const k=b.dataset.fs,i=FS_STEPS.indexOf(fsGet(k)),n=FS_STEPS[Math.max(0,Math.min(FS_STEPS.length-1,i+ +b.dataset.d))];
  fsSet(k,n);el.querySelector(`[data-fso="${k}"]`).textContent=Math.round(n*100)+"%"})}
fsApply();
