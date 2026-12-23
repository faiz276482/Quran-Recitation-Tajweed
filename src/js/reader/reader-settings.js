/* previous / next āyah under the recitation section */
function nextSurah(d){const a=[...AVAIL].sort((x,y)=>x-y),k=a.indexOf(SUR)+d;return a[k]}
function updPN(){
  const ns=nextSurah(1),ps=nextSurah(-1);
  $("prevA").textContent=cur>0?"← Previous āyah":ps?`← Previous available: ${SURAHS[ps-1][1]}`:"← Previous āyah";$("prevA").disabled=cur===0&&!ps;
  $("nextA").textContent=cur<AY.length-1?"Next āyah →":ns?`Next available: ${SURAHS[ns-1][1]} →`:"Next āyah →";$("nextA").disabled=cur===AY.length-1&&!ns;
  /* full-surah view: previous / next surah under the list */
  $("fullPrevS").innerHTML=ps?`← Previous surah<small>${escH(SURAHS[ps-1][1])}</small>`:"← Previous surah";$("fullPrevS").disabled=!ps;
  $("fullNextS").innerHTML=ns?`Next surah →<small>${escH(SURAHS[ns-1][1])}</small>`:"Next surah →";$("fullNextS").disabled=!ns;
}
const fullSurahGo=d=>{if(live||HZ.rec)return;const n=nextSurah(d);if(!n)return;store.set(n===1?"fatiha-cur":"cur-"+n,0);location.hash="surah-"+n;scrollTo(0,0)};
$("fullPrevS").addEventListener("click",()=>fullSurahGo(-1));$("fullNextS").addEventListener("click",()=>fullSurahGo(1));
function goAyah(d){
  if(live)return;
  const i=cur+d;
  if(i>=0&&i<AY.length){show(i);$("card").scrollIntoView({behavior:"smooth",block:"start"});return}
  const n=nextSurah(d);if(!n)return;
  store.set(n===1?"fatiha-cur":"cur-"+n,d<0?SURAHS[n-1][4]-1:0);
  location.hash="surah-"+n;
}
$("prevA").addEventListener("click",()=>goAyah(-1));$("nextA").addEventListener("click",()=>goAyah(1));
updPN();

/* script switch: Madani (tajweed colours) / Indo-Pak */
function setScript(v){SCRIPT=v;try{localStorage.setItem("script",JSON.stringify(v))}catch(e){}
  document.querySelectorAll("#st button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===v));
  show(cur);if(view==="full")renderFull();else if(view==="mus")renderMus();}
$("tzT").checked=TZON;$("tzT").addEventListener("change",()=>{TZON=$("tzT").checked;try{localStorage.setItem("tanzil",JSON.stringify(TZON))}catch(e){}show(cur);if(view==="full")renderFull();else if(view==="mus")renderMus()});
let SHTR=store.get("showTr")!==false,SHEN=store.get("showEn")!==false,SHLG=store.get("showLg")!==false;
function applyShow(){$("reader").classList.toggle("hidetr",!SHTR);$("reader").classList.toggle("hiden",!SHEN);$("reader").classList.toggle("hidelg",!SHLG);$("trShowT").checked=SHTR;$("enShowT").checked=SHEN;$("lgShowT").checked=SHLG}
$("trShowT").addEventListener("change",()=>{SHTR=$("trShowT").checked;store.set("showTr",SHTR);applyShow()});
$("enShowT").addEventListener("change",()=>{SHEN=$("enShowT").checked;store.set("showEn",SHEN);applyShow()});
$("lgShowT").addEventListener("change",()=>{SHLG=$("lgShowT").checked;store.set("showLg",SHLG);applyShow()});applyShow();
$("colT").checked=COLOURS;$("colT").addEventListener("change",()=>{COLOURS=$("colT").checked;try{localStorage.setItem("colours",JSON.stringify(COLOURS))}catch(e){}show(cur);if(view==="full")renderFull();else if(view==="mus")renderMus()});
$("st").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setScript(b.dataset.s)});
function qSettings(card){if(view==="mus")return musSettings();const sec=!card?(view==="full"?"full surah":"this āyah"):card.id==="card"?"this āyah":"āyah "+(+card.id.slice(2)+1),fv=view==="full";
  const el=csOpen("Settings · "+sec,`<div class="csr"><span>Script</span>${csGrp("s",[["madani","Madani"],["ipk","Indo-Pak"]],SCRIPT)}</div>
   <div class="csr"><span>Translation</span>${csGrp("t",[["en","English"],["ur","اردو","ur"]],LANG)}</div>
   <div class="csr"><span>Urdu translation</span>${csGrp("ut",[["jg","Junagarhi"],["jl","Jalandhry"]],UR_TR)}</div>
   <div class="csr"><span>Urdu translation audio</span>${csGrp("ua",[["rec","Recording"],["tts","Phone voice"]],UR_AU)}</div>
   <p class="small" style="margin:-2px 0 8px">Junagarhi is the translation the Ahl-e-Hadith use. The Urdu recording (Shamshad Ali Khan) reads Jalandhry’s translation; the phone voice reads the Urdu text shown on screen.</p>
   <label class="csr"><span>Show transliteration</span><input type="checkbox" data-csc="trShowT"${SHTR?" checked":""}></label>
   <label class="csr"><span>Show translation</span><input type="checkbox" data-csc="enShowT"${SHEN?" checked":""}></label>
   <label class="csr"><span>Show colour legend &amp; tajweed notes</span><input type="checkbox" data-csc="lgShowT"${SHLG?" checked":""}></label>
   ${csQari()}
   ${fv?"":`<label class="csr"><span>Repeat the āyah</span><input type="checkbox" data-csc="loop"${$("loop").checked?" checked":""}></label>`}
   <div class="csr"><span>Listen plays</span>${csGrp("lm",[["qari","Qari"],["tr","Translation"],["both","Qari + translation"]],LMODE)}</div>
   <label class="csr"><span>Keep playing to the end of the surah</span><input type="checkbox" data-csc="contPlay"${$("contPlay").checked?" checked":""}></label>
   <label class="csr"><span>Tajweed colours</span><input type="checkbox" data-csc="colT"${COLOURS?" checked":""}></label>
   <label class="csr"><span>Tanzil transliteration</span><input type="checkbox" data-csc="tzT"${TZON?" checked":""}></label>
   ${fsRow("ar","Arabic text size")}${fsRow("tr","Transliteration &amp; translation size")}${fv?`<label class="csr"><span>Show tajweed notes under each āyah</span><input type="checkbox" data-csc="fullNotes"${$("fullNotes").checked?" checked":""}></label>`:""}`);
  el.addEventListener("click",e=>{const b=e.target.closest(".vt button");if(!b)return;const g=b.parentNode.dataset.csg;
    if(g==="lm")setLmode(b.dataset.v);else if(g==="ua")setUrAu(b.dataset.v);else csKeep(card,()=>g==="s"?setScript(b.dataset.v):g==="ut"?setUrTr(b.dataset.v):setLang(b.dataset.v));b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b))});
  csBindAudio(el);fsBind(el);
  el.addEventListener("change",e=>{const c=e.target.dataset.csc;if(!c)return;csKeep(card,()=>{const x=$(c);x.checked=e.target.checked;x.dispatchEvent(new Event("change"))})})}
$("setB").addEventListener("click",()=>qSettings($("card")));
$("readSet").addEventListener("click",()=>qSettings(view==="full"?null:$("card")));
/* qari chip: shows the chosen qari, opens the settings sheet */
function qChipUpd(){const o=$("rec").selectedOptions[0],t="🎙 "+(o?o.textContent.replace(/\s*\(default\)/,""):"Qari")+" ▾";document.querySelectorAll("[data-qchip]").forEach(b=>b.textContent=t)}
["rec","fullRec"].forEach(id=>$(id).addEventListener("change",qChipUpd));qChipUpd();
document.addEventListener("click",e=>{if(e.target.closest("[data-qchip]"))qSettings(view==="full"?null:$("card"))});
/* long-press tooltip: touch screens have no hover, so an icon-only button's title / aria-label is shown after a 0.4 s hold */
(()=>{let t=null,tip=null,sup=false,hd=null;
  const hide=()=>{clearTimeout(t);t=null;if(tip){tip.remove();tip=null}};
  const icon=b=>b&&b.textContent.replace(/\s+/g,"").length<=4&&(b.getAttribute("title")||b.getAttribute("aria-label"));
  document.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse")return;hide();clearTimeout(hd);
    const b=e.target.closest("button,a");if(!icon(b))return;
    t=setTimeout(()=>{t=null;sup=true;tip=document.createElement("div");tip.className="lpt";tip.setAttribute("role","tooltip");
      tip.textContent=b.getAttribute("title")||b.getAttribute("aria-label");document.body.appendChild(tip);
      const r=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
      tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+"px";tip.style.top=(r.top-h-10<8?r.bottom+10:r.top-h-10)+"px"},400)});
  const up=()=>{clearTimeout(t);t=null;if(tip){hd=setTimeout(hide,1400)}setTimeout(()=>{sup=false},350)};
  ["pointerup","pointercancel"].forEach(ev=>document.addEventListener(ev,up));
  document.addEventListener("click",e=>{if(sup){e.preventDefault();e.stopPropagation();sup=false}},true);
  document.addEventListener("contextmenu",e=>{if(icon(e.target.closest("button,a")))e.preventDefault()});
  addEventListener("scroll",hide,{passive:true})})();
document.querySelectorAll("#st button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===SCRIPT));
show(cur);

/* translation switch + translation audio */
function setLang(v){LANG=v;try{localStorage.setItem("lang",JSON.stringify(v))}catch(e){}
  document.querySelectorAll("#tl button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===v));
  stopTr();show(cur);if(view==="full")renderFull();else if(view==="mus")renderMus();}
$("tl").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setLang(b.dataset.t)});
document.querySelectorAll("#tl button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===LANG));
$("trB").addEventListener("click",()=>{if(!ta.paused){stopTr();$("trB").textContent="▶ Translation";return}
  au.pause();$("trB").textContent="■ Stop";playTranslation(cur,()=>{$("trB").textContent="▶ Translation"})});
try{$("fullRec").value=$("rec").value}catch(e){}
show(cur);

