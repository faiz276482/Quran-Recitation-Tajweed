/* reading highlight: marks the text being read (Quran, its translation, hadith, hadith translation) without touching the text itself —
   it uses the browser's CSS Custom Highlight API, which paints over ranges of the existing text */
const RD={raf:0,ok:typeof CSS!=="undefined"&&!!CSS.highlights&&typeof Highlight!=="undefined"};
const RD_AR=/[ء-يٱ-ۓ]/;
function rdTokens(el,ar){const tx=el.textContent,out=[],re=/\S+/g;let m;
  while((m=re.exec(tx))){const w=m[0];if(ar&&(!RD_AR.test(w)||/[﴿﴾]/.test(w)||w==="ع"))continue;out.push({s:m.index,e:m.index+w.length,w})}return out}
function rdW(t,ar){return Math.max(1,ar?t.w.replace(/[^ء-يٱ-ۓ]/g,"").length+1.5*(t.w.match(/[\u0653\u0670]/g)||[]).length+0.5*(t.w.match(/\u0651/g)||[]).length:t.w.replace(/[^\p{L}\p{N}]/gu,"").length)}
function rdRange(el,s,e){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let p=0,n,started=false;const r=document.createRange();
  while((n=w.nextNode())){const L=n.nodeValue.length;if(!started&&s<p+L){r.setStart(n,s-p);started=true}if(started&&e<=p+L){r.setEnd(n,e-p);return r}p+=L}return null}
/* on the practise page the word being read is drawn in its own way (rdp: green and underlined, no block that runs into the next line) */
function rdSet(name,el,s,e){if(name==="rdw"&&RD.ok){const p=!!(el&&el.id==="ptText");CSS.highlights.delete(p?"rdw":"rdp");if(p)name="rdp"}const r=el&&e>s?rdRange(el,s,e):null;if(name==="rdw"||name==="rdp"){const k=r?s+":"+e:"";if(k!==RD.mw||el!==RD.mwe){RD.mw=k;RD.mwe=el;try{musWord(r)}catch(_){}if(r)rdSee(r.getBoundingClientRect(),r.startContainer.parentElement)}}if(!RD.ok)return;if(r)CSS.highlights.set(name,new Highlight(r));else CSS.highlights.delete(name)}
/* in the Muṣḥaf the moving word is ALSO drawn as a box behind the text: the page-turn library's 3-D page layers can stop some phones painting ::highlight */
function musWord(r){document.querySelectorAll(".musw").forEach(x=>x.remove());if(!r||view!=="mus")return;const pgEl=r.startContainer.parentElement&&r.startContainer.parentElement.closest(".muspage");if(!pgEl)return;
  const pr=pgEl.getBoundingClientRect(),sc=pr.width/(pgEl.offsetWidth||pr.width)||1;
  const q=r.getBoundingClientRect();if(!q.width)return;const d=document.createElement("div");d.className="musw";d.style.cssText=`left:${(q.left-pr.left)/sc-3}px;top:${(q.top-pr.top)/sc}px;width:${q.width/sc+6}px;height:${q.height/sc}px`;pgEl.append(d)}
/* the soft tint behind the whole āyah is a CSS background on the element, not a ::highlight: a highlight over the whole tajweed-coloured text made Chrome re-shape the word at each colour span and drop letters (wa-liyyan drew as wa-li-bban) */
function rdBox(el){document.querySelectorAll(".rdcOn").forEach(x=>x.classList.remove("rdcOn"));if(el){el.classList.add("rdcOn");rdSee(el.getBoundingClientRect(),el)}}
function rdClear(){RD.mw="";try{musWord(null)}catch(_){}cancelAnimationFrame(RD.raf);RD.raf=0;RD.gen=(RD.gen||0)+1;rdBox(null);if(RD.ok){CSS.highlights.delete("rdw");CSS.highlights.delete("rdp");CSS.highlights.delete("rdc")}}
/* WHAT IS BEING READ STAYS IN SIGHT (owner, 2026-12-27), between the top and the player: called with the place of the word, the text or the line. Not for 4 s after the user's own finger moved the page */
const rdBot=()=>{const f=$("floatP");return f.classList.contains("hide")?innerHeight-90:f.getBoundingClientRect().top-12};
function rdSee(r,n){if($("floatP").classList.contains("hide")||!r||!(r.bottom>r.top)||Date.now()-(RD.tch||0)<4000)return;
  /* n = what is read: a duʿāʾ or hadith card, or the practise page, scrolls inside itself (owner, 2026-12-28), never sideways */
  const S=rdBox.sc(n),b=S&&S.getBoundingClientRect(),hd=S&&[...S.querySelectorAll(".lkhd")].find(x=>getComputedStyle(x).position==="sticky"),   /* a header that stays at the top of the box covers its top */
    t=S?Math.max(b.top+8,hd?hd.getBoundingClientRect().bottom+8:0,0):64,h=(S?Math.min(b.bottom-8,rdBot()):rdBot())-t,H=r.bottom-r.top;if(h<40)return;
  if(r.top>=t&&r.bottom<=t+h||H>h&&r.top<=t&&r.bottom>=t+h)return;(S||window).scrollBy({top:r.top-t-Math.max(0,h-H)*.2,behavior:"smooth"})}
/* the nearest box that scrolls up and down around n (none = the page) */
rdBox.sc=n=>{for(let e=n&&(n.nodeType===1?n:n.parentElement);e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){const o=getComputedStyle(e).overflowY;if((o==="auto"||o==="scroll")&&e.scrollHeight>e.clientHeight+2)return e}return null};
["touchmove","wheel"].forEach(ev=>addEventListener(ev,()=>{RD.tch=Date.now()},{passive:true}));
/* a voice whose words are not the ones shown (nothing moves word by word): follow a long text by time */
function rdSeeTime(m){const el=!RD.mw&&document.querySelector(".rdcOn"),d=m.duration;if(!el||!(d>0)||!isFinite(d))return;const r=el.getBoundingClientRect(),y=r.top+r.height*m.currentTime/d;rdSee({top:Math.max(r.top,y-30),bottom:Math.min(r.bottom,y+40)},el)}
/* pick the word at fraction x (0..1) of a token list, weighting by word length */
function rdAt(toks,ar,x){const W=toks.map(t=>rdW(t,ar)),tot=W.reduce((a,b)=>a+b,0);let acc=0,k=0;const v=Math.min(0.9999,Math.max(0,x))*tot;
  for(;k<W.length-1;k++){acc+=W[k];if(acc>v)break}return toks[k]}
/* follow an <audio> element over a block of text (whole-āyah qari audio, translation audio): timing is estimated from word lengths */
/* loudness of a recording every 10 ms (kept per URL; the audio itself is dropped) — used to time the highlight to THIS reciter */
const RD_ENV=new Map();
function rdEnv(url){if(RD_ENV.has(url))return RD_ENV.get(url);
  const p=(async()=>{const r=await fetch(await audReady(url)||url);if(!r.ok)throw 0;const buf=await ac().decodeAudioData(await r.arrayBuffer());
    const x=buf.getChannelData(0),F=Math.max(1,Math.round(buf.sampleRate*0.01)),e=rmsOf(x,F);
    return {e,dt:F/buf.sampleRate}})();
  RD_ENV.set(url,p);p.catch(()=>RD_ENV.delete(url));return p}
/* word edges: skip the silence at both ends, share the voiced part by word length (long vowels count more),
   then move each edge to the quietest moment close to it — so slow and fast reciters both line up */
function rdBounds(env,W){const e0=env.e,n=e0.length,dt=env.dt;if(n<10)return null;
  const e=new Float32Array(n);for(let i=0;i<n;i++){let s=0,c=0;for(let j=Math.max(0,i-2);j<=Math.min(n-1,i+2);j++){s+=e0[j];c++}e[i]=s/c}
  let mx=0;for(let i=0;i<n;i++)if(e[i]>mx)mx=e[i];if(mx<1e-4)return null;
  const thr=mx*0.06;let a=0,b=n-1;while(a<n&&e[a]<thr)a++;while(b>a&&e[b]<thr)b--;if(b-a<5)return null;
  const N=W.length,tot=W.reduce((x,y)=>x+y,0),R=Math.max(3,Math.round(0.3*(b-a)/N)),out=[a*dt];let acc=0,prev=a;
  for(let k=1;k<N;k++){acc+=W[k-1];const p=Math.round(a+acc/tot*(b-a));let best=Math.max(p,prev+1),bv=Infinity;
    for(let i=Math.max(prev+1,p-R);i<=Math.min(b-1,p+R);i++){const v=e[i]/mx+0.5*Math.abs(i-p)/R;if(v<bv){bv=v;best=i}}
    prev=best;out.push(best*dt)}
  out.push((b+1)*dt);return out}
/* follow an <audio> element over a block of text (whole-āyah qari audio, translation audio). With `url` (the recording's address) the
   timing is read from the recording; without it, or until it has loaded, it is estimated from word lengths */
function rdFollowMedia(media,el,ar,lead,tail,url){rdClear();if(!el||!RD.ok)return;const toks=rdTokens(el,ar);if(!toks.length)return;
  rdBox(el);
  const gen=RD.gen;let bd=null;
  if(url&&toks.length>1)rdEnv(url).then(env=>{if(gen===RD.gen)bd=rdBounds(env,toks.map(t=>rdW(t,ar)))}).catch(()=>{});
  const f=()=>{if(media.ended){rdClear();return}const d=media.duration;
    if(bd&&media.currentTime>0){const c=media.currentTime;let k=0;while(k<toks.length-1&&c>=bd[k+1])k++;rdSet("rdw",el,toks[k].s,toks[k].e)}
    else if(isFinite(d)&&d>0&&media.currentTime>0){const t=rdAt(toks,ar,(media.currentTime-lead)/Math.max(0.5,d-lead-tail));rdSet("rdw",el,t.s,t.e)}
    RD.raf=requestAnimationFrame(f)};RD.raf=requestAnimationFrame(f)}
