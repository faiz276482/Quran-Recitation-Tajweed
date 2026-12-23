(()=>{const T=document.getElementById("totop"),B=document.getElementById("tobot"),K=document.getElementById("sk"),H=K.firstElementChild;let hideT=0,drag=false;
const dh=()=>document.documentElement.scrollHeight,vh=()=>innerHeight,mx=()=>Math.max(1,dh()-vh());
function upd(){const y=scrollY,long=dh()>vh()*2.2;T.classList.toggle("on",long&&y>900);B.classList.toggle("on",long&&y<mx()-700);
  if(long){const tr=K.clientHeight-H.offsetHeight;H.style.top=Math.max(0,Math.min(tr,y/mx()*tr))+"px";K.classList.add("on");clearTimeout(hideT);if(!drag)hideT=setTimeout(()=>K.classList.remove("on"),1800)}else K.classList.remove("on")}
addEventListener("scroll",upd,{passive:true});addEventListener("hashchange",()=>setTimeout(upd,60));addEventListener("resize",upd);
T.addEventListener("click",()=>scrollTo({top:0,behavior:"smooth"}));B.addEventListener("click",()=>scrollTo({top:dh(),behavior:"smooth"}));
const mv=e=>{const r=K.getBoundingClientRect(),tr=r.height-H.offsetHeight,f=Math.max(0,Math.min(1,(e.clientY-r.top-H.offsetHeight/2)/tr));scrollTo(0,f*mx())};
H.addEventListener("pointerdown",e=>{drag=true;H.setPointerCapture(e.pointerId);H.classList.add("drag");clearTimeout(hideT);e.preventDefault()});
H.addEventListener("pointermove",e=>{if(drag)mv(e)});
const end=()=>{if(!drag)return;drag=false;H.classList.remove("drag");hideT=setTimeout(()=>K.classList.remove("on"),1800)};
H.addEventListener("pointerup",end);H.addEventListener("pointercancel",end)})()
