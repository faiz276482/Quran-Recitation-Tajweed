/* update check: compares this page's version with the live copy on the server */
(function(){
  const meta=document.querySelector('meta[name="app-version"]'),MINE=meta&&meta.content;
  if(!MINE||location.protocol==="file:")return;
  let hiddenAt=0,shown=false,checking=false;
  const busy=()=>{const st=(document.getElementById("micState")||{}).textContent||"";
    return /Listening|Preparing|Waiting|Checking/.test(st)||[...document.querySelectorAll("audio")].some(a=>!a.paused)};
  function banner(){if(shown)return;shown=true;const d=document.createElement("div");d.id="upd";d.setAttribute("role","status");
    d.innerHTML='<span>✨ A new version is available</span><span><button id="updGo">Reload</button><button class="x" id="updX" aria-label="Later">✕</button></span>';
    document.body.appendChild(d);d.querySelector("#updGo").onclick=()=>location.reload();d.querySelector("#updX").onclick=()=>d.remove()}
  async function check(auto){if(checking)return;checking=true;
    try{const r=await fetch("/index.html?v="+Date.now(),{quiet:1,cache:"no-store",headers:{Range:"bytes=0-4095"}});if(!r.ok)return;
      const m=(await r.text()).match(/<meta name="app-version" content="([^"]*)">/);
      if(m&&m[1]!==MINE){if(auto&&!busy())location.reload();else banner()}}catch(e){}finally{checking=false}}
  document.addEventListener("visibilitychange",()=>{if(document.hidden){hiddenAt=Date.now();return}
    const away=hiddenAt&&Date.now()-hiddenAt>5*60*1000;hiddenAt=0;check(away)});
  setTimeout(()=>check(false),4000);setInterval(()=>{if(!document.hidden)check(false)},5*60*1000);
})();
