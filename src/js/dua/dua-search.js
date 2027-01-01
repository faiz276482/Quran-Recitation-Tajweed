/* THE SEARCH OF THE DUʿĀʾ PAGES, one for all its boxes: Duʿāʾ (#dQ), inside a section (#dSQ), the Tasbīḥ list (#tsbQ).
   Finds English, transliteration in any spelling (adhan = azan = adhān), Urdu, Roman Urdu and Arabic with or without vowel marks (owner, 2027-01-01).
   dFind(q) → {empty, item(k, title) → score (0 = no), sec(s) → score}. Runs on the phone; the text of the Quran duʿāʾ comes from /data/dua-quran.json (dqLoad).
   DS_SAME = words people type for the same thing: search words only, never shown, not Quran / hadith / duʿāʾ text. */
const dsKey=t=>String(t||"").replace(/\{[^:{}]*:([^{}]*)\}/g,"$1").toLowerCase().replace(/و\u0670/g,"ا").normalize("NFD")
  .replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f'’‘`ʿʾʼء]/g,"")
  .replace(/ٱ/g,"ا").replace(/[یىے]/g,"ي").replace(/ک/g,"ك").replace(/[ہھۃةە]/g,"ه").replace(/ں/g,"ن")
  .replace(/[a-z]+/g,w=>w.replace(/dh/g,"z").replace(/th/g,"s").replace(/gh/g,"g").replace(/ph/g,"f").replace(/q/g,"k").replace(/w/g,"v").replace(/ee/g,"i").replace(/oo/g,"u").replace(/(.)\1+/g,"$1").replace(/(..)ah$/,"$1a"))
  .split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const DS_STOP=new Set(dsKey("dua duas duaa duain duaen dua's supplication supplications the a an of for to in on at when and is i my ki ka ke kay ko se me mein main hone hona ho hai kare karen par aur wali wala wale karne karte krne waqt time دعا دعاء دعائیں کی کا کے کو سے میں پر اور وقت والی في من عند على"));
const DS_SAME=["adhan azan azaan azhan اذان الأذان نداء","masjid mosque masjed مسجد المسجد","wudu wuzu wudhu wazu vuzu ablution وضو الوضوء","ghusl gusal bath غسل",
 "toilet bathroom washroom lavatory bathrum بیت_الخلا الخلاء","prayer pray salah salat salaat namaz namaaz نماز صلاة الصلاة","after baad bad بعد","before pehle pahle qabl پہلے قبل",
 "sleep sleeping bed sona sone neend سونا سونے نیند نوم النوم","wake waking jagna jagne uthna uthne بیدار جاگنے استيقاظ الاستيقاظ","dream nightmare khwab khwaab خواب المنام","morning subah subh sabah صبح الصباح","evening shaam sham masa شام المساء","night raat رات الليل",
 "eat eating food meal khana khane khaana khaane کھانا کھانے طعام الطعام","drink drinking water pani peena peene پانی پینے شرب","fast fasting sawm siyam roza rozah roze روزہ صوم الصيام","iftar iftaar iftari break افطار افطاری الإفطار","ramadan ramazan ramzan ramadhan رمضان",
 "travel travelling traveling journey safar سفر السفر","leaving leave going niklna nikalna nikalne nikalte jana jaana jate نکلنا نکلنے نکلتے جانے الخروج","entering enter dakhil dakhla داخل دخول","returning return wapas wapsi lautna واپس واپسی الرجوع","home house ghar گھر البيت المنزل","clothes clothing dress garment kapda kapde kapra kapre libas کپڑے لباس ثوب الثوب","mirror aaina آئینہ",
 "sick sickness illness ill pain disease bimar bimari beemar beemari dard shifa بیمار بیماری درد شفا مرض المريض","ruqyah ruqya رقیہ الرقية","evil_eye nazar nazr نظر العين","magic sihr jadu jaadu جادو سحر","shaytan satan devil shaitan shaytaan شیطان الشيطان",
 "grief worry anxiety sadness distress sorrow gham pareshani pareshaani fikr غم پریشانی حزن الهم كرب","anger angry gussa gusse ghussa غصہ غضب الغضب","weakness weak helplessness kamzori kamzor کمزوری کمزور ضعف","fear afraid scared khauf dar ڈر خوف",
 "debt loan qarz qarza karz قرض دين الدين","provision rizq rizk rozi sustenance wealth money رزق روزی مال","knowledge ilm exam exams study imtihan علم امتحان","parents walidayn walidain waldain maa baap والدین الوالدين","children child offspring baby son aulad aulaad bacche bache اولاد بچے الذرية الأولاد","marriage married marry wedding nikah shadi shaadi نکاح شادی الزواج",
 "death dead dying funeral janazah janaza maut mayyat موت جنازہ میت الميت الجنازة","grave graveyard qabr qabar qabristan قبر قبرستان القبور","rain barish baarish بارش مطر المطر","thunder گرج الرعد","wind aandhi آندھی ہوا الريح","moon chand chaand hilal چاند هلال الهلال",
 "forgive forgiveness repent repentance istighfar tawbah tauba toba maghfirat maafi توبہ استغفار مغفرت معافی الاستغفار","hell fire jahannam dozakh جہنم دوزخ النار","paradise jannah jannat جنت الجنة","guidance hidayat hidayah ہدایت الهدى","salawat durood darood durud درود","guest host mehman مہمان الضيف",
 "market bazaar bazar shopping بازار السوق","sneeze sneezing cheenk chheenk چھینک العطاس","hajj haj umrah umra حج عمرہ العمرة","enemy enemies dushman دشمن العدو","istikhara istikhaarah istikharah استخارہ الاستخارة","qunut qunoot kunut قنوت","witr vitr وتر","tahajjud tahajud تہجد","rukhu ruku rukoo bowing رکوع","sujud sajda sajdah sijda prostration سجدہ سجود","tashahhud attahiyat at-tahiyyat tahiyyat تشہد التحيات","thank thanks gratitude shukr shukar شکر","protection protect refuge hifazat panah حفاظت پناہ"]
 .map(g=>g.split(" ").map(w=>dsKey(w.replace(/_/g," ")).join(" ")));
const DS={t:{},q:null,ru:null};
/* " word word " of each part, kept: h = title, b = everything else, l = the text of a whole long sūrah (as-Sajdah, az-Zumar …): it holds so many
   words that only words standing together in it count */
function dsItem(k){if(DS.t[k])return DS.t[k];const pad=x=>" "+dsKey(x).join(" ")+" ";let b,l=[];
  if(k.startsWith("q:")){const d=DQ[k.slice(2)]||{},A=[];let long=0;
    if(DS.q&&d.q)for(const [s,a,z] of d.q){const S=DS.q[s]||{};for(const n in S)if(!a||(+n>=a&&+n<=(z||a))){A.push(...S[n]);long++}}
    b=[d.t,d.note,d.ref];if(long>20)l=A;else b.push(...A)}
  else{const x=nzd()[k]||{};b=[x.ar,x.tr,NZ_EN[k]||x.en,x.ur,x.ref,DUA_NOTE[k]]}
  return DS.t[k]={h:pad(dTitle(k)),b:b.map(pad).join("|"),l:l.map(pad).join("|")}}
/* the Quran duʿāʾ are long āyāt in 41 sūrah files: their text alone is one small file, made by scripts/make_dua_quran.py */
function dqLoad(){if(DS.q)return Promise.resolve(false);
  return DS.p||(DS.p=fetch(`data/dua-quran.json?v=${DATAV}`,{quiet:1}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{DS.q=j;DS.ru=null;for(const k in DS.t)if(k.startsWith("q:"))delete DS.t[k];return true}).catch(()=>{DS.p=null;return false}))}
/* Roman Urdu: the smart search's own rules (ru…), on the Urdu words that stand in the duʿāʾ */
function dsRu(){if(DS.ru)return DS.ru;const n=new Map(),add=t=>{for(const w of String(t||"").match(/[\u0621-\u06d3]+/g)||[])n.set(w,(n.get(w)||0)+1)};
  const N=nzd();for(const k in N)add(N[k].ur);if(DS.q)for(const s in DS.q)for(const a in DS.q[s])add(DS.q[s][a][2]);
  return DS.ru=ruIndex([...n].map(x=>x.join("\t")).join("\n"))}
const dsAr=w=>/[\u0600-\u06ff]/.test(w),dsBare=w=>w.replace(/ا/g,"");
/* does the text hold the word? A Latin word at the start of a word; Arabic script also inside one (ال, و and ب are written on the word) */
const dsHas=(t,w)=>t.includes(" "+w)||(w.length>2&&dsAr(w)&&t.includes(w));
function dFind(q){const raw=dsKey(q);let W=raw.filter(w=>!DS_STOP.has(w));if(!W.length)W=raw;
  /* "neend se uthne" is about waking, not sleeping */
  const same=(g,w)=>DS_SAME.find(x=>x[0]===dsKey(g)[0]).includes(w);if(W.some(w=>same("wake",w))&&W.some(w=>!same("sleep",w)))W=W.filter(w=>!same("sleep",w));
  const all=W.join(""),whole=raw.join("");
  const keys=[...new Set(DSEC.flatMap(s=>s.items||[]))],any=f=>keys.some(k=>{const x=dsItem(k);return f(x.h)||f(x.b)})||DSEC.some(s=>f(dsSec(s)));
  const typed=new Map(String(q).toLowerCase().split(/\s+/).map(w=>[dsKey(w).join(" "),w]));
  const Q=W.map(w=>{const same=DS_SAME.filter(g=>g.includes(w)).flat().filter(x=>x!==w),f=[w];
    if(w.length>5&&!dsAr(w)){const b=w.replace(/(ing|ed|es|s)$/,"");if(b!==w&&b.length>3)f.push(b)}
    let has=t=>f.some(x=>dsHas(t,x));
    /* nothing has it as typed: Roman Urdu, Arabic without its alifs (the Quran writes many of them small), then any part of a word */
    if(!same.length&&!any(has)){const [u0,us]=dsAr(w)||!/[aeiouy]/.test(w)?[null,9]:ruBest(typed.get(w)||w,dsRu()),u=us<.6&&u0,uk=u&&dsKey(u).join(" "),b=dsBare(w),h1=t=>t.includes(" "+uk+" "),h2=t=>dsBare(t).includes(b),h3=t=>t.includes(w);
      if(uk&&any(h1))has=h1;else if(dsAr(w)&&b.length>2&&any(h2))has=h2;else if(w.length>3)has=h3}
    return {has,full:t=>t.includes(" "+w+" "),same:t=>same.some(x=>t.includes(" "+x+(x.length<4||dsAr(x)?" ":"")))}});
  const join=t=>{const c=t.replace(/ /g,"");return (all.length>4&&c.includes(all))||(whole.length>4&&c.includes(whole))};
  const sec=s=>{const t=dsSec(s);let n=0;for(const w of Q){const p=w.has(t)?5:w.same(t)?4:0;if(!p)return join(t)?5:0;n+=p}return n/Q.length};
  return {empty:!W.length,words:W.length,sec,item(k,title,s,part){if(!W.length)return 1;const x=dsItem(k),h=x.h+(title?" "+dsKey(title).join(" ")+" ":""),st=s?dsSec(s):"";let n=0,head=0,got=0;
    for(const w of Q){const p=w.full(h)?6.5:w.has(h)?6:w.same(h)?5:st&&(w.has(st)||w.same(st))?3:w.full(x.b)?2.2:w.has(x.b)?2:w.same(x.b)?1:0;if(!p){if(part)continue;n=-1;break}got++;n+=p;if(p>4)head++}
    const j=join(h)?6:join(x.b)?2:join(x.l)?1:0;if(part)return got/Q.length>=.5?n:0;return n<0?j:Math.max(n/Q.length+(head===Q.length?1:0),j)}}}
function dsSec(s){return s._k||(s._k=" "+dsKey(s.t).join(" ")+" ")}
/* Duʿāʾ → search: the sections whose name fits, then the duʿāʾ, best first */
function dSearchHTML(q){const F=dFind(q);if(F.empty)return "";const best=new Map();
  for(const s of DSEC)for(const k of s.items||[]){const n=F.item(k,s.tt&&s.tt[k],s)-(s.tab==9?.5:0);if(n>0&&!(best.has(k)&&best.get(k)[0]>=n))best.set(k,[n,k,s])}
  /* no duʿāʾ has every word ("neend se uthne ki dua"): those with the most of them, the best ten */
  let few=false;if(!best.size&&F.words>1){few=true;for(const s of DSEC)if(s.tab!=9)for(const k of s.items||[]){const n=F.item(k,s.tt&&s.tt[k],s,true);if(n>0&&!(best.has(k)&&best.get(k)[0]>=n))best.set(k,[n,k,s])}}
  const S=DSEC.filter(s=>!s.soon&&F.sec(s)>0).sort((a,b)=>(a.tab==9)-(b.tab==9)),len=x=>dTitle(x[1]).length,H=[...best.values()].sort((a,b)=>b[0]-a[0]||len(a)-len(b)).slice(0,few?10:undefined);
  if(!S.length&&!H.length)return `<p class="small" role="status">No duʿāʾ found. Try fewer words, or another spelling.</p>`;
  const row=(h,e,t,s)=>`<li><a href="${h}"><span class="dn">${emH(e)}</span><span><b>${escH(t)}</b><small>${escH(s)}</small></span></a></li>`;
  return `${few&&!S.length?`<p class="small" role="status">No duʿāʾ has all these words. The closest:</p>`:""}<ol class="dlist">${S.map(s=>row("#dua-s-"+s.id,s.em,s.t,s.tab==9?"Guide":"Whole section · "+(s.items||[]).length+" duʿāʾ")).join("")}${H.map(([,k,s])=>row(s.tab==9?"#dua-"+k:`#dua-s-${s.id}/${encodeURIComponent(k)}`,s.em,(s.tt&&s.tt[k])||dTitle(k),s.t)).join("")}</ol>`}
/* inside a section: hides what does not fit */
function dSecFilter(s,ol,q){const F=q.trim()?dFind(q):null;s.items.forEach((k,i)=>ol.children[i].classList.toggle("hide",!!F&&!F.item(k,s.tt&&s.tt[k])))}
