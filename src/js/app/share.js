/* sharing: the phone's own share sheet (WhatsApp, Telegram…) where available, else a menu. Texts come from the app's data, never typed. */
/* the ONE share sheet: the picture and, under it, what goes with it. d = {title, text, url, pic (see share-picture.js), sw: html of switches, re: no => a new d for what is switched off} */
const SH_CAP=1000;   /* WhatsApp and Telegram cut the words under a picture at 1,024 letters */
function shCap(d){const u=d.url?"\n\n"+d.url:"";if((d.text+u).length<=SH_CAP)return d.text+u;
  /* too long for the words under a picture: every grade and warning, then the translations that fit whole; the rest stands on the picture */
  let t=d.title+u;for(const [k,h] of d.pic.b)if(h&&(k==="n"||k==="m"))t+="\n\n"+(k==="m"?"— ":"")+picPlain(h);
  for(const [k,h] of d.pic.b)if(k==="e"||k==="u"){const x="\n\n"+picPlain(h);if((t+x).length<=SH_CAP-60)t+=x}
  return t+"\n\n(The whole text is at the link.)"}
function shareSheet(d){const E=encodeURIComponent,A=(h,e,t)=>lkRow({h,e,t}).replace("<a ",'<a target="_blank" rel="noopener" '),own=!!navigator.share,full=()=>d.text+(d.url?"\n\n"+d.url:""),
    nm=i=>"quran-tajweed-reader"+(pic.length>1?"-"+(i+1):"")+".png",files=()=>pic?pic.map((b,i)=>new File([b],nm(i),{type:"image/png"})):[],can=()=>{try{return !!(own&&pic&&navigator.canShare&&navigator.canShare({files:files()}))}catch(e){return false}};
  /* the pictures of this sheet (owner, 2027-01-01: a switch must not load): the one on the screen first, then every other choice of the switches while the phone is idle.
     got = key → {b: Blobs or null, addr}; equal pictures share one key. All of it is let go as soon as the sheet is closed, however it is closed */
  let pic=null,run=0,want="",busy=false,all=false,todo=[];const got=new Map(),alive=()=>el.isConnected,key=x=>JSON.stringify(x.pic),add=x=>{const k=key(x);if(!got.has(k)&&!todo.some(t=>t.k===k))todo.push({k,pic:x.pic});return k};
  const el=csOpen("Share",`<div class="shpic" id="shPic"></div>${own?`<div class="shgo"><button type="button" class="lkgo" data-shgo></button><button type="button" class="lksec" data-shc="x">Only the text</button></div>`:`<p class="small">Save the picture, then send it with the text.</p>`}${d.sw||""}<div class="lkbox shw"><b></b><pre></pre></div>
    <div class="lkbox">${lkRow({e:"🖼️",t:"Save the picture",at:'data-shc="p" hidden'})}${own?"":`<div id="shWeb"></div>`}${lkRow({e:"📋",t:"Copy the text",at:'data-shc="t"'})}${lkRow({e:"🔗",t:"Copy the link",s:"Paste it anywhere",at:'data-shc="l"'})}</div><p class="small" id="shMsg" aria-live="polite"></p>`);
  el.classList.add("ask");const q=x=>el.querySelector(x),go=q("[data-shgo]"),say=t=>{if($("shMsg"))$("shMsg").textContent=t},shut=()=>el.remove(),sws=()=>[...el.querySelectorAll("[data-shk]")];
  const gone=new MutationObserver(()=>{if(alive())return;gone.disconnect();got.forEach(x=>x.addr.forEach(a=>URL.revokeObjectURL(a)));got.clear();todo=[];pic=null;el.querySelectorAll(".shpic img").forEach(i=>i.removeAttribute("src"))});gone.observe(document.body,{childList:true});
  /* two buttons under the picture (owner, 2026-12-27); a phone that cannot send files has only the text to share, so one is enough */
  const btn=t=>{if(go){go.innerHTML=icn("share",18)+" "+t;q('[data-shc="x"]').hidden=t==="Share the text"}};
  const work=async()=>{if(busy)return;busy=true;
    while(alive()&&todo.length){const x=todo.splice(Math.max(0,todo.findIndex(t=>t.k===want)),1)[0];if(x.k!==want)await new Promise(whenIdle);
      let b=null;try{b=await sharePic(x.pic,()=>!alive()||want!==x.k&&!got.has(want))}catch(e){if(e===PIC_STOP){todo.push(x);continue}console.warn("share picture",e)}
      if(!alive())break;got.set(x.k,{b,addr:(b||[]).map(y=>URL.createObjectURL(y))});if(x.k===want)show()}
    busy=false};
  const show=async()=>{const me=++run,{b,addr}=got.get(want),box=q("#shPic");pic=b;ldOff(go);if(go)go.disabled=false;
    if(!b){box.classList.remove("shwait");box.innerHTML=`<p class="small">The picture could not be made on this phone. The text can still be shared.</p>`;btn("Share the text");return}
    const n=b.length;q("[data-shc=p]").hidden=false;if(can()){btn(n>1?"Pictures and text":"Picture and text");q(".shw pre").textContent=shCap(d)}else btn("Share the text");
    /* drawn beside the page first, so the old picture gives way to the new one in one step */
    const t=document.createElement("div");t.innerHTML=(n>1?`<div class="shmany" tabindex="0" aria-label="${n} pictures, swipe">`:"")+addr.map((a,i)=>`<img alt="${n>1?`Picture ${i+1} of ${n}`:"The picture"} that will be shared: ${escH(d.title)}" src="${a}">`).join("")+(n>1?`</div><p class="small">${n} pictures, because the text is long.${d.sw?" Switch a language off for fewer.":""}</p>`:"");
    try{await Promise.all([...t.querySelectorAll("img")].map(x=>x.decode()))}catch(e){}
    if(me!==run||!alive())return;box.classList.remove("shwait");box.replaceChildren(...t.childNodes);
    if(d.re&&!all){all=true;const K=sws().map(x=>x.dataset.shk);for(let m=1;m<1<<K.length;m++)add(shReady(d.re(new Set(K.filter((_,i)=>m>>i&1)))));work()}};
  const draw=()=>{run++;want=key(d);q(".shw b").textContent=d.title;q(".shw pre").textContent=full();
    if(q("#shWeb"))q("#shWeb").innerHTML=A("https://wa.me/?text="+E(full()),"💬","WhatsApp")+A("https://t.me/share/url?url="+E(d.url||location.origin)+"&text="+E(d.text),"✈️","Telegram")+A("https://www.facebook.com/sharer/sharer.php?u="+E(d.url||location.origin),"📘","Facebook")+A("https://twitter.com/intent/tweet?text="+E(d.title)+"&url="+E(d.url||location.origin),"𝕏","X")+lkRow({h:"mailto:?subject="+E(d.title)+"&body="+E(full()),e:"✉️",t:"Email"})+lkRow({h:"sms:?&body="+E(full()),e:"📱",t:"SMS"});
    if(got.has(want))return show();
    /* not ready yet: the button waits; the last picture stays, paler, and cannot be sent */
    pic=null;const box=q("#shPic");if(box.querySelector("img"))box.classList.add("shwait");else{box.innerHTML=ldPage("Making the picture…");btn(navigator.canShare?"Picture and text":"Share the text")}
    if(go&&navigator.canShare){go.disabled=true;ldOn(go)}add(d);work()};
  const send=async o=>{try{await navigator.share(o);shut()}catch(e){if(!e||e.name!=="AbortError")say("Your phone did not open its share menu. Copy the text, or save the picture.")}};
  el.addEventListener("change",e=>{if(e.target.dataset.shk&&d.re){Object.assign(d,shReady(d.re(new Set(sws().filter(x=>!x.checked).map(x=>x.dataset.shk)))));draw()}});
  el.addEventListener("click",async e=>{const c=e.target.closest("[data-shc],[data-shgo]");if(!c)return;const k=c.dataset.shc,T={title:d.title,text:d.text,...(d.url?{url:d.url}:{})};
    if(!k)return send(can()?{title:d.title,text:shCap(d),files:files()}:T);
    if(k==="x")return send(T);
    if(k==="p"){if(!pic)return;pic.map((b,i)=>[b,nm(i)]).forEach(([b,n],i)=>setTimeout(()=>saveFile(b,n),i*300));say("Saved with your downloads.");return}
    try{await navigator.clipboard.writeText(k==="t"?full():d.url||location.origin);say("Copied.")}catch(_){say("Couldn’t copy. Select the text above.")}});
  if(d.re)q("#shPic").classList.add("shfix");draw();return el}
/* a hadith: the switches say what goes into the message and the picture. A weak grade, a doubt and the AI warning always stay in both (owner's drawing, 2026-12-26) */
function shareHadith(t,mk){const art=t.closest("article"),has=q=>!!(art&&art.querySelector(q)),sw=(k,l,s)=>`<label class="csr"><span>${l}${s?`<small>${s}</small>`:""}</span><input type="checkbox" class="lksw" data-shk="${k}" checked></label>`,shutAi=x=>x.closest("details.hdaid:not([open])"),
    tr=l=>art&&[...art.querySelectorAll(`.hdtr[data-tl="${l}"]`)].some(x=>!shutAi(x));
  shareIt({...mk(new Set()),re:mk,sw:csBox("",has(".hdar")?sw("ar","Arabic"):"",tr("en")?sw("en","English"):"",tr("ur")?sw("ur","Urdu"):"",sw("gr","The gradings","As fetched: please check them"))+`<p class="small">A weak grade, a doubt or an AI translation is always written, on the picture and in the text.</p>`})}
/* a duʿāʾ: Arabic, English and Urdu, each with its switch (owner, 2027-01-01: the Urdu was missing). mk(off) makes the message without the languages in off */
const shLang=(k,l)=>`<label class="csr"><span>${l}</span><input type="checkbox" class="lksw" data-shk="${k}" checked></label>`;
function shareDua(mk,ur){shareIt({...mk(new Set()),re:mk,sw:csBox("",shLang("ar","Arabic"),shLang("en","English"),ur?shLang("ur","Urdu"):"")})}
function shareAyah(i){const a=AY[i]||{},ref=`${SURAHS[SUR-1][1]} ${SUR}:${i+1}`;let tr="";try{tr=trText(i)[0]||""}catch(_){}
  return shareIt({title:"Quran "+ref,pic:{k:"QURAN",t:ref,b:[[SCRIPT==="ipk"&&IPK[SUR]?"i":"q",arHTML(i)],[LANG==="ur"?"u":"e",escH(tr)],["m",escH(tr?trText(i)[1]||"":"")]]},text:`${a.ar||""} ﴿${toAr(i+1)}﴾\n\n${tr}\n— Quran, ${ref}`,url:shUrl("#surah-"+SUR+"-"+(i+1))})}
/* everything that is shared comes through here; without pic the picture is made from the title and the text */
function shReady(d){if(!d.pic)d.pic={t:d.title,b:picText(d.text.trim().startsWith(d.title)?d.text.trim().slice(d.title.length).replace(/^[\s—:,-]+/,""):d.text)};d.pic.h=d.url||location.origin;d.text=d.text.trim()+(d.app?"":"\n\n— via Quran Tajweed Reader");return d}
function shareIt(d){shareSheet(shReady(d))}
const shUrl=h=>location.origin+"/"+h;
document.addEventListener("click",e=>{const t=e.target.closest("#shareApp,#shareB,[data-dshare],[data-hshare]");if(!t)return;e.preventDefault();e.stopPropagation();
  if(t.id==="shareApp")return shareIt({app:1,title:"Quran Tajweed Reader",text:"Quran Tajweed Reader — read the whole Quran with colour-coded tajweed and your favourite qari, check your recitation from memory, authentic hadith and duʿāʾ with references, prayer times, masjids near you, Ḥajj & Ramaḍān guides and a zakat calculator. Free, no ads, works offline.",url:location.origin+"/"});
  if(t.id==="shareB")return shareAyah(cur);
  if(t.dataset.dshare){const k=t.dataset.dshare;
    if(k.startsWith("q:")){const q=DQ[k.slice(2)]||{};
      /* every āyah of a range [sūrah, from, to]; no numbers = a whole short sūrah */
      (async()=>{const P=[];for(const [s,a,z] of (q.q||[])){let ok=!!TEXTS[s];
          if(!ok)try{await Promise.race([loadSurah(s),new Promise((_,j)=>setTimeout(j,4000))]);ok=!!TEXTS[s]}catch(_){}
          const from=a||1,to=ok?(a?z||a:TEXTS[s].length):0,nm="Quran, "+SURAHS[s-1][1]+(a?` ${s}:${a}${z>a?"–"+z:""}`:""),N=ok&&(a||to<=11)?Array.from({length:to-from+1},(_,i)=>from+i):[],end=i=>" ﴿"+toAr(i)+"﴾",en=N.map(i=>(TR.en[s]||[])[i-1]||TEXTS[s][i-1].en||"").join(" ").trim();let ur="",by="";
          try{const U=await Promise.all(N.map(i=>qssUr(s,i)));ur=U.map(x=>x[0]||"").join(" ").trim();by=ur&&U[0][1]||""}catch(_){}
          P.push({nm,en,ur,by,q:N.map(i=>ayCol(s,i)+end(i)).join(" "),ar:N.map(i=>TEXTS[s][i-1].ar+end(i)).join(" ")})}
        const ti=q.title||q.t||"Duʿāʾ",rf=/^Qurʾān [\d:–, ]+$/.test(q.ref||"")?"":q.ref||"";
        shareDua(no=>{const on=(l,t)=>no.has(l)?"":t,src=p=>p.nm+(p.by&&!no.has("ur")?" · Urdu: "+p.by:"");
          return {title:ti,pic:{k:"DUʿĀʾ FROM THE QURAN",t:ti,b:[...P.flatMap(p=>[["q",on("ar",p.q)],["e",escH(on("en",p.en))],["u",escH(on("ur",p.ur))],["m",escH(src(p))]]),["m",escH(rf)]]},
            text:[ti,...P.map(p=>[on("ar",p.ar),on("en",p.en),on("ur",p.ur)].filter(Boolean).concat("— "+src(p)).join("\n\n").replace(/\n\n— /,"\n— ")),rf].filter(Boolean).join("\n\n"),url:shUrl("#dua-"+k)}},P.some(p=>p.ur))})();return}
    const x=nzd()[k]||{};let ti="";try{ti=dTitle(k)}catch(_){}
    const en=(typeof NZ_EN!=="undefined"&&NZ_EN[k])||x.en||"";
    return shareDua(no=>{const on=(l,t)=>no.has(l)?"":t||"",ar=on("ar",x.ar),e=on("en",en),u=on("ur",x.ur);
      return {title:ti||"Duʿāʾ",pic:{k:"DUʿĀʾ",t:ti,b:[["a",escH(ar)],["e",escH(e)],["u",escH(u)],["m",escH(x.ref||"")]]},text:[ti,ar,e,u].filter(Boolean).join("\n\n")+`\n— ${x.ref||""}`,url:shUrl("#dua-"+k)}},x.ur)}
  if(t.dataset.hshare)shareHadith(t,no=>{const [b,n]=t.dataset.hshare.split("|"),art=t.closest("article"),ar=!no.has("ar")&&art&&art.querySelector(".hdar"),shut=x=>!!x.closest("details.hdaid:not([open])")   /* AI translations are shared only if the reader opened them */,
      L=x=>x.dataset.tl==="ur"?"Urdu":"English",all=art?[...art.querySelectorAll(".hdtr")].filter(x=>!shut(x)&&!no.has(x.dataset.tl)):[],aiL=all.filter(x=>x.dataset.ai).map(L),apiN=all.filter(x=>!x.dataset.ai).length,
      wAi=aiL.length>1?"🤖 Warning: both translations below (marked 🤖) were written by AI from the Arabic only; no scholar has checked them. Please verify them before relying on them.":"🤖 Warning: the "+aiL[0]+" translation below (marked 🤖) was written by AI from the Arabic only; no scholar has checked it. Please verify it before relying on it.",
      wApi="The translation"+(apiN>1?"s":"")+" below "+(apiN>1?"are":"is")+" as fetched from hadith-api (Fawaz Ahmed's open dataset); please verify the meaning.",seen={},   /* the warning goes ABOVE the first translation of its kind, not at the end */
      trs=all.map(x=>{const k=x.dataset.ai?"ai":"api",h=seen[k]?"":(seen[k]=1,(k==="ai"?wAi:wApi)+"\n");return h+(k==="ai"?"🤖 ":"")+x.textContent}).join("\n\n"),
      aiShut=art?[...art.querySelectorAll("details.hdaid:not([open])")].map(d=>d.dataset.ail==="ur"?"Urdu":"English"):[],shutNote=aiShut.length?"(An AI-written "+aiShut.join(" and ")+" translation is available for this hadith in Quran Tajweed Reader but is not included in this message.)":"",
      nts=art?[...art.querySelectorAll(".hdwarn,.hdai,.hdalb")].filter(x=>!shut(x)&&x!==art.querySelector("p.hdsn"))   /* the first p.hdsn is already in grNote (snw) */.map(x=>x.textContent.trim()).filter(x=>x&&!x.startsWith("🤖")).join("\n"):"",
      grs=art?[...art.querySelectorAll(".hdgr span")].map(x=>x.textContent.trim()).filter(Boolean):[],snw=art&&art.querySelector("p.hdsn")?art.querySelector("p.hdsn").textContent.trim():"",grNote=grs.length?(HB_OWN[b]?"🏷️ Grading as printed with this hadith (OpenITI text) — please verify: ":"🏷️ Gradings as fetched from hadith-api (Fawaz Ahmed's open dataset) — please verify: ")+grs.join(" · ")+(snw?"\n"+snw:""):snw?"🏷️ "+snw:(b==="bukhari"||(b==="muslim"&&+n>92))?"🏷️ Ṣaḥīḥ — in "+HB_LABEL[b]+", accepted by the scholars of hadith (scholars' ruling"+(b==="bukhari"?", except its unconnected muʿallaq reports, which are judged one by one":"")+"). Source: the app's note on this collection — there is no individual grade, and it is NOT a grade fetched from hadith-api. Please verify on Dorar or sunnah.com if in doubt.":(art&&art.querySelector(".djt.dj-no")&&/Not graded/.test(art.querySelector(".djt.dj-no").textContent))?"🏷️ Not graded in hadith-api.":"",ref=hLabel(b,n,art&&art.dataset.an),keepG=!no.has("gr")||!!snw||!!nts||/da.?if|weak|munkar|mawdu|shadh|shaz|not graded|differ/i.test(grNote);
    return {title:ref,pic:{k:"HADITH",t:ref,b:[["a",ar?escH(ar.textContent):""],...all.map(x=>[x.dataset.tl==="ur"?"u":"e",(x.dataset.ai?"🤖 ":"")+escH(x.textContent)]),["n",escH([aiL.length?wAi:"",apiN?wApi:"",grNote&&keepG?grNote:"",nts].filter(Boolean).join("\n").replace(/translation(s?) below/g,"translation$1"))]]},text:`${ar?ar.textContent:""}\n\n${trs}${shutNote?"\n\n"+shutNote:""}${grNote&&keepG?"\n\n"+grNote:""}${nts?"\n\n"+nts:""}\n— ${ref}`,url:shUrl("#hadith-"+b+"-"+n)}})
},true);
