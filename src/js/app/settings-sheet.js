/* the ONE settings sheet (#csSheet) and its rows. Every ⚙ in the app opens it with csOpen(title, rows); a row used on more than one
   screen is written here once. csBind(el) makes all shared rows work. */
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
const qariOpts=()=>$("rec").innerHTML.replace(`value="${$("rec").value}"`,`value="${$("rec").value}" selected`);
const csQari=()=>`<div class="csr"><span>🎙 Qari</span><select data-csq aria-label="Qari (reciter)">${qariOpts()}</select></div>`;
const csRow=(label,ctl)=>`<div class="csr"><span>${label}</span>${ctl}</div>`;
/* a tick box that mirrors a hidden one of the page (id = csc) */
const csChk=(csc,label,on)=>`<label class="csr"><span>${label}</span><input type="checkbox" data-csc="${csc}"${(on===undefined?$(csc).checked:on)?" checked":""}></label>`;
const csScript=()=>csRow("Script",csGrp("s",[["madani","Madani"],["ipk","Indo-Pak"]],SCRIPT));
/* 🔊 the audio panel: the same everywhere an āyah can be played (āyah by āyah, full surah, Muṣḥaf, āyah search); one set of choices */
const csAudio=()=>csRow("Listen plays",csGrp("lm",[["qari","Qari"],["tr","Translation"],["both","Qari + translation"]],LMODE))+csQari()
  +csRow("Translation",csGrp("t",[["en","English"],["ur","اردو","ur"]],LANG))
  +csRow("Urdu translation",csGrp("ut",[["jg","Junagarhi"],["jl","Jalandhry"]],UR_TR))
  +csRow("Urdu translation audio",csGrp("ua",[["rec","Recording"],["tts","Phone voice"]],UR_AU))
  +`<p class="small" style="margin:-2px 0 8px">Junagarhi is the translation the Ahl-e-Hadith use. The Urdu recording (Shamshad Ali Khan) reads Jalandhry’s translation; the phone voice reads the Urdu translation chosen here. If this phone has no Urdu voice, the recording plays. These choices are the same in the reader, the Muṣḥaf and the āyah search.</p>`;
/* card = keep this card in place on the screen while the page is redrawn; own = {group: fn} for the screen's own buttons; after(group) */
function csBind(el,{card=null,own={},after}={}){const set={s:setScript,lm:setLmode,t:setLang,ut:setUrTr,ua:setUrAu,...own};csBindAudio(el);fsBind(el);
  el.addEventListener("click",e=>{const b=e.target.closest(".vt button"),g=b&&b.parentNode.dataset.csg;if(!set[g])return;
    if(fullOn&&(g==="t"||g==="ut"||g==="ua"))stopFull();
    csKeep(card,()=>set[g](b.dataset.v));b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));after&&after(g)});
  el.addEventListener("change",e=>{const c=e.target.dataset.csc;if(c)csKeep(card,()=>{const x=$(c);x.checked=e.target.checked;x.dispatchEvent(new Event("change"))});after&&after("")})}
