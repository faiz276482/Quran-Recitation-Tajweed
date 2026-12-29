/* ⚙ on a duʿāʾ or hadith card: the same controls as the page top, reachable from the card itself */
function dSettings(){const el=csOpen("Settings",csBox("Duʿāʾ are read by",csVoice(["ar","ur","en"]),`<label class="csr"><span>Use the real recording when there is one</span><input type="checkbox" data-csu${store.get("tts-userec")!==false?" checked":""}></label>`)+csBox("Āyāt are read by",csQari())+`<p class="lklab">Counting</p>`+cntRow());
  csBindAudio(el)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-dset]");if(b){e.preventDefault();dSettings()}});
function hSettings(btn){const bk=(location.hash.match(/^#hadith-([a-z]+)/)||[])[1],ur=!HBOOKS[bk]||HB_URDU.has(bk)||!!HB_OWN[bk],card={id:""};   /* the gear of every hadith page */
  const el=csOpen("Hadith settings",
   csBox("Text size",fsRow("ha","Arabic"),fsRow("ht","English and Urdu"))+csBox("Show",`<label class="csr"><span>Show English translation</span><input type="checkbox" data-hst="en"${HTR.en?" checked":""}></label><label class="csr"><span>Show Urdu translation <span lang="ur">(اردو)</span></span><input type="checkbox" data-hst="ur"${HTR.ur?" checked":""}></label>${ur?"":`<p class="small">This book has no Urdu.</p>`}`)+csBox("Grades",`<div class="csr"><span>Whose grade stands first?<small>All grades stay under the hadith</small></span><select data-csg="g" aria-label="Scholar for the darjah tag">${["Al-Albani","Zubair Ali Zai","Shuaib Al Arnaut"].map(x=>`<option value="${x}"${x===HGRADER?" selected":""}>${HG_NAME[x]}</option>`).join("")}</select></div>`)+csBox("Listening",csVoice(["ar"].concat(HTR.en?["en"]:[],HTR.ur&&ur?["ur"]:[]))));
  csBindAudio(el);fsBind(el);
  el.addEventListener("click",e=>{const b=e.target.closest(".vt button");
    if(b){el.remove();setLang(b.dataset.v);hRefresh(card.id);return}
    });
  el.addEventListener("change",e=>{if(e.target.dataset.hst){hTrSet(e.target.dataset.hst,e.target.checked);el.remove();hRefresh(card.id);try{offRefresh()}catch(_){}return}if(e.target.dataset.csg==="g"){HGRADER=e.target.value;store.set("hadith-grader",HGRADER);el.remove();hRefresh(card.id)}})}
$("hdBody").addEventListener("click",e=>{const t=e.target;
  const sy=t.closest("[data-hsay]");if(sy){hSay(sy);return}
  const hv=t.closest("[data-hset]");if(hv){hSettings(hv);return}
  if(t.closest("[data-hdr]")){const card=t.closest(".hd"),arEl=card.querySelector(".hdar"),q0=arEl?dorarQuery(arEl.textContent):"";
    const bx=csOpen("Check on Dorar",dorarBox(q0,!q0)).querySelector(".drbox");bx.querySelector(".drOut").insertAdjacentHTML("afterend",hGoogleLink(card,!q0));if(q0)dorarRun(bx,q0);return}
  const ib=t.closest(".djI");if(ib){const x=ib.closest(".dj").nextElementSibling,op=x.classList.toggle("hide");ib.setAttribute("aria-expanded",String(!op));return}
  const go=t.closest("[data-hgo]");if(go){location.hash=go.dataset.hgo;return}
  if(t.id==="hdRetry"){renderHadith();return}
  if(t.id==="hssGo"){hssRun();return}
  if(t.id==="hssMore"){srMore(HSS,10);return}
  const hb=t.closest("[data-hbm]");if(hb){const [b,ns]=hb.dataset.hbm.split("|"),n=+ns,x=hbGet(b,n);
    if(x){if(x.note&&!sureTap(hb,"Tap again — removes the note too"))return;HBM=HBM.filter(y=>y!==x)}
    else{const card=hb.closest(".hd"),tr=card.querySelector(".hdtr:not([data-ai])");HBM.push({b,n,t:Date.now(),s:(tr||card.querySelector(".hdar")||{textContent:""}).textContent.slice(0,140)})}
    saveHBM();hRefresh(hb.closest(".hd")&&hb.closest(".hd").id);return}
  const hn=t.closest("[data-hnote]");if(hn){const card=hn.closest(".hd"),[b,ns]=hn.dataset.hnote.split("|"),n=+ns,x=hbGet(b,n);
    noteSheet(hLabel(b,n,card.dataset.an),x&&x.note||"",txt=>{let y=hbGet(b,n);
      if(!y&&txt){const tr=card.querySelector(".hdtr:not([data-ai])");y={b,n,t:Date.now(),s:(tr||card.querySelector(".hdar")||{textContent:""}).textContent.slice(0,140)};HBM.push(y)}
      if(y){if(txt)y.note=txt;else delete y.note}saveHBM();hRefresh(card.id)},"hadith");return}});
/* Dorar works in its sheet and in the fold on the first hadith page */
document.addEventListener("click",e=>{const t=e.target;if(t.closest&&(t.closest(".drGo")||t.closest(".drRetry"))){const bx=t.closest(".drbox"),q=bx.querySelector(".drQ").value.trim();if(q)dorarRun(bx,q)}});
document.addEventListener("change",e=>{if(e.target.classList.contains("drOnly")){const bx=e.target.closest(".drbox");if(bx._dr)bx.querySelector(".drOut").innerHTML=dorarRender(bx._dr,e.target.checked)}});
document.addEventListener("keydown",e=>{if(e.target.classList&&e.target.classList.contains("drQ")&&e.key==="Enter"){e.preventDefault();e.target.closest(".drbox").querySelector(".drGo").click()}});
/* “Hadith number → Open”: on a book's page and in the “Go to a number” sheet of the cards */
function hdOpen(){const shut=()=>{const c=document.querySelector("#csSheet [data-csx]");c&&c.click()},v=parseFloat($("hdN").value),b=location.hash.split("-")[1];if(!v)return;if(b==="muslim"){const h=refHref("muslim",Math.floor(v));if(!h){$("hdN").value="";$("hdN").placeholder="Not in this library — try another";return}shut();location.hash=h;return}shut();location.hash=`#hadith-${b}-${v}`}
document.addEventListener("click",e=>{if(e.target.id==="hdGo")hdOpen()});
document.addEventListener("keydown",e=>{if(e.target.id==="hdN"&&e.key==="Enter")hdOpen()});
