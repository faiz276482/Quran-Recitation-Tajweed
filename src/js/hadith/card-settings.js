/* per-card settings (sheet): same controls as the page top, reachable from the card itself */
function csOpen(title,rows){const old=$("csSheet");if(old)old.remove();
  const el=document.createElement("div");el.id="csSheet";el.setAttribute("role","dialog");el.setAttribute("aria-label",title);
  el.innerHTML=`<div class="cs"><div class="cshd"><h3>${escH(title)}</h3><button data-csx class="csx" aria-label="Close">✕</button></div><div class="csb">${rows}</div><button data-csx class="csdone">Done</button></div>`;
  el.addEventListener("click",e=>{if(e.target===el||e.target.closest("[data-csx]"))el.remove()});
  const esc=e=>{if(e.key==="Escape"||!el.isConnected){el.remove();removeEventListener("keydown",esc)}};addEventListener("keydown",esc);
  document.body.appendChild(el);return el}
function csKeep(card,fn){const id=card&&card.id,top=card?card.getBoundingClientRect().top:0;fn();const c=id&&document.getElementById(id);if(c)scrollBy(0,c.getBoundingClientRect().top-top)}
const csGrp=(g,list,cur)=>`<div class="vt" data-csg="${g}" role="group">${list.map(([v,l,lg])=>`<button data-v="${v}" aria-pressed="${v===cur}"${lg?` lang="${lg}"`:""}>${l}</button>`).join("")}</div>`;
function ttsOpts(l){const cur=store.get("tts-voice-"+l)||"",vs=ttsVoices(l);let h=`<option value="">${vs.length?"Phone: best available":"Phone default (no "+TTS_NAMES[l]+" voice installed)"}</option>`;
  if(l==="ar")h=`<option value="piper"${cur==="piper"?" selected":""}>Natural voice — on this phone (~82 MB once)</option>`+h;
  for(const v of vs)h+=`<option value="${escH(v.voiceURI)}"${cur===v.voiceURI?" selected":""}>${escH(v.name)}${v.localService===false?" (online)":""}</option>`;return h}
const csVoice=ls=>ls.map(l=>`<div class="csr"><span>${TTS_NAMES[l]} voice</span><select data-csv="${l}" aria-label="${TTS_NAMES[l]} voice">${ttsOpts(l)}</select></div>`).join("")+`<p class="small" style="margin:0 0 6px">The natural voice is optional (one-time download); without it the phone’s own voice is used.</p>`;
function csBindAudio(el){el.addEventListener("change",e=>{const s=e.target;
  if(s.dataset.csv){store.set("tts-voice-"+s.dataset.csv,s.value);ttsStop();try{arPrewarm()}catch(_){}}
  else if(s.hasAttribute("data-csu")){store.set("tts-userec",s.checked);ttsStop()}
  else if(s.hasAttribute("data-csq")){$("rec").value=s.value;$("rec").dispatchEvent(new Event("change"));try{dQuranStop()}catch(_){}}})}
const csQari=()=>`<div class="csr"><span>🎙 Qari</span><select data-csq aria-label="Qari (reciter)">${$("rec").innerHTML.replace(`value="${$("rec").value}"`,`value="${$("rec").value}" selected`)}</select></div>`;
function dSettings(btn){const card=btn.closest(".nzdk"),q=card.dataset.dq;
  const el=csOpen(q?"Settings · qari":"Settings · audio",q?csQari()+`<p class="small">Qari recitations come from EveryAyah / Islamic Network.</p>`
    :csVoice(["ar"].concat(card.querySelector(".nzur")?["ur"]:[],["en"]))+(card.dataset.au?`<label class="csr"><span>Use the real recording when there is one</span><input type="checkbox" data-csu${store.get("tts-userec")!==false?" checked":""}></label>`:""));
  csBindAudio(el)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-dset]");if(b){e.preventDefault();dSettings(b)}});
function hSettings(btn){const card=btn.closest(".hd"),bk=(card.querySelector("[data-hbm]")||{dataset:{hbm:"|"}}).dataset.hbm.split("|")[0],ur=HB_URDU.has(bk);
  const el=csOpen("Settings · "+(card.querySelector(".hdref")?card.querySelector(".hdref").firstChild.textContent.trim():"hadith"),
   `<label class="csr"><span>Show English translation</span><input type="checkbox" data-hst="en"${HTR.en?" checked":""}></label><label class="csr"><span>Show Urdu translation <span lang="ur">(اردو)</span></span><input type="checkbox" data-hst="ur"${HTR.ur?" checked":""}></label>${ur?"":`<p class="small" style="margin:-4px 0 8px">This book has no Urdu.</p>`}
    <div class="csr"><span>Darjah tag follows</span><select data-csg="g" aria-label="Scholar for the darjah tag">${["Al-Albani","Zubair Ali Zai","Shuaib Al Arnaut"].map(x=>`<option value="${x}"${x===HGRADER?" selected":""}>${HG_NAME[x]}</option>`).join("")}</select></div>
    ${csVoice(["ar"].concat(HTR.en?["en"]:[],HTR.ur&&ur?["ur"]:[]))}`);
  csBindAudio(el);
  el.addEventListener("click",e=>{const b=e.target.closest(".vt button");
    if(b){el.remove();setLang(b.dataset.v);hRefresh(card.id);return}
    });
  el.addEventListener("change",e=>{if(e.target.dataset.hst){hTrSet(e.target.dataset.hst,e.target.checked);el.remove();hRefresh(card.id);try{offRefresh()}catch(_){}return}if(e.target.dataset.csg==="g"){HGRADER=e.target.value;try{localStorage.setItem("hadith-grader",JSON.stringify(HGRADER))}catch(_){}el.remove();hRefresh(card.id)}})}
$("hdBody").addEventListener("click",e=>{const t=e.target;
  const sy=t.closest("[data-hsay]");if(sy){hSay(sy);return}
  const hv=t.closest("[data-hset]");if(hv){hSettings(hv);return}
  if(t.closest("[data-hdr]")){const btn=t.closest("[data-hdr]"),card=t.closest(".hd");let bx=card.querySelector(".drbox");
    if(bx){bx.remove();btn.textContent="🔎 Dorar";btn.setAttribute("aria-expanded","false");return}
    const arEl=card.querySelector(".hdar"),q0=arEl?dorarQuery(arEl.textContent):"";
    card.querySelector(".hdtop").insertAdjacentHTML("afterend",dorarBox(q0,!q0));
    bx=card.querySelector(".drbox");bx.querySelector(".drOut").insertAdjacentHTML("beforebegin",hGoogleLink(card,!q0));btn.textContent="🔎 Dorar ▴";btn.setAttribute("aria-expanded","true");
    bx.scrollIntoView({behavior:"smooth",block:"nearest"});dorarRun(bx,bx.querySelector(".drQ").value);return}
  if(t.closest(".drGo")||t.closest(".drRetry")){const bx=t.closest(".drbox"),q=bx.querySelector(".drQ").value.trim();if(q)dorarRun(bx,q);return}
  const ib=t.closest(".djI");if(ib){const x=ib.closest(".dj").nextElementSibling,op=x.classList.toggle("hide");ib.setAttribute("aria-expanded",String(!op));return}
  const go=t.closest("[data-hgo]");if(go){location.hash=go.dataset.hgo;return}
  const lg=t.closest("[data-htt]");if(lg){hTrSet(lg.dataset.htt,!HTR[lg.dataset.htt]);hRefresh();try{offRefresh()}catch(e){}return}
  if(t.id==="hdRetry"){renderHadith();return}
  if(t.id==="hssGo"){hssRun();return}
  if(t.id==="hssMore"){hssMore(10);return}
  if(t.id==="hdGo"){const v=parseFloat($("hdN").value),b=location.hash.split("-")[1];if(!v)return;if(b==="muslim"){const h=refHref("muslim",Math.floor(v));if(!h){$("hdN").value="";$("hdN").placeholder="Not in this library — try another";return}location.hash=h;return}location.hash=`#hadith-${b}-${v}`;return}
  const hb=t.closest("[data-hbm]");if(hb){const [b,ns]=hb.dataset.hbm.split("|"),n=+ns,x=hbGet(b,n);
    if(x){if(x.note&&!hb.dataset.sure){hb.dataset.sure=1;hb.textContent="Tap again — removes the note too";return}HBM=HBM.filter(y=>y!==x)}
    else{const card=hb.closest(".hd"),tr=card.querySelector(".hdtr:not([data-ai])");HBM.push({b,n,t:Date.now(),s:(tr||card.querySelector(".hdar")||{textContent:""}).textContent.slice(0,140)})}
    saveHBM();hRefresh(hb.closest(".hd")&&hb.closest(".hd").id);return}
  const hn=t.closest("[data-hnote]");if(hn){const card=hn.closest(".hd");let ed=card.querySelector(".hdnote");if(ed){ed.remove();return}
    const [b,ns]=hn.dataset.hnote.split("|"),x=hbGet(b,+ns);
    card.querySelector(".hdtop").insertAdjacentHTML("afterend",`<div class="panel hdnote"><textarea rows="3" maxlength="2000" placeholder="Your note on this hadith…" aria-label="Note">${escH(x&&x.note||"")}</textarea><div class="row2"><button data-hsave="${b}|${ns}">Save note</button>${x&&x.note?`<button data-hdel="${b}|${ns}">Delete note</button>`:""}<button data-hcancel>Cancel</button></div><p class="small" style="margin:6px 0 0">Saving a note also bookmarks this hadith. Notes stay on this device.</p></div>`);
    card.querySelector(".hdnote textarea").focus({preventScroll:true});card.querySelector(".hdnote").scrollIntoView({behavior:"smooth",block:"nearest"});return}
  const hs=t.closest("[data-hsave],[data-hdel]");if(hs){const [b,ns]=(hs.dataset.hsave||hs.dataset.hdel).split("|"),n=+ns,card=hs.closest(".hd");
    const txt=hs.dataset.hsave?card.querySelector(".hdnote textarea").value.trim():"";let x=hbGet(b,n);
    if(!x&&txt){const tr=card.querySelector(".hdtr:not([data-ai])");x={b,n,t:Date.now(),s:(tr||card.querySelector(".hdar")||{textContent:""}).textContent.slice(0,140)};HBM.push(x)}
    if(x){if(txt)x.note=txt;else delete x.note}saveHBM();hRefresh(card.id);return}
  if(t.closest("[data-hcancel]")){t.closest(".hdnote").remove()}});
$("hdBody").addEventListener("change",e=>{if(e.target.classList.contains("drOnly")){const bx=e.target.closest(".drbox");if(bx._dr)bx.querySelector(".drOut").innerHTML=dorarRender(bx._dr,e.target.checked);return}if(e.target.id==="hdGr"){HGRADER=e.target.value;try{localStorage.setItem("hadith-grader",JSON.stringify(HGRADER))}catch(_){}}});
$("hdBody").addEventListener("keydown",e=>{if(e.target.classList.contains("drQ")&&e.key==="Enter"){e.target.closest(".drbox").querySelector(".drGo").click();return}if(e.target.id==="hdN"&&e.key==="Enter")$("hdGo").click()});
