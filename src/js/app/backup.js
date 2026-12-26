/* backup: export / import everything this app keeps in the browser */
const BK_SKIP=["urj-","wx-","qari-"],bkSkip=k=>k==="jt"||BK_SKIP.some(p=>k.startsWith(p));   /* jt: shared jamāʿat times are fetched again. jt-id (the random voting ID) IS in the file: owner, 2026-12-23 */
function bkData(){const d={};try{for(let k=0;k<localStorage.length;k++){const key=localStorage.key(k);if(!bkSkip(key))d[key]=localStorage.getItem(key)}}catch(e){}return d}
function bkPayload(){return JSON.stringify({app:"tajweed-reader",version:1,exported:new Date().toString(),data:bkData()},null,1)}
function bkSummary(d){const J=k=>{try{return JSON.parse(d[k])}catch(e){return null}};
  const scores=Object.keys(d).filter(k=>k==="fatiha-best"||k.startsWith("best-")).length;
  return `${(J("bookmarks")||[]).length} āyah bookmarks · ${(J("hadith-bookmarks")||[]).length} hadith bookmarks · ${(n=>n+(n===1?" collection":" collections"))((J("collections")||[]).length)} · ${(J("stars")||[]).length} sūrahs bookmarked · practice scores for ${scores} surah${scores===1?"":"s"} · your settings`}
function bkInfo(){document.querySelectorAll(".bkinfo").forEach(e=>e.textContent="Saved on this phone: "+bkSummary(bkData())+". Export a file, then import it on another device (or after clearing your browser).")}
/* the same Backup panel is on the home screen and on the Storage & data page: the buttons carry data-bk, the message goes to the panel that was used */
let BK_AT=null;
function bkMsg(t){const p=BK_AT&&BK_AT.isConnected?BK_AT:$("backup"),m=p&&p.querySelector(".bkmsg");if(m)m.textContent=t}
function localDate(){const t=new Date(),p=n=>String(n).padStart(2,"0");return `${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`}
async function bkExport(){
  const name=`quran-tajweed-reader-backup-${localDate()}.json`,blob=new Blob([bkPayload()],{type:"application/json"});
  try{const f=new File([blob],name,{type:"application/json"});
    if(navigator.canShare&&navigator.canShare({files:[f]})&&/Android|iPhone|iPad/i.test(navigator.userAgent)){await navigator.share({files:[f],title:"Quran Tajweed Reader backup"});bkMsg("Backup shared.");return}}catch(e){if(e&&e.name==="AbortError")return}
  saveFile(blob,name);
  bkMsg(`Saved ${name} to your downloads.`)}
async function bkCopy(){try{await navigator.clipboard.writeText(bkPayload());bkMsg("Copied. Paste it into a note or message and save it as a .json file.")}catch(e){bkMsg("Couldn't copy — use Export instead.")}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-bk]");if(!b)return;BK_AT=b.closest("[data-bkp]");const k=b.dataset.bk;
  if(k==="export")bkExport();else if(k==="copy")bkCopy();else if(k==="import")$("bkFile").click()});
$("bkFile").addEventListener("change",async()=>{
  const f=$("bkFile").files[0];$("bkFile").value="";if(!f)return;
  let obj;try{obj=JSON.parse(await f.text())}catch(e){bkMsg("That file isn't a valid backup.");return}
  if(!obj||obj.app!=="tajweed-reader"||typeof obj.data!=="object"){bkMsg("That file isn't a Quran Tajweed Reader backup.");return}
  const D=obj.data,J1=k=>{try{return JSON.parse(D[k])}catch(e){return null}},N=(l,n)=>n?`<div class="csr"><span>${l}</span><b>${n}</b></div>`:"",cnt=v=>Array.isArray(v)?v.length:v&&typeof v==="object"?Object.keys(v).length:0;
  const el=csOpen("Found in this file",csBox("",N("Āyah bookmarks",cnt(J1("bookmarks"))),N("Hadith bookmarks",cnt(J1("hadith-bookmarks"))),N("Duʿāʾ bookmarks",cnt(J1("dua-fav"))),N("Collections",cnt(J1("collections"))),N("Days of prayer attendance",cnt(J1("nz-att"))),N("Khatm and hifz plans",(D.khatm&&J1("khatm")?1:0)+(D["hifz-rev"]?1:0)),N("Planner tasks",cnt((J1("planner")||{}).t)),N("Everything else, such as settings",Object.keys(D).length))+`<p class="lknote">Āyah bookmarks, collections and scores are added to yours. The rest is replaced by what is in the file.${D["jt-id"]&&jtU()?" Voting on jamāʿat times pauses for 24 hours.":""}</p><div class="lkpair"><button type="button" class="lksec" data-csx>Cancel</button><button type="button" class="lkgo" id="bkGo">Bring it back</button></div>`);
  el.classList.add("ask");$("bkGo").onclick=()=>{el.remove();bkPut(obj)}});
function bkPut(obj){
  let held=0;const inc=obj.data,J=(v,def)=>{try{return JSON.parse(v)}catch(e){return def}},cur=k=>J(localStorage.getItem(k),null);
  try{
    for(const [k,v] of Object.entries(inc)){
      if(typeof v!=="string"||bkSkip(k))continue;
      if(k==="jt-id"){const a=cur(k),b=J(v,null);if(!(a&&a.k)&&b&&/^[0-9a-f]{24}\.[0-9a-f]{32}$/.test(b.k))localStorage.setItem(k,JSON.stringify({k:b.k,my:b.my,at:b.at,ok:b.ok}));if(b&&/^[0-9a-f]{24}\.[0-9a-f]{32}$/.test(b.k)){jtRestored(a&&a.k,b.k);held=1}continue}   /* a phone that has a voting ID keeps its own; both wait 24 hours */
      if(k==="stars"){localStorage.setItem(k,JSON.stringify([...new Set([...(cur(k)||[]),...J(v,[])])].sort((a,b)=>a-b)));continue}
      if(k==="bookmarks"){const m=[...(cur(k)||[])];for(const b of J(v,[]))if(b&&!m.some(x=>x.s===b.s&&x.a===b.a))m.push(b);localStorage.setItem(k,JSON.stringify(m));continue}
      if(k==="collections"){const m=[...(cur(k)||[])];for(const c of J(v,[])){if(!c||!c.name)continue;const t=m.find(x=>x.name.trim().toLowerCase()===c.name.trim().toLowerCase());
          if(t){t.s=[...new Set([...(t.s||[]),...(c.s||[])])].sort((a,b)=>a-b);   /* same name: add the items (āyāt, ranges, groups) this phone doesn't have yet */
            if(Array.isArray(c.items)){if(!Array.isArray(t.items))t.items=(t.s||[]).map(s=>({s,r:1}));const have=new Set(t.items.map(x=>x&&x.u).filter(Boolean));for(const x of c.items)if(x&&!(x.u&&have.has(x.u)))t.items.push(x)}}
          else m.push(Object.assign({},c,{id:(c.id||"")+Date.now().toString(36),s:c.s||[]}))}   /* keep its items and groups */
        localStorage.setItem(k,JSON.stringify(m));continue}
      if(k==="fatiha-best"||k.startsWith("best-")){const a=cur(k)||{},b=J(v,{});for(const i in b)if(a[i]==null||b[i]>a[i])a[i]=b[i];localStorage.setItem(k,JSON.stringify(a));continue}
      localStorage.setItem(k,v);
    }
  }catch(e){bkMsg("Import failed: "+e.message);return}
  bkMsg("Imported: "+bkSummary(inc)+"."+(held&&jtU()?" Voting for jamāʿat times is paused for 24 hours, for this phone’s ID and the one in the backup.":"")+" Reloading…");setTimeout(()=>location.reload(),held&&jtU()?3500:900);
}
bkInfo();

