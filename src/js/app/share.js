/* sharing: the phone's own share sheet (WhatsApp, Telegram…) where available, else a menu. Texts come from the app's data, never typed. */
function shareSheet(d){const old=$("shSheet");if(old)old.remove();const full=d.text+"\n\n"+d.url,E=encodeURIComponent;
  const el=document.createElement("div");el.id="shSheet";el.setAttribute("role","dialog");el.setAttribute("aria-label","Share");
  el.innerHTML=`<div class="sh"><b>Share ${escH(d.title)}</b><div class="shg">
   <a href="https://wa.me/?text=${E(full)}" target="_blank" rel="noopener"><span>💬</span>WhatsApp</a>
   <a href="https://t.me/share/url?url=${E(d.url)}&text=${E(d.text)}" target="_blank" rel="noopener"><span>✈️</span>Telegram</a>
   <a href="https://www.facebook.com/sharer/sharer.php?u=${E(d.url)}" target="_blank" rel="noopener"><span>📘</span>Facebook</a>
   <a href="https://twitter.com/intent/tweet?text=${E(d.title)}&url=${E(d.url)}" target="_blank" rel="noopener"><span>𝕏</span>X</a>
   <a href="mailto:?subject=${E(d.title)}&body=${E(full)}"><span>✉️</span>Email</a>
   <a href="sms:?&body=${E(full)}"><span>📱</span>SMS</a>
   <button data-shc="t"><span>📋</span>Copy text</button><button data-shc="l"><span>🔗</span>Copy link</button></div>
   <pre>${escH(full)}</pre><p class="small" id="shMsg" style="margin:8px 0" aria-live="polite"></p><button data-shx style="width:100%">Close</button></div>`;
  el.addEventListener("click",async e=>{if(e.target===el||e.target.closest("[data-shx]")){el.remove();return}
    const c=e.target.closest("[data-shc]");if(c){try{await navigator.clipboard.writeText(c.dataset.shc==="t"?full:d.url);$("shMsg").textContent="Copied."}catch(_){$("shMsg").textContent="Couldn’t copy — select the text above."}}});
  document.body.appendChild(el)}
function shareAyah(i){const a=AY[i]||{},ref=`${SURAHS[SUR-1][1]} ${SUR}:${i+1}`;let tr="";try{tr=trText(i)[0]||""}catch(_){}
  return shareIt({title:"Quran "+ref,text:`${a.ar||""} ﴿${toAr(i+1)}﴾\n\n${tr}\n— Quran, ${ref}`,url:shUrl("#surah-"+SUR+"-"+(i+1))})}
async function shareIt(d){d.text=d.text.trim()+(d.app?"":"\n\n— via Quran Tajweed Reader");
  if(navigator.share){try{await navigator.share({title:d.title,text:d.text,url:d.url});return}catch(e){if(e&&e.name==="AbortError")return}}
  shareSheet(d)}
const shUrl=h=>location.origin+"/"+h;
document.addEventListener("click",e=>{const t=e.target.closest("#shareApp,#shareB,[data-dshare],[data-hshare]");if(!t)return;e.preventDefault();e.stopPropagation();
  if(t.id==="shareApp")return shareIt({app:1,title:"Quran Tajweed Reader",text:"Quran Tajweed Reader — read the whole Quran with colour-coded tajweed and your favourite qari, check your recitation from memory, authentic hadith and duʿāʾ with references, prayer times, masjids near you, Ḥajj & Ramaḍān guides and a zakat calculator. Free, no ads, works offline.",url:location.origin+"/"});
  if(t.id==="shareB")return shareAyah(cur);
  if(t.dataset.dshare){const k=t.dataset.dshare;
    if(k.startsWith("q:")){const q=DQ[k.slice(2)]||{};
      (async()=>{const parts=[];for(const [s,a] of (q.q||[])){let T=TEXTS[s];
          if(!T){try{const r=await Promise.race([fetch("data/surahs/"+s+".json"),new Promise((_,j)=>setTimeout(j,3000))]);T=(await r.json()).texts}catch(_){}}
          const nm="Quran, "+SURAHS[s-1][1]+(a?" "+s+":"+a:"");
          if(T&&a&&T[a-1])parts.push(T[a-1].ar+" ﴿"+toAr(a)+"﴾\n— "+nm);else if(T&&!a&&T.length<=11)parts.push(T.map((x,i)=>x.ar+" ﴿"+toAr(i+1)+"﴾").join(" ")+"\n— "+nm);else parts.push(nm)}
        shareIt({title:q.t||"Duʿāʾ",text:`${q.t||""}\n\n${parts.join("\n\n")}\n\n${q.ref||""}`,url:shUrl("#dua-"+k)})})();return}
    const x=nzd()[k]||{};let ti="";try{ti=dTitle(k)}catch(_){}
    return shareIt({title:ti||"Duʿāʾ",text:`${ti}\n\n${x.ar||""}\n\n${(typeof NZ_EN!=="undefined"&&NZ_EN[k])||x.en||""}\n— ${x.ref||""}`,url:shUrl("#dua-"+k)})}
  if(t.dataset.hshare){const [b,n]=t.dataset.hshare.split("|"),art=t.closest("article"),ar=art&&art.querySelector(".hdar"),shut=x=>!!x.closest("details.hdaid:not([open])")   /* AI translations are shared only if the reader opened them */,
      L=x=>x.dataset.tl==="ur"?"Urdu":"English",all=art?[...art.querySelectorAll(".hdtr")].filter(x=>!shut(x)):[],aiL=all.filter(x=>x.dataset.ai).map(L),apiN=all.filter(x=>!x.dataset.ai).length,
      wAi=aiL.length>1?"🤖 Warning: both translations below (marked 🤖) were written by AI from the Arabic only; no scholar has checked them. Please verify them before relying on them.":"🤖 Warning: the "+aiL[0]+" translation below (marked 🤖) was written by AI from the Arabic only; no scholar has checked it. Please verify it before relying on it.",
      wApi="The translation"+(apiN>1?"s":"")+" below "+(apiN>1?"are":"is")+" as fetched from hadith-api (Fawaz Ahmed's open dataset); please verify the meaning.",seen={},   /* the warning goes ABOVE the first translation of its kind, not at the end */
      trs=all.map(x=>{const k=x.dataset.ai?"ai":"api",h=seen[k]?"":(seen[k]=1,(k==="ai"?wAi:wApi)+"\n");return h+(k==="ai"?"🤖 ":"")+x.textContent}).join("\n\n"),
      aiShut=art?[...art.querySelectorAll("details.hdaid:not([open])")].map(d=>d.dataset.ail==="ur"?"Urdu":"English"):[],shutNote=aiShut.length?"(An AI-written "+aiShut.join(" and ")+" translation is available for this hadith in Quran Tajweed Reader but is not included in this message.)":"",
      nts=art?[...art.querySelectorAll(".hdwarn,.hdai")].filter(x=>!shut(x)&&x!==art.querySelector("p.hdsn"))   /* the first p.hdsn is already in grNote (snw) */.map(x=>x.textContent.trim()).filter(x=>x&&!x.startsWith("🤖")).join("\n"):"",
      grs=art?[...art.querySelectorAll(".hdgr span")].map(x=>x.textContent.trim()).filter(Boolean):[],snw=art&&art.querySelector("p.hdsn")?art.querySelector("p.hdsn").textContent.trim():"",grNote=grs.length?"🏷️ Gradings as fetched from hadith-api (Fawaz Ahmed's open dataset) — please verify: "+grs.join(" · ")+(snw?"\n"+snw:""):snw?"🏷️ "+snw:(b==="bukhari"||(b==="muslim"&&+n>92))?"🏷️ Ṣaḥīḥ — in "+HB_LABEL[b]+", accepted by the scholars of hadith (scholars' ruling"+(b==="bukhari"?", except its unconnected muʿallaq reports, which are judged one by one":"")+"). Source: the app's note on this collection — there is no individual grade, and it is NOT a grade fetched from hadith-api. Please verify on Dorar or sunnah.com if in doubt.":(art&&art.querySelector(".djt.dj-no")&&/Not graded/.test(art.querySelector(".djt.dj-no").textContent))?"🏷️ Not graded in hadith-api.":"",ref=hLabel(b,n,art&&art.dataset.an);
    return shareIt({title:ref,text:`${ar?ar.textContent:""}\n\n${trs}${shutNote?"\n\n"+shutNote:""}${grNote?"\n\n"+grNote:""}${nts?"\n\n"+nts:""}\n— ${ref}`,url:shUrl("#hadith-"+b+"-"+n)})}
},true);
