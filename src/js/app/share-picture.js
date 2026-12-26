/* The picture that goes with everything that is shared (owner, 2026-12-27): sharePic(p) → a PNG Blob, or an error (then only the text is shared).
   p = {k small line on top, t title, b:[[kind, html], …], h link}; kind: q Quran (coloured HTML of the reader), i the same in the Indo-Pak script, a other Arabic, s sūrah name, u Urdu, e English or any text, m a small grey line (who translated, the source), n a grade or warning.
   The Arabic comes from the app's data. A text is NEVER cut in the middle: a block that does not fit is left out whole and the picture says so; n and m always stay.
   How: the same HTML and fonts as on the screen, drawn by the browser itself (an SVG with the HTML in it), because letters that change colour inside a word must stay joined. */
const PIC_W=1080,PIC_H=1350,PIC_MAX=2900,PIC_FONT={};
const picFace=n=>{for(const s of document.styleSheets){let r;try{r=s.cssRules}catch(e){continue}for(const x of r)if(x.type===5&&x.style.fontFamily.replace(/["']/g,"")===n&&/data:/.test(x.cssText))return x.cssText}return ""};
/* the Urdu letters are the only font that is not inside the app: fetched once (the service worker keeps it); without it the phone's own Urdu letters are used */
async function picUrdu(){if(PIC_FONT.ur!=null)return PIC_FONT.ur;
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),5000),o={signal:c.signal,quiet:1},css=await (await fetch("https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400&display=swap",o)).text(),m=css.match(/\/\* arabic \*\/[^}]*?url\((https:[^)]+)\)/)||css.match(/url\((https:[^)]+)\)/);
    const b=await (await fetch(m[1],o)).blob();clearTimeout(t);
    const d=await new Promise((y,n)=>{const r=new FileReader();r.onload=()=>y(r.result);r.onerror=n;r.readAsDataURL(b)});return PIC_FONT.ur=`@font-face{font-family:"Pic Urdu";src:url(${d})}`}catch(e){return ""}}
const picCol=n=>{const v=getComputedStyle(document.documentElement).getPropertyValue(n).trim(),m=v.match(/light-dark\(\s*([^,]+),/);return m?m[1]:v};   /* the picture is always the light one */
const picCSS=()=>`.pic{all:initial;display:flex;flex-direction:column;box-sizing:border-box;width:${PIC_W}px;min-height:${PIC_W}px;background:#f3ecdc;color:#1d1f1e;font:34px/1.45 "Source Sans 3",system-ui,Roboto,sans-serif;padding:36px 36px 0}
.pic *{box-sizing:border-box}.pic .in{flex:1;display:flex;flex-direction:column;justify-content:center;background:#fffdf7;border:2px solid #d9c9a0;border-radius:44px;padding:48px 52px;outline:2px solid #eadfc4;outline-offset:-16px}
.pic .k{text-align:center;color:#0e6146;font-size:28px;font-weight:700;letter-spacing:.06em}.pic .t{text-align:center;font-size:44px;line-height:1.25;font-weight:700;margin:4px 0 0;color:#0e6146}
.pic .q,.pic .i,.pic .a,.pic .s{direction:rtl;text-align:center;font-family:"Amiri Quran",serif;font-size:calc(var(--z)*1px);line-height:2.1;margin:14px 0 0}.pic .i{font-family:"IndoPakWBW","Amiri Quran",serif;line-height:2.3;word-spacing:.08em}.pic .s{font-size:150px;line-height:1.9}
.pic .e{text-align:center;font-size:calc(var(--y)*1px);line-height:1.45;margin:26px 0 0;white-space:pre-line}.pic .u{direction:rtl;text-align:center;font-family:"Pic Urdu","Noto Nastaliq Urdu",serif;font-size:calc(var(--y)*1px);line-height:2.25;margin:22px 0 0}
.pic .n{font-size:26px;line-height:1.4;margin:22px 0 0;padding:14px 24px;border-radius:22px;background:#f6efdd;color:#4d4a40;white-space:pre-line}.pic .m{text-align:center;font-size:26px;color:#6b6a63;margin:24px 0 0}
.pic .f{display:flex;align-items:center;gap:20px;padding:22px 16px 26px;color:#0e6146;font-size:26px;line-height:1.3}.pic .f b{display:block;font-size:32px}.pic .f svg{width:68px;height:68px;flex:none}
.pic .ruku{font-size:.55em;vertical-align:super;color:#6b6a63}${[["m","m"],["a","a"],["L","L"],["d","d"],["h","h"],["z","z"],["M","M"],["g","g"],["q","q"],["x","sil"],["i","i"],["w","wq"]].map(([c,v])=>`.pic .t-${c}{color:${picCol("--"+v)}}`).join("")}`;
const PIC_ICON='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0e6146"/><path d="M256 150c-40-26-96-34-150-26v236c54-8 110 0 150 26z" fill="#f7f3ea"/><path d="M256 150c40-26 96-34 150-26v236c-54-8-110 0-150 26z" fill="#e9e1cf"/><path d="M256 150v236" stroke="#0e6146" stroke-width="8"/><path d="M286 92a38 38 0 1 0 30 60a30 30 0 1 1-30-60z" fill="#4fc59a"/></svg>';
async function sharePic(p){const has=k=>p.b.some(x=>x[0]===k),ur=has("u")?await picUrdu():"",faces=(has("q")||has("a")||has("s")||has("i")?picFace("Amiri Quran"):"")+(has("i")?picFace("IndoPakWBW"):"")+ur;
  const box=document.createElement("div");box.style.cssText="position:fixed;left:-9999px;top:0;width:"+PIC_W+"px;visibility:hidden";box.setAttribute("aria-hidden","true");document.body.appendChild(box);
  try{const sh=box.attachShadow({mode:"open"}),css=picCSS();let blocks=p.b.filter(x=>x[1]),left=0,el;
    if(ur){const f=new FontFace("Pic Urdu",ur.match(/url\([^)]+\)/)[0]);await f.load();document.fonts.add(f)}
    for(const k of["Amiri Quran","IndoPakWBW"])if(faces.includes(k))await document.fonts.load('40px "'+k+'"',"\u0627");
    const put=(z,y)=>{sh.innerHTML=`<style>${css}</style><div class="pic" style="--z:${z};--y:${y}"><div class="in">${p.k?`<div class="k">${escH(p.k)}</div>`:""}${p.t?`<div class="t">${escH(p.t)}</div>`:""}${blocks.map(([k,h])=>`<div class="${k}"${k==="u"?' lang="ur"':/[qias]/.test(k)?' lang="ar"':""}>${h}</div>`).join("")}${left?`<div class="m">Too long for one picture. Read all of it in the app.</div>`:""}</div><div class="f">${PIC_ICON}<span><b>Quran Tajweed Reader</b>${escH((p.h||location.origin).replace(/^https?:\/\//,"").replace(/\/$/,""))}</span></div></div>`;el=sh.lastChild;return el.offsetHeight};
    /* the biggest letters that fit; then a taller picture; then whole blocks left out from the end */
    const S=[[84,42],[74,40],[66,38],[58,36],[52,34],[46,32]];let H=0,s;
    for(s of S){H=put(...s);if(H<=PIC_H)break}
    while(H>PIC_MAX){let i=blocks.length-1;while(i>=0&&/[nm]/.test(blocks[i][0]))i--;if(i<0)break;blocks=blocks.filter((_,j)=>j!==i);left++;for(s of S){H=put(...s);if(H<=PIC_H)break}}
    const x=el.cloneNode(true);x.setAttribute("xmlns","http://www.w3.org/1999/xhtml");
    const st=document.createElement("style");st.textContent=faces+css;x.prepend(st);
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${PIC_W}" height="${H}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(x).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"")}</foreignObject></svg>`;
    const img=new Image();img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);await img.decode();
    const c=document.createElement("canvas");c.width=PIC_W;c.height=H;const g=c.getContext("2d");g.drawImage(img,0,0);
    if(/AppleWebKit(?!.*Chrom)/.test(navigator.userAgent)){await new Promise(r=>setTimeout(r,250));g.drawImage(img,0,0)}   /* Safari has the fonts ready only at the second drawing */
    const blob=await new Promise(r=>c.toBlob(r,"image/png"));if(!blob)throw new Error("no picture");blob.whole=!left;blob.high=H;return blob}
  finally{box.remove()}}
/* any plain text → blocks, one for each paragraph, by its letters */
const picText=t=>t.split(/\n\n+/).map(x=>x.trim()).filter(Boolean).map(x=>[/[ٹڈڑںےگپچھ]/.test(x)?"u":/^[^A-Za-z]*[\u0621-\u064a]/.test(x)?"a":"e",escH(x)]);
const picPlain=h=>{const d=document.createElement("div");d.innerHTML=h;return d.textContent.trim()};
