/* SWIPE CARDS OF ĀYAH BY ĀYAH (owner's redesign, 2026-12-26). #card stays the one real card (every button and id lives in it); on its left and right
   stand pictures of the āyah before and after (.ayp, no ids, not tappable). When one of them is swiped into the middle, show() draws that āyah in the
   real card and the rail jumps back to it: the same words stand at the same place, so nothing is seen to move. */
const AYR=$("ayRail"),AYS=[$("ayPrev"),$("ayNext")],AYW=$("card").parentElement;let AYR_i="";
function ayPic(i){const c=$("card").cloneNode(true),q=id=>c.querySelector("#"+id),a=AY[i],MK=ayahMarks(SUR,i+1,""),mk=t=>t.map(x=>`<span>${x}</span>`).join(""),[t,src]=trText(i);
  q("num").textContent=i+1;q("numBest").textContent=best[i]!=null?`· best ${best[i]}%`:"";q("acT").textContent=`${SURAHS[SUR-1][1]} ${SUR}:${i+1}`;q("bmB").innerHTML=bmk(isBM(SUR,i+1));
  q("ar").innerHTML=arHTML(i);q("mkTop").innerHTML=mk(MK.top);q("mkEnd").innerHTML=mk(MK.end);q("tr").innerHTML=fmt(a.tr);q("tz").innerHTML=TZON&&TZ[SUR]&&TZ[SUR][i]?`<b>Tanzil</b>${escH(TZ[SUR][i])}`:"";
  q("en").textContent=t;q("trSrc").textContent=src;q("bism").textContent=i===0&&SUR!==1&&SUR!==9?(SCRIPT==="ipk"?IPK_BISM:BISM):"";q("tfsCard").innerHTML=tfHTML(i);q("khAy").innerHTML=khBtn(gid(SUR,i+1),"✓ Read up to here","colchip");
  const n=getNote(SUR,i+1);q("noteShow").textContent=n?"📝 "+n:"";q("noteShow").classList.toggle("hide",!n);q("notePanel").remove();q("audioMsg").textContent="";q("acn").classList.toggle("hide",!noteHTML(i)&&!tjUsed(i).size);
  c.querySelectorAll("audio,select,textarea,.acn>:not(summary)").forEach(x=>x.remove());c.querySelectorAll("details").forEach(x=>x.open=false);c.querySelectorAll(".rdcOn").forEach(x=>x.classList.remove("rdcOn"));c.querySelectorAll("[id]").forEach(x=>{x.classList.add("i-"+x.id);x.removeAttribute("id")});return c.innerHTML}
const ayMid=()=>{const c=AYW;AYR.scrollLeft=c.offsetLeft-AYR.offsetLeft-(AYR.clientWidth-c.offsetWidth)/2};
function ayNear(){if(view!=="ayah"||!AY)return;const k=SUR+":"+cur;
  AYS.forEach((e,j)=>{const i=cur+(j?1:-1),on=i>=0&&i<AY.length;e.hidden=!on;if(on){e.className="ayp"+($("card").classList.contains("blind")?" blind":"");e.firstElementChild.innerHTML=ayPic(i)}});
  if(k!==AYR_i){AYR_i=k;ayMid()}}
{let t=0,s=0,held=false;const later=()=>{clearTimeout(t);t=setTimeout(ayNear,40)};
 new MutationObserver(later).observe($("card"),{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
 const settle=()=>{if(held||view!=="ayah"||!AYR.clientWidth)return;const m=AYR.scrollLeft+AYR.clientWidth/2,d=[...AYS,AYW].filter(e=>!e.hidden).map(e=>[Math.abs(e.offsetLeft-AYR.offsetLeft+e.offsetWidth/2-m),e]).sort((a,b)=>a[0]-b[0])[0];
   if(d[1]===AYW||d[0]>30)return;if(live){ayMid();return}
   show(cur+(d[1]===AYS[1]?1:-1));clearTimeout(t);ayNear();const y=AYR.getBoundingClientRect().top;if(y<0)AYR.scrollIntoView({block:"start"})};
 AYR.addEventListener("scroll",()=>{clearTimeout(s);s=setTimeout(settle,90)},{passive:true});
 AYR.addEventListener("touchstart",()=>{held=true},{passive:true});for(const e of["touchend","touchcancel"])AYR.addEventListener(e,()=>{held=false;clearTimeout(s);s=setTimeout(settle,90)},{passive:true});
 let w=0;new ResizeObserver(()=>{if(AYR.clientWidth!==w){w=AYR.clientWidth;if(w){AYR.style.setProperty("--rt",Math.round(AYR.getBoundingClientRect().top+scrollY)+"px");ayNear();ayMid()}}}).observe(AYR)}
