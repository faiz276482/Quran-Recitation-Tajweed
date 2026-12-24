/* buttons used on more than one screen */
const SAY_LBL={ar:"Arabic",ur:"اردو",en:"English"};
/* 🔊 read this card aloud (hadith, duʿāʾ): handled by hSay */
const sayBtn=l=>`<button class="bm" data-hsay="${l}">🔊 ${SAY_LBL[l]}</button>`;
/* ▶ compare one word: the qari, then you / the qari / you. key = the data attribute the screen listens to, extra = its other attributes */
const cmpBtns=(key,extra,mine)=>[["b","▶ Qari, then you",' class="play" style="min-width:0"'],["q","▶ Qari",""],["m","▶ You",mine?"":" disabled"]].map(([k,l,x])=>`<button data-${key}="${k}" ${extra}${x}>${l}</button>`).join("");
