(()=>{const s=document.getElementById("splash"),t0=performance.now(),go=()=>{if(!s.isConnected)return;s.classList.add("out");setTimeout(()=>s.remove(),450)};
addEventListener("load",()=>setTimeout(go,Math.max(0,1100-(performance.now()-t0))));setTimeout(go,4000)})()
