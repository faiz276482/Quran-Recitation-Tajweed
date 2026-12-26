/* “History & scholars’ notes” under each āyah: occasion of revelation (al-Wāḥidī) and tafsīr (Ibn Kathīr, al-Mukhtaṣar / as-Saʿdī),
   loaded only when opened, from the spa5k/tafsir_api dataset (texts as published on quran.com) */
const TF_BASES=["https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/","https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/"];
const TF_CACHE=new Map();
function tfSources(ur=LANG==="ur"){return [
  {k:"short",title:ur?"Tafsīr as-Saʿdī":"Al-Mukhtaṣar — short explanation",by:ur?"ʿAbd ar-Raḥmān as-Saʿdī (d. 1376 AH), Urdu translation":"Tafsir Center for Quranic Studies (Riyadh)",slug:ur?"ur-tafsir-as-saadi-urdu":"en-tafsir-al-mukhtasar",l:ur?"ur":"en"},
  {k:"ik",title:"Tafsīr Ibn Kathīr",by:ur?"al-Ḥāfiẓ Ibn Kathīr (d. 774 AH), Urdu translation":"al-Ḥāfiẓ Ibn Kathīr (d. 774 AH), abridged English",slug:ur?"ur-tafseer-ibn-e-kaseer":"en-tafisr-ibn-kathir",l:ur?"ur":"en"},
  {k:"nuzul",title:"Occasion of revelation (Asbāb an-Nuzūl)",by:"al-Wāḥidī (d. 468 AH), English",slug:"en-asbab-al-nuzul-by-al-wahidi",l:"en",
   note:"Al-Wāḥidī collected the reports about why āyāt were revealed but did not grade them — some of their chains are weak, so check a report (e.g. with its hadith reference) before relying on it."}]}
async function tfGet(slug,s,a){const key=slug+"/"+s+"/"+a;if(TF_CACHE.has(key))return TF_CACHE.get(key);
  const p=(async()=>{let missing=0;
    for(const b of TF_BASES){try{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),8000);
      const r=await fetch(b+key+".json",{signal:ctl.signal});clearTimeout(tm);if(r.status===404){missing++;continue}if(!r.ok)continue;
      const j=await r.json();return (j&&j.text||"").trim()}catch(e){}}
    if(missing)return "";throw new Error("offline")})();
  TF_CACHE.set(key,p);p.catch(()=>TF_CACHE.delete(key));return p}
function tfHTML(i){return `<button type="button" class="tfs" data-tfi="${i}"><span aria-hidden="true">📜</span><span>History &amp; scholars’ notes</span></button>`}
function tfFmt(t,l){const rtl=l!=="en";return t.split(/\n{1,}/).map(p=>p.trim()).filter(Boolean).slice(0,400).map(p=>`<p${rtl?` dir="rtl" lang="${l}" class="${l==="ur"?"tfur":"tfar"}"`:""}>${escH(p)}</p>`).join("")}
/* the sheet: which book, which language, the scholar's words (owner's drawing, 2026-12-26). It opens on the book read last; nothing loads before */
const TF={k:"short"};
function tfSheet(i){const s=SUR,a=i+1,el=csOpen(SURAHS[s-1][1]+" "+s+":"+a,`<p class="small">Explanations by scholars, not part of the Quran.</p><div class="cset tfp"></div><div class="lkbox tfo"></div>`);let ur=LANG==="ur",run=0;
  const draw=async()=>{const L=tfSources(ur),x=L.find(z=>z.k===TF.k)||L[0],me=++run,o=el.querySelector(".tfo");
    el.querySelector(".tfp").innerHTML=csGrp("tfk",[["short",ur?"as-Saʿdī":"Mukhtaṣar"],["ik","Ibn Kathīr"],["nuzul","Why revealed"]],x.k)+(x.k==="nuzul"?"":csGrp("tfl",[["en","English"],["ur","اردو","ur"]],ur?"ur":"en"));
    const head=`<b class="tft">${x.title}</b><p class="small">${x.by}</p>`;o.innerHTML=head+ldLine("Loading the tafsīr…");
    try{const t=await tfGet(x.slug,s,a);if(me!==run||!o.isConnected)return;
      o.innerHTML=head+(x.note&&t?`<p class="small tfnote">⚠️ ${x.note}</p>`:"")+(t?tfFmt(t,x.l):`<p class="small">${x.k==="nuzul"?"No occasion of revelation is recorded for this āyah in al-Wāḥidī’s book.":"Nothing for this āyah in this tafsīr — it is usually explained together with the āyāt just before it."}</p>`);try{quranLinks(o)}catch(_){}}
    catch(e){if(me===run&&o.isConnected)o.innerHTML=head+`<p class="small">Couldn’t load — check your connection.</p><button type="button" class="lksec tfretry">Try again</button>`}};
  el.addEventListener("click",e=>{const g=e.target.closest("[data-csg] button");if(g){const w=g.parentNode.dataset.csg;if(w==="tfk")TF.k=g.dataset.v;else ur=g.dataset.v==="ur";draw();return}
    if(e.target.closest(".tfretry"))draw();else if(e.target.closest(".tfo a[href^='#']"))el.remove()});
  draw()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button.tfs");if(b)tfSheet(+b.dataset.tfi)});
