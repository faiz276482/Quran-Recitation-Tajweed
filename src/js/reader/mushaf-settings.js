function musSettings(){const el=csOpen("Settings · Muṣḥaf",fsRow("mus","Arabic text size")+csScript()+csAudio()+csRow("Audio without internet",qdBtn(SUR))
   +csRow("Page turn",csGrp("mt",[["one","One page"],["spread","Two pages"]],musTurnMode()))
   +`<label class="csr"><span>Focus while playing<small style="display:block;font-weight:400;color:var(--mute)">Dims the other āyāt and follows each word</small></span><input type="checkbox" data-musf${musFocus()?" checked":""}></label>`
   +csChk("colT","Tajweed colours",COLOURS)
   +`<p class="small" style="margin:6px 0 0">Tap an āyah, then ▶ to play from it. Swipe right for the next page, left for the previous one. Pinch out with two fingers for bigger text, pinch in for smaller.</p>`);
  csBind(el,{own:{mt:v=>{store.set("mus-turn",v);renderMus()}}});
  el.addEventListener("change",e=>{const t=e.target;if(!t.hasAttribute("data-musf"))return;store.set("mus-focus",t.checked);if(fullOn){$("musView").classList.toggle("foc",t.checked);if(!t.checked)rdClear()}})}
