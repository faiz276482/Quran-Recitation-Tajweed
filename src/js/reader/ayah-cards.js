/* SWIPE CARDS OF ĀYAH BY ĀYAH (owner's redesign, 2026-12-26). #card stays the one real card (every button and id lives in it); before and after it
   stand pictures of the āyāt around it (.ayp[data-i], no ids, not tappable). When a picture has come to rest in the middle, show() draws that āyah in
   the real card and the pictures are put around it anew: the same words stand at the same place, so nothing is seen to move. #card itself is never
   moved in the page (moving its <audio> would stop it).
   PREFETCH (owner, 2026-12-26: the animation faltered): AYN pictures stand ready on each side, made while the phone is idle and kept as long as their
   ayKey is the same; while one swipes on and on nothing is drawn but the next picture ahead, and show() waits for the rest. */
const AYR=$("ayRail"),AYW=$("card").parentElement,AYN=4,AYP=new Map();let AYR_i="",AYR_mv=false,AYR_id=0;
function ayPic(i){const c=$("card").cloneNode(true),q=id=>c.querySelector("#"+id),a=AY[i],MK=ayahMarks(SUR,i+1,""),mk=t=>t.map(x=>`<span>${x}</span>`).join(""),[t,src]=trText(i);
  q("num").textContent=i+1;q("numBest").textContent=best[i]!=null?`· best ${best[i]}%`:"";q("acT").textContent=`${SURAHS[SUR-1][1]} ${SUR}:${i+1}`;q("bmB").innerHTML=bmk(isBM(SUR,i+1));
  q("ar").innerHTML=arHTML(i);q("mkTop").innerHTML=mk(MK.top);q("mkEnd").innerHTML=mk(MK.end);q("tr").innerHTML=fmt(a.tr);q("tz").innerHTML=TZON&&TZ[SUR]&&TZ[SUR][i]?`<b>Tanzil</b>${escH(TZ[SUR][i])}`:"";
  q("en").textContent=t;q("trSrc").textContent=src;q("bism").textContent=i===0&&SUR!==1&&SUR!==9?(SCRIPT==="ipk"?IPK_BISM:BISM):"";q("tfsCard").innerHTML=tfHTML(i);q("khAy").innerHTML=khBtn(gid(SUR,i+1),"✓ Read up to here","colchip");
  const n=getNote(SUR,i+1);q("noteShow").textContent=n?"📝 "+n:"";q("noteShow").classList.toggle("hide",!n);q("notePanel").remove();q("rcBox").remove();q("res").remove();q("audioMsg").textContent="";q("acn").classList.toggle("hide",!noteHTML(i)&&!tjUsed(i).size);
  c.querySelectorAll("audio,select,textarea,.acn>:not(summary)").forEach(x=>x.remove());c.querySelectorAll("details").forEach(x=>x.open=false);c.querySelectorAll(".rdcOn").forEach(x=>x.classList.remove("rdcOn"));c.querySelectorAll("[id]").forEach(x=>{x.classList.add("i-"+x.id);x.removeAttribute("id")});return c.innerHTML}
const ayMid=()=>{AYR.scrollLeft=AYW.offsetLeft-AYR.offsetLeft-(AYR.clientWidth-AYW.offsetWidth)/2};
const ayKey=i=>[SUR,SCRIPT,COLOURS,LANG,TZON,$("rec").value,best[i],isBM(SUR,i+1),getNote(SUR,i+1),khBtn(gid(SUR,i+1),""),trText(i).join()].join("|");
/* the picture of āyah i, made or brought up to date, on its side of the card */
function ayPut(i){let e=AYP.get(i);const k=ayKey(i);if(!e){e=document.createElement("div");e.className="ayp"+($("card").classList.contains("blind")?" blind":"");e.dataset.i=i;e.setAttribute("aria-hidden","true");e.inert=true;e.innerHTML=`<div class="card"></div>`;AYP.set(i,e)}
  if(e.dataset.k!==k){e.dataset.k=k;e.firstElementChild.innerHTML=ayPic(i)}
  ayOrder()}
/* smaller numbers before the card, larger ones after it; what already stands right is not touched */
function ayOrder(){const K=[...AYP.keys()].sort((a,b)=>a-b);let x=AYW;for(const i of K.filter(i=>i<cur).reverse()){const e=AYP.get(i);if(x.previousElementSibling!==e)x.before(e);x=e}
  x=AYW;for(const i of K.filter(i=>i>cur)){const e=AYP.get(i);if(x.nextElementSibling!==e)x.after(e);x=e}}
const ayDrop=i=>{AYP.get(i).remove();AYP.delete(i)};
/* one more picture whenever the phone has a moment, the nearest first. In front of the card only at rest: there it would push the cards along */
function ayMore1(){if(AYR_id)return;AYR_id=whenIdle(()=>{AYR_id=0;if(view!=="ayah"||!AYR.clientWidth)return;const c=ayAt();
  for(let d=1;d<=AYN;d++){if(c+d<AY.length&&c+d>cur&&!AYP.has(c+d)){ayPut(c+d);return ayMore1()}
    if(!AYR_mv&&cur-d>=0&&!AYP.has(cur-d)){ayPut(cur-d);ayMid();return ayMore1()}}})}
/* which āyah stands nearest to the middle */
function ayAt(far){const m=AYR.scrollLeft+AYR.clientWidth/2;let b=cur,bd=1e9;for(const e of AYR.children){const x=Math.abs(e.offsetLeft-AYR.offsetLeft+e.offsetWidth/2-m);if(x<bd){bd=x;b=e===AYW?cur:+e.dataset.i}}return far?[b,bd]:b}
function ayNear(){if(view!=="ayah"||!AY)return;const k=SUR+":"+cur,moved=k!==AYR_i;if(AYR_mv&&!moved)return;
  if(SUR+""!==AYR_i.split(":")[0])[...AYP.keys()].forEach(ayDrop);AYR_i=k;if(AYP.has(cur))ayDrop(cur);
  for(const d of[-1,1]){let gap=false;for(let i=cur+d;i>=0&&i<AY.length;i+=d){const n=Math.abs(i-cur);if(n===1)ayPut(i);else if(gap||n>AYN+1){if(!AYP.has(i)){if(n>2*AYN+2)break;continue}ayDrop(i)}else if(AYP.has(i))ayPut(i);else gap=true}}
  AYP.forEach((e,i)=>{if(Math.abs(i-cur)>AYN+1)ayDrop(i);else e.classList.toggle("blind",$("card").classList.contains("blind"))});
  if(moved)ayMid();ayMore1()}
{let t=0,s=0,held=false;const END="onscrollend" in window,later=()=>{clearTimeout(t);t=setTimeout(ayNear,40)};
 new MutationObserver(later).observe($("card"),{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
 const settle=()=>{clearTimeout(s);if(held||view!=="ayah"||!AYR.clientWidth)return;const [i,far]=ayAt(1);if(far>30)return;AYR_mv=false;if(i===cur){ayMore1();return}if(live){ayMid();return}
   show(i);clearTimeout(t);ayNear();const y=AYR.getBoundingClientRect().top;if(y<0)AYR.scrollIntoView({block:"start"})},soon=ms=>{clearTimeout(s);s=setTimeout(settle,ms)};
 AYR.addEventListener("scroll",()=>{AYR_mv=true;ayMore1();soon(END?400:140)},{passive:true});if(END)AYR.addEventListener("scrollend",()=>soon(110));
 AYR.addEventListener("touchstart",()=>{held=true;clearTimeout(s)},{passive:true});for(const e of["touchend","touchcancel"])AYR.addEventListener(e,()=>{held=false;soon(e==="touchend"?200:400)},{passive:true});
 /* a button outside the cards is pressed before the card has settled: settle first, so it acts on the āyah that is seen */
 document.addEventListener("pointerdown",e=>{if(AYR_mv&&!AYR.contains(e.target)){held=false;settle()}},true);
 let w=0;new ResizeObserver(()=>{if(AYR.clientWidth!==w){w=AYR.clientWidth;if(w){AYR.style.setProperty("--rt",Math.round(AYR.getBoundingClientRect().top+scrollY)+"px");ayNear();ayMid()}}}).observe(AYR)}
