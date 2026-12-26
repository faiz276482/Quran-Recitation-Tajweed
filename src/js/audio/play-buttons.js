/* buttons used on more than one screen */
const SAY_LBL={ar:"Arabic",ur:"اردو",en:"English"};
/* 🔊 read this card aloud (hadith, duʿāʾ): handled by hSay */
const sayBtn=l=>`<button class="bm" data-hsay="${l}">🔊 ${SAY_LBL[l]}</button>`;
/* ▶ compare one word: the qari, then you / the qari / you. key = the data attribute the screen listens to, extra = its other attributes */
const cmpBtns=(key,extra,mine)=>[["q","▶ Qari",""],["m","▶ Me",mine?"":" disabled"],["b","▶ Both",mine?"":" disabled"]].map(([k,l,x])=>`<button data-${key}="${k}" ${extra}${x}>${l}</button>`).join("");
