/* Focus while a duʿāʾ plays: ring the card, dim the rest, keep it in view, and show a stop bar (like the Quran and hadith pages) */
const DF={k:null,t:0};
/* the “🔊 now playing … ⏹ Stop” bar at the bottom; pf = shown by pFocus (it removes only its own) */
function nowBar(html,stop,pf){let b=$("dFocusBar");if(!b){b=document.createElement("div");b.id="dFocusBar";b.className="dfbar";document.body.append(b)}
  if(pf)b.dataset.pf=1;b.innerHTML=`<span class="dfl">🔊 ${html}</span><button id="dfStop">⏹ Stop</button>`;$("dfStop").onclick=stop}
function dPlaying(){return !!(TTS.btn||DQP.btn||($("dPlayAll")&&$("dPlayAll").dataset.on))}
/* the page the list stands on: duʿāʾ, or Namaz → After */
const dView=()=>{const o=document.querySelector(".dsec");return o&&o.closest('[id$="View"]')||$("duaView")};
function dFocus(k){const v=dView();v.querySelectorAll(".dsec li.now").forEach(x=>x.classList.remove("now"));const ol=v.querySelector(".dsec");
  if(!k){if(ol)ol.classList.remove("focusing");clearInterval(DF.t);DF.k=null;const b=$("dFocusBar");if(b)b.remove();return}
  const li=document.getElementById("dli-"+k);if(!li||!ol)return;DF.k=k;li.classList.add("now");ol.classList.add("focusing");
  const items=[...ol.children],i=items.indexOf(li);li.scrollIntoView({behavior:"smooth",block:"center"});
  nowBar(`<b>${i+1}/${items.length}</b> · ${escH(li.querySelector("summary b").textContent)}`,()=>{const p=$("dPlayAll");if(p&&p.dataset.on)p.click();else{ttsStop();dQuranStop()}dFocus(null)});
  clearInterval(DF.t);DF.t=setInterval(()=>{if(!dPlaying()||dView().classList.contains("hide"))dFocus(null)},500)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-hsay],[data-dqplay]"),d=b&&b.closest(".dsec details[data-dk]");if(d)setTimeout(()=>{if(dPlaying())dFocus(d.dataset.dk);else dFocus(null)},60)});

/* Focus for every other card that plays (duʿāʾ in Namaz pages, guides, search and Saved; hadith cards; Quran duʿāʾ): ring it, dim the other cards, keep it in view, show the stop bar */
const PF={el:null,t:0};
function pfTitle(c){const d=c.closest("details"),t=(e)=>e&&e.textContent.trim(),en=t(c.querySelector(".nzen"));return t(d&&d.querySelector(":scope>summary b"))||t(c.querySelector(".hdref"))||(c.matches("[data-dq]")&&t(c.querySelector(":scope>p>b")))||(en?(en.length>60?en.slice(0,58)+"…":en):"")||"Playing"}
function pFocus(card){document.querySelectorAll(".pnow").forEach(x=>x.classList.remove("pnow"));document.querySelectorAll(".pfocusing").forEach(x=>x.classList.remove("pfocusing"));
  clearInterval(PF.t);
  if(!card){PF.el=null;const b=$("dFocusBar");if(b&&b.dataset.pf)b.remove();return}
  PF.el=card;card.classList.add("pnow");const v=card.closest('[id$="View"]');if(v)v.classList.add("pfocusing");
  card.scrollIntoView({behavior:"smooth",block:"center"});
  nowBar(escH(pfTitle(card).trim()),()=>{ttsStop();dQuranStop();pFocus(null)},1);
  PF.t=setInterval(()=>{if(!(TTS.btn||DQP.btn)||!card.isConnected||(v&&v.classList.contains("hide")))pFocus(null)},500)}
/* follow whatever is playing — however it was started (tap, voice chooser, play-all) */
let PF_LAST=null;
setInterval(()=>{const btn=TTS.btn||DQP.btn||null;if(btn===PF_LAST)return;PF_LAST=btn;
  if(!btn||!btn.isConnected||btn.closest(".dsec details[data-dk]"))return; /* the numbered duʿāʾ lists have their own focus with "n/total" */
  const card=btn.closest("article.hd")||btn.closest(".nzdk")||btn.closest("details,li,article");if(card&&card!==PF.el)pFocus(card)},250);
addEventListener("hashchange",()=>pFocus(null));
/* a hadith or āyah opened from a duʿāʾ card: remember the card, and offer “← Back to duʿāʾ” there */
const DRET={h:null,n:0};
$("duaView").addEventListener("click",e=>{const a=e.target.closest('a[href^="#hadith-"],a[href^="#surah-"]');if(!a)return;const d=a.closest("details[data-dk]"),m=location.hash.match(/^#dua-s-([a-z]+)/);
  if(d&&m){const r="#dua-s-"+m[1]+"/"+encodeURIComponent(d.dataset.dk);history.replaceState(null,"",r);DRET.h=r;DRET.n=0}},true);
addEventListener("hashchange",()=>{const h=location.hash;if(!DRET.h)return;
  if(h.startsWith("#hadith")||h.startsWith("#surah-")){DRET.n++;let b=$("dRetBtn");if(!b){b=document.createElement("button");b.id="dRetBtn";b.className="dret";b.textContent="← Back to duʿāʾ";document.body.append(b);
      b.onclick=()=>{const n=DRET.n;DRET.h=null;b.remove();history.go(-n)}}}
  else{DRET.h=null;const b=$("dRetBtn");if(b)b.remove()}});
/* Quran items: play the selected qari, āyah by āyah */
const DQP={tok:0,a:null};
function dQuranPlay(btn,done){const id=btn.dataset.dqplay,q=DQ[id];if(!done)dAllEnd();if(DQP.btn===btn){dQuranStop();return}dQuranStop();ttsStop();
  const list=[];for(const [s,a,b] of q.q){const n=a||1,m=b||(a?a:SURAHS[s-1][4]);for(let i=n;i<=m;i++)list.push([s,i])}
  const reps=q.n||1,seq=[];for(let r=0;r<reps;r++)for(const x of list)seq.push(x);
  const tok=++DQP.tok;DQP.btn=btn;btn.dataset.lbl=btn.textContent;btn.textContent="⏹ Stop";btn.classList.add("on");const a=DQP.a||(DQP.a=new Audio(),busyMedia(DQP.a,"Loading the qari’s recitation…",()=>[DQP.btn]),DQP.a);let i=0;
  const next=()=>{if(tok!==DQP.tok)return;if(i>=seq.length){dQuranStop();done&&done();return}const [s,ay]=seq[i++];
    const at=(i-1)%list.length;
    playClip(a,cpUrls(s,ay),{load:audOther,done:()=>{rdClear();if(slpFpx()){dQuranStop();slpFpxStop();return}next()},fail:e=>{dQuranStop();audNote(audFail(e));done&&done()},
      started:u=>{if(tok!==DQP.tok)return;const c=btn.closest(".nzdk"),els=c?dqAyEls(c):[];if(els.length===list.length)rdFollowMedia(a,els[at],true,0.25,0.35,u);
        fpOwn({m:a,stop:dQuranStop,lbl:()=>{const b=document.querySelector("#dFocusBar .dfl"),t=b?b.textContent.replace(/^🔊\s*/,"").trim():c?pfTitle(c).trim():"";return (t?t+" · ":"")+SURAHS[s-1][1]+" "+ay}})}})};next()}
/* the āyāt on a Quran card, in order: one paragraph each, or the pieces of a whole sūrah written as one paragraph */
const dqAyEls=c=>c.querySelectorAll(".nzay").length?c.querySelectorAll(".nzay"):c.querySelectorAll(".nzar");
function dQuranStop(){DQP.tok++;rdClear();fpFree(DQP.a);if(DQP.a){DQP.a.onended=DQP.a.onerror=null;DQP.a.pause()}if(DQP.btn){DQP.btn.textContent=DQP.btn.dataset.lbl;DQP.btn.classList.remove("on")}DQP.btn=null}
/* Play all: open each item in turn and play its Arabic (recording, natural voice or qari) */
/* ONE SOUND AT A TIME (review, 2026-12-28): what the user starts by hand (🔊, ▶ on another card, Practise) ends Play all and the Quran duʿāʾ first;
   only Play all's own calls (hSay's o.all, dQuranPlay's done) don't end it */
function dAllEnd(){DPA.tok++;const b=$("dPlayAll");if(b&&b.dataset.on){b.dataset.on="";b.textContent="▶ Play all";setTimeout(kaCheck,0)}}
function dByHand(){dAllEnd();dQuranStop()}
function dPlayAll(s){const btn=$("dPlayAll");if(btn.dataset.on){dByHand();ttsStop();return}
  btn.dataset.on="1";btn.textContent="⏹ Stop";const tok=++DPA.tok;let i=Math.max(0,s.items.indexOf(decodeURIComponent((location.hash.split("/")[1]||""))));
  if(vwCards("du-view")&&!document.querySelector(".dsec.rail")){dAllEnd();DPA.go=s.id;dSecGo(s.id,s.items[0]);return}   /* playing happens on the cards */
  const i0=i,step=()=>{if(tok!==DPA.tok)return;if(i>i0&&SLP.at>0&&Date.now()>=SLP.at){slpFpxStop();return}   /* the 🌙 time was up between two of them */
    if(i>=s.items.length){btn.dataset.on="";btn.textContent="▶ Play all";setTimeout(kaCheck,0);return}const k=s.items[i++],d=document.querySelector(`details[data-dk="${k}"]`);if(!d){step();return}
    d.open=true;const b=d.querySelector(".dbody");if(!b.innerHTML){b.innerHTML=dCard(k,s.id);refLinks(b)}dFocus(k);
    if(k.startsWith("q:")){dQuranPlay(b.querySelector("[data-dqplay]"),()=>setTimeout(step,600));return}
    const pb=b.querySelector('[data-hsay="ar"]');if(!pb){step();return}hSay(pb,{all:true});
    const wait=setInterval(()=>{if(tok!==DPA.tok){clearInterval(wait);return}if(TTS.btn!==pb&&!(TTS.wait===pb&&pb.isConnected)){clearInterval(wait);setTimeout(step,700)}},400)};step()}
const DPA={tok:0};
