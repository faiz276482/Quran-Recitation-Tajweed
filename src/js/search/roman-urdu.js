/* 🔤 Roman Urdu → Urdu script for smart search ("dene wala haath" → دینے والا ہاتھ). The SAME rules as
   scripts/roman_urdu.py (change both together; its --test phrases are checked equal in tests). Candidates come only from
   the Urdu words of the app's own hadith Urdu (ur-words.txt in the index folder); a word with no candidate stays as typed.
   It only rewrites the user's query, never any hadith text. */
const RU_U2R={"ا":"a","آ":"a","ب":"b","پ":"p","ت":"t","ٹ":"t","ث":"s","ج":"j","چ":"ch","ح":"h","خ":"kh","د":"d","ڈ":"d","ذ":"z","ر":"r","ڑ":"r","ز":"z","ژ":"zh",
  "س":"s","ش":"sh","ص":"s","ض":"z","ط":"t","ظ":"z","ع":"","غ":"gh","ف":"f","ق":"k","ک":"k","ك":"k","گ":"g","ل":"l","م":"m","ن":"n","ں":"n","و":"w","ہ":"h","ه":"h","ھ":"h","ۂ":"h","ة":"h","ۃ":"h",
  "ء":"","ئ":"","ی":"y","ي":"y","ى":"y","ے":"e","ۓ":"e","أ":"a","إ":"i","ؤ":"w"};
const RU_FHE="ہهۂةۃ",RU_VOW="aeiou";
function ruUkey(w){const c=[...w],k=[];
  for(let i=0;i<c.length;i++){const ch=c[i];if(!(ch in RU_U2R))return null;
    if("اآعءئأإےۓ".includes(ch))continue;if("وؤ".includes(ch)&&i>0)continue;if("یيى".includes(ch)&&i>0)continue;
    if(RU_FHE.includes(ch)&&i===c.length-1&&i>0)continue;
    const r=RU_U2R[ch];if(r&&(!k.length||k[k.length-1]!==r))k.push(r)}
  return k.join("")}
function ruUkeys(w){if(ruUkey(w)===null)return [];let f=new Set([w]);
  if(/[ڑڈ]/.test(w))f=new Set([w.replace(/ڑ/g,"د").replace(/ڈ/g,"د"),w.replace(/ڑ/g,"ر").replace(/ڈ/g,"ر")]);
  if(w.includes("ھ"))for(const x of [...f])f.add(x.replace(/ھ/g,""));
  if(/[ةۃ]$/.test(w))for(const x of [...f])f.add(x.slice(0,-1)+"ت"); // zakat = زکوۃ
  if(w.endsWith("ں")&&[...w].length>2)for(const x of [...f])f.add(x.slice(0,-1));
  return [...new Set([...f].map(ruUkey).filter(k=>k!==null))]}
function ruVariants(w){const c=[...w];let opts=[["",0]];
  for(let i=0;i<c.length;i++){const ch=c[i],last=i===c.length-1;let o;
    if("وؤ".includes(ch))o=i===0?[["w",0]]:(!last?[["o",0],["u",0],["w",0]]:[["o",0],["u",0]]);
    else if("یيى".includes(ch))o=i===0?[["y",0],["i",0]]:(!last?[["e",0],["i",0],["y",0]]:[["i",0],["y",0]]);
    else if("ےۓ".includes(ch))o=[["e",0]];
    else if("اآ".includes(ch))o=!(i===0&&c.length>1&&"یيو".includes(c[1]))?[["a",0]]:[["",0]];
    else if(ch==="ع")o=[["",0.1],["a",0.1],["i",0.1],["u",0.1]];
    else if("ڑڈ".includes(ch))o=[["d",0],["r",0]];
    else if(ch==="ں"&&last&&i>1)o=[["n",0],["",0.1]];
    else if("ةۃ".includes(ch)&&last&&i>0)o=[["t",0.05],["a",0.05],["h",0.1]];
    else if(RU_FHE.includes(ch)&&last&&i>0)o=[["a",0.05],["h",0.1],["",0.2]];
    else o=[[RU_U2R[ch]||"",0]];
    const n=[];for(const [s,p] of opts)for(const [x,q] of o)n.push([s+x,p+q]);opts=n.slice(0,48)}
  const out=new Map();for(let [s,p] of opts){s=s.replace(/(.)\1+/g,"$1");if(!out.has(s)||p<out.get(s))out.set(s,p)}
  return out}
function ruNorm(r){r=r.toLowerCase().replace(/[^a-z]/g,"");
  for(const [a,b] of [["aa","a"],["ee","i"],["ii","i"],["oo","u"],["uu","u"],["ei","e"],["au","o"],["ou","u"],["q","k"],["v","w"],["x","ks"]])r=r.split(a).join(b);
  r=r.replace(/c(?!h)/g,"k");return r.replace(/(.)\1+/g,"$1")}
function ruRvars(r){const n=ruNorm(r),o=[n];for(const a of ["ai","ay"])if(n.endsWith(a)&&!o.includes(n.slice(0,-2)+"e"))o.push(n.slice(0,-2)+"e");
  if(n.endsWith("ye")&&n.length>2&&!o.includes(n.slice(0,-2)+"e"))o.push(n.slice(0,-2)+"e");return o}
function ruRkey(r){r=ruNorm(r);const k=[];let i=0;
  while(i<r.length){const two=r.slice(i,i+2);
    if(["kh","gh","sh","ch","zh"].includes(two)){if(!k.length||k[k.length-1]!==two)k.push(two);i+=2;continue}
    const c=r[i];if(RU_VOW.includes(c)||("wy".includes(c)&&i>0)){i++;continue}
    if(c==="h"&&i===r.length-1&&i>0&&RU_VOW.includes(r[i-1])){i++;continue}
    if(!k.length||k[k.length-1]!==c)k.push(c);i++}
  return k.join("")}
function ruWlev(a,b){const V=x=>RU_VOW.includes(x),da=x=>V(x)?0.15:("wyh".includes(x)?0.5:1),ib=y=>V(y)?0.4:("wyh".includes(y)?0.5:1),VW=x=>V(x)||x==="w"||x==="y";
  let p=[0];for(const y of b)p.push(p[p.length-1]+ib(y));
  for(const x of a){const c=[p[0]+da(x)];for(let j=1;j<=b.length;j++){const y=b[j-1],sub=x===y?0:((VW(x)&&VW(y))?0.4:1);c.push(Math.min(p[j]+da(x),c[j-1]+ib(y),p[j-1]+sub))}p=c}
  return p[p.length-1]}
function ruScore(word,[w,n,vs]){let d=Infinity;for(const a of ruRvars(word))for(const [v,p] of vs){const x=ruWlev(a,v)+p;if(x<d)d=x}
  const r=ruNorm(word),vi="aeiou".includes(r.slice(0,1)),ui="اآعا".includes(w.slice(0,1)),
    fe=ch=>"اآہهۂة".includes(ch)?"a":("یيىےۓئ".includes(ch)?"i":("وؤ".includes(ch)?"u":"c")),
    fr=r?({a:"a",e:"i",i:"i",y:"i",o:"u",u:"u"}[r.slice(-1)]||"c"):"c";
  const wc=[...w],ends=[fe(wc[wc.length-1])];if(wc[wc.length-1]==="ں"&&wc.length>2)ends.push(fe(wc[wc.length-2]));
  const aa=word.toLowerCase().replace(/[^a-z]/g,"").startsWith("aa")&&wc[0]==="آ"?-0.15:0;
  /* a long vowel typed double is a letter in Urdu: "sood" is سود, not سعد */
  const t=word.toLowerCase(),lv=(/aa/.test(t)&&!/[اآع]/.test(w)?0.4:0)+(/ee/.test(t)&&!/[یيىےۓئ]/.test(w)?0.4:0)+(/oo/.test(t)&&!/[وؤ]/.test(w)?0.4:0);
  return d+aa+lv+(vi!==ui?0.3:0)+(ends.includes(fr)?0:0.3)-0.06*Math.min(Math.log(n),8)}
function ruIndex(txt){const idx=new Map();
  for(const line of txt.split("\n")){if(!line)continue;const [w,n]=line.split("\t");
    for(const k of ruUkeys(w)){if(!idx.has(k))idx.set(k,[]);idx.get(k).push([w,+n,null])}}
  return idx}
function ruBest1(w,idx){const C=/[A-Za-z]/.test(w)?idx.get(ruRkey(w)):null;if(!C||!C.length)return [null,9];
  let best=null,bs=Infinity;for(const c of C){if(!c[2])c[2]=ruVariants(c[0]);const s=ruScore(w,c);if(s<bs){bs=s;best=c[0]}}return [best,bs]}
/* letters people mix up when typing (nijaad = نجات, gussa = غصہ, jhooth = جھوٹ, jannah = جنت): another spelling is taken only
   when it fits clearly better than the word as typed */
const RU_MIX=[[/d$/,"t"],[/t$/,"d"],[/g(?!h)/,"gh"],[/k(?!h)/,"kh"],[/th$/,"t"],[/ah$/,"at"]];
function ruBest(w,idx){let [b,s]=ruBest1(w,idx);const l=w.toLowerCase();
  if(s>0&&l.length>3)for(const [a,z] of RU_MIX)if(a.test(l)){const [b2,s2]=ruBest1(l.replace(a,z),idx);if(b2&&s2+0.35<s){b=b2;s=s2+0.35}}
  return [b,s]}
/* everyday words too short to tell apart by their letters (us could be اوس, kab could be کعب) */
const RU_FIX={wo:"وہ",woh:"وہ",vo:"وہ",voh:"وہ",us:"اس",is:"اس",un:"ان",in:"ان",kis:"کس",kab:"کب",maa:"ماں",khuda:"خدا",wudu:"وضو",tarah:"طرح",phir:"پھر"};
/* "vahan" with a v is wahn, the love of this world and the dislike of death (Abū Dāwūd 4297), when all other words read as one of these
   ("vahan ki bimari"; دار = "dar", fear, as the letters are read). In other sentences, and always as "wahan", it is there (وہاں). Only where
   the word list has it, so never in the Qurʾān search (owner, 2027-01-01) */
const RU_WAHN=/^vahan+$/i,RU_WAHNW=new Set("کیا ہے ہیں کی کا کے میں سے اور کو چیز وجہ کہتے بیماری مرض مطلب حدیث امت دل دلوں دنیا محبت موت نفرت دار خوف کمزوری مسلمان مسلمانوں".split(" "));
function ruWahn(ws,idx){return ws.some(w=>RU_WAHN.test(w))&&ruBest1("vahn",idx)[0]==="وہن"&&ws.every(w=>RU_WAHN.test(w)||RU_WAHNW.has(ruBest(w,idx)[0]))}
/* words no hadith has, as they read in Urdu → {word: [Urdu word, score]} (low = good); no = as in ruConvert */
function ruRead(ws,idx,no){const wahn=ruWahn(ws,idx);return Object.fromEntries(ws.map(w=>[w,RU_FIX[w]?[RU_FIX[w],-1]:no&&no.has(w)?ruBest1(w,idx):wahn&&RU_WAHN.test(w)?["وہن",-1]:ruBest(w,idx)]))}
/* "usne", "iske", "maine" are two Urdu words (اس نے) */
const RU_PRO=/^(us|is|jis|kis|un|in|jin|h[au]m|tum|mai?n?|me|aap|unho|inho|jinho)n?(ne|ko|ka|ke|kay|ki|se|me|mein|par)$/i;
function ruSplit(w){const m=w.match(RU_PRO);if(!m)return w;const p=m[1].toLowerCase(),q=m[2];
  if(/^m/.test(p))return q==="ne"&&/^m(ai|e|ain)n?ne$/i.test(w)?"main ne":w;
  if(/ho$/.test(p))return q==="ne"?p+"n ne":w;
  return w.length===p.length+q.length?p+" "+q:w}
/* word by word; two typed words that are one Urdu word ("daro madar" = دارومدار) are joined when that fits better */
/* no = words the user wants read exactly as typed; fix, if given, gets [typed, read as, the other reading or null] for each
   word whose spelling was corrected (the "read as" hint under the search box) */
function ruConvert(text,idx,no,fix){const ws=text.split(/\s+/).filter(Boolean).map(ruSplit).join(" ").split(" ").filter(Boolean),out=[],L=/^[A-Za-z]+$/,wahn=ruWahn(ws,idx);let i=0;
  while(i<ws.length){
    if(i+1<ws.length&&L.test(ws[i])&&L.test(ws[i+1])){const [j,sj]=ruBest(ws[i]+ws[i+1],idx),[,sa]=ruBest(ws[i],idx),[,sb]=ruBest(ws[i+1],idx);
      if(j&&sj<0.1&&ruRkey(ws[i]+ws[i+1]).length>=4&&sj<(sa+sb)/2+0.1){out.push(j);i+=2;continue}}
    const l=ws[i].toLowerCase();let w=RU_FIX[l];
    if(!w){const a=wahn&&RU_WAHN.test(l)?"وہن":ruBest(ws[i],idx)[0],b=ruBest1(ws[i],idx)[0],asTyped=no&&no.has(l);w=asTyped?b:a;
      if(fix&&a!==b&&!fix.some(x=>x[0]===l))fix.push(asTyped?[l,b,a]:[l,a,b])}
    out.push(w||ws[i]);i++}
  return out.join(" ")}
/* Roman Urdu is told from English by its everyday words (only words that are not also common English) */
const RU_MARK=new Set("hai hain ka ki ke se mein mai ko aur nahi nahin wala wale wali kar karo karna kiya kya tha thi ho hon ek ye yeh woh wo apne apni apna jab jis jo liye par na bhi sab kisi hota hoti hum tum mujhe uska uski unka unki dena dene lena lene gaya gayi diya liya raha rahi baad pehle saath sath kyun kyunke agar toh phir lekin magar koi kuch bohat bahut zyada ziada".split(" "));
function ruIsRoman(t){if(/[\u0600-\u06FF]/.test(t))return false;const w=(t.toLowerCase().match(/[a-z]+/g)||[]);if(!w.length)return false;
  const m=w.filter(x=>RU_MARK.has(x)).length;return m>=2||(m>=1&&m/w.length>=0.2)}
