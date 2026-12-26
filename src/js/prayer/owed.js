/* prayers and fasts still to be made up (owner, 2026-12-25). owed = {p: [Fajr, Dhuhr, ʿAṣr, Maghrib, ʿIshāʾ], f: {"<Hijri year of that Ramaḍān>": days},
   log: [[day, "p<i>" | "f<year>"], …] (what was made up, newest last, at most 400)}. Prayers: Namaz → Attendance; fasts: the Ramaḍān guide and calendar.
   School (owner): only the Salafi / Ahl-e-Hadith view, with its hadith; prayers left on purpose are not counted but answered with repentance and voluntary prayers. The counter never fills itself: an unmarked prayer is not a missed one. */
function owGet(){const x=store.get("owed")||{};return {p:Array.isArray(x.p)&&x.p.length===5?x.p:[0,0,0,0,0],f:x.f&&typeof x.f==="object"?x.f:{},log:Array.isArray(x.log)?x.log:[]}}
function owSave(o){o.log=o.log.slice(-400);for(const y in o.f)if(!(o.f[y]>0))delete o.f[y];store.set("owed",o.p.some(Boolean)||Object.keys(o.f).length||o.log.length?o:null);owFill(document)}
const owN=(o,k)=>k[0]==="p"?o.p[+k.slice(1)]:o.f[k.slice(1)]||0;
function owSet(o,k,n){n=Math.max(0,Math.min(k[0]==="p"?20000:30,Math.floor(n)||0));if(k[0]==="p")o.p[+k.slice(1)]=n;else o.f[k.slice(1)]=n}
const owRow=(k,label,n,sub)=>`<li class="owr"><span><b>${label}</b>${sub?`<small>${sub}</small>`:""}</span><span class="owc"><button type="button" data-ow="-1" data-k="${k}" aria-label="${label}: one less"${n?"":" disabled"}>−</button><input type="number" inputmode="numeric" min="0" max="${k[0]==="p"?20000:30}" value="${n}" data-own="${k}" aria-label="${label}: how many to make up"><button type="button" data-ow="1" data-k="${k}" aria-label="${label}: one more">＋</button><button type="button" class="pri" data-owd="${k}"${n?"":" disabled"}>✓ Made up</button></span></li>`;
/* the Ramaḍāns to list: the last one, and every year with days left */
const owLast=()=>{const H=hjOf(new Date());return H.y?(H.m>=9?H.y:H.y-1):0};
/* when that Ramaḍān was, in English months: “Feb – Mar 2026”, or “Dec 1998 – Jan 1999” when it ran over two years */
function owWhen(y){const a=hjToG(y,9,1),b=hjToG(y,9,30)||hjToG(y,9,29);if(!a||!b)return "";const F=new Intl.DateTimeFormat("en-GB",{month:"short",year:"numeric"});return (F.formatRange?F.formatRange(a,b):F.format(a)+" – "+F.format(b)).replace(/\s*–\s*/," – ")}
function owName(y){const w=owWhen(y);return `Ramaḍān ${y} AH${w?` (${w})`:""}`}
/* choose any earlier Ramaḍān by its year and write the days */
function owPick(){const o=owGet(),last=owLast();if(!last)return;
  csOpen("Which Ramaḍān did you miss?",`<p class="small">Write how many days you missed, up to 30.</p>${Array.from({length:60},(_,i)=>last-1-i).map(y=>`<label class="csr"><span>${owName(y)}</span><span class="owc"><input type="number" inputmode="numeric" min="0" max="30" value="${o.f[y]||""}" placeholder="days" data-own="f${y}" aria-label="Days missed in ${owName(y)}"></span></label>`).join("")}`)}
function owYears(o){const last=owLast();return [...new Set([last,...Object.keys(o.f).map(Number)])].filter(Boolean).sort((a,b)=>a-b)}
function owHTML(t){const o=owGet(),day=attKey(new Date()),n0=o.log.filter(x=>x[0]===day&&x[1][0]===t).length,done=o.log.filter(x=>x[1][0]===t).length,sum=t==="p"?o.p.reduce((a,b)=>a+b,0):Object.values(o.f).reduce((a,b)=>a+b,0),
    head=`<div class="lkbox owtop"><b>${sum}</b><span>${t==="p"?"prayers":"fasts"} left${done?` · ${done} made up`:""}</span><div class="pwbar"><i style="width:${sum+done?Math.round(100*done/(sum+done)):0}%"></i></div></div>`,
    foot=`<div class="owf"><span>${sum?`${sum} left`:done?"Nothing left, alḥamdu lillāh":"Nothing noted"}${done?` · ${done} made up${n0?` (${n0} today)`:""}`:""}</span>${done?`<button type="button" class="bm" data-owu="${t}">↶ Undo</button>`:""}</div>`;
  if(t==="p")return lkShd({e:"🔁",t:"Prayers to make up",s:sum?sum+" left":"Qaḍāʾ: count them down",cls:"ow",at:ATT.owOpen==="p"?"open":""},`${head}
    <p class="small">For prayers you <b>slept through or forgot</b>: pray them as soon as you remember (al-Bukhārī 597; Muslim 684), in their order: at the Trench the Prophet ﷺ prayed ʿAṣr after sunset, then Maghrib (al-Bukhārī 596).</p>
    <ul class="lkbox owl">${ATT_K.map((_,i)=>owRow("p"+i,NZ_NAMES.filter(x=>x[0]!=="sunrise")[i][1],o.p[i])).join("")}</ul>
    ${foot}
    <div class="owwhy owyrs"><b>Left prayers on purpose, even for years?</b><ul class="small">
     <li><b>Do not count them here.</b> Prayer has fixed times (an-Nisāʾ 4:103), and the order to make it up is for the one who slept or forgot. So they are not made up later: the view of Ibn Taymiyyah, al-Albānī, Ibn Bāz and Ibn ʿUthaymīn (IslamQA 111783; scholars’ ruling).</li>
     <li><b>Repent</b> sincerely, and keep to every prayer from today.</li>
     <li><b>Pray many voluntary prayers.</b> Prayer is the first deed to be reckoned. If the obligatory prayers fall short, Allah tells the angels to look for the servant’s voluntary prayers and to complete them from these (Abū Dāwūd 866; Ibn Mājah 1426: both ṣaḥīḥ). Good deeds wipe out bad deeds (Hūd 11:114).</li>
     <li><b>Start with</b> the twelve rakʿahs of Sunnah a day: a house in Paradise is built for whoever prays them (Muslim 728): 4 before Dhuhr and 2 after, 2 after Maghrib, 2 after ʿIshāʾ, 2 before Fajr (at-Tirmidhī 415). <a class="seclink" href="#dua-s-prayers/sunnah12">All Sunnah prayers →</a></li></ul></div>
    <p class="small">Prayers of a woman’s period or bleeding after childbirth are <b>not</b> made up (al-Bukhārī 321; Muslim 335).</p>`);
  /* the rulings live in the Ramaḍān guide only (owner, 2026-12-25: no second copy); here are links to its sections */
  const L=(id,t)=>`<a class="seclink" href="#dua-s-ramguide/${id}">${t} →</a>`;
  const Y=owYears(o),R=ramInfo(),late=Y.filter((y,i)=>i<Y.length-1&&o.f[y]>0).length;
  return lkShd({e:"🌙",t:"Fasts to make up",s:sum?sum+" left":"Count them down",cls:"ow",at:ATT.owOpen==="f"?"open":""},`${head}
    <p class="small">Fasts missed for a valid reason are made up, day for day, also from past years (al-Baqarah 2:185; Muslim 335).</p>
    ${sum&&R&&R.dn>0?`<p class="owdue${sum>R.dn-30?" khbad":""}">${sum} fast${sum===1?"":"s"} left · ${R.dn} day${R.dn===1?"":"s"} until Ramaḍān.</p>`:""}
    <ul class="lkbox owl">${Y.map(y=>owRow("f"+y,owName(y),o.f[y]||0)).join("")}</ul><div class="owa"><button type="button" data-owy>＋ An earlier Ramaḍān</button></div>${foot}
    ${late?`<p class="small">You have fasts from before the last Ramaḍān: ${L("kaffarah","if you delayed them, see Qaḍāʾ, kaffārah and fidyah")}</p>`:""}
    <div class="owwhy owyrs"><b>Which case is yours?</b><ul class="small">
     <li>Illness (also for years), travel, pregnancy, nursing, old age: ${L("excused","Illness, pregnancy, nursing, travel and old age")}</li>
     <li>Period or bleeding after childbirth: ${L("menses","Menstruation and post-natal bleeding")}</li>
     <li>Never fasted without an excuse, delayed, feeding the poor, or someone who died with fasts left: ${L("kaffarah","Qaḍāʾ, kaffārah and fidyah")}</li></ul></div>`)}
/* every <div data-owed="p|f"> on the page */
function owFill(root){(root||document).querySelectorAll("[data-owed]").forEach(b=>{b.innerHTML=owHTML(b.dataset.owed);refLinks(b)})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-ow],[data-owd],[data-owu],[data-owy]");if(!b)return;const o=owGet(),D=b.closest("[data-owed]");if(D)ATT.owOpen=D.dataset.owed;
  if(b.dataset.ow){owSet(o,b.dataset.k,owN(o,b.dataset.k)+ +b.dataset.ow);owSave(o);return}
  if(b.dataset.owd){const k=b.dataset.owd;if(!owN(o,k))return;owSet(o,k,owN(o,k)-1);o.log.push([attKey(new Date()),k]);try{navigator.vibrate&&navigator.vibrate(30)}catch(x){}owSave(o);audNote("✓ Marked as made up. May Allah accept it.");return}
  if(b.dataset.owu){for(let i=o.log.length-1;i>=0;i--)if(o.log[i][1][0]===b.dataset.owu){const k=o.log[i][1];o.log.splice(i,1);owSet(o,k,owN(o,k)+1);break}owSave(o);return}
  owPick()});
/* typing: saved at once, drawn again a little later, so the tap that ends the typing still reaches its button */
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.own;if(!k)return;const o=owGet(),D=e.target.closest("[data-owed]");if(D)ATT.owOpen=D.dataset.owed;owSet(o,k,+e.target.value);store.set("owed",o);
  const n=owN(o,k);e.target.closest(".owc").querySelectorAll("[data-ow='-1'],[data-owd]").forEach(b=>b.disabled=!n)});
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.own)setTimeout(()=>{if(!(document.activeElement&&document.activeElement.dataset.own))owFill(document)},300)});
document.addEventListener("toggle",e=>{const d=e.target;if(d.matches&&d.matches("details.ow")&&d.isConnected)ATT.owOpen=d.open?d.closest("[data-owed]").dataset.owed:""},true);
