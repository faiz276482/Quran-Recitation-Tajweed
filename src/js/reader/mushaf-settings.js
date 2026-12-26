function musSettings(){const el=csOpen("Settings · Muṣḥaf",csBox("Text",fsRow("mus","Arabic text size"),csScript(),csChk("colT","Tajweed colours",COLOURS))+csBox("The page",csRow("Page turn",csGrp("mt",[["one","One page"],["spread","Two pages"]],musTurnMode())),`<label class="csr"><span>Focus while playing<small>Dims the other āyāt and follows each word</small></span><input type="checkbox" data-musf${musFocus()?" checked":""}></label>`)
   +csAudio()+csBox("",csRow("Audio without internet",qdBtn(SUR)))
   +`<p class="small">Tap an āyah, then ▶ to play from it. Swipe right for the next page, left for the previous one. Pinch out with two fingers for bigger text, pinch in for smaller.</p>`);
  csBind(el,{own:{mt:v=>{store.set("mus-turn",v);renderMus()}}});
  el.addEventListener("change",e=>{const t=e.target;if(!t.hasAttribute("data-musf"))return;store.set("mus-focus",t.checked);if(fullOn){$("musView").classList.toggle("foc",t.checked);if(!t.checked)rdClear()}})}
