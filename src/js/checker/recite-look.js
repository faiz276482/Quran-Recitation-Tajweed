/* WHAT STANDS ON THE SCREEN WHILE ONE RECITES (owner's drawing, 2026-12-26; look: css/practise.css), the same way in Āyah by āyah and Full sūrah.
   rcUpd() writes the state on #surahView[data-rc]: "" = reading · hide = text hidden, ready to recite · rec = listening · res = the result.
   The bottom row follows it; every button there is the real one or a second button for something that exists. The duʿāʾ sheet has its own ptLook(). */
const RC={t0:0,tm:0};
function rcState(){if(view==="full")return !HZ.on?"":HZ.rec?"rec":Object.keys(HZ.res||{}).length?"res":"hide";if(view!=="ayah")return "";
  return live?"rec":$("res").style.display==="block"?"res":$("blindT").checked?"hide":""}
function rcUpd(){let s;try{RC.tm;s=rcState()}catch(e){return}   /* asked once before everything exists, while the app starts */
  $("surahView").dataset.rc=s;const T=t=>`<small class="rct">${t}</small>`,full=view==="full";
  const big=(n,t,sub)=>`<span>${icn(n)}${t}</span>${T(sub)}`,plain=icn("mic")+"<b>Recite</b>",time=rcTime();
  const m=s==="rec"?big("stop","Stop",time):s==="res"?big("mic","Again",full?`from āyah ${Math.min(AY.length,(HZ.next||0)+1)}`:"this āyah"):s==="hide"?big("mic","Recite",full?(HZ.on&&$("hzShow").checked?"read from the text":"checks word by word"):"checks after you stop"):plain;
  $(full?"rdRec":"mic").innerHTML=m;$(full?"mic":"rdRec").innerHTML=plain;
  clearInterval(RC.tm);if(s==="rec")RC.tm=setInterval(()=>{const e=$(full?"rdRec":"mic").querySelector(".rct");if(e)e.textContent=rcTime()},500)}
function rcTime(){const t=view==="full"?HZ.t0:RC.t0,x=Math.max(0,(performance.now()-(t||performance.now()))/1000);return Math.floor(x/60)+":"+String(Math.floor(x%60)).padStart(2,"0")}
/* one checked word: what is wrong with it, and what one can do. x = with a close button; .hzold is taken away after “Practise word” */
function rcDetail(w,{x,notes,cmp,btns}){const c=w.ok?"ok":w.maybe?"maybe":"bad";
  return `<div class="rcdh"><span class="rcw" lang="ar" dir="rtl">${escH(w.word)}</span><div><b class="hzst ${c}">${w.ok?"✓ Right":w.maybe?"Unsure":"Needs work"}</b><div class="hzold"><ul>${notes||(w.ok?"<li>No mistake found.</li>":"<li>It did not match what was expected. Say it again, slowly.</li>")}</ul>${cmp}</div></div>${x?`<button class="x" data-hzx aria-label="Close">✕</button>`:""}</div><div class="rcdb">${btns}</div>`}
{const b=(id,n,t,f)=>{$(id).innerHTML=icn(n)+`<b>${t}</b>`;if(f)$(id).addEventListener("click",f)};
 b("rcCancel","redo","Cancel",()=>{if(!live)return;mr.onstop=()=>stream.getTracks().forEach(t=>t.stop());stopRec();state("Ready","")});
 b("rcHint","eye","Hint",()=>$("ar").click());
 /* on to the next āyah: hidden again, ready to recite */
 for(const [id,n,t,d] of[["rcPrev","left","Before",-1],["rcNext","right","Next",1]])b(id,n,t,()=>{const s=SUR;goAyah(d);if(SUR===s)blind(true)});
 b("hcHint","eye","Hint",()=>$("hzHintB").click());b("hcHide","eyeoff","Hide again",()=>$("hzReset").click());b("hcRe","redo","Check again");
 b("hcCancel","redo","Cancel",()=>{if(!HZ.rec)return;const a=HZ.sessFrom,z=HZ.ay;hzStop(true);for(let i=a;i<=z;i++)if((HZ.st[i]||[]).some(x=>x&&x.c==="pend"))HZ.st[i]=[];HZ.next=a;renderFull();hzScore();hzState("Hifz practice")});
 $("rcCancel").firstElementChild.outerHTML=$("hcCancel").firstElementChild.outerHTML="<span aria-hidden='true'>✕</span>";
 /* Practise it: the first word that needs work, open */
 $("hzFix").addEventListener("click",()=>{const w=document.querySelector("#fullList .hw.bad,#fullList .hw.maybe");if(w){hzDetail(+w.dataset.a,+w.dataset.w);w.scrollIntoView({behavior:"smooth",block:"center"})}});
 /* the whole āyah: the qari, or one's own recording */
 $("res").addEventListener("click",async e=>{const k=e.target.closest("[data-rcall]");if(!k)return;
   if(k.dataset.rcall==="m"){if(lastPCM){stopAll();await playBuf(pcmBuf(lastPCM),0,lastPCM.length/16000)}return}
   stopAll();ldOn(k);playClip(au,cpUrls(SUR,cur+1),{started:()=>ldOff(k),done:()=>{},fail:x=>{ldOff(k);audNote(audFail(x))}})});
 /* the small Listen button says Stop while something plays (its words are set in several places) */
 for(const id of["playB","fullPlay"]){const f=()=>$(id).toggleAttribute("data-on",/■|⏹|⏸|Stop|Pause/.test($(id).textContent));new MutationObserver(f).observe($(id),{childList:true,characterData:true,subtree:true});f()}
 new MutationObserver(rcUpd).observe($("res"),{attributes:true,attributeFilter:["style"]});rcUpd()}
