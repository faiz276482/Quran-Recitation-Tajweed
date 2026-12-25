/* prayers and fasts still to be made up (owner, 2026-12-25). owed = {p: [Fajr, Dhuhr, ʿAṣr, Maghrib, ʿIshāʾ], f: {"<Hijri year of that Ramaḍān>": days},
   log: [[day, "p<i>" | "f<year>"], …] (what was made up, newest last, at most 400)}. Prayers: Namaz → Attendance; fasts: the Ramaḍān guide and calendar.
   School (owner): only the Salafi / Ahl-e-Hadith view, with its hadith; prayers left on purpose are not counted but answered with repentance and voluntary prayers. The counter never fills itself: an unmarked prayer is not a missed one. */
function owGet(){const x=store.get("owed")||{};return {p:Array.isArray(x.p)&&x.p.length===5?x.p:[0,0,0,0,0],f:x.f&&typeof x.f==="object"?x.f:{},log:Array.isArray(x.log)?x.log:[]}}
function owSave(o){o.log=o.log.slice(-400);for(const y in o.f)if(!(o.f[y]>0))delete o.f[y];store.set("owed",o.p.some(Boolean)||Object.keys(o.f).length||o.log.length?o:null);owFill(document)}
const owN=(o,k)=>k[0]==="p"?o.p[+k.slice(1)]:o.f[k.slice(1)]||0;
function owSet(o,k,n){n=Math.max(0,Math.min(20000,Math.floor(n)||0));if(k[0]==="p")o.p[+k.slice(1)]=n;else o.f[k.slice(1)]=n}
const owRow=(k,label,n,sub)=>`<li class="owr"><span><b>${label}</b>${sub?`<small>${sub}</small>`:""}</span><span class="owc"><button type="button" data-ow="-1" data-k="${k}" aria-label="${label}: one less"${n?"":" disabled"}>−</button><input type="number" inputmode="numeric" min="0" max="20000" value="${n}" data-own="${k}" aria-label="${label}: how many to make up"><button type="button" data-ow="1" data-k="${k}" aria-label="${label}: one more">＋</button><button type="button" class="pri" data-owd="${k}"${n?"":" disabled"}>✓ Made up</button></span></li>`;
/* the Ramaḍāns to list: the last one, and every year with days left */
function owYears(o){const H=hjOf(new Date()),last=H.y?(H.m>=9?H.y:H.y-1):0;return [...new Set([last,...Object.keys(o.f).map(Number)])].filter(Boolean).sort((a,b)=>a-b)}
function owHTML(t){const o=owGet(),day=attKey(new Date()),n0=o.log.filter(x=>x[0]===day&&x[1][0]===t).length,done=o.log.filter(x=>x[1][0]===t).length,sum=t==="p"?o.p.reduce((a,b)=>a+b,0):Object.values(o.f).reduce((a,b)=>a+b,0),
    foot=`<div class="owf"><span>${sum?`${sum} left`:done?"Nothing left, alḥamdu lillāh":"Nothing noted"}${done?` · ${done} made up${n0?` (${n0} today)`:""}`:""}</span>${done?`<button type="button" class="bm" data-owu="${t}">↶ Undo</button>`:""}</div>`;
  if(t==="p")return `<details class="panel ow"${ATT.owOpen||sum?" open":""}><summary><b>🕋 Qaḍāʾ prayers to make up</b>${sum?` <span class="small">(${sum})</span>`:""}</summary>
    <p class="small">For prayers you <b>slept through or forgot</b>: pray them as soon as you remember (al-Bukhārī 597; Muslim 684), in their order: at the Trench the Prophet ﷺ prayed ʿAṣr after sunset, then Maghrib (al-Bukhārī 596).</p>
    <ul class="owl">${ATT_K.map((_,i)=>owRow("p"+i,NZ_NAMES.filter(x=>x[0]!=="sunrise")[i][1],o.p[i])).join("")}</ul>
    ${foot}
    <div class="owwhy owyrs"><b>Left prayers on purpose, even for years?</b><ul class="small">
     <li><b>Do not count them here.</b> Prayer has fixed times (an-Nisāʾ 4:103), and the order to make it up is for the one who slept or forgot. So they are not made up later: the view of Ibn Taymiyyah, al-Albānī, Ibn Bāz and Ibn ʿUthaymīn (IslamQA 111783; scholars’ ruling).</li>
     <li><b>Repent</b> sincerely, and keep to every prayer from today.</li>
     <li><b>Pray many voluntary prayers.</b> Prayer is the first deed to be reckoned. If the obligatory prayers fall short, Allah tells the angels to look for the servant’s voluntary prayers and to complete them from these (Abū Dāwūd 866; Ibn Mājah 1426: both ṣaḥīḥ). Good deeds wipe out bad deeds (Hūd 11:114).</li>
     <li><b>Start with</b> the twelve rakʿahs of Sunnah a day: a house in Paradise is built for whoever prays them (Muslim 728): 4 before Dhuhr and 2 after, 2 after Maghrib, 2 after ʿIshāʾ, 2 before Fajr (at-Tirmidhī 415). <a href="#dua-s-prayers/sunnah12">All Sunnah prayers →</a></li></ul></div>
    <p class="small">Prayers of a woman’s period or bleeding after childbirth are <b>not</b> made up (al-Bukhārī 321; Muslim 335).</p></details>`;
  const Y=owYears(o),R=ramInfo(),late=Y.filter((y,i)=>i<Y.length-1&&o.f[y]>0).length;
  return `<details class="panel ow"${sum||ATT.owOpen?" open":""}><summary><b>🌙 Missed fasts to make up</b>${sum?` <span class="small">(${sum})</span>`:""}</summary>
    <p class="small">Whoever is ill or travelling fasts the same number of other days (al-Baqarah 2:185). A woman makes up the fasts of her period, not the prayers (Muslim 335).</p>
    ${sum&&R&&R.dn>0?`<p class="owdue${sum>R.dn-30?" khbad":""}">${sum} fast${sum===1?"":"s"} left · ${R.dn} day${R.dn===1?"":"s"} until Ramaḍān.</p>`:""}
    <ul class="owl">${Y.map(y=>owRow("f"+y,"Ramaḍān "+y+" AH",o.f[y]||0)).join("")}</ul><div class="owa"><button type="button" data-owy>＋ An earlier Ramaḍān</button></div>${foot}
    ${late?`<p class="small">You have fasts from before the last Ramaḍān: see “Delayed past the next Ramaḍān” below.</p>`:""}
    <div class="owwhy owyrs"><b>Ill for years and could not fast?</b><ul class="small">
     <li><b>An illness that can heal:</b> no sin for the delay. When you are well, make up the days of every Ramaḍān you missed, on any days, as you are able (al-Baqarah 2:185; IslamQA 37761). Count them here.</li>
     <li><b>No hope of healing,</b> as trustworthy doctors say: do not count them. Feed one poor person for each day instead, as Ibn ʿAbbās said about the old who cannot fast (al-Baqarah 2:184; al-Bukhārī 4505; IslamQA 37761).</li>
     <li><b>You fed the poor, and then Allah healed you,</b> even after five years: nothing to make up; fast from now on. This is the ruling of Ibn Bāz (IslamQA 106496) and Ibn ʿUthaymīn (IslamQA 84203; scholars’ ruling).</li></ul></div>
    <details class="owwhy"><summary>Until when, and other questions</summary><ul class="small">
     <li><b>Before the next Ramaḍān:</b> ʿĀʾishah made hers up in Shaʿbān at the latest (al-Bukhārī 1950; Muslim 1146).</li>
     <li><b>Delayed past the next Ramaḍān</b> with an excuse such as illness: only make them up. Without an excuse it is a sin: repent and make them up. Feeding a poor person for each day is not obligatory, because the āyah (2:185) mentions only the days: this is the view of Ibn ʿUthaymīn (ash-Sharḥ al-Mumtiʿ 6/451). Mālik, ash-Shāfiʿī and Aḥmad require it, so it is good to do it to be safe (IslamQA 26865; scholars’ ruling).</li>
     <li><b>Fasts left on purpose, with no excuse:</b> do not count them here. Repent, and fast many voluntary fasts: Ibn ʿUthaymīn says making them up later is not accepted (Majmūʿ al-Fatāwā 12/28, in IslamQA 147624; IslamQA 197247; scholars’ ruling).</li>
     <li><b>Someone who died with fasts to make up:</b> the heir fasts for him (al-Bukhārī 1952). If he stayed ill and was never able to make them up, nothing is due (IslamQA 81030).</li></ul></details></details>`}
/* every <div data-owed="p|f"> on the page */
function owFill(root){(root||document).querySelectorAll("[data-owed]").forEach(b=>{b.innerHTML=owHTML(b.dataset.owed);refLinks(b)})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-ow],[data-owd],[data-owu],[data-owy]");if(!b)return;const o=owGet();ATT.owOpen=1;
  if(b.dataset.ow){owSet(o,b.dataset.k,owN(o,b.dataset.k)+ +b.dataset.ow);owSave(o);return}
  if(b.dataset.owd){const k=b.dataset.owd;if(!owN(o,k))return;owSet(o,k,owN(o,k)-1);o.log.push([attKey(new Date()),k]);try{navigator.vibrate&&navigator.vibrate(30)}catch(x){}owSave(o);audNote("✓ Marked as made up. May Allah accept it.");return}
  if(b.dataset.owu){for(let i=o.log.length-1;i>=0;i--)if(o.log[i][1][0]===b.dataset.owu){const k=o.log[i][1];o.log.splice(i,1);owSet(o,k,owN(o,k)+1);break}owSave(o);return}
  const Y=owYears(o);if(Y.length){o.f[Y[0]-1]=1;owSave(o)}});
/* typing: saved at once, drawn again a little later, so the tap that ends the typing still reaches its button */
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.own;if(!k)return;const o=owGet();ATT.owOpen=1;owSet(o,k,+e.target.value);store.set("owed",o);
  const n=owN(o,k);e.target.closest(".owc").querySelectorAll("[data-ow='-1'],[data-owd]").forEach(b=>b.disabled=!n)});
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.own)setTimeout(()=>{if(!(document.activeElement&&document.activeElement.dataset.own))owFill(document)},300)});
