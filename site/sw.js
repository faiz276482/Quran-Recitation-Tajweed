/* Tajweed Reader service worker — works offline after the first visit.
   VERSION is stamped by bump_version.py on every build, so a new build installs a fresh cache. */
const VERSION="20261209201806";
const SHELL="shell-"+VERSION, DATA="data-v1", RUNTIME="runtime-v1";
const CORE=["/","/index.html","/manifest.webmanifest","/favicon.svg","/icons/icon-192.png","/icons/icon-512.png","/bismillah.svg"];
self.addEventListener("install",e=>{e.waitUntil((async()=>{const c=await caches.open(SHELL);
  await c.addAll(CORE);
  // the versioned css/js named in index.html
  const html=await (await fetch("/index.html",{cache:"no-store"})).text();
  const assets=[...html.matchAll(/(?:href|src)="((?:css|js)\/[^"]+)"/g)].map(m=>"/"+m[1]);
  await c.addAll(assets)})())});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{for(const k of await caches.keys()) if(k.startsWith("shell-")&&k!==SHELL) await caches.delete(k);
  await self.clients.claim()})())});
self.addEventListener("message",e=>{if(e.data==="skipWaiting") self.skipWaiting()});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.hostname==="cdn.jsdelivr.net"&&u.pathname.startsWith("/gh/fawazahmed0/hadith-api@1/editions/")){ // hadith text: kept once fetched, so it reads offline (the dataset does not change)
    e.respondWith(caches.open("hadith-v1").then(c=>c.match(r.url).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r.url,res.clone());return res}))));return}
  if(u.origin!==location.origin){ // fonts: keep a copy; reciter audio and APIs: always network
    if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(swr(r,RUNTIME));
    else if(/^(cdn\.jsdelivr\.net|unpkg\.com)$/.test(u.hostname)&&/\/adhan@/.test(u.pathname)) e.respondWith(swr(r,RUNTIME)); // prayer-time library: kept so Namaz times work offline
    return}
  if(u.pathname.startsWith("/api/")) return;
  if(r.mode==="navigate"||u.pathname==="/"||u.pathname==="/index.html"||u.pathname.endsWith("/")){ // network first, so updates show
    e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(SHELL).then(x=>x.put(u.pathname==="/"?"/index.html":u.pathname,c))}return res})
      .catch(()=>caches.match(u.pathname==="/"?"/index.html":u.pathname).then(m=>m||caches.match("/index.html"))));return}
  if(u.pathname.startsWith("/data/")){e.respondWith(swr(r,DATA,u.pathname));return}   // surahs: keyed without ?v= so they stay cached across updates
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(RUNTIME).then(x=>x.put(r,c))}return res})))});
function swr(r,name,key){const k=key||r;return caches.open(name).then(c=>c.match(k).then(m=>{const f=fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(k,res.clone());return res}).catch(()=>m||Response.error());return m||f}))}
