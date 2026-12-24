/* what was saved on this phone BEFORE this visit, read before any page saves its own start-up values (a sūrah saves cur-N, Zakat zk2):
   tells a brand-new visitor from a returning one, whichever page they open first (hmOld) */
window.LS0=[];try{window.LS0=Object.keys(localStorage)}catch(e){}
(()=>{const s=document.getElementById("splash"),t0=performance.now(),go=()=>{if(!s.isConnected)return;s.classList.add("out");setTimeout(()=>s.remove(),450)};
addEventListener("load",()=>setTimeout(go,Math.max(0,1100-(performance.now()-t0))));setTimeout(go,4000)})()
