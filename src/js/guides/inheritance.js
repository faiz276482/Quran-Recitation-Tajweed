/* INHERITANCE CALCULATOR (owner, 2026-12-26; #dua-s-virasat/calc and /result). Exact fractions, never rounded before the money. It covers husband or wives, children, parents, brothers and sisters
   (full, and by the mother). For everything else, and wherever scholars differ about who gets a share, it STOPS and sends the user to a scholar: a wrong number would take someone's right.
   Rules and their proofs: the guide “Inheritance” (data/guide-family.js). "virasat" = what was typed: x "m"/"f" who died, w wives, h husband, s, d, m, f, br, si, mb (by the mother), o [others], est, fun, debt, will, near.
   Test t147 works out every family of a large set a second time, in Python. */
const fg=(a,b)=>b?fg(b,a%b):a,fr=(n,d=1)=>{const g=fg(Math.abs(n),d)||1;return {n:n/g,d:d/g}},fadd=(a,b)=>fr(a.n*b.d+b.n*a.d,a.d*b.d),fmul=(a,b)=>fr(a.n*b.n,a.d*b.d),fsub=(a,b)=>fadd(a,{n:-b.n,d:b.d}),fdiv=(a,b)=>fr(a.n*b.d,a.d*b.n),ftx=a=>a.n===0?"0":a.d===1?String(a.n):a.n+"/"+a.d;
const IH_O=[["gp","👵","A grandfather or grandmother"],["sc","🧒","Children of a son who died before"],["ps","🧑‍🤝‍🧑","Half-brothers or half-sisters by the father"],["ub","🤰","A baby not born yet"],["ms","❔","An heir who is missing"],["dd","🕊️","An heir who died after him, before the sharing"],["dv","📄","A husband or wife in the waiting time of a divorce"]];
/* H = the family → {rows:[{k, c how many, f the share of all of them, w why}], no:[who gets nothing, why], stop: text, left: fraction nobody has yet, notes} */
function ihShare(H){const c=k=>Math.max(0,Math.floor(+H[k]||0)),man=H.x!=="f",s=c("s"),d=c("d"),br=c("br"),si=c("si"),mb=c("mb"),M=!!H.m,F=!!H.f,ch=s+d>0,sib=br+si+mb,wv=man?Math.min(4,c("w")):0,hb=!man&&H.h,O=H.o||[],rows=[],no=[],notes=[],R={rows,no,notes};
  const he=man?"he":"she",add=(k,n,f,w)=>rows.push({k,c:n,f,w,fx:f});
  /* who else is there: some never matter in this family, the others need a scholar */
  if(O.includes("sc")){if(s)no.push(["Children of a son","A living son stands before them (scholars’ ruling)."]);else R.stop="The children of a son who died earlier can have a share here, and its size depends on the others."}
  if(O.includes("gp")){if(M&&F)no.push(["Grandparents","The father and the mother stand before them (scholars’ ruling)."]);else R.stop="A grandfather or grandmother can have a share here. With brothers and sisters the scholars differ about the grandfather."}
  if(O.includes("ps")){if(s||F)no.push(["Half-brothers and half-sisters by the father",`${s?"A son":"The father"} stands before them (scholars’ ruling).`]);else R.stop="Half-brothers or half-sisters by the father can have a share here, depending on the full ones."}
  if(O.includes("ub"))R.stop="A baby that is not born yet can be an heir, and nobody knows its share before the birth.";
  if(O.includes("ms"))R.stop="Nobody may take the share of an heir who is missing. A scholar or judge decides how long to wait.";
  if(O.includes("dd"))R.stop="The one who died later still has his share, and it goes to his own heirs. That is a second sharing.";
  if(O.includes("dv"))R.stop="Whether husband and wife still inherit depends on the kind of divorce and the waiting time.";
  if(R.stop)return R;
  const one=fr(1),Sp=wv||hb?(hb?(ch?fr(1,4):fr(1,2)):(ch?fr(1,8):fr(1,4))):fr(0);
  if(hb)add("Husband",1,Sp,ch?"she left a child: 1/4 (an-Nisāʾ 4:12)":"she left no child: 1/2 (an-Nisāʾ 4:12)");
  if(wv)add(wv>1?"Wives":"Wife",wv,Sp,(ch?"he left a child: 1/8":"he left no child: 1/4")+" (an-Nisāʾ 4:12)"+(wv>1?", shared equally":""));
  if(M){if(F&&Sp.n&&!ch&&sib<2){add("Mother",1,fdiv(fsub(one,Sp),fr(3)),`1/3 of what remains after the ${hb?"husband":"wife"} (most scholars, after the judgement of ʿUmar raḍiya llāhu ʿanhu — IslamQA 566119)`);notes.push("Ibn ʿAbbās raḍiya llāhu ʿanhumā gave the mother 1/3 of everything in this family. Most scholars follow ʿUmar raḍiya llāhu ʿanhu.")}
    else add("Mother",1,ch||sib>1?fr(1,6):fr(1,3),ch?`${he} left a child: 1/6 (an-Nisāʾ 4:11)`:sib>1?`${he} had two or more brothers or sisters: 1/6 (an-Nisāʾ 4:11)`:`no child and not two brothers or sisters: 1/3 (an-Nisāʾ 4:11)`);
    if(F&&!ch&&sib>1)notes.push("The brothers and sisters get nothing beside the father, but they still bring the mother’s share down to 1/6 (most scholars).")}
  if(F&&ch)add("Father",1,fr(1,6),`${he} left a child: 1/6 (an-Nisāʾ 4:11)`);
  if(d&&!s)add(d>1?"Daughters":"Daughter",d,d>1?fr(2,3):fr(1,2),(d>1?"two or more daughters and no son: 2/3":"one daughter and no son: 1/2")+" (an-Nisāʾ 4:11)");
  if(mb){if(ch||F)no.push([mb>1?"Brothers and sisters by the mother":"Brother or sister by the mother","They have a share only when there is no child and no father (an-Nisāʾ 4:12)."]);else add(mb>1?"Brothers and sisters by the mother":"Brother or sister by the mother",mb,mb>1?fr(1,3):fr(1,6),(mb>1?"two or more: 1/3, all alike":"one: 1/6")+" (an-Nisāʾ 4:12)")}
  /* the one who takes what is left */
  let res=null;const both=(a,na,b,nb,w)=>[...(na?[{k:na>1?a+"s":a,c:na,p:2*na,w}]:[]),...(nb?[{k:nb>1?b+"s":b,c:nb,p:nb,w}]:[])];
  if(s)res=both("Son",s,"Daughter",d,"what is left, a son twice a daughter (an-Nisāʾ 4:11)");
  else if(F)res=[{k:"Father",c:1,p:1,w:ch?"and what is left (al-Bukhārī 6732)":`${he} left no child: all that is left (an-Nisāʾ 4:11)`}];
  else if(br||si&&d)res=both("Brother",br,"Sister",si,br?"what is left, a brother twice a sister (an-Nisāʾ 4:176)":"beside a daughter she takes what is left (al-Bukhārī 6736)");
  else if(si)add(si>1?"Sisters":"Sister",si,si>1?fr(2,3):fr(1,2),(si>1?"two or more, no child and no father: 2/3":"one, no child and no father: 1/2")+" (an-Nisāʾ 4:176)");
  if((br||si)&&(s||F))no.push([br+si>1?"Brothers and sisters":br?"Brother":"Sister",`${s?"A son":"The father"} stands before them (an-Nisāʾ 4:176; scholars’ ruling).`]);
  const sum=rows.reduce((a,r)=>fadd(a,r.f),fr(0)),rest=fsub(one,sum);
  if(!rows.length&&!res){R.none=1;return R}
  if(br&&mb>1&&rest.n<=0&&hb){R.stop="Here the husband, the mother and the brothers and sisters by the mother take everything. Whether the full brothers then share with them is an old difference among the Companions.";return R}
  if(rest.n<0){R.awl=sum;rows.forEach(r=>{r.f=fdiv(r.f,sum)})}
  if(res){const P=res.reduce((a,r)=>a+r.p,0);for(const r of res){const f=rest.n>0?fmul(rest,fr(r.p,P)):fr(0),old=rows.find(x=>x.k===r.k);if(old){if(f.n){old.f=fadd(old.f,f);old.w+=", "+r.w}}else if(f.n)rows.push({k:r.k,c:r.c,f,w:r.w});else no.push([r.k,"They take what is left, and nothing is left (al-Bukhārī 6732)."])}}
  else if(rest.n>0){const L=rows.filter(r=>!/^(Husband|Wife|Wives)$/.test(r.k));
    if(H.near===true)rows.push({k:"His nearest male relative".replace("His",man?"His":"Her"),c:1,f:rest,w:"what is left (al-Bukhārī 6732)"});
    else if(H.near===false&&L.length){const S=L.reduce((a,r)=>fadd(a,r.f),fr(0));L.forEach(r=>{r.f=fadd(r.f,fmul(rest,fdiv(r.f,S)));r.w+=", and what is left comes back by the size of the share (IslamQA 160948)"});R.radd=rest}
    else if(H.near===false)R.stop=`After the ${hb?"husband":"wife"} there is no one here for the rest. More distant relatives may come in.`;
    else R.left=rest}
  return R}
/* the money, to the smallest coin: the parts always add up to the whole */
function ihMoney(net,rows){const C=Math.round(net*100),X=[];rows.forEach((r,i)=>{for(let j=0;j<r.c;j++){const v=C*r.f.n/(r.f.d*r.c);X.push({i,v,a:Math.floor(v+1e-7)})}});let z=C-X.reduce((a,x)=>a+x.a,0);
  [...X].sort((a,b)=>(b.v-b.a)-(a.v-a.a)).forEach(x=>{if(z>0){x.a++;z--}});return rows.map((r,i)=>X.filter(x=>x.i===i).map(x=>x.a/100))}
const ihLoad=()=>Object.assign({x:"m",w:0,h:false,s:0,d:0,m:false,f:false,br:0,si:0,mb:0,o:[],est:"",fun:"",debt:"",will:""},store.get("virasat")||{});
function ihNet(S){const n=k=>{const y=parseFloat(S[k]);return isFinite(y)&&y>0?y:0},a=n("est")-n("fun")-n("debt"),w=Math.min(n("will"),Math.max(0,a)/3);return {est:n("est"),fun:n("fun"),debt:n("debt"),left:a,will:w,cut:n("will")>w+.005,net:Math.max(0,a-w)}}
const ihFmt=x=>`${escH(zkLoad().cur)} ${(Math.round(x*100)/100).toLocaleString(undefined,{maximumFractionDigits:2})}`;
const ihCard=()=>`<a class="qcont gdon" href="#dua-s-virasat/calc"><span><small>Calculator</small><b>Who gets how much?</b><small>Choose the family, see each share</small></span><i>Start</i></a>`;
const IH_NOTE=`<div class="lkbox zkpad ihnote">A learning aid. Before you divide what someone really left, let a scholar check the result.</div>`;
function renderIh(open){return open==="result"?ihResult():ihForm()}
function ihForm(){const v=$("duaView"),S=ihLoad(),man=S.x!=="f",he=man?"he":"she",his=man?"His":"Her";
  const num=(k,t,s,max=30)=>`<li><span><b>${t}</b>${s?`<small>${s}</small>`:""}</span><span class="owc"><button type="button" data-ihn="-1" data-k="${k}" aria-label="${t}: one less">−</button><b aria-live="polite" id="ih-${k}">${S[k]||0}</b><button type="button" data-ihn="1" data-k="${k}" data-m="${max}" aria-label="${t}: one more">+</button></span></li>`,
    sw=(k,t,s)=>`<label class="csr"><span>${t}${s?`<small>${s}</small>`:""}</span><input type="checkbox" class="lksw" data-ihs="${k}"${S[k]?" checked":""}></label>`,
    fld=(k,t,s)=>`<label class="zkrow"><span>${t}</span><input type="number" inputmode="decimal" min="0" step="any" data-ihm="${k}" value="${escH(S[k]||"")}" placeholder="0">${s?`<small class="small">${s}</small>`:""}</label>`;
  v.innerHTML=`${lkHead("Who gets how much?",{b:"#dua-s-virasat",bt:"Inheritance",s:"Inheritance calculator"})}<div class="ihf">
   <p class="lklab">1. Who died?</p><div class="vt gdvt" role="group" aria-label="Who died?"><button type="button" data-ihx="m" aria-pressed="${man}">A man</button><button type="button" data-ihx="f" aria-pressed="${!man}">A woman</button></div>
   <p class="lklab">2. Who was alive when ${he} died?</p>
   <ul class="lkbox nzadj zkan">${man?num("w","Wives","",4):""}${num("s","Sons")}${num("d","Daughters")}${num("br","Brothers","Same father and mother")}${num("si","Sisters","Same father and mother")}${num("mb","Brothers and sisters by the mother","Same mother, another father")}</ul>
   <div class="lkbox cset">${man?"":sw("h","Her husband")}${sw("m",his+" mother")}${sw("f",his+" father")}</div>
   ${lkFold({e:"👥",t:"Someone else?",s:S.o.length?S.o.length+" chosen":"Grandparents, a son’s children, a baby not born yet…",cls:"iho"},IH_O.map(([k,e,t])=>`<label class="csr"><span>${t}</span><input type="checkbox" class="lksw" data-iho="${k}"${S.o.includes(k)?" checked":""}></label>`).join(""))}
   <p class="small">Count only Muslims: ${pilTx("a Muslim and a disbeliever do not inherit from each other (al-Bukhārī 6764)")}.</p>
   <p class="lklab">3. What did ${he} leave?</p><div class="lkbox zkpad">${fld("est",`Everything ${he} owned (${escH(zkLoad().cur)})`,"Money, gold, land, house, what others owe. Leave it empty to see only the parts.")}${fld("fun","Washing, shroud and burial")}${fld("debt","Debts","To people, and what was owed to Allah, like unpaid zakāh")}${fld("will","Will","At most one third, and never to an heir (al-Bukhārī 2742, Abū Dāwūd 2870)")}</div>
   <a class="lkgo lkfull" href="#dua-s-virasat/result">Show the shares</a><p class="small gdfoot">This stays on your phone. Nothing is sent.</p></div>`;
  const put=()=>store.set("virasat",S);refLinks(v);scrollTo(0,0);
  v.querySelector(".ihf").addEventListener("click",e=>{const b=e.target.closest("[data-ihn],[data-ihx]");if(!b)return;
    if(b.dataset.ihx){S.x=b.dataset.ihx;delete S.near;put();const y=scrollY;ihForm();scrollTo(0,y);return}
    const k=b.dataset.k,max=+(v.querySelector(`[data-k="${k}"][data-m]`)||{dataset:{m:30}}).dataset.m;S[k]=Math.min(max,Math.max(0,(+S[k]||0)+ +b.dataset.ihn));$("ih-"+k).textContent=S[k];delete S.near;put()});
  v.querySelector(".ihf").addEventListener("input",e=>{const t=e.target;if(t.dataset.ihs)S[t.dataset.ihs]=t.checked;else if(t.dataset.iho)S.o=t.checked?[...S.o,t.dataset.iho]:S.o.filter(x=>x!==t.dataset.iho);else if(t.dataset.ihm)S[t.dataset.ihm]=t.value;if(!t.dataset.ihm)delete S.near;put()})}
/* the family in words, for sharing and for a scholar */
function ihWords(S){const man=S.x!=="f",L=[[man&&S.w,S.w>1?S.w+" wives":"a wife"],[!man&&S.h,"a husband"],[S.s,S.s>1?S.s+" sons":"1 son"],[S.d,S.d>1?S.d+" daughters":"1 daughter"],[S.m,"the mother"],[S.f,"the father"],[S.br,S.br>1?S.br+" brothers":"1 brother"],[S.si,S.si>1?S.si+" sisters":"1 sister"],[S.mb,S.mb+" brother(s) or sister(s) by the mother"],...IH_O.map(([k,,t])=>[S.o.includes(k),t.toLowerCase()])].filter(x=>x[0]).map(x=>x[1]);
  return `A ${man?"man":"woman"} died and left: ${L.join(", ")||"nobody"}.`}
const IH_EM={Husband:"👳",Wife:"🧕",Wives:"🧕",Mother:"👩",Father:"👴",Son:"👦",Sons:"👦",Daughter:"👧",Daughters:"👧"},IH_CO=["#C98A1B","#0a9bd6","#0e6146","#4CC496","#8a5fc0","#c2574f","#6f7d2f"];
function ihResult(){const v=$("duaView"),S=ihLoad(),N=ihNet(S),R=ihShare(S),ask=t=>`<div class="lkbox zkpad"><b class="ihb">This family needs a scholar</b><p>${escH(t)}</p><p>The app stops here on purpose, so that nobody loses a right by a wrong number.</p></div>
    <button type="button" class="lkgo lkfull" data-sch="${escH("inheritance "+ihWords(S))}">What the scholars say</button><button type="button" class="lksec lkfull" data-ihq>Send this family as a question</button>`,
    hd=s=>lkHead("The shares",{b:"#dua-s-virasat/calc",bt:"the calculator",s});let h="";
  if(R.none)h=hd("Nobody chosen yet")+`<div class="lkbox zkpad"><p>Choose at least one person who was alive.</p></div><a class="lkgo lkfull" href="#dua-s-virasat/calc">Choose the family</a>`;
  else if(R.stop)h=hd("The app stops here")+ask(R.stop);
  else{const money=N.est>0,X=money?ihMoney(N.net,R.rows):[],all=R.rows.reduce((a,r)=>fadd(a,r.f),fr(0));
    h=hd(ihWords(S).replace(/^A (man|woman) died and left: /,"").replace(/\.$/,""))+
     (money?`<div class="qcont ihsum"><span><small>To share out</small><b>${ihFmt(N.net)}</b><small>${ihFmt(N.est)}${N.fun?` − burial ${ihFmt(N.fun)}`:""}${N.debt?` − debts ${ihFmt(N.debt)}`:""}${N.will?` − will ${ihFmt(N.will)}`:""}</small></span></div>`:"")+
     (money&&N.left<=0?`<div class="lkbox zkpad ihnote">The burial and the debts take everything. Nothing is left to share.</div>`:"")+(N.cut?`<div class="lkbox zkpad ihnote">The will was more than one third, so only one third is counted (al-Bukhārī 2742). More than that needs the agreement of the heirs after the death (scholars’ ruling).</div>`:"")+
     `<div class="ihbar" role="img" aria-label="The parts of the whole">${R.rows.map((r,i)=>`<i style="flex:${r.f.n/r.f.d};background:${IH_CO[i%IH_CO.length]}"></i>`).join("")}${R.left?`<i style="flex:${R.left.n/R.left.d};background:var(--line)"></i>`:""}</div>
     <ul class="lkbox ihl">${R.rows.map((r,i)=>{const e=fdiv(r.f,fr(r.c)),M=X[i]||[],same=M.every(x=>x===M[0]);return `<li data-ihr="${escH(r.k)}"><i style="background:${IH_CO[i%IH_CO.length]}"></i><span><b>${r.c>1?r.c+" ":""}${escH(r.c>1&&!/s$|sisters/.test(r.k)?r.k+"s":r.k)}</b><small>${escH(r.w)}</small></span><span class="ihv"><b>${ftx(e)}${r.c>1?" each":""}</b>${money?`<small>${ihFmt(M[0])}${r.c>1&&same?" each":""}${same?"":" or "+ihFmt(M[M.length-1])}</small>`:""}</span></li>`}).join("")}
      ${R.left?`<li><i style="background:var(--line)"></i><span><b>Left over</b><small>Answer the question below</small></span><span class="ihv"><b>${ftx(R.left)}</b>${money?`<small>${ihFmt(N.net*R.left.n/R.left.d)}</small>`:""}</span></li>`:`<li><i></i><span><b>Together</b></span><span class="ihv"><b>${ftx(all)}</b>${money?`<small>${ihFmt(X.flat().reduce((a,b)=>a+b,0))}</small>`:""}</span></li>`}</ul>
     ${R.left?`<div class="lkbox zkpad"><b class="ihb">Is there another man of the father’s family?</b><p>For example a nephew by a brother, an uncle by the father, or his son. What is left goes to the nearest of them (al-Bukhārī 6732).</p><div class="row2"><button type="button" class="lkgo" data-ihnear="1">Yes, there is</button><button type="button" class="lksec" data-ihnear="0">No, nobody</button></div></div>`:""}
     ${R.awl?`<div class="lkbox zkpad ihnote">The shares came to ${ftx(R.awl)} of the whole, so everyone’s part was made smaller in the same measure (ʿawl; scholars’ ruling — IslamQA 109214).</div>`:""}${R.radd?`<div class="lkbox zkpad ihnote">${ftx(R.radd)} was left over with nobody to take it. It came back to the heirs, but not to the husband or wife (scholars’ ruling — IslamQA 160948). Others said it goes to the public treasury.</div>`:""}
     ${R.notes.map(t=>`<div class="lkbox zkpad ihnote">${escH(t)}</div>`).join("")}${R.no.length?`<p class="lklab">No share here</p><ul class="lkbox ihl">${R.no.map(([a,b])=>`<li><i></i><span><b>${escH(a)}</b><small>${escH(b)}</small></span></li>`).join("")}</ul>`:""}
     ${IH_NOTE}<div class="lkset">${lkRow({h:"#dua-s-virasat/shares",e:"📖",t:"Why these shares?",s:"Each one with its āyah or hadith"})}</div><div class="row2"><button type="button" class="lksec" data-ihsh>${icn("share",18)} Share</button><a class="lksec" href="#dua-s-virasat/calc">Change the family</a></div>`;
    }
  v.innerHTML=`<div class="ihp">${h}</div>`;refLinks(v);v.querySelectorAll(".ihl small,.ihnote,.ihp p").forEach(iqLinks);scrollTo(0,0);
  v.firstElementChild.onclick=e=>{const b=e.target.closest("[data-ihnear],[data-ihsh],[data-ihq]");if(!b)return;if(b.dataset.ihnear){S.near=b.dataset.ihnear==="1";store.set("virasat",S);const y=scrollY;ihResult();scrollTo(0,y);return}
    if("ihq" in b.dataset)return shareIt({title:"A question about inheritance",text:ihWords(S)+" "+R.stop+" How is the estate shared out?"});
    const X=N.est>0?ihMoney(N.net,R.rows):[];shareIt({title:"Inheritance shares",text:ihWords(S)+"\n\n"+R.rows.map((r,i)=>`${r.c>1?r.c+" ":""}${r.k}: ${ftx(fdiv(r.f,fr(r.c)))}${r.c>1?" each":""}${X[i]?` = ${ihFmt(X[i][0]).replace(/&[a-z]+;/g,"")}`:""}`).join("\n")+(R.left?`\nLeft over: ${ftx(R.left)}`:"")+"\n\nA learning aid from Quran Tajweed Reader. Let a scholar check it before you divide."})}}
