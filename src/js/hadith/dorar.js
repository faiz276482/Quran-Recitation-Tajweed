/* Dorar (al-Durar as-Saniyyah) — official hadith-encyclopedia API, called by JSONP from the reader's own browser.
   Its HTML result is parsed with DOMParser and only textContent is used (nothing from it is injected as HTML). */
const DORAR_SALAFI=["الألباني","ابن باز","ابن عثيمين","مقبل","الوادعي","أحمد شاكر","ابن تيمية","ابن القيم","الذهبي","ابن حجر","ابن كثير"];
function dorarJSONP(q,x=""){return new Promise((ok,no)=>{const cb="__dorar"+Date.now()+Math.floor(Math.random()*1e4),sc=document.createElement("script");
  let got=false;const done=()=>{delete window[cb];sc.remove();clearTimeout(t)};const t=setTimeout(()=>{done();no(new Error("timeout"))},15000);
  window[cb]=d=>{got=true;done();ok(d)};sc.onerror=()=>{done();no(new Error("blocked"))};sc.onload=()=>setTimeout(()=>{if(!got){done();no(new Error("not-jsonp"))}},50);
  sc.src="https://dorar.net/dorar_api.json?skey="+encodeURIComponent(q)+x+"&callback="+cb;document.head.appendChild(sc)})}
function dorarParse(d){const html=d&&d.ahadith&&(d.ahadith.result||d.ahadith);if(typeof html!=="string")return [];
  const tx=document.createElement("textarea");tx.innerHTML=html;const doc=new DOMParser().parseFromString(tx.value,"text/html");
  return [...doc.querySelectorAll(".hadith-info")].map(info=>{const h=info.previousElementSibling,f={};
    info.querySelectorAll(".info-subtitle").forEach(el=>{let n=el.nextSibling;while(n&&!n.textContent.trim())n=n.nextSibling;f[el.textContent.replace(/[:：|]/g,"").trim()]=n?n.textContent.trim():""});
    const g=k=>{for(const key in f)if(key.includes(k))return f[key];return ""};
    return {text:h?h.textContent.replace(/^\s*\d+\s*-\s*/,"").trim():"",rawi:g("الراوي"),mohdith:g("المحدث"),book:g("المصدر"),num:g("الصفحة"),grade:g("خلاصة")||g("درجة")}}).filter(x=>x.mohdith||x.grade)}
function arCat(g){g=String(g||"");
  if(/موضوع|كذب|باطل|لا أصل له|مكذوب/.test(g))return "mw";
  if(/ضعيف جدا|ضعيف جداً|منكر جدا|واه|متروك/.test(g))return "vd";
  if(/ضعيف|منكر|شاذ|معلول|لا يصح|لا يثبت|مرسل|منقطع/.test(g))return "df";
  if(/صحيح|صحته|بالصحة|صحة|ثبت في الحديث المجمع/.test(g))return "sh";
  if(/حسن|جيد|ثابت|لا بأس به|قوي/.test(g))return "hs";
  return "no"}
const arPlain=t=>String(t||"").replace(/[ً-ٰٟۖ-ۭـ]/g,"");
function dorarQuery(ar){let t=arPlain(ar).replace(/[«»"“”]/g,'"');
  const m=t.split(/صلى الله عليه وسلم|ﷺ/);if(m.length>1)t=m.slice(1).join(" ");
  const q=t.indexOf('"');if(q>=0)t=t.slice(q+1);
  const w=t.replace(/[،؛؟۔]/g," ").replace(/[^؀-ۿ\s]/g," ").split(/\s+/).filter(x=>x.length>1);return w.slice(0,8).join(" ")}
/* a Google search for the hadith on this card: its Arabic words, or — when the source has no Arabic — its translation and reference */
function hGoogleLink(card,noAr){const ar=card.querySelector(".hdar"),tr=card.querySelector(".hdtr[data-tl=en]:not([data-ai])")||card.querySelector(".hdtr:not([data-ai])"),ref=card.querySelector(".hdref");
  let url;if(ar)return `<p class="drg small" style="margin:6px 0">${gLinks(dorarQuery(ar.textContent)||ar.textContent,"🌐 Search this hadith on Google")}</p>`;else{const w=(tr?tr.textContent:"").replace(/[^\p{L}\s]/gu," ").split(/\s+/).filter(x=>x.length>1).slice(0,12).join(" ");
    const r=ref?ref.firstChild.textContent.trim():"";url=googleURL(w?w+" "+r:"Sahih "+r+(/^Muslim \d+$/.test(r)&&+r.split(" ")[1]<=92?" introduction muqaddimah":" hadith")+(tr&&tr.dataset.tl==="ur"?" اردو ترجمہ":" English"))}
  return `${noAr?`<p class="small" style="margin:6px 0 0">This entry has no Arabic text in the source, so Dorar can’t be searched automatically — type or paste a few Arabic words from the hadith above.</p>`:""}<p class="drg small" style="margin:6px 0"><a href="${url}" target="_blank" rel="noopener">🌐 Search this hadith on Google ↗</a></p>`}
function gTrUrl(ar,l){const w=arPlain(ar).replace(/[^\u0600-\u06FF\s]/g," ").replace(/[،؛؟۔]/g," ").split(/\s+/).filter(x=>x.length>1).slice(0,14).join(" ");
  return googleURL(w+((l||LANG)==="ur"?" حدیث اردو ترجمہ":" hadith English translation"))}
/* two Google links: with English and with Urdu translation */
function gLinks(ar,label){return `${label||"🌐 Google"}: <a href="${gTrUrl(ar,"en")}" target="_blank" rel="noopener">English translation ↗</a> · <a href="${gTrUrl(ar,"ur")}" target="_blank" rel="noopener">اردو ترجمہ ↗</a>`}
function dorarRender(list,only){const L=only?list.filter(x=>DORAR_SALAFI.some(n=>x.mohdith.includes(n))):list;
  if(!list.length)return `<p class="small">Dorar found no matching hadith for these words.</p>`;
  if(!L.length)return `<p class="small">Dorar found ${list.length} result${list.length>1?"s":""}, but none graded by the scholars in the filter. Untick the filter to see all.</p>`;
  return L.map(x=>`<div class="drr"><p class="drtx" dir="rtl" lang="ar">${escH(x.text.length>220?x.text.slice(0,220)+"…":x.text)}</p>
    <p class="dj"><span class="djt dj-${arCat(x.grade)}" dir="rtl">${escH(x.grade||"—")}</span></p>
    <p class="drmeta" dir="rtl" lang="ar">المحدث: <b>${escH(x.mohdith)}</b> · المصدر: ${escH(x.book)}${x.num?" · "+escH(x.num):""}${x.rawi?" · الراوي: "+escH(x.rawi):""}</p>
    <p class="drg">${gLinks(x.text)}</p></div>`).join("")}
let DORAR_LOG=[];
/* x = more of the API's own parameters, e.g. &s[]=531 (one book) */
async function dorarGet(q,x=""){DORAR_LOG=[];const k=encodeURIComponent(q)+x;
  const tryJSON=async(name,url)=>{try{const r=await fetch(url,{headers:{Accept:"application/json"}});if(!r.ok){DORAR_LOG.push(name+": HTTP "+r.status);return null}
    const t=await r.text();try{const d=JSON.parse(t);if(d&&d.ahadith)return d;DORAR_LOG.push(name+": unexpected reply")}catch(e){DORAR_LOG.push(name+": not JSON ("+t.slice(0,40).replace(/</g,"‹")+")")}}catch(e){DORAR_LOG.push(name+": "+(e.message||"failed"))}return null};
  return (await tryJSON("relay","/api/dorar?skey="+k))||(await tryJSON("direct","https://dorar.net/dorar_api.json?skey="+k))
    ||dorarJSONP(q,x).catch(e=>{DORAR_LOG.push("jsonp: "+e.message);throw e})}
async function dorarRun(box,q){const only=box.querySelector(".drOnly")&&box.querySelector(".drOnly").checked;const out=box.querySelector(".drOut");
  out.innerHTML=ldLine("Asking Dorar…");
  try{const d=await dorarGet(q);box._dr=dorarParse(d);out.innerHTML=dorarRender(box._dr,only)}
  catch(e){out.innerHTML=`<p class="small">Couldn’t reach Dorar (it may be busy or blocking this connection). </p><div class="row2"><button type="button" class="lkgo drRetry">Try again</button><a class="lksec" href="${dorarURL(q)}" target="_blank" rel="noopener">Open dorar.net ↗</a></div><p class="small" style="opacity:.7">Details: ${escH(DORAR_LOG.join(" · "))}</p>`}}
function dorarBox(q,editable){return `<div class="drbox"><p class="small">Searches dorar.net with Arabic words and shows what the scholars said. Results are matched by wording, so check that it is the same hadith.</p>
  <textarea class="drQ" rows="2" dir="rtl" lang="ar" aria-label="Arabic words to search"${editable?' placeholder="اكتب كلمات من الحديث"':""}>${escH(q)}</textarea><button type="button" class="lkgo lkfull drGo">${icn("search",18)} Search Dorar</button>
  <div class="lkbox cset"><label class="csr"><span>Only the scholars we follow<small>al-Albānī, Ibn Bāz, Ibn ʿUthaymīn, Muqbil, Aḥmad Shākir, and the classical imams (Ibn Taymiyyah, Ibn al-Qayyim, adh-Dhahabī, Ibn Ḥajar, Ibn Kathīr)</small></span><input type="checkbox" class="lksw drOnly"></label></div>
  <div class="drOut"></div></div>`}
