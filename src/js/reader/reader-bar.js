/* THE SŪRAH PAGE'S FRAME (look: css/reader.css): its header, the section buttons, the round buttons at the bottom, ⋯ More for one āyah and "Go to".
   The buttons at the bottom are the real ones (#playB, #mic, #fullPlay, #hifzB …), not copies: each view shows its own three. */
function surHead(n){const [,t,ar,mn,c,,]=SURAHS[n-1];$("surT").textContent=t;$("surS").textContent=`${n} · ${mn} · ${c} āyāt`}
/* the history of the sūrah opens under the header, from its name or its own row */
$("surT").addEventListener("click",()=>{if(view==="mus")setView("full");const d=$("intro");d.open=!d.open;$("surT").setAttribute("aria-expanded",d.open);if(d.open)scrollTo({top:0,behavior:"smooth"})});
$("intro").addEventListener("toggle",()=>$("surT").setAttribute("aria-expanded",$("intro").open));
$("readSet").innerHTML=icn("gear");
/* the words on the buttons follow what is going on */
function rdUpd(){let v;try{v=view+HZ.on}catch(e){return}   /* called once before these exist, while the app starts */
  const B=$("rdBar");B.dataset.v=view;$("surahView").dataset.v=view;const bl=$("blindT").checked;
  $("blindL").innerHTML=icn(bl?"eye":"eyeoff")+`<b>${bl?"Show text":"Hide text"}</b>`;
  $("hifzB").innerHTML=icn(HZ.on?"eye":"eyeoff")+`<b>${HZ.on?"Show text":"Hide text"}</b>`;
  $("rdRec").innerHTML=(HZ.rec?"■":icn("mic"))+`<b>${HZ.rec?"Stop":"Recite"}</b>`;$("rdRec").classList.toggle("live",!!HZ.rec)}
$("blindT").addEventListener("change",rdUpd);
$("rdRec").addEventListener("click",()=>{if(!HZ.on){hzVis(false);hzEnter()}$("hzMic").click()});
$("mic").addEventListener("click",()=>{if(!live)document.querySelector(".recite").scrollIntoView({behavior:"smooth",block:"center"})},true);
/* sections as buttons (Full sūrah) */
function secChips(){const ss=sectionsOf(SUR),on=view==="full"?fullRange()[2]:secOf(cur),C=$("secChips");
  C.innerHTML=ss.length<2?"":ss.map(([a,b],k)=>`<button type="button" data-k="${k}" aria-pressed="${k===on}">${k+1} · āyāt ${a}–${b}</button>`).join("");
  const p=C.querySelector("[aria-pressed=true]");if(p)C.scrollLeft=Math.max(0,p.offsetLeft-C.offsetLeft-16);const n=$("nav").querySelector(".on");if(n)$("nav").scrollLeft=Math.max(0,n.offsetLeft-$("nav").offsetLeft-60)}
function secGo(k){if(view==="full")fullGo(k);else{show(sectionsOf(SUR)[k][0]-1);$("card").scrollIntoView({behavior:"smooth",block:"start"})}}
$("secChips").addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b)secGo(+b.dataset.k)});
/* Go to: an āyah by number, a section, another sūrah */
function goSheet(){const ss=sectionsOf(SUR),el=csOpen("Go to",`<label class="gol"><b>Āyah, 1 to ${AY.length}</b><input type="number" id="goS" inputmode="numeric" min="1" max="${AY.length}" value="${cur+1}"></label><button type="button" class="lkgo" id="goSB">Open</button>
   ${ss.length>1?`<p class="lklab">Sections</p><div class="lkbox">${ss.map(([a,b],k)=>lkRow({e:"📖",t:`Section ${k+1}`,s:`Āyāt ${a} to ${b}${(t=>t?" · "+t.replace("۞ ",""):"")(sectionLabel(a))}`,at:`data-gk="${k}"`})).join("")}</div>`:""}${lkRow({h:"#quran",e:"📜",t:"Another sūrah",cls:"lkc"})}`);
  const go=()=>{$("goN").value=$("goS").value;el.remove();goTo()};$("goS").addEventListener("keydown",e=>{if(e.key==="Enter")go()});
  el.addEventListener("click",e=>{const r=e.target.closest("[data-gk],a");if(e.target.closest("#goSB"))go();else if(r){el.remove();if(r.dataset.gk)secGo(+r.dataset.gk)}})}
$("goB2").addEventListener("click",goSheet);
/* ⋯ More for āyah i: from the card and from Full sūrah */
function ayMore(i){const a=i+1,X=rvGet(),in_=rvParts(X,SUR).some(p=>p[1]<=a&&p[2]>=a),r=(k,e,t,s)=>lkRow({e,t,s,at:`data-am="${k}"`}),full=view==="full";
  const el=csOpen(`${SURAHS[SUR-1][1]} ${SUR}:${a}`,`<div class="lkbox">${r("tr","🔊","Listen to the meaning",LANG==="ur"?"In Urdu":"In English")}${r("loop","🔁",$("loop").checked?"Stop repeating":"Repeat this āyah","Until you stop it")}${r("on","⏭️","Play on to the end of the sūrah")}</div>
   <div class="lkbox">${r("hifz","🧠",in_?"In my hifz ✓":"Add to my hifz",in_?"Open the revision plan":"This āyah")}${khBtn(gid(SUR,a),"x")?r("kh","✅","Read up to here","For your khatm plan"):""}${r(full?"one":"full",full?"🔎":"📃",full?"See it alone":"See it in the full sūrah")}${r("mus","📖","See it in the Muṣḥaf")}</div>${r("set","⚙️","Settings","Qari, script, meaning, colours").replace('class="lkr ','class="lkr lkc ')}`);
  el.addEventListener("click",e=>{const b=e.target.closest("[data-am]");if(!b)return;const k=b.dataset.am;el.remove();const see=()=>{if(HZ.on)hzExit();show(i)};
    if(k==="tr"){au.pause();playTranslation(i,()=>{})}
    else if(k==="loop"){const l=$("loop"),on=!l.checked;if(full){see();setView("ayah")}l.checked=on;l.dispatchEvent(new Event("change"));if(on&&au.paused)$("playB").click()}
    else if(k==="on"){fullOn=true;if(!full){see();setView("full");fullOn=true}$("fullFrom").value=a;$("fullPlay").textContent="■ Stop";playAyah(i,true,true)}
    else if(k==="hifz"){if(in_)location.hash="#hifz-plan";else{const Y=rvGet();rvPut(Y,SUR,a,a);rvSave(Y);rvAdded(Y,SUR,a,a)}}
    else if(k==="kh")khMark(gid(SUR,a));
    else if(k==="one"){see();setView("ayah");blind(false);$("card").scrollIntoView({behavior:"smooth",block:"start"})}
    else if(k==="full"){see();setView("full");fullEnsure(i);const c=$("fa"+i);c&&c.scrollIntoView({block:"start"})}
    else if(k==="mus"){see();setView("mus")}
    else qSettings(full?$("fa"+i):$("card"))})}
$("moreB").addEventListener("click",()=>ayMore(cur));
