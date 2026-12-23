function musSettings(){const el=csOpen("Settings · Muṣḥaf",`<div class="csr"><span>Script</span>${csGrp("s",[["madani","Madani"],["ipk","Indo-Pak"]],SCRIPT)}</div>
   ${csQari()}
   <div class="csr"><span>Listen plays</span>${csGrp("lm",[["qari","Qari"],["tr","Translation"],["both","Qari + translation"]],LMODE)}</div>
   <div class="csr"><span>Translation</span>${csGrp("t",[["en","English"],["ur","اردو","ur"]],LANG)}</div>
   <div class="csr"><span>Urdu translation audio</span>${csGrp("ua",[["rec","Recording"],["tts","Phone voice"]],UR_AU)}</div>
   <p class="small" style="margin:-2px 0 8px">The recording (Shamshad Ali Khan) reads Jalandhry’s translation. The phone voice reads ${UR_TR==="jl"?"Jalandhry":"Junagarhi"}’s; if this phone has no Urdu voice, the recording plays.</p>
   <div class="csr"><span>Page turn</span>${csGrp("mt",[["spread","Two pages"],["one","One page"]],musTurnMode())}</div>
   <label class="csr"><span>Focus while playing<small style="display:block;font-weight:400;color:var(--mute)">Dims the other āyāt and follows each word</small></span><input type="checkbox" data-musf${musFocus()?" checked":""}></label>
   <label class="csr"><span>Tajweed colours</span><input type="checkbox" data-csc="colT"${COLOURS?" checked":""}></label>
   ${fsRow("ar","Arabic text size")}
   <p class="small" style="margin:6px 0 0">Tap an āyah, then ▶ to play from it. Swipe right for the next page, left for the previous one.</p>`);
  csBindAudio(el);fsBind(el);
  el.addEventListener("click",e=>{const b=e.target.closest(".vt button");if(!b)return;const g=b.parentNode.dataset.csg,x=b.dataset.v;
    if(g==="mt"){store.set("mus-turn",x);renderMus()}else if(g==="lm")setLmode(x);else if(g==="t"){stopFull();setLang(x)}else if(g==="ua"){stopFull();setUrAu(x)}else setScript(x);b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b))});
  el.addEventListener("change",e=>{const t=e.target;if(t.hasAttribute("data-musf")){store.set("mus-focus",t.checked);if(fullOn){$("musView").classList.toggle("foc",t.checked);if(!t.checked)rdClear()}return}
    const c=t.dataset.csc;if(c){const x=$(c);x.checked=t.checked;x.dispatchEvent(new Event("change"))}})}
