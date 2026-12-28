/* the ONE settings sheet (#csSheet) and its rows. Every ⚙ in the app opens it with csOpen(title, rows); a row used on more than one
   screen is written here once. csBind(el) makes all shared rows work. */
function csOpen(title,rows,id="csSheet"){return popUp(id,title,`<div class="cs"><div class="cshd"><h3>${escH(title)}</h3><button data-csx class="csx" aria-label="Close">✕</button></div><div class="csb">${rows}</div><button data-csx class="csdone">Done</button></div>`,{close:"[data-csx]"})}
function csKeep(card,fn){const id=card&&card.id,top=card?card.getBoundingClientRect().top:0;fn();const c=id&&document.getElementById(id);if(c)scrollBy(0,c.getBoundingClientRect().top-top)}
const csGrp=(g,list,cur)=>`<div class="vt" data-csg="${g}" role="group">${list.map(([v,l,lg])=>`<button data-v="${v}" aria-pressed="${v===cur}"${lg?` lang="${lg}"`:""}>${l}</button>`).join("")}</div>`;
function ttsOpts(l){const vs=ttsVoices(l),c0=store.get("tts-voice-"+l)||"",cur=c0==="piper"&&l==="ar"||vs.some(v=>v.voiceURI===c0)?c0:"";   /* unset, or a voice no longer on the phone = the phone's best: that one is shown chosen */
  let h=`<option value=""${cur?"":" selected"}>${vs.length?"Phone: best available":"Phone default (no "+TTS_NAMES[l]+" voice installed)"}</option>`;
  if(l==="ar")h=`<option value="piper"${cur==="piper"?" selected":""}>Natural voice (112 MB, once)</option>`+h;
  for(const v of vs)h+=`<option value="${escH(v.voiceURI)}"${cur===v.voiceURI?" selected":""}>${escH(v.name)}${v.localService===false?" (online)":""}</option>`;return h}
const csVoice=ls=>ls.map(l=>`<div class="csr"><span>${TTS_NAMES[l]} voice</span><select data-csv="${l}" aria-label="${TTS_NAMES[l]} voice">${ttsOpts(l)}</select></div>`).join("")+`<p class="small">The natural voice is optional (one-time download); without it the phone’s own voice is used.</p>`;
function csBindAudio(el){el.addEventListener("change",e=>{const s=e.target;
  if(s.dataset.csv){store.set("tts-voice-"+s.dataset.csv,s.value);ttsStop();if(s.dataset.csv==="ar"&&s.value==="piper")arChoose()}
  else if(s.hasAttribute("data-csu")){store.set("tts-userec",s.checked);ttsStop()}
  else if(s.hasAttribute("data-csq")){$("rec").value=s.value;$("rec").dispatchEvent(new Event("change"));try{if(DQP.btn)dByHand()}catch(_){}}})}
const qariOpts=()=>$("rec").innerHTML.replace(`value="${$("rec").value}"`,`value="${$("rec").value}" selected`);
const csQari=()=>`<div class="csr"><span>🎙 Qari</span><select data-csq aria-label="Qari (reciter)">${qariOpts()}</select></div>`;
const csRow=(label,ctl,s="")=>`<div class="csr"><span>${label}${s?`<small>${s}</small>`:""}</span>${ctl}</div>`;
/* rows in one white card under a small heading: every settings sheet is made of these (owner's drawing, 2026-12-26) */
const csBox=(t,...rows)=>(t?`<p class="lklab">${t}</p>`:"")+`<div class="lkbox cset">${rows.join("")}</div>`;
/* a tick box that mirrors a hidden one of the page (id = csc) */
const csChk=(csc,label,on)=>`<label class="csr"><span>${label}</span><input type="checkbox" data-csc="${csc}"${(on===undefined?$(csc).checked:on)?" checked":""}></label>`;
const csScript=()=>csRow("Script",csGrp("s",[["madani","Madani"],["ipk","Indo-Pak"]],SCRIPT));
/* 🔊 the audio panel: the same everywhere an āyah can be played (āyah by āyah, full surah, Muṣḥaf, āyah search); one set of choices */
const csAudio=()=>csBox("Meaning",csRow("Translation",csGrp("t",[["en","English"],["ur","اردو","ur"]],LANG)),csRow("Urdu translation",csGrp("ut",[["jg","Junagarhi"],["jl","Jalandhry"]],UR_TR),"Junagarhi is the one the Ahl-e-Hadith use"))
  +csBox("Sound",csRow("Listen plays",csGrp("lm",[["qari","Qari"],["tr","Translation"],["both","Qari + translation"]],LMODE)),csQari(),csRow("Urdu translation audio",csGrp("ua",[["rec","Recording"],["tts","Phone voice"]],UR_AU),"The recording reads Jalandhry’s wording"))
  +`<p class="small">The Urdu recording (Shamshad Ali Khan) reads Jalandhry’s translation; the phone voice reads the Urdu translation chosen here. If this phone has no Urdu voice, the recording plays. These choices are the same in the reader, the Muṣḥaf and the āyah search.</p>`;
/* card = keep this card in place on the screen while the page is redrawn; own = {group: fn} for the screen's own buttons; after(group) */
function csBind(el,{card=null,own={},after}={}){const set={s:setScript,lm:setLmode,t:setLang,ut:setUrTr,ua:setUrAu,...own};csBindAudio(el);fsBind(el);
  el.addEventListener("click",e=>{const b=e.target.closest(".vt button"),g=b&&b.parentNode.dataset.csg;if(!set[g])return;
    if(fullOn&&(g==="t"||g==="ut"||g==="ua"))stopFull();
    csKeep(card,()=>set[g](b.dataset.v));pressed(b.parentNode.querySelectorAll("button"),x=>x===b);after&&after(g)});
  el.addEventListener("change",e=>{const c=e.target.dataset.csc;if(c)csKeep(card,()=>{const x=$(c);x.checked=e.target.checked;x.dispatchEvent(new Event("change"))});after&&after("")})}
