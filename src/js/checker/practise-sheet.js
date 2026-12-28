/* Read along / recite from memory for duʿāʾ and hadith: the same recitation checker, on ordinary vowelled Arabic.
   Words are followed live; clear mistakes (a wrong, missing or added letter or vowel) are marked at the end. Experimental. */
const PT={on:false,rec:false,busy:false,toks:[],A:0,w:0,n:0,st:{},res:null,chunks:[],len:0,cut:0,lastSent:0,ctx:null,proc:null,stream:null,timer:null,gap:1500,mode:store.get("pt-mode")||"read",card:null,lvl:0,rate:16000};
const PT_RE=/[ء-يٱ]/,PT_MAX=60;
function ptEl(){let s=$("ptSheet");if(s)return s;s=document.createElement("div");s.id="ptSheet";s.className="ptsheet hide";s.setAttribute("role","dialog");s.setAttribute("aria-modal","true");
  s.innerHTML=`<div class="ptbox"><header class="lkhd"><button type="button" class="back lkic" id="ptClose" aria-label="Back"></button><div><h1>Practise</h1><p class="sub" id="ptTitle"></p></div><button type="button" class="lkic" id="ptGear" aria-label="Practise settings">${icn("gear")}</button><button type="button" class="lksec ptexit" id="ptExit">✕ Exit</button></header>
  <div class="vt" role="group" aria-label="Practice mode"><button data-pm="read" aria-pressed="true">Read along</button><button data-pm="mem" aria-pressed="false">From memory</button></div>
  <div class="lkbox ptcard"><div class="pthead"><b id="ptScore"></b><span class="small" id="ptTip"></span></div><div class="key"><span class="ok">Right</span><span class="maybe">Unsure</span><span class="bad">Needs work</span></div><p class="ptar" id="ptText" dir="rtl" lang="ar"></p>
   <div class="wave"><i id="ptLvl"></i>${"<i></i>".repeat(10)}</div><b id="ptState" aria-live="polite">Ready</b><div class="small" id="ptHint"></div></div>
  <div data-chktip="pt"></div><div id="ptDet"></div>
  <div class="ptpass"><b>How to check</b><div><button type="button" data-ptp="1">Once, fast</button><button type="button" data-ptp="2">Twice, surer</button></div></div>
  <div class="ptbtns"><button type="button" class="lksec" id="ptListen">${icn("play")} Listen first</button><button type="button" class="lksec" id="ptPeek">Hint</button><button type="button" class="lksec" id="ptRe" data-chkre="pt">Check again</button><button type="button" class="lkgo" id="ptMic" aria-label="Start reciting"></button></div>
  <button type="button" class="bm" id="ptAgain">↺ From the first word</button>
  ${chkTag("pt")}
  <p class="small ptnote">A word appears when it was heard. Colours come after the check. Nothing leaves your phone.</p><div class="small" id="ptDiag"></div>
  <div class="ptaid">${(document.querySelector("details[data-tn]")||{outerHTML:""}).outerHTML}</div><div id="ptMe"></div></div>`;
  document.body.append(s);try{chkSync();s.querySelectorAll(".chkP").forEach(x=>x.value=String(chkPasses()))}catch(e){}return s}
CHKRE.pt=()=>{if(PT.rec)return;if(!PT.last){ptState("Nothing to re-check yet","Record and finish a recitation first, then tap ↻ to run it again.");return}ptRun(PT.last.text,PT.last.pcm,PT.last.A,PT.last.n,true)};
function ptState(t,h){const a=$("ptState");ldSay(a,t);const b=$("ptHint");if(b&&h!=null)b.textContent=h;ptLook()}
/* what stands on the page follows what is going on: "" ready, rec = listening, res = the result (owner's drawing, 2026-12-26) */
function ptLook(){const s=$("ptSheet");if(!s)return;const st=PT.rec?"rec":PT.res?"res":"",mem=PT.mode==="mem";s.dataset.st=st;
  $("ptScore").textContent=st==="res"?PT.score||"":mem?"Say it from memory":"Read it aloud";$("ptTip").textContent=st==="res"?"Tap a word":st?"":mem?"Hint shows a word":"Tap a word to start there";
  $("ptMic").innerHTML=st==="rec"?icn("stop")+" Stop":icn("mic")+(st==="res"?" Again":" Recite");$("ptAgain").hidden=!(PT.A||PT.res)||PT.rec;
  pressed(s.querySelectorAll("[data-ptp]"),b=>+b.dataset.ptp===chkPasses())}
function ptGear(){chkSheet("pt")}
function ptWin(){return PT.toks.slice(PT.A,PT.A+PT.n).join(" ")}
function ptRender(){const root=ptEl();root.classList.toggle("mem",PT.mode==="mem");root.classList.toggle("read",PT.mode!=="mem");
  pressed(root.querySelectorAll("[data-pm]"),b=>b.dataset.pm===PT.mode);
  $("ptText").innerHTML=PT.toks.map((w,i)=>{const x=PT.st[i],inw=i>=PT.A&&i<PT.A+PT.n;return `<span class="pw${inw?"":" out"}${x?" rev "+x.c:""}" data-i="${i}"><span class="pwt">${escH(w)}</span></span>`}).join(" ");ptCursor()}
function ptSet(i,c){PT.st[i]={c};const el=document.querySelector(`#ptText .pw[data-i="${i}"]`);if(el)el.className="pw rev "+c}
function ptCursor(){document.querySelectorAll("#ptText .pw.nx").forEach(x=>x.classList.remove("nx"));if(PT.rec){const el=document.querySelector(`#ptText .pw[data-i="${PT.A+PT.w}"]`);el&&el.classList.add("nx")}}
/* Hint: one word in sight for 2.5 s, counted again from each tap (a second tap must not be ended by the first one's time) */
function ptHintOn(el){clearTimeout(PT.peek);document.querySelectorAll("#ptText .ptpeek").forEach(x=>x!==el&&x.classList.remove("ptpeek"));el.classList.add("ptpeek");PT.peek=setTimeout(()=>el.classList.remove("ptpeek"),2500)}
function ptReset(a){ptStop(true);PT.A=Math.max(0,Math.min(PT.toks.length-1,a||0));PT.n=Math.min(PT_MAX,PT.toks.length-PT.A);PT.w=0;PT.st={};PT.res=null;PT.score="";$("ptDet").innerHTML="";document.querySelector('[data-chktip="pt"]').innerHTML="";$("ptMe").replaceChildren();ptRender();
  ptState(PT.A?`From word ${PT.A+1}`:"Ready","")}
function ptOpen(card){const el=card.querySelector(".nzar,.hdar");if(!el)return;const text=el.textContent;
  PT.card=card;PT.toks=text.split(/\s+/).filter(x=>PT_RE.test(x));if(!PT.toks.length)return;
  ptHush();
  PT.ret={y:scrollY,card};if(!(history.state&&history.state.pt))history.pushState({...(history.state||{}),pt:1},"",location.href);   /* the phone's Back closes the sheet (owner, 2026-12-28) */
  const s=ptEl();$("ptTitle").textContent=pfTitle(card).trim().slice(0,80);s.classList.remove("hide");PT.on=true;document.documentElement.classList.add("pton");ptReset(0)}
/* back = the same duʿāʾ or hadith, where it stood on the screen (owner, 2026-12-28); back = true when the phone's Back already went back */
function ptClose(back,nav){const on=PT.on;drillCancel();ptStop(true);PT.on=false;try{ttsStop()}catch(e){}try{pFocus(null)}catch(e){}const s=$("ptSheet");if(s)s.classList.add("hide");document.documentElement.classList.remove("pton");
  const R=PT.ret;PT.ret=null;if(on&&R&&!nav){scrollTo(0,R.y);const c=R.card;if(c&&c.isConnected){const r=c.getBoundingClientRect();if(r.bottom<60||r.top>innerHeight-60)c.scrollIntoView({block:"center"})}}
  if(on&&!back)ptBack()}
/* silence before one practises: the voices, a Quran duʿāʾ, Play all, the reader and a collection (or the microphone hears them) */
function ptHush(){try{dByHand();ttsStop()}catch(e){}[au,ta,cpa].forEach(m=>{if(!m.paused)m.pause()})}
/* leave the history entries of the sheet (pt) and of its open settings (ptb) */
function ptBack(){const s=history.state;if(s&&s.pt)history.go(s.ptb?-2:-1)}
/* the settings over the sheet have an entry of their own, so the phone's Back closes them first and practise stays open (review, 2026-12-28).
   Made at the tap that opens them, not inside popstate: Chrome's Back skips entries made without a tap. Closed another way = that entry is left too;
   a link in them goes to another page by itself */
function ptBox(el){let link=false;if(!(history.state&&history.state.ptb))history.pushState({...(history.state||{}),ptb:1},"",location.href);
  el.addEventListener("click",e=>{if(e.target.closest("a"))link=true},true);
  new MutationObserver((_,o)=>{if(el.isConnected)return;o.disconnect();if(!link&&PT.on&&history.state&&history.state.ptb)history.back()}).observe(document.body,{childList:true})}
addEventListener("popstate",()=>{const s=history.state||{};if(!PT.on){ptBack();return}   /* back from a link followed here: straight to the duʿāʾ or hadith */
  if(!s.ptb)document.querySelectorAll(".pop").forEach(x=>x.remove());if(!s.pt)ptClose(true)});
async function ptStart(){
  if(PT.res)ptReset(PT.A);
  const mic=await recBegin(ptState,d=>{if(PT.rec)recAdd(PT,d,"ptLvl")});if(!mic)return;
  ptHush();
  PT.mic=mic;PT.rate=mic.rate;
  PT.chunks=[];PT.len=0;PT.cut=0;PT.lastSent=0;PT.w=0;PT.st={};PT.res=null;PT.lvl=0;ptRender();
  PT.rec=true;PT.done=false;PT.t0=performance.now();$("ptMic").classList.add("live");$("ptMic").setAttribute("aria-label","Stop");
  ptState(`Listening… 0 of ${PT.n} words`,"Go on without repeating a word."+micWarn());ptCursor();
  recLoop(PT,ptTick,1500)}
async function ptTick(final){recDiag(PT,$("ptDiag"));
  if(PT.busy||PT.w>=PT.n)return;const avail=PT.len-PT.cut;
  if(!final&&(avail<16000||PT.len-PT.lastSent<11200))return;if(avail<3200)return;
  const t0=performance.now();PT.busy=true;PT.lastSent=PT.len;const seg=recPart(PT,PT.cut),dur=seg.length/16000,start=PT.w;let r;
  try{r=await ask({type:"ptfollow",text:ptWin(),start,audio:seg},[seg.buffer])}catch(e){PT.busy=false;ptState("Couldn't check that part","Keep reciting — it will try again.");return}
  PT.busy=false;PT.gap=Math.min(6000,Math.max(1500,1.2*(performance.now()-t0)));
  if(!PT.on||start!==PT.w)return;
  const W=r.words||[],total=PT.n-start,done=r.covered>=total&&total>0;let take=done?W.length:Math.max(0,W.length-1),lastEnd=null;
  if(done&&!final){const x=W[W.length-1]&&W[W.length-1].t;if(!x&&W[W.length-1]&&W[W.length-1].heard!==null)take=W.length-1}
  for(let k=0;k<take;k++){const w=W[k];if(w.t){lastEnd=w.t[1];if(DEVM)devLag("practise",(performance.now()-PT.t0)/1000-(PT.cut/16000+w.t[1]))}ptSet(PT.A+start+k,w.heard===null?"skip":"pend")}
  if(take>0&&lastEnd!=null)PT.cut+=Math.round(recNext(W,take,start+take>=PT.n,r,lastEnd,dur)*16000);
  if(take>0){PT.w+=take;$("ptState").textContent=`Listening… ${PT.w} of ${PT.n} words`}ptCursor();
  if(PT.w>=PT.n){PT.done=true;ptStop(false)}
  else if(take===0&&dur>22){PT.cut=Math.max(PT.cut,PT.len-16000*6);ptState("Couldn’t match the last part","Continue from the next unmarked word, or tap Hint.")}}
function ptRelease(){recStop(PT);
  const m=$("ptMic");if(m){m.classList.remove("live");m.setAttribute("aria-label","Start reciting")}const l=$("ptLvl");if(l)l.style.width="0"}
async function ptStop(silent){
  if(!PT.rec){if(silent){PT.busy=false}return}
  ptRelease();if(silent){PT.chunks=[];PT.len=0;return}
  ptState("Finishing…","");const t0=performance.now();while(PT.busy&&performance.now()-t0<15000)await new Promise(r=>setTimeout(r,100));
  await ptTick(true);while(PT.busy&&performance.now()-t0<30000)await new Promise(r=>setTimeout(r,100));
  const n=PT.w;if(n<1){ptState("Nothing heard","Hold the phone closer, tap Recite and try again.");ptRender();return}
  const audio=trim(recPart(PT,0)),text=PT.toks.slice(PT.A,PT.A+n).join(" ");
  if(audio.length<4800){ptState("Couldn't check","No recitation heard. Hold the phone closer and try again.");return}
  await ptRun(text,audio,PT.A,n,false)}
/* judge a finished recording (or run the saved one again, with the Checker now chosen); the recording is kept for ↻ Re-check */
async function ptRun(text,keep,A,n,re){
  drillCancel();PT.last={text,pcm:keep,A,n};
  ptState(re?"Re-checking the last recording…":"Checking your recitation…","Runs on your phone — nothing is uploaded.");chkBegin(re?"Re-checking the last recording…":"Checking your recitation…","This takes a few seconds — it runs on your phone.");
  try{await engineReady();if(CHKRUN.stopped)throw new Error("stopped");
    if(re){PT.A=A;PT.n=Math.min(PT_MAX,PT.toks.length-A);PT.w=n;PT.st={};PT.res=null;ptRender();$("ptDet").innerHTML=""}
    const a=keep.slice(),r=await ask({type:"ptcheck",text,audio:a,strict:false,passes:chkPasses()},[a.buffer]);PT.res={r,pcm:keep};
    r.words.forEach((w,k)=>ptSet(PT.A+k,w.ok===null?"skip":w.ok?"ok":"bad"));
    const j=r.words.filter(w=>w.ok!==null),ok=j.filter(w=>w.ok).length,cfg=(chkQ()==="high"?"High":"Standard"),was=PT.lastSc;PT.lastSc={ok,n:j.length,cfg};
    $("ptMe").replaceChildren();meRow($("ptMe"),keep,r.all);
    PT.score=`${ok} of ${j.length} words right`;chkTip("pt",j.length-ok,j.length);ptLook();
    ptState(re?`Re-checked · ${cfg}: ${ok} of ${j.length} words right`:(ok===j.length?"Every word right — mā shāʾ Allāh":`${j.length-ok} word${j.length-ok===1?"":"s"} to fix`),
      re?(was&&was.n===j.length?`Before (${was.cfg}): ${was.ok} of ${was.n}. Change the checker in ⚙ to compare.`:"Change the checker in ⚙ to compare."):(PT.done&&PT.A+PT.n<PT.toks.length?"Tap the next word to carry on from there.":"Tap a red word to see why, and to hear yourself."));
    const bad=r.words.findIndex(w=>w.ok===false);if(bad>=0)ptDetail(PT.A+bad)}
  catch(e){if(CHKRUN.stopped)ptState("Check stopped","Your recording is kept. Change the checker in ⚙ and tap Check again, or tap Again to record again.");else ptState("Couldn't check",String(e.message||e))}
  finally{jovHide()}}
/* read just one word aloud with the same voice the cards use (natural voice if chosen, else the phone's) */
function ptSayWord(btn,i){const same=TTS.btn===btn;ttsStop();if(same)return;
  const el=document.querySelector(`#ptText .pw[data-i="${i}"]`),card=PT.card;if(!el||!card)return;
  if(ttsUsePiper())piperSay(btn,card,el);else phoneSay(btn,card,"ar",el)}
function ptDrill(i,btn){const st=$("ptDr"),i0=Math.max(0,i-1),i1=Math.min(PT.toks.length-1,i+1),T=(a,b)=>PT.toks.slice(a,b+1).join(" "),
    subs=[[i0,i1],[i,i1],[i0,i],[i,i]].filter((x,j,a)=>a.findIndex(y=>y[0]===x[0]&&y[1]===x[1])===j);
  drillToggle(btn,st,async a=>{const r=await ask({type:"ptcheck",alts:subs.map(x=>T(x[0],x[1])),mid:subs.map(x=>x[0]>0),audio:a,strict:false},[a.buffer]);let bi=0,bd=9;
    (r.alts||[]).forEach((y,j)=>{const ex=y.expected?y.expected.length:0,hd=y.heard?y.heard.length:0,d=ex?Math.abs(Math.log((hd||1)/ex)):9;if(j===0||d<bd-0.08){bi=j;bd=d}});
    const y=(r.alts||[])[bi],sub=subs[bi],mid=y&&y.words&&y.words[i-sub[0]];
    drillShow(mid&&mid.ok===null?null:mid,st,()=>{ptSet(i,"ok");const w=PT.res&&PT.res.r.words[i-PT.A];if(w){w.ok=true;w.notes=[]}});
    drillNote(st,mid,sub,i,i0,i1);return drillHeard(mid,r.all)},drillPhrase(PT.toks,i,i0,i1))}
function ptDetail(i){drillCancel();const w=PT.res&&PT.res.r.words[i-PT.A];if(!w||w.ok===null){$("ptDet").innerHTML=w&&w.ok===null?`<div class="ptdet small">This word's spelling can't be read by the checker, so it isn't judged.</div>`:"";return}
  document.querySelectorAll("#ptText .pw.sel").forEach(x=>x.classList.remove("sel"));const el=document.querySelector(`#ptText .pw[data-i="${i}"]`);el&&el.classList.add("sel");
  const notes=w.notes.map(n=>`<li>${escH(n)}</li>`).join("");
  $("ptDet").innerHTML=`<div class="ptdet">${rcDetail(w,{notes,cmp:sndCmp(w),btns:`<button data-ptsay="${i}">🔊 Hear it</button><button data-ptme="${i}" ${w.t?"":"disabled"}>▶ Me</button>${w.ok?"":`<button class="lkgo" data-ptd="${i}">Practise word</button>`}`})}<div class="small" id="ptDr" aria-live="polite"></div><div class="small" id="ptPq"></div></div>`}
document.addEventListener("click",e=>{
  const pb=e.target.closest("[data-ptpractice]");if(pb){const c=pb.closest(".hd,.nzdk");if(c)ptOpen(c);return}
  const s=$("ptSheet");if(!s||!s.contains(e.target)){return}
  if(e.target.closest("#ptGear")){if(!PT.rec)ptGear();return}
  const pp=e.target.closest("[data-ptp]");if(pp){store.set("chk-passes",pp.dataset.ptp);document.querySelectorAll(".chkP").forEach(x=>x.value=pp.dataset.ptp);ptLook();return}
  if(e.target.closest("#ptClose,#ptExit")){ptClose();return}

  const m=e.target.closest("[data-pm]");if(m){PT.mode=m.dataset.pm;store.set("pt-mode",PT.mode);if(PT.rec){ptRender()}else ptReset(PT.A);return}
  if(e.target.closest("#ptMic")){if(PT.rec)ptStop(false);else ptStart();return}
  if(e.target.closest("#ptAgain")){ptReset(0);return}
  if(e.target.closest("#ptListen")){if(PT.rec)return;const b=PT.card&&PT.card.querySelector('[data-hsay="ar"]');if(b)hSay(b,{el:$("ptText"),box:s.querySelector(".ptcard")});return}   /* the words on this sheet light up, and the bottom player stands over it */
  const sy=e.target.closest("[data-ptsay]");if(sy){if(PT.rec)return;ptSayWord(sy,+sy.dataset.ptsay);return}
  if(e.target.closest("#ptPeek")){const el=document.querySelector(`#ptText .pw[data-i="${PT.rec?PT.A+PT.w:PT.A+((Object.keys(PT.st).length)||0)}"]`);if(el)ptHintOn(el);return}
  const pd=e.target.closest("[data-ptd]");if(pd){if(PT.rec)return;ptDrill(+pd.dataset.ptd,pd);return}
  const me=e.target.closest("[data-ptme]");if(me){const w=PT.res&&PT.res.r.words[+me.dataset.ptme-PT.A];if(w&&w.t){stopAll();playBuf(pcmBuf(PT.res.pcm),w.t[0],w.t[1])}return}
  const w=e.target.closest(".pw");if(w){const i=+w.dataset.i;if(PT.rec)return;if(PT.res&&PT.st[i]&&PT.st[i].c!=="skip"){ptDetail(i);return}ptReset(i);ptState("From word "+(i+1),"")}});
addEventListener("hashchange",()=>{if(PT.on)ptClose(false,true)});   /* a link left the page: no way back to restore */
