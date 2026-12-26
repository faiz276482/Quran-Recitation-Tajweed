/* the checker's own settings and hints, ONE copy for Āyah by āyah ("ay"), Full sūrah ("hz") and the duʿāʾ sheet ("pt") (owner, 2026-12-26) */
/* the tag that stands beside every recite button and opens the sheet */
const chkTag=k=>`<button type="button" class="chktag" data-chkx="${k}">🧪 Experimental <span aria-hidden="true">ⓘ</span></button>`;
/* checker (model), passes and what "experimental" means; el = also right for a sheet that only shows the two choices */
function chkVals(el){chkSync();el.querySelectorAll(".chkP").forEach(x=>x.value=String(chkPasses()));document.querySelectorAll(".pop").forEach(selPaint)}
/* the two choices as rows of a settings card */
const chkRows=()=>csRow("Checker",`<select class="chkQ" aria-label="Recitation checker quality"><option value="std">Standard</option><option value="high">High accuracy</option></select>`,"High is slower: 83 MB, once")+csRow("How to check",`<select class="chkP" aria-label="How many passes the final check makes"><option value="1">Once, fast</option><option value="2">Twice, surer</option></select>`);
function chkSheet(k){const el=csOpen("Recitation checker",csBox("",chkRows())+`<button type="button" class="lksec lkfull" data-chkre="${k}">↻ Check my last recording again</button><p class="lklab">🧪 Experimental</p><p class="small">${k==="pt"?`The checker (<a href="#sources">HisnLabs tajweed-v2</a>) was built for the Qurʾān; here it follows ordinary vowelled Arabic and marks only clear mistakes — a wrong, missing or added letter or vowel — not tajweed fine points. It can miss a mistake or mark a correct word: confirm with your teacher.`:$("hzExp").innerHTML}</p>`);
  chkVals(el);el.addEventListener("change",()=>setTimeout(ptLook,0));el.addEventListener("click",e=>{if(e.target.closest("[data-chkre],a"))el.remove()})}
/* many words marked wrong: more often the checker's hearing than the reciter, so offer the surer ways it has not used yet */
function chkTip(k,bad,n){const one=chkPasses()===1,std=chkQ()==="std",box=document.querySelector(`[data-chktip="${k}"]`);if(!box)return;
  box.innerHTML=bad>1&&bad/n>=.3&&(one||std)?`<div class="chktip"><b>Many words marked wrong?</b><p>The checker may have misheard you. Check the same recording in a surer way:</p><div>${one?`<button type="button" data-chkgo="2" data-k="${k}">Check twice</button>`:""}${std?`<button type="button" data-chkgo="high" data-k="${k}">High accuracy<small>slower · 83 MB, once</small></button>`:""}</div></div>`:""}
document.addEventListener("click",e=>{const t=e.target.closest("[data-chkx]");if(t){if(!PT.rec&&!HZ.rec&&!live)chkSheet(t.dataset.chkx);return}
  const g=e.target.closest("[data-chkgo]");if(!g||CHKRUN.on)return;
  if(g.dataset.chkgo==="2"){store.set("chk-passes","2")}else chkSet("high");chkVals(document);ptLook();const f=CHKRE[g.dataset.k];f&&f()});
document.querySelectorAll("[data-chktag]").forEach(d=>d.innerHTML=chkTag(d.dataset.chktag));
