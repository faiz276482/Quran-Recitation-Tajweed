/* 🎓 What the scholars say (owner, 2026-12-25): a Google search kept to sites of Salafi / Ahl-e-Hadith scholars (site: filter).
   The app copies nothing from them and judges nothing. A site goes in only when its scholars are of this school:
   islamqa.org (Ḥanafī rulings) is NOT islamqa.info. [address, name, languages] */
const SCH=[["islamqa.info","IslamQA (Shaykh al-Munajjid)",["en","ur","ar"]],["binbaz.org.sa","Shaykh Ibn Bāz",["ar"]],["binothaimeen.net","Shaykh Ibn ʿUthaymīn",["ar"]],["alifta.gov.sa","The Permanent Committee (al-Lajnah ad-Dāʾimah)",["ar"]],["urdufatwa.com","Muḥaddis Fatwā (Ahl-e-Hadith)",["ur"]]];
const SCH_L=[["en","English"],["ur","اردو"],["ar","العربية"]];
/* Google reads at most 32 words, the sites included */
function schURL(words,l){const w=String(words).replace(/["“”«»():]/g," ").split(/\s+/).filter(Boolean).slice(0,16).join(" "),S=SCH.filter(x=>!l||x[2].includes(l)).map(x=>"site:"+x[0]);return googleURL(w+" "+(S.length>1?"("+S.join(" OR ")+")":S[0]))}
/* Q = {en, ur, ar}: the words to search in each language, or {any}: what the user typed */
function schOpen(Q){const row=(u,t,s)=>`<a class="mfso" href="${u}" target="_blank" rel="noopener"><span aria-hidden="true">🎓</span><span><b>${t} ↗</b><small>${s}</small></span></a>`,names=l=>SCH.filter(x=>!l||x[2].includes(l)).map(x=>x[1]).join(" · ");
  csOpen("🎓 What the scholars say",`<p class="small">Opens Google, searching <b>only</b> these Salafi / Ahl-e-Hadith scholars’ sites.</p><div class="mfl">${Q.any?row(schURL(Q.any),`“${escH(Q.any.length>60?Q.any.slice(0,60)+"…":Q.any)}”`,names()):SCH_L.filter(([l])=>Q[l]).map(([l,t])=>row(schURL(Q[l],l),t,names(l))).join("")}</div>
   <p class="small">Google chooses the results, not this app: see who answered and read the whole answer. For your own case ask a scholar.</p>`)}
/* the hadith's own words, after its chain of narrators: from the first opening quote if there is one */
function schWords(t){t=String(t||"").replace(/\([^)]*\)/g," ");const q=t.search(/["“«]/);if(q>=0&&t.length-q>40)t=t.slice(q+1);else t=t.replace(/^\s*(It was )?Narrated[^:]*:/i,"");return t.replace(/[^\p{L}\p{M}\s'’-]/gu," ").split(/\s+/).filter(Boolean).slice(0,12).join(" ")}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-sch]");if(!b)return;e.preventDefault();
  if(b.dataset.sch!=="card"){schOpen({any:b.dataset.sch});return}
  const c=b.closest(".hd"),T=l=>{const x=c.querySelector(`.hdtr[data-tl=${l}]:not([data-ai])`);return x?schWords(x.textContent):""},ar=c.querySelector(".hdar"),r=c.querySelector(".hdref"),ref=r?r.firstChild.textContent.trim():"";
  const Q={en:T("en"),ur:T("ur"),ar:ar?dorarQuery(ar.textContent):""};schOpen(Q.en||Q.ur||Q.ar?Q:{any:ref})});
