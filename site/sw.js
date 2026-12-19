/* Tajweed Reader service worker — works offline after the first visit.
   VERSION is stamped by bump_version.py on every build, so a new build installs a fresh cache. */
const VERSION="20261219182407";
const SHELL="shell-"+VERSION, DATA="data-v1", RUNTIME="runtime-v1";
/* “Don't keep downloads on this phone” (Storage & data page): a marker in Cache "cfg-v1"; while it is set nothing is cached here */
let NC=null;const noCache=()=>NC||(NC=caches.open("cfg-v1").then(c=>c.match("/__nocache")).then(r=>!!r).catch(()=>false));
const CORE=["/","/index.html","/manifest.webmanifest","/favicon.svg","/icons/icon-192.png","/icons/icon-512.png","/bismillah.svg"];
self.addEventListener("install",e=>{e.waitUntil((async()=>{if(await noCache())return;const c=await caches.open(SHELL);
  await c.addAll(CORE);
  // the versioned css/js named in index.html
  const html=await (await fetch("/index.html",{cache:"no-store"})).text();
  const assets=[...html.matchAll(/(?:href|src)="((?:css|js)\/[^"]+)"/g)].map(m=>"/"+m[1]);
  await c.addAll(assets)})())});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{for(const k of await caches.keys()) if(k.startsWith("shell-")&&k!==SHELL) await caches.delete(k);
  await self.clients.claim()})())});
self.addEventListener("message",e=>{if(e.data==="skipWaiting") self.skipWaiting();else if(e.data&&e.data.type==="nocache")NC=Promise.resolve(!!e.data.on)});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url),go=f=>e.respondWith(noCache().then(nc=>nc?fetch(r):f()));   // no-cache mode: straight to the network
  if((u.hostname==="cdn.jsdelivr.net"&&u.pathname.startsWith("/gh/fawazahmed0/hadith-api@1/editions/"))||(u.hostname==="raw.githubusercontent.com"&&u.pathname.startsWith("/fawazahmed0/hadith-api/1/editions/"))){ // hadith text: kept once fetched, so it reads offline (the dataset does not change)
    go(()=>caches.open("hadith-v1").then(c=>c.match(r.url).then(m=>m&&r.cache!=="reload"&&r.cache!=="no-cache"?m:fetch(r).then(res=>{if(res.ok)c.put(r.url,res.clone());return res}).catch(()=>m||Response.error()))));return}
  if(u.origin!==location.origin){ // fonts: keep a copy; reciter audio and APIs: always network
    if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) go(()=>swr(r,RUNTIME));
    else if(/^(cdn\.jsdelivr\.net|unpkg\.com)$/.test(u.hostname)&&/\/adhan@/.test(u.pathname)) go(()=>swr(r,RUNTIME)); // prayer-time library: kept so Namaz times work offline
    return}
  if(u.pathname.startsWith("/api/")) return;
  if(r.mode==="navigate"||u.pathname==="/"||u.pathname==="/index.html"||u.pathname.endsWith("/")){ // network first, so updates show
    go(()=>fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(SHELL).then(x=>x.put(u.pathname==="/"?"/index.html":u.pathname,c))}return res})
      .catch(()=>caches.match(u.pathname==="/"?"/index.html":u.pathname).then(m=>m||caches.match("/index.html"))));return}
  if(u.pathname.startsWith("/data/")){if(r.cache==="reload"||r.cache==="no-cache"){go(()=>caches.open(DATA).then(c=>fetch(r).then(res=>{if(res.ok)c.put(u.pathname,res.clone());return res}).catch(()=>c.match(u.pathname).then(m=>m||Response.error()))));return} // resync asks for a fresh copy
    go(()=>swr(r,DATA,u.pathname));return}   // surahs: keyed without ?v= so they stay cached across updates
  go(()=>caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(RUNTIME).then(x=>x.put(r,c))}return res})))});
function swr(r,name,key){const k=key||r;return caches.open(name).then(c=>c.match(k).then(m=>{const f=fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(k,res.clone());return res}).catch(()=>m||Response.error());return m||f}))}

/* Reminders: tapping a notification opens the app at the right place; where Chrome allows periodic background sync, show what is due (plan saved by the page). */
self.addEventListener("notificationclick",e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||"#home";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{
    for(const c of l){if("focus" in c){c.focus();if("navigate" in c)c.navigate("/"+url).catch(()=>{});return}}
    return self.clients.openWindow("/"+url)}))});
self.addEventListener("periodicsync",e=>{if(e.tag==="nt-refresh")e.waitUntil((async()=>{
  const c=await caches.open("nt-v1"),r=await c.match("/__nt-plan");if(!r)return;const items=await r.json(),sr=await c.match("/__nt-shown"),shown=sr?await sr.json():{},now=Date.now();
  for(const it of items){if(shown[it.key]||it.at>now||now-it.at>it.late)continue;shown[it.key]=now;
    await self.registration.showNotification(it.title,{body:it.body,tag:it.key,icon:"/icons/icon-192.png",badge:"/icons/icon-192.png",dir:"auto",data:{url:it.url||"#home"}})}
  await c.put("/__nt-shown",new Response(JSON.stringify(shown)))})())});
