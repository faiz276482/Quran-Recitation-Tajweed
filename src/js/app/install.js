/* PWA: offline service worker + install button */
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
let _bip=null;const inApp=()=>!!(navigator.standalone||["standalone","minimal-ui","fullscreen","window-controls-overlay"].some(m=>matchMedia("(display-mode: "+m+")").matches));
addEventListener("beforeinstallprompt",e=>{e.preventDefault();if(inApp())return;_bip=e;const b=document.getElementById("installBtn");if(b)b.hidden=false});
if(inApp()){const b=document.getElementById("installBtn");if(b)b.remove()}
addEventListener("appinstalled",()=>{_bip=null;const b=document.getElementById("installBtn");if(b)b.hidden=true});
(()=>{const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),sa=navigator.standalone||matchMedia("(display-mode: standalone)").matches;if(ios&&!sa)addEventListener("load",()=>{const p=document.getElementById("iosInstall");if(p)p.hidden=false})})();
function installApp(){if(_bip){_bip.prompt();_bip.userChoice.finally(()=>{_bip=null;document.getElementById("installBtn").hidden=true})}}
