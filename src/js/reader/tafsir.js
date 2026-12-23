/* “History & scholars’ notes” under each āyah: occasion of revelation (al-Wāḥidī) and tafsīr (Ibn Kathīr, al-Mukhtaṣar / as-Saʿdī),
   loaded only when opened, from the spa5k/tafsir_api dataset (texts as published on quran.com) */
const TF_BASES=["https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/","https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/"];
const TF_CACHE=new Map();
function tfSources(){const ur=LANG==="ur";return [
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
function tfHTML(i){return `<details class="tfs" data-tfi="${i}"><summary>📜 History &amp; scholars’ notes</summary><div class="tfsb">
  <p class="small" style="margin:6px 0">Explanations by scholars — not part of the Quran. Tap a section to load it.</p>
  ${tfSources().map(x=>`<details class="tfsec" data-tfk="${x.k}"><summary><b>${x.title}</b> <span class="small">· ${x.by}</span></summary><div class="tfo"></div></details>`).join("")}</div></details>`}
function tfFmt(t,l){const rtl=l!=="en";return t.split(/\n{1,}/).map(p=>p.trim()).filter(Boolean).slice(0,400).map(p=>`<p${rtl?` dir="rtl" lang="${l}" class="${l==="ur"?"tfur":"tfar"}"`:""}>${escH(p)}</p>`).join("")}
async function tfOpen(sec){const o=sec.querySelector(".tfo");if(o.dataset.done)return;const i=+sec.closest(".tfs").dataset.tfi,x=tfSources().find(z=>z.k===sec.dataset.tfk);if(!x)return;
  o.innerHTML=`<p class="small">Loading…</p>`;
  try{const t=await tfGet(x.slug,SUR,i+1);o.dataset.done="1";
    o.innerHTML=(x.note&&t?`<p class="small tfnote">⚠️ ${x.note}</p>`:"")+(t?tfFmt(t,x.l):`<p class="small">${x.k==="nuzul"?"No occasion of revelation is recorded for this āyah in al-Wāḥidī’s book.":"Nothing for this āyah in this tafsīr — it is usually explained together with the āyāt just before it."}</p>`);try{quranLinks(o)}catch(_){}}
  catch(e){o.innerHTML=`<p class="small">Couldn’t load — check your connection. <button class="bm tfretry">Retry</button></p>`}}
document.addEventListener("toggle",e=>{const d=e.target;if(d.classList&&d.classList.contains("tfsec")&&d.open)tfOpen(d)},true);
document.addEventListener("click",e=>{const b=e.target.closest(".tfretry");if(b){const sec=b.closest(".tfsec");delete sec.querySelector(".tfo").dataset.done;tfOpen(sec)}});
