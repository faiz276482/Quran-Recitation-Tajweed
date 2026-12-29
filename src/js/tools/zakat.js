/* Zakat calculator — wealth (gold by karat, silver by purity, cash, debts owed to you, investments, business), livestock, crops & honey, and a reference list.
   Prices are typed in by the user (the app works offline). Every rule shown carries its evidence or is labelled as a scholars' ruling. */
const ZK_NB={gold:87.48,silver:612.36};
const ZK_DMV=["LX8OsVWCUFs", "lo_Mvp6vrJk", "54r4doF75DE", "9bsB6MzOVTU"]; /* Zakāt ke Masāʾil, parts 1–4 (YouTube) */
const ZK_KARATS=["24","22","21","20","18","16","14","12","10","9"];
const ZK_SILV=[["999","Fine silver (999)"],["958","Britannia (958)"],["925","Sterling (925)"],["900","Coin silver (900)"],["835","835"],["800","800"]];
const ZK_CASH=[["cashHome","Cash at home"],["bank","Bank accounts (savings, current, deposits — the amount you put in)"],["wallet","Digital wallets and prepaid cards (UPI, Paytm and the like)"],["fx","Foreign currency, in your currency"],["rent","Rent or salary received and still saved"],["owedGood","Money owed to you by someone who can and will pay"],["tradeShares","Shares and funds bought to sell for profit — today’s market value"],["divid","Dividends and profit from long-term shares, still saved"],["fund","Provident fund / savings you can withdraw now"],["otherCash","Other savings"]];
const ZK_BIZ=[["stock","Stock for sale, at today’s sale value"],["raw","Raw materials for goods you make to sell"],["land","Land, plots or property bought to resell — market value"],["gems","Diamonds, gems, platinum held for sale — sale value"],["bizCash","Business cash and bank balance (if not counted above)"],["recv","Money customers owe the business that you expect to get"]];
const ZK_DEBT=[["dRent","Rent due now"],["dFees","School / college fees due now"],["dBills","Bills due now (electricity, phone and the like)"],["dEmi","Loan or EMI instalment due now (not the whole loan)"],["dCard","Credit card balance due now"],["dPeople","Money you owe people, due now"],["dWages","Wages you owe workers"],["dSupp","Business payables to suppliers, due now"],["dOther","Other debts due now"]];
/* “part 3 (22:57)” opens the video at that second, “IslamQA 40210” its page */
function zkLinks(el){el.innerHTML=el.innerHTML.replace(/part ([1-4]) \(([^)]*)\)/g,(m,p,inner)=>"part "+p+" ("+inner.replace(/(\d{1,2}):(\d{2})/g,(t,mm,ss)=>`<a href="https://youtu.be/${ZK_DMV[p-1]}?t=${(+mm)*60+(+ss)}" target="_blank" rel="noopener">${t}</a>`)+")")
  .replace(/IslamQA ((?:\d{3,6})(?:, \d{3,6})*)/g,(m,ns)=>"IslamQA "+ns.split(", ").map(x=>`<a href="https://islamqa.info/en/answers/${x}" target="_blank" rel="noopener">${x}</a>`).join(", "))}
/* the Rules tab */
function zkRules(){const R=[
   ["Gold and silver (jewellery included)","2.5% once it reaches the niṣāb (87.48 g gold / 612.36 g silver) and a lunar year passes","Rate: al-Bukhārī 1454. Niṣāb: al-Bukhārī 1447; Abū Dāwūd 1573 (ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī — scholars differ), the hadith of ʿAlī raḍiya llāhu ʿanhu on 200 dirhams and 20 dīnārs that Shaykh Dil Muhammad Salafi explains in part 3 (10:06–12:00). Jewellery: the woman whose daughter wore two gold bangles, “Do you pay zakāh on this?” (Abū Dāwūd 1563 — ḥasan); the silver rings of ʿĀʾishah raḍiya llāhu ʿanhā (Abū Dāwūd 1565 — ṣaḥīḥ). Some scholars exempt worn jewellery; Ibn ʿUthaymīn and Ibn Bāz held zakāh is due on it (IslamQA 40210). Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 3 (06:35–12:11) and part 4 (30:41, 44:32): niṣāb, and jewellery whether worn or not."],
   ["Cash, bank balances, digital money","2.5%, like gold and silver","Scholars’ ruling (the Standing Committee, Ibn Bāz, Ibn ʿUthaymīn — dorar.net fiqh encyclopedia, zakāh on money): paper money takes the place of gold and silver. Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 3 (13:28–15:32) and part 4 (04:09–07:47): cash goes by the silver niṣāb."],
   ["Trade goods — stock, property or land to resell, gems held for sale","2.5% of today’s sale value each year","Scholars’ ruling (most scholars; IslamQA 106434). The hadith of Samurah raḍiya llāhu ʿanhu, “he told us to give ṣadaqah from what we prepare for sale” (Abū Dāwūd 1562), is weak by all three graders. Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 3 (16:56–17:20, 20:37) and part 4 (44:08): trade goods and land bought to resell."],
   ["Money owed to you","By someone able and willing to pay: every year (you may wait until you receive it, then pay for past years). By someone in hardship or who denies it: one year’s zakāh when received","Scholars’ ruling (IslamQA 1817, 119047, 125854). Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 3 (26:05–26:43, 47:57–48:25)."],
   ["Shares and funds","Bought to trade: market value, 2.5% each year. Held long-term for income: 2.5% on the dividends you still have after a year","Scholars’ ruling (Ibn ʿUthaymīn, Majmūʿ al-Fatāwā 18/196 — IslamQA 65722; the Standing Committee 9/341 — IslamQA 69912). Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 3 (24:58–25:55): money invested in a business, at its current value."],
   ["Rented-out property","Nothing on the property; 2.5% on rent you have saved when a year passes","Scholars’ ruling (IslamQA 159355)."],
   ["Salary and other income","2.5% on what remains saved when a year passes over it, together with your other money","Scholars’ ruling (IslamQA 159355). Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 3 (24:11–24:38) and part 4 (31:36–32:03). What you have spent on your needs before the date is not counted; what is still there is, even if you keep it for a house or a wedding (IslamQA 41805)."],
   ["Inheritance, gifts and other new money","2.5% when a lunar year has passed since you received it; or early, together with your other money. Keep each date in the <a class='seclink' href='#planner'>planner</a>: Month → Zakat dates","Scholars’ ruling (IslamQA 93414, 26716). At-Tirmidhī 631 (ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī — scholars differ). Paying early: at-Tirmidhī 678 (ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī)."],
   ["Camels, cattle, sheep and goats that graze freely","By the tables in the Livestock tab","Al-Bukhārī 1454; Abū Dāwūd 1576; at-Tirmidhī 623; al-Bukhārī 1447. Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 4 (12:33–19:55)."],
   ["Grain and fruit that is measured and stored","10% if naturally watered, 5% if watered at cost, at each harvest of 612 kg or more","Al-Bukhārī 1483; Muslim 979; al-Anʿām 6:141; IslamQA 256961, 99843. Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 4 (10:00–10:44)."],
   ["Honey","10% (scholars differ)","Ibn Mājah 1824; Abū Dāwūd 1600; at-Tirmidhī 629."],
   ["Buried treasure (rikāz)","20%, at once","Al-Bukhārī 1499."],
   ["Not due: your home, car, clothes, furniture, tools and machines you use","—","No zakāh on a Muslim’s horse or servant (al-Bukhārī 1463) — scholars apply it to everything kept for personal use. Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 4 (44:20–44:32)."],
   ["Not due: diamonds, pearls, rubies, other gems and platinum you wear or keep","— (unless held for sale)","Shaykh Dil Muhammad Salafi, <a href='https://www.youtube.com/playlist?list=PLUodWv3jwTVV9wJbHuyKJUI1yaYuQ9KUA' target='_blank' rel='noopener'>Zakāt ke Masāʾil</a>, part 4 (30:41–31:09); Ibn Bāz, Majmūʿ Fatāwā 14/121–124; Ibn ʿUthaymīn; Mālik and ash-Shāfiʿī — IslamQA 40210). Ibn ʿAbbās raḍiya llāhu ʿanhumā said ambergris is not rikāz (a Companion’s saying in al-Bukhārī’s chapter heading — not in this app’s hadith data)."],
   ["Not due: food and grain stored for your family, animals you feed yourself","— (unless held for sale)","Scholars’ ruling. Fed animals: Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 4 (12:04–12:48)."]];
   return `${lkFold({e:"🕌",t:"The basics",s:"What it is, the command, its reward",at:'open data-sec="basics"'},`<p class="small">From <a href='https://youtu.be/LX8OsVWCUFs' target='_blank' rel='noopener'>Zakāt ke Masāʾil, part 1</a>: tap a time to hear the Shaykh say it.</p><ul>
     <li><b>What it is:</b> a right that Allah has made obligatory in wealth, given to the poor and the other eligible recipients — part 1 (03:28).</li>
     <li><b>A pillar of Islam:</b> “Islam is built on five” — the testimony of faith, prayer, zakāh, Ḥajj and fasting Ramaḍān (al-Bukhārī 8; Muslim 16) — part 1 (02:07, 04:35, 10:10). Whoever denies that zakāh is obligatory leaves Islam; someone newly Muslim, or to whom it was never explained, is taught first (scholars’ ruling, as the Shaykh states it) — part 1 (10:49, 11:41).</li>
     <li><b>The command:</b> “Establish prayer and give zakāh” (al-Baqarah 2:43) — part 1 (12:27, 13:08).</li>
     <li><b>Earlier nations were told the same:</b> Banū Isrāʾīl (al-Māʾidah 5:12; al-Baqarah 2:83), Ismāʿīl, who enjoined it on his family (Maryam 19:55), Ibrāhīm, Isḥāq and Yaʿqūb (al-Anbiyāʾ 21:73), and ʿĪsā (Maryam 19:31) — part 1 (15:46, 17:50, 18:34, 19:12, 20:03).</li>
     <li><b>It leads to Paradise:</b> asked for a deed that enters Paradise, the Prophet ﷺ said: worship Allah, associate nothing with Him, establish prayer, pay zakāh and keep family ties (al-Bukhārī 1396; Muslim 13). In the version of Abū Hurayrah raḍiya llāhu ʿanhu the man swore not to add to it or take from it, and the Prophet ﷺ said that whoever wants to see a man of Paradise should look at him (al-Bukhārī 1397) — part 1 (21:08).</li>
     <li><b>It does not shrink wealth:</b> “what you give in zakāh, wanting Allah’s face — those are the multipliers” (ar-Rūm 30:39); “charity does not decrease wealth” (Muslim 2588); “the wealth of a servant is not decreased by charity” (at-Tirmidhī 2325 — ṣaḥīḥ per al-Albānī and Aḥmad Shākir, ḍaʿīf per Zubair ʿAlī Zaʾī: scholars differ) — part 1 (23:08, 24:15).</li>
     <li><b>It removes the harm of wealth and protects it:</b> the Shaykh relates three reports: from Jābir raḍiya llāhu ʿanhu, that whoever pays his wealth’s zakāh has removed its evil from himself; that Allah made zakāh a purifier of wealth; and “protect your wealth with zakāh”, which he cites to Ṣaḥīḥ at-Targhīb 744. None is in this app’s hadith data — check the grading before quoting them — part 1 (26:33, 28:10, 29:56).</li>
     <li><b>Years you did not pay:</b> if zakāh was due and was not paid, even because it was not known, the zakāh of every missed year is owed, not only this year’s (scholars’ ruling, as the Shaykh states it) — part 1 (14:32).</li>
     <li><b>If someone who knows it is obligatory does not pay:</b> the ruler may collect it from him by force and add a penalty (scholars’ ruling, as the Shaykh states it; he gives no text) — part 1 (14:11).</li></ul>`)}
${lkFold({e:"⚠️",t:"Why zakāh matters",s:"The warning for whoever holds it back",at:'data-sec="why"'},`<ul>
     <li>Whoever is given wealth and does not pay its zakāh, it will be made into a bald, venomous snake coiled around his neck on the Day of Resurrection, saying “I am your wealth” (al-Bukhārī 1403), and the Prophet ﷺ recited Āl ʿImrān 3:180. — Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 2 (02:50, 04:44–05:11).</li>
     <li>“Those who hoard gold and silver and do not spend it in the way of Allah — give them tidings of a painful punishment” (at-Tawbah 9:34–35). The owner of gold or silver who does not pay its due will have it made into plates heated in the Fire and be branded with them; the same warning is given for camels, cattle and sheep (Muslim 987; the part on horses is al-Bukhārī 2371). — part 2 (07:58–08:35, 10:43–11:53).</li>
     <li>“Woe to those who associate others with Allah — those who do not give zakāh” (Fuṣṣilat 41:6–7). — part 2 (15:08).</li>
     <li>Charity is not to be spoiled by reminders of it or hurt (al-Baqarah 2:264). — part 4 (22:57–23:29).</li></ul>`)}
    <p class="lklab">What is due on what</p><p class="small">Who receives zakāh: the eight categories in at-Tawbah 9:60. Zakāh al-Fiṭr, given before the ʿĪd prayer, is explained in the <a href="#dua-s-ramguide/fitr">Ramaḍān &amp; ʿĪd guide</a>.</p>
    <div class="lkbox zkref" data-sec="due" data-e="⚖️" data-t="What is due on what">${R.map(([a,b,c])=>`<div><b>${a}</b><span>${b}</span><span class="small">${c}</span></div>`).join("")}</div>
    <p class="small">This calculator is an aid. For your own situation, ask a scholar you trust.</p>`}
/* the Rules tab always has its own address; #zakat (the Home tile) opens the calculator, at the tab last used there */
/* the rules as cards (js/app/list-or-cards.js): #zakat-rules/<topic>[/<n>] */
const zkBook=S=>({id:"zakat",base:"#zakat-rules",name:"Zakat rules",v:$("zakatView"),x:"",secs:S.secs,list:p=>p.cards,em:p=>p.e,fill:(p,x)=>x.h,done:b=>{zkLinks(b);refLinks(b)}});
function renderZakat(){const m=/^#zakat-rules(?:\/(.+))?$/.exec(location.hash);{const S=zkLoad(),t=m?"ref":S.tab==="ref"?"wealth":S.tab;if(t!==S.tab){S.tab=t;store.set("zk2",S)}}if(m&&m[1]&&gdCards()&&bkChapter(zkBook(secsOf(zkRules())),m[1]))return;_renderZakat();$("zakatView").insertAdjacentHTML("beforeend",GIVEBN)}
function zkLoad(){let S=store.get("zk2");if(!S){const o=store.get("zk")||{};S={cur:o.cur||"₹",gp:o.gp||"",sp:o.sp||"",nb:o.nb||"silver",
    gold:o.gold?[{g:o.gold,k:o.k||"24"}]:[{g:"",k:"22"}],silver:o.silver?[{g:o.silver,p:"999"}]:[{g:"",p:"925"}],cashHome:o.cash||"",stock:o.trade||"",owedGood:o.lent||"",tradeShares:o.inv||"",otherCash:o.other||"",dOther:o.debt||""}}
  return Object.assign({cur:"₹",gp:"",sp:"",nb:"silver",mix:"own",debt:"due",tab:"wealth",gold:[{g:"",k:"22"}],silver:[{g:"",p:"925"}],water:"rain",grazing:true},S)}
function _renderZakat(){const v=$("zakatView"),S=zkLoad();
  const save=()=>{try{store.set("zk2",S)}catch(e){}};
  const tabs=[["wealth","Wealth"],["live","Livestock"],["crops","Crops"],["ref","Rules"]],PL="https://www.youtube.com/playlist?list=PLUodWv3jwTVV9wJbHuyKJUI1yaYuQ9KUA";
  v.innerHTML=`${lkHead("Zakat",{s:"2.5% of wealth kept for one Hijri year",...gdBack("#zakat")})}
  <div class="lkhx"><div class="vt" role="tablist">${tabs.map(([k,t])=>`<button data-zt="${k}" aria-pressed="${S.tab===k}">${t}</button>`).join("")}</div></div>
  <div id="zkBody"></div>
  ${lkFold({e:"▶️",t:"Learn: Zakāt ke Masāʾil",s:"4 lessons by Shaykh Dil Muhammad Salafi",cls:"zklearn"},`<p>Zakāh is a pillar of Islam: 2.5% of wealth that reaches the niṣāb and has been held for one lunar (hijrī) year, with its own rates for livestock and crops.</p><p>The lessons (Hindi/Urdu) are by Shaykh Dil Muhammad Salafi, Ustad at Jamia Salafiya Banaras — Masjid Ahle Hadees Tantibagh, on YouTube. This calculator follows them.</p><p>${ZK_DMV.map((x,i)=>`<a href="https://youtu.be/${x}" target="_blank" rel="noopener">Part ${i+1}</a>`).join(" · ")} · <a href="${PL}" target="_blank" rel="noopener">All</a></p>`)}`;
  const body=$("zkBody");
  const fmt=x=>S.cur+" "+(Math.round(x*100)/100).toLocaleString(undefined,{maximumFractionDigits:2});
  const n=x=>{const y=parseFloat(x);return isFinite(y)&&y>0?y:0};
  const fld=(id,lab,ph)=>`<label class="zkrow"><span>${lab}</span><input type="number" inputmode="decimal" min="0" step="any" data-k="${id}" value="${escH(S[id]||"")}" placeholder="${ph||"0"}"></label>`;
  const radio=(name,opts)=>`<div class="zkopt">${opts.map(([val,lab,note])=>`<label><input type="radio" name="${name}" value="${val}"${S[name]===val?" checked":""}><span><b>${lab}</b>${note?`<br><span class="small">${note}</span>`:""}</span></label>`).join("")}</div>`;
  function draw(){
    pressed(v.querySelectorAll("[data-zt]"),b=>b.dataset.zt===S.tab);
    const H0=v.querySelector(".lkhd"),sb=H0.querySelector("[data-gdshare]");if(S.tab!=="ref")sb&&sb.remove();else if(!sb)H0.insertAdjacentHTML("beforeend",gdShareB("zakat"));
    if(S.tab==="wealth")body.innerHTML=wealthHTML();else if(S.tab==="live")body.innerHTML=liveHTML();else if(S.tab==="crops")body.innerHTML=cropsHTML();else{const H=zkRules(),K=gdCards()&&secsOf(H);body.innerHTML=`<div class="lkhx">${gdSwitch()}</div>`+(K?secTiles(zkBook(K),K):H)}
    zkLinks(body);
    calc();try{refLinks(body)}catch(e){}
  }
  /* ---------- wealth ---------- */
  function goldRow(r,i){const other=!ZK_KARATS.includes(String(r.k));
    return `<div class="zkg" data-gi="${i}"><input type="number" inputmode="decimal" min="0" step="any" data-gold="g" value="${escH(r.g||"")}" placeholder="grams" aria-label="Gold grams">
      <select data-gold="k" aria-label="Karat">${ZK_KARATS.map(k=>`<option value="${k}"${String(r.k)===k?" selected":""}>${k}K</option>`).join("")}<option value="other"${other?" selected":""}>Other…</option></select>
      ${other?`<input type="number" inputmode="decimal" min="1" max="24" step="any" data-gold="ko" value="${escH(r.ko||"")}" placeholder="K" aria-label="Karat" style="width:4.2em">`:""}
      <button data-gdel="${i}" aria-label="Remove">✕</button><span class="small zkpure" data-gp="${i}"></span></div>`}
  function silvRow(r,i){const other=!ZK_SILV.some(x=>x[0]===String(r.p));
    return `<div class="zkg" data-si="${i}"><input type="number" inputmode="decimal" min="0" step="any" data-silv="g" value="${escH(r.g||"")}" placeholder="grams" aria-label="Silver grams">
      <select data-silv="p" aria-label="Purity">${ZK_SILV.map(([p,l])=>`<option value="${p}"${String(r.p)===p?" selected":""}>${l}</option>`).join("")}<option value="other"${other?" selected":""}>Other…</option></select>
      ${other?`<input type="number" inputmode="decimal" min="1" max="1000" step="any" data-silv="po" value="${escH(r.po||"")}" placeholder="‰" aria-label="Purity per thousand" style="width:4.6em">`:""}
      <button data-sdel="${i}" aria-label="Remove">✕</button><span class="small zkpure" data-sp="${i}"></span></div>`}
  /* a kind of wealth: a row that opens; the amount typed so far is at its right (calc) */
  const OP={},zs=(k,e,l,s,html)=>lkShd({e,t:l,s,ok:"Save",at:`data-zs="${k}"${OP[k]?" open":""}`},html);
  function wealthHTML(){return `
  <p class="lklab">1. Today’s prices</p><div class="lkset">${zs("price","💰","Gold and silver, for one gram","You type them; the app does not fetch prices",`${fld("gp","Gold, 24 karat, 1 gram")}${fld("sp","Silver, 999, 1 gram")}<div class="zkrow"><span>Currency</span><div class="zkcur">${["₹","$","£","€"].map(c=>`<button type="button" data-zcur="${c}" aria-pressed="${c===S.cur}">${c}</button>`).join("")}<input type="text" data-k="cur" value="${"₹$£€".includes(S.cur)?"":escH(S.cur)}" maxlength="4" placeholder="Other" aria-label="Another currency symbol"></div></div><p class="small">You type the prices, so it works without internet. Ask a jeweller or look them up today.</p>`)}</div>
  <p class="lklab">2. What do you own?</p><div class="lkset">
  ${zs("gold","🪙","Gold","Jewellery, coins, bars",`<div id="zkGold">${S.gold.map(goldRow).join("")}</div><button class="lksec lkfull" data-gadd>＋ Another piece</button>
   <p class="small" id="zkGoldT"></p><p class="small">Only gold you own: jewellery you’ve given your wife is hers and counted separately; worn or not, it is included; count the pure gold only, not the alloy or stones (Shaykh Dil Muhammad Salafi, <a href='https://www.youtube.com/playlist?list=PLUodWv3jwTVV9wJbHuyKJUI1yaYuQ9KUA' target='_blank' rel='noopener'>Zakāt ke Masāʾil</a>, part 3 (29:34, 34:23–35:16); Ibn ʿUthaymīn — IslamQA 42238)</p>`)}
  ${zs("silver","🥈","Silver","Jewellery, coins, utensils",`<div id="zkSilv">${S.silver.map(silvRow).join("")}</div><button class="lksec lkfull" data-sadd>＋ Another piece</button><p class="small" id="zkSilvT"></p>`)}
  ${zs("cash","💵","Money and investments","Cash, bank, wallets, shares, money owed to you",`${ZK_CASH.map(([k,l])=>fld(k,l)).join("")}<p class="small">Not counted: money owed by someone in hardship or who denies it — pay one year’s zakāh on it when you get it back (scholars’ ruling — IslamQA 119047, 125854). Interest (ribā) is not yours: give it to the poor to be rid of it — it isn’t counted as your charity or zakāh (IslamQA 2370). PF or pension you can’t take out yet: no zakāh until you receive it (IslamQA 252545, 97442).</p>`)}
  ${zs("biz","🏪","Business","Shop, trading, manufacturing",`${ZK_BIZ.map(([k,l])=>fld(k,l)).join("")}<p class="small">Not counted: the shop or factory building, machines, vehicles, furniture and tools you use — only what you hold to sell (scholars’ ruling — IslamQA 69912, 106434).</p>`)}
  ${zs("debt","🧾","Debts you owe","Rent, fees, bills, instalments",`${ZK_DEBT.map(([k,l])=>fld(k,l)).join("")}<p class="small" style="margin:6px 0 4px"><b>Do debts reduce zakāh?</b> The scholars differ:</p>
   ${radio("debt",[["keep","Don’t deduct","Ibn Bāz (Majmūʿ Fatāwā 14/189) and Ibn ʿUthaymīn: debt does not cancel zakāh (IslamQA 120371, 22426); pay debts that are due before your zakāh date, and zakāh is then only on what remains (Ibn Bāz, in IslamQA 22426)."],["due","Deduct debts you owe","Shaykh Dil Muhammad Salafi, <a href='https://www.youtube.com/playlist?list=PLUodWv3jwTVV9wJbHuyKJUI1yaYuQ9KUA' target='_blank' rel='noopener'>Zakāt ke Masāʾil</a>: add money owed to you that you expect to get back, subtract what you owe others, then pay on the rest — part 3 (26:05–27:03) and part 4 (07:47–08:01). Also the saying of ʿUthmān raḍiya llāhu ʿanhu, “whoever has a debt, let him pay it, then give zakāh on what remains” (Companions’ practice, in al-Muwaṭṭaʾ — not in this app’s hadith data); the view of Mālik and the Ḥanafīs (IslamQA 120371). Some contemporary scholars deduct only one year’s instalments."]])}`)}</div>
  <p class="lklab">3. How to count it</p><div class="lkset">${zs("mix","⚖️","How gold, silver and cash are counted","Scholars differ, tap to change",`${radio("mix",[["own","Gold on its own; silver with cash","Gold is counted only if you own 87.48 g of pure gold — it is not added to silver or to cash. Silver, cash and trade goods are added together and checked against the silver niṣāb (612.36 g), because the niṣāb of cash and trade goods is the silver niṣāb. If gold and silver each reach their niṣāb, each is paid on its own. — Shaykh Dil Muhammad Salafi, <a href='https://www.youtube.com/playlist?list=PLUodWv3jwTVV9wJbHuyKJUI1yaYuQ9KUA' target='_blank' rel='noopener'>Zakāt ke Masāʾil</a>, part 4 (05:32–07:47) and part 3 (22:57–23:54); gold and silver not combined, as in an-Nawawī, al-Majmūʿ 5/504 (IslamQA 144734)."],["apart","Gold and silver apart; cash may complete a metal","Ibn ʿUthaymīn: gold is not added to silver (Majmūʿ al-Fatāwā 18/248, quoted in IslamQA 144734), but cash may be added to gold or to silver to complete that metal’s niṣāb (IslamQA 201807)."],["join","Add everything together","Ibn Bāz (binbaz.org.sa fatwa 1079), the Standing Committee (Fatāwā al-Lajnah 13/399, in IslamQA 201807) and most scholars (IslamQA 144734): gold, silver, cash and trade goods are added and compared with one niṣāb."]])}
   <div id="zkNbBox"${S.mix==="join"?"":" hidden"}><div class="vt" role="group" style="margin:8px 0 0" id="zkNb"><button data-nb="silver" aria-pressed="${S.nb==="silver"}">Niṣāb by silver</button><button data-nb="gold" aria-pressed="${S.nb==="gold"}">Niṣāb by gold</button></div>
   <p class="small" style="margin:6px 0 0">For cash the niṣāb is the lower of the two, usually silver — the Standing Committee and Ibn Bāz (dorar.net, fiqh encyclopedia, zakāh on money; IslamQA 201807).</p></div>`)}</div>
  <div id="zkRes" aria-live="polite"></div>
  <p class="small" id="zkNbT"></p>
  <div class="lkbox">${lkRow({h:"#planner",e:"🗓️",t:"Zakat dates",s:"A reminder for each kind of wealth",at:"data-zkd"})}${lkRow({e:"🧹",t:"Clear amounts",at:"data-zclr"})}</div>`}
  /* ---------- livestock ---------- */
  function liveHTML(){return `
  <ul class="lkbox nzadj zkan">${[["camels","🐪","Camels",5],["cattle","🐄","Cattle and buffalo",30],["sheep","🐑","Sheep and goats",40]].map(([k,e,l,m])=>`<li><span><b>${e} ${l}</b><small>From ${m} on</small></span><span class="owc"><button type="button" data-zan="-1" data-a="${k}" aria-label="${l}: one less">−</button><input type="number" inputmode="numeric" min="0" data-k="${k}" value="${escH(S[k]||"")}" placeholder="0" aria-label="${l}"><button type="button" data-zan="1" data-a="${k}" aria-label="${l}: one more">＋</button></span></li>`).join("")}</ul>
  <div class="lkbox"><label class="ntr"><span><b>They graze in the open most of the year</b><small>Sāʾimah. Fed at home all year: no zakat, unless for sale</small></span><input type="checkbox" data-c="grazing"${S.grazing?" checked":""}></label></div>
  <div id="zkLive" aria-live="polite"></div>
  <div class="zknote"><p class="small">Animals kept <b>for sale</b> are trade goods: add their value under Wealth → Business instead. Each kind is counted on its own; cattle and buffalo are one kind, and sheep and goats are one kind (Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 4 (11:32, 18:44–19:20)).</p></div>
  ${lkFold({e:"ℹ️",t:"The tables and their evidence"},`
   <p>Explained in <a href="https://www.youtube.com/playlist?list=PLUodWv3jwTVV9wJbHuyKJUI1yaYuQ9KUA" target="_blank" rel="noopener">Zakāt ke Masāʾil</a>, part 4 (12:33–19:55), by Shaykh Dil Muhammad Salafi: animals must graze for themselves, reach the niṣāb and not be kept for your own use such as riding; buffalo count with cattle.</p>
   <p><b>Camels and sheep</b> — the letter of Abū Bakr raḍiya llāhu ʿanhu, “the obligatory ṣadaqah that the Messenger of Allah ﷺ made obligatory” (al-Bukhārī 1454):</p>
   <ul><li>Camels: under 5 — nothing; 5–24 — a sheep for every 5; 25–35 — a <i>bint makhāḍ</i>; 36–45 — a <i>bint labūn</i>; 46–60 — a <i>ḥiqqah</i>; 61–75 — a <i>jadhaʿah</i>; 76–90 — two <i>bint labūn</i>; 91–120 — two <i>ḥiqqah</i>; above 120 — a <i>bint labūn</i> for every 40 and a <i>ḥiqqah</i> for every 50.</li>
   <li>Grazing sheep and goats: under 40 — nothing; 40–120 — one; 121–200 — two; 201–300 — three; above 300 — one for every 100.</li></ul>
   <p><b>Cattle</b> — Muʿādh raḍiya llāhu ʿanhu was told to take “from every thirty cattle a <i>tabīʿ</i> or <i>tabīʿah</i>, and from every forty a <i>musinnah</i>” (Abū Dāwūd 1576; at-Tirmidhī 623 — ṣaḥīḥ per al-Albānī, isnād ḍaʿīf per Zubair ʿAlī Zaʾī: scholars differ on the chain, while the rule itself is followed by the scholars).</p>
   <p><b>Ages</b> (as the scholars explain them; Shaykh Dil Muhammad Salafi, part 4 (14:24–15:04, 18:44–19:04)): <i>bint makhāḍ</i> — a female camel in her 2nd year; <i>bint labūn</i> — 3rd year; <i>ḥiqqah</i> — 4th year; <i>jadhaʿah</i> — 5th year; <i>tabīʿ / tabīʿah</i> — a calf in its 2nd year; <i>musinnah</i> — a cow in its 3rd year.</p>
   <p>Nothing is due on fewer than five camels (al-Bukhārī 1447; Muslim 979). Flocks are not split or joined to lessen the zakāh (al-Bukhārī 1450). Animals fed by the owner for most of the year owe no livestock zakāh, as the hadith says “sheep that graze” (al-Bukhārī 1454; Shaykh Dil Muhammad Salafi, part 4 (12:04–12:48)). No zakāh is due on a Muslim’s horse or servant (al-Bukhārī 1463). Withholding the due on camels, cattle and sheep is warned of in Muslim 987.</p>`)}`}
  /* ---------- crops & honey ---------- */
  function cropsHTML(){return `
  <p class="lklab">Crops and fruit: due on each harvest, no year needs to pass</p><div class="lkbox zkpad">${fld("crop","Harvest after drying and cleaning — kg")}
   <b>How was it watered?</b>
   ${radio("water",[["rain","By rain, rivers or springs","One tenth (10%)"],["cost","By wells, pumps or paid irrigation","Half a tenth (5%)"],["mixed","Half and half","Three-quarters of a tenth (7.5%) — scholars’ ruling: Ibn Qudāmah, al-Mughnī 4/164–166 (IslamQA 172973, 36778)"]])}
   <p class="small">Due on wheat, barley, dates and raisins by agreement, and — the more correct view per Ibn ʿUthaymīn (ash-Sharḥ al-Mumtiʿ 6/70, in IslamQA 256961) — on every grain and fruit that is measured and stored (rice, maize, pulses…). Vegetables and fresh fruit that don’t keep — scholars differ: Ibn ʿUthaymīn exempts them; Shaykh Dil Muhammad Salafi names grain, dates “or any produce of the land” (Zakāt ke Masāʾil part 4 (10:15–10:30)), and Shaykh ʿAbd as-Salām bin Muḥammad holds ʿushr is due on every crop, as the hadith exempting vegetables is not authentic (<i>Aḥkām Zakāh wa ʿUshr</i>, tohed.com).</p></div>
  <div id="zkCrop" aria-live="polite"></div>
  <p class="lklab">Honey and treasure</p><div class="lkbox zkpad">${fld("honey","Honey harvested — kg")}<div id="zkHoney" class="small"></div>${fld("rikaz","Buried treasure (<i>rikāz</i>), its value in your currency")}<div id="zkRikaz" class="small"></div></div>
  ${lkFold({e:"ℹ️",t:"The evidence"},`<ul>
   <li>Explained in <a href="https://www.youtube.com/playlist?list=PLUodWv3jwTVV9wJbHuyKJUI1yaYuQ9KUA" target="_blank" rel="noopener">Zakāt ke Masāʾil</a>, part 4 (10:00–10:44), by Shaykh Dil Muhammad Salafi.</li>
   <li><b>Rate:</b> “On what is watered by the sky and springs, or is naturally watered, a tenth; on what is watered by carrying water, half a tenth” (al-Bukhārī 1483). “Give its due on the day of its harvest” (al-Anʿām 6:141).</li>
   <li><b>Niṣāb:</b> nothing is due on grain or dates below five <i>awsuq</i> (Muslim 979; al-Bukhārī 1447). Five awsuq are 300 ṣāʿ — about 612 kg (IslamQA 256961); Shaykh Dil Muhammad Salafi gives 630 kg (Zakāt ke Masāʾil, part 4 (10:00)) and others up to about 653 kg, because the ṣāʿ is a measure of volume).</li>
   <li><b>Honey:</b> a tenth was given to the Prophet ﷺ from honey (Ibn Mājah 1824; Abū Dāwūd 1600 — ḥasan per al-Albānī and Zubair ʿAlī Zaʾī). Scholars differ: at-Tirmidhī said after his narration (at-Tirmidhī 629) that nothing much is authentic on it, and some scholars hold nothing is due on honey.</li>
   <li><b>Rikāz:</b> “on rikāz, a fifth” (al-Bukhārī 1499) — due at once on any amount, with no niṣāb or year. Al-Albānī held it is a fifth (khums) like war booty rather than zakāh (Tamām al-Minnah p. 378, cited by Imran Ayub Lahori on tohed.com; dorar.net fiqh encyclopedia, buried wealth). Only treasure from before Islam counts; anything buried by Muslims is lost property (IslamQA 146191, 83746). Minerals dug from the ground: scholars differ.</li></ul>`)}`}
  /* ---------- reference ---------- */
  /* ---------- calculations ---------- */
  const karat=r=>r.k==="other"?Math.min(24,n(r.ko)):+r.k,purity=r=>r.p==="other"?Math.min(1000,n(r.po)):+r.p;
  const sum=keys=>keys.reduce((a,k)=>a+n(S[k]),0);
  /* one animal for every a head and one for every b head: the mix that covers the most of the herd (a first when equal) */
  function herd(c,a,an,b,bn){let best=[0,0,-1];for(let i=0;i*a<=c;i++){const k=Math.floor((c-i*a)/b),cov=i*a+k*b;if(cov>best[2]||(cov===best[2]&&i>best[0]))best=[i,k,cov]}
    return [best[1]?best[1]+" "+bn:"",best[0]?best[0]+" "+an:""].filter(Boolean).join(" + ")}
  function camels(c){if(c<5)return "nothing";if(c<25){const s=Math.floor(c/5);return s+" sheep"+(s>1?"":"")}
    if(c<=35)return "1 bint makhāḍ";if(c<=45)return "1 bint labūn";if(c<=60)return "1 ḥiqqah";if(c<=75)return "1 jadhaʿah";if(c<=90)return "2 bint labūn";if(c<=120)return "2 ḥiqqah";
    return herd(c,50,"ḥiqqah",40,"bint labūn")}
  function cattle(c){if(c<30)return "nothing";return herd(c,40,"musinnah",30,"tabīʿ (or tabīʿah)")}
  function sheep(c){if(c<40)return "nothing";if(c<=120)return "1 sheep or goat";if(c<=200)return "2";if(c<=300)return "3";return Math.floor(c/100)+""}
  /* the gold / silver rows: add one, delete row del, draw them again */
  const METAL={gold:["zkGold",goldRow,()=>({g:"",k:"22"})],silver:["zkSilv",silvRow,()=>({g:"",p:"925"})]};
  function metal(k,add,del){const [box,row,blank]=METAL[k];if(del!=null)S[k].splice(del,1);if(add||!S[k].length)S[k].push(blank());$(box).innerHTML=S[k].map(row).join("");calc()}
  const amt=(k,x)=>{const s=v.querySelector(`[data-zs="${k}"]>summary`);if(!s)return;let e=s.querySelector(".zkamt");if(!e){e=document.createElement("span");e.className="zkamt";s.append(e)}e.textContent=x||"Add"};
  function calc(){save();
    if(S.tab==="wealth"){
      const gp=n(S.gp),sp=n(S.sp);
      const pureOf=(L,part,at,unit)=>L.reduce((a,r,i)=>{const p=n(r.g)*part(r),el=v.querySelector(`[data-${at}="${i}"]`);if(el)el.textContent=p?`= ${(Math.round(p*1000)/1000)} g ${unit}`:"";return a+p},0);
      const g24=pureOf(S.gold,r=>karat(r)/24,"gp","of 24K"),s999=pureOf(S.silver,r=>purity(r)/1000,"sp","pure");
      $("zkGoldT").textContent=g24?`Total: ${Math.round(g24*1000)/1000} g of pure gold (niṣāb ${ZK_NB.gold} g)`+(gp?` — worth ${fmt(g24*gp)}`:""):"";
      $("zkSilvT").textContent=s999?`Total: ${Math.round(s999*1000)/1000} g of pure silver (niṣāb ${ZK_NB.silver} g)`+(sp?` — worth ${fmt(s999*sp)}`:""):"";
      const G=g24*gp,Sv=s999*sp,cash=sum(ZK_CASH.map(x=>x[0]))+sum(ZK_BIZ.map(x=>x[0])),debts=sum(ZK_DEBT.map(x=>x[0])),Ng=ZK_NB.gold*gp,Ns=ZK_NB.silver*sp;
      $("zkNbT").textContent=`Niṣāb: ${ZK_NB.gold} g of gold${gp?` = ${fmt(Ng)}`:""} · ${ZK_NB.silver} g of silver${sp?` = ${fmt(Ns)}`:""}`;
      const g3=x=>Math.round(x*100)/100+" g",mn=k=>{const x=sum(k);return x?fmt(x):""};
      amt("price",[gp,sp].filter(Boolean).map(fmt).join(" · "));amt("gold",g24&&g3(g24));amt("silver",s999&&g3(s999));amt("cash",mn(ZK_CASH.map(x=>x[0])));amt("biz",mn(ZK_BIZ.map(x=>x[0])));amt("debt",mn(ZK_DEBT.map(x=>x[0])));amt("mix",{own:"Gold apart",apart:"Metals apart",join:"All together"}[S.mix]);
      const R=$("zkRes"),need=[],big=(l,x,s="")=>`<div class="qcont zkdue"><span><small>${l}</small><b>${x}</b></span>${s?`<small>${s}</small>`:""}</div>`;if((g24||S.mix==="join"&&S.nb==="gold"||S.mix!=="join")&&!gp)need.push("gold");if((s999||S.mix==="join"&&S.nb==="silver"||S.mix!=="join")&&!sp)need.push("silver");
      if(need.length){R.innerHTML=big("Your zakat",fmt(0),`Add the price of ${need.join(" and ")} to begin`);return}
      const ded=S.debt==="due"?Math.min(debts,cash+G+Sv):0;
      let lines=[],due=0,status;
      if(S.mix==="join"){const nb=S.nb==="gold"?Ng:Ns,tot=G+Sv+cash-ded;status=tot>=nb&&tot>0;if(status)due=tot*0.025;
        lines=[["Gold",G],["Silver",Sv],["Money, investments and business",cash],ded?["Debts deducted",-ded]:null,["Total",tot],["Niṣāb ("+S.nb+")",nb]].filter(Boolean)}
      else{let c=Math.max(0,cash-ded);const parts={g:g24>=ZK_NB.gold&&G>0,s:s999>=ZK_NB.silver&&Sv>0,c:false};
        if(S.mix==="own"){if(Sv+c>=Ns&&Sv+c>0){if(Sv>0)parts.s=true;if(c>0)parts.c=true}}
        else if(c>0){if(c>=Math.min(Ng,Ns))parts.c=true;
          if(S.mix==="apart"){if(parts.g||parts.s)parts.c=true;if(!parts.g&&G>0&&G+c>=Ng){parts.g=parts.c=true}if(!parts.s&&Sv>0&&Sv+c>=Ns){parts.s=parts.c=true}}}
        due=((parts.g?G:0)+(parts.s?Sv:0)+(parts.c?c:0))*0.025;status=due>0;
        const tag=ok=>ok?"":" — below niṣāb, not counted";
        lines=[["Gold"+(G?tag(parts.g):""),G],["Silver"+(Sv?tag(parts.s):""),Sv],["Money, investments and business"+(c?tag(parts.c):""),cash],ded?["Debts deducted",-ded]:null].filter(Boolean)}
      R.innerHTML=(status?big("Your zakat, 2.5%",fmt(due)):big("Below the niṣāb","No zakat due"))+
        `<div class="lkbox zkpad">${lines.map(([a,b])=>`<div class="zkline"><span>${a}</span><b>${fmt(b)}</b></div>`).join("")}</div>`+
        (S.debt==="keep"&&debts?`<p class="small">Debts of ${fmt(debts)} are not deducted (your choice above). Paying them before your zakāh date lowers what you hold.</p>`:"")+
        (status?`<p class="small">Due if you have held at least the niṣāb for one lunar year. If it fell below the niṣāb during the year, a new year begins when it reaches it again (scholars’ ruling — IslamQA 99381). You may give it in money.</p>`:"");
    }else if(S.tab==="live"){const R=$("zkLive"),c=n(S.camels),k=n(S.cattle),s=n(S.sheep);
      if(!S.grazing){R.innerHTML=`<div class="lkbox zkpad"><b>Fed animals: no livestock zakāh</b></div><p class="small">Animals fed by the owner for most of the year owe no livestock zakāh (Shaykh Dil Muhammad Salafi, part 4 (12:04–12:48)). If you keep them to sell, add their value under Wealth → Business.</p>`;return}
      R.innerHTML=`<div class="lkbox zkpad">${[["Camels",c,camels(Math.floor(c))],["Cattle and buffalo",k,cattle(Math.floor(k))],["Sheep and goats",s,sheep(Math.floor(s))]].map(([a,x,d])=>`<div class="zkline"><span>${a}${x?` (${Math.floor(x)})`:""}</span><b>${x?d:"—"}</b></div>`).join("")}</div>`+
        `<p class="small">Due after the animals have been owned for a lunar year. Give middle-quality animals: old or defective ones are not taken (al-Bukhārī 1455), and the collector was told “beware of taking the best of people’s wealth” (al-Bukhārī 1458).</p>`}
    else if(S.tab==="crops"){const kg=n(S.crop),rate={rain:.1,cost:.05,mixed:.075}[S.water],R=$("zkCrop");
      R.innerHTML=kg?(kg>=612?`<div class="qcont zkdue"><span><small>Zakat due, ${rate*100}%</small><b>${(Math.round(kg*rate*100)/100).toLocaleString()} kg</b></span></div><p class="small">Give it from the crop itself (or its value, per some scholars), at harvest.</p>`:`<div class="qcont zkdue"><span><small>Below 612 kg</small><b>No zakat due</b></span></div>`):"";
      const h=n(S.honey);$("zkHoney").textContent=h?`A tenth: ${Math.round(h*10)/100} kg — on the view that zakāh is due on honey.`:"";
      const r=n(S.rikaz);$("zkRikaz").textContent=r?`A fifth: ${fmt(r*0.2)}, due straight away.`:""}
  }
  /* ---------- events ---------- */
  v.oninput=e=>{const t=e.target;
    if(t.dataset.k){S[t.dataset.k]=t.value;if(t.dataset.k==="cur"){S.cur=t.value||"₹";pressed(v.querySelectorAll("[data-zcur]"),x=>x.dataset.zcur===S.cur)}calc();return}
    const gi=t.closest("[data-gi]"),si=t.closest("[data-si]");
    if(gi&&t.dataset.gold){S.gold[+gi.dataset.gi][t.dataset.gold]=t.value;calc();return}
    if(si&&t.dataset.silv){S.silver[+si.dataset.si][t.dataset.silv]=t.value;calc();return}};
  v.onchange=e=>{const t=e.target;
    if(t.type==="radio"){S[t.name]=t.value;if(t.name==="mix"){$("zkNbBox").hidden=t.value!=="join"}calc();return}
    if(t.dataset.c){S[t.dataset.c]=t.checked;calc();return}
    const gi=t.closest("[data-gi]"),si=t.closest("[data-si]");
    if(gi&&t.dataset.gold==="k"){S.gold[+gi.dataset.gi].k=t.value;metal("gold");return}
    if(si&&t.dataset.silv==="p"){S.silver[+si.dataset.si].p=t.value;metal("silver");return}};
  v.onclick=e=>{const t=e.target.closest("button,[data-zkd]");if(!t)return;
    if(t.hasAttribute("data-zkd")){DP.tab="month";return}
    if(t.dataset.zan){const k=t.dataset.a;S[k]=Math.max(0,Math.floor(n(S[k]))+ +t.dataset.zan)||"";v.querySelector(`[data-k="${k}"]`).value=S[k];calc();return}
    if(t.dataset.zcur){S.cur=t.dataset.zcur;v.querySelector("[data-k=cur]").value="";pressed(v.querySelectorAll("[data-zcur]"),x=>x===t);calc();return}
    if(t.dataset.zt){S.tab=t.dataset.zt;history.replaceState(null,"",S.tab==="ref"?"#zakat-rules":"#zakat");draw();return}
    if(t.hasAttribute("data-gadd")){metal("gold",1);return}
    if(t.hasAttribute("data-sadd")){metal("silver",1);return}
    if(t.dataset.gdel!=null){metal("gold",0,+t.dataset.gdel);return}
    if(t.dataset.sdel!=null){metal("silver",0,+t.dataset.sdel);return}
    if(t.dataset.nb){S.nb=t.dataset.nb;pressed($("zkNb").querySelectorAll("button"),x=>x===t);calc();return}
    if(t.hasAttribute("data-zclr")){[...ZK_CASH,...ZK_BIZ,...ZK_DEBT].forEach(([k])=>S[k]="");S.gold=[{g:"",k:"22"}];S.silver=[{g:"",p:"925"}];draw();return}};
  selWatch(body);draw();
}
