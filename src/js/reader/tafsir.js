/* “History & scholars’ notes” under each āyah. Order (owner, 2026-12-30): Aḥsan al-Bayān first, then al-Mukhtaṣar / as-Saʿdī, then Ibn Kathīr; and the
   occasion of revelation (al-Wāḥidī). Loaded only when opened: Aḥsan al-Bayān (Urdu only) from the app's own /data/tafsir-ahsan/N.json
   (scripts/make_tafsir_ahsan.py), the others from the spa5k/tafsir_api dataset (texts as published on quran.com) */
const TF_BASES=["https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/","https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/"];
const TF_CACHE=new Map();
function tfSources(ur=LANG==="ur"){return [
  {k:"ahsan",title:"Tafsīr Aḥsan al-Bayān",by:"Hafiz Salahuddin Yusuf (d. 1441 AH), in Urdu",slug:"ahsan",l:"ur",one:1},
  {k:"short",title:ur?"Tafsīr as-Saʿdī":"Al-Mukhtaṣar — short explanation",by:ur?"ʿAbd ar-Raḥmān as-Saʿdī (d. 1376 AH), Urdu translation":"Tafsir Center for Quranic Studies (Riyadh)",slug:ur?"ur-tafsir-as-saadi-urdu":"en-tafsir-al-mukhtasar",l:ur?"ur":"en"},
  {k:"ik",title:"Tafsīr Ibn Kathīr",by:ur?"al-Ḥāfiẓ Ibn Kathīr (d. 774 AH), Urdu translation":"al-Ḥāfiẓ Ibn Kathīr (d. 774 AH), abridged English",slug:ur?"ur-tafseer-ibn-e-kaseer":"en-tafisr-ibn-kathir",l:ur?"ur":"en",
   more:ur?`<a href="https://kitabosunnat.com/kutub-library/tafseer-ibne-kaseer-takhreej-shuda-1" target="_blank" rel="noopener noreferrer">The edition with its hadith traced by Kamran Tahir and reviewed by Hafiz Zubair ʿAlī Zaʾī</a> (book scans in Urdu, on kitabosunnat.com)`:""},
  {k:"nuzul",title:"Occasion of revelation (Asbāb an-Nuzūl)",by:"al-Wāḥidī (d. 468 AH), English",slug:"en-asbab-al-nuzul-by-al-wahidi",l:"en",one:1,
   note:"Al-Wāḥidī collected the reports about why āyāt were revealed but did not grade them — some of their chains are weak, so check a report (e.g. with its hadith reference) before relying on it."}]}
/* the notes of one sūrah of Aḥsan al-Bayān, one text per āyah ("" = the book has none) */
function tfAhsan(s){const key="ahsan/"+s;if(!TF_CACHE.has(key)){const p=fetch(`/data/tafsir-ahsan/${s}.json`).then(r=>{if(!r.ok)throw new Error("offline");return r.json()});TF_CACHE.set(key,p);p.catch(()=>TF_CACHE.delete(key))}return TF_CACHE.get(key)}
async function tfGet(slug,s,a){if(slug==="ahsan")return (await tfAhsan(s))[a-1]||"";const key=slug+"/"+s+"/"+a;if(TF_CACHE.has(key))return TF_CACHE.get(key);
  const p=(async()=>{let missing=0;
    for(const b of TF_BASES){try{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),8000);
      const r=await fetch(b+key+".json",{signal:ctl.signal});clearTimeout(tm);if(r.status===404){missing++;continue}if(!r.ok)continue;
      const j=await r.json();return (j&&j.text||"").trim()}catch(e){}}
    if(missing)return "";throw new Error("offline")})();
  TF_CACHE.set(key,p);p.catch(()=>TF_CACHE.delete(key));return p}
function tfHTML(i){return `<button type="button" class="tfs" data-tfi="${i}"><span aria-hidden="true">📜</span><span>History &amp; scholars’ notes</span></button>`}
function tfFmt(t,l){const rtl=l!=="en";return t.split(/\n{1,}/).map(p=>p.trim()).filter(Boolean).slice(0,400).map(p=>`<p${rtl?` dir="rtl" lang="${l}" class="${l==="ur"?"tfur":"tfar"}"`:""}>${escH(p)}</p>`).join("")}
/* the sheet: which book, which language, the scholar's words (owner's drawing, 2026-12-26). It opens on the book read last, at first on Aḥsan al-Bayān (al-Mukhtaṣar for who reads in English); nothing loads before */
const TF={k:""};
function tfSheet(i){const s=SUR,a=i+1,el=csOpen(SURAHS[s-1][1]+" "+s+":"+a,`<p class="small">Explanations by scholars, not part of the Quran.</p><div class="cset tfp"></div><div class="lkbox tfo"></div>`);let ur=LANG==="ur",run=0;
  const draw=async()=>{const L=tfSources(ur),x=L.find(z=>z.k===(TF.k||(LANG==="ur"?"ahsan":"short"))),me=++run,o=el.querySelector(".tfo");
    el.querySelector(".tfp").innerHTML=csGrp("tfk",[["ahsan","Aḥsan al-Bayān"],["short",ur?"as-Saʿdī":"Mukhtaṣar"],["ik","Ibn Kathīr"],["nuzul","Why revealed"]],x.k)+(x.one?"":csGrp("tfl",[["en","English"],["ur","اردو","ur"]],ur?"ur":"en"));
    const head=`<b class="tft">${x.title}</b><p class="small">${x.by}</p>`;o.innerHTML=head+ldLine("Loading the tafsīr…");
    try{const t=await tfGet(x.slug,s,a);if(me!==run||!o.isConnected)return;
      o.innerHTML=head+(x.note&&t?`<p class="small tfnote">⚠️ ${x.note}</p>`:"")+(t?tfFmt(t,x.l):`<p class="small">${x.k==="ahsan"?"This tafsīr has no note on this āyah.":x.k==="nuzul"?"No occasion of revelation is recorded for this āyah in al-Wāḥidī’s book.":"Nothing for this āyah in this tafsīr — it is usually explained together with the āyāt just before it."}</p>${x.k==="ahsan"?`<button type="button" class="lksec tfnext">Read ${ur?"as-Saʿdī":"al-Mukhtaṣar"}</button>`:""}`)+(x.more?`<p class="small">${x.more}</p>`:"");try{quranLinks(o)}catch(_){}}
    catch(e){if(me===run&&o.isConnected)o.innerHTML=head+`<p class="small">Couldn’t load — check your connection.</p><button type="button" class="lksec tfretry">Try again</button>`}};
  el.addEventListener("click",e=>{const g=e.target.closest("[data-csg] button");if(g){const w=g.parentNode.dataset.csg;if(w==="tfk")TF.k=g.dataset.v;else ur=g.dataset.v==="ur";draw();return}
    if(e.target.closest(".tfretry"))draw();else if(e.target.closest(".tfnext")){TF.k="short";draw()}else if(e.target.closest(".tfo a[href^='#']"))el.remove()});
  draw()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button.tfs");if(b)tfSheet(+b.dataset.tfi)});
