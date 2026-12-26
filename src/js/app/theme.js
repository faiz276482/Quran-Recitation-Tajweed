
/* Light or dark for the whole app (owner, 2026-12-26). Saved as "theme" = "light" / "dark"; nothing saved = the phone decides.
   Every colour in css is light-dark(…), so the one color-scheme on <html> changes all of them. Runs in <head>, before anything is drawn.
   The switch is in the ⚙ of the Home screen: thSwitch() + thBind(sheet). */
const TH_DARK=matchMedia("(prefers-color-scheme: dark)"),TH_BAR=[...document.querySelectorAll("meta[name=theme-color]")].map(m=>[m,m.content]);
function thSaved(){try{const t=JSON.parse(localStorage.getItem("theme"));return t==="light"||t==="dark"?t:""}catch(e){return ""}}
function thIsDark(){const t=thSaved();return t?t==="dark":TH_DARK.matches}
function thApply(){const t=thSaved();document.documentElement.style.colorScheme=t;TH_BAR.forEach(([m,c])=>m.content=t?TH_BAR[t==="dark"?TH_BAR.length-1:0][1]:c)}
thApply();
/* day: sun and white clouds on a blue-green sky; night: moon, stars and dim clouds */
function thSwitch(){const cloud=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M6 20a6 6 0 0 1 0-12 9 9 0 0 1 17-3 7.500 7.500 0 0 1 9 7.500A3.800 3.800 0 0 1 32 20Z"/>`,
    star=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0-4 1-1 4 0 1 1 0 4-1 1-4 0-1-1Z"/>`;
  return `<div class="thbox"><label class="thsw"><input type="checkbox" id="thIn" role="switch" aria-label="Dark mode"${thIsDark()?" checked":""}><svg viewBox="0 0 168 68" aria-hidden="true"><defs>
   <linearGradient id="thD" x2="0" y2="1"><stop stop-color="#2f9fb8"/><stop offset="1" stop-color="#8fdcc6"/></linearGradient><linearGradient id="thN" x2="0" y2="1"><stop stop-color="#0a1130"/><stop offset="1" stop-color="#2b3a72"/></linearGradient>
   <clipPath id="thC"><rect width="168" height="68" rx="34"/></clipPath><mask id="thM"><circle cx="34" cy="34" r="23" fill="#fff"/><circle cx="45" cy="26" r="19" fill="#000"/></mask></defs>
   <g clip-path="url(#thC)"><rect width="168" height="68" fill="url(#thD)"/><rect class="thn" width="168" height="68" fill="url(#thN)"/>
   <g class="thn" fill="#fff6d6">${star(24,18,1.3)}${star(48,38,.8)}${star(66,15,1)}${star(84,30,.6)}${star(94,12,.8)}${star(18,42,.6)}${star(104,42,.7)}</g>
   <g class="thc" fill="#fff"><g opacity=".65">${cloud(74,8,.8)}</g>${cloud(112,20,1)}${cloud(76,40,1.150)}${cloud(116,48,1.200)}</g>
   <g class="thk"><g class="ths"><circle cx="34" cy="34" r="31" fill="#fff" opacity=".18"/><circle cx="34" cy="34" r="27" fill="#fff" opacity=".22"/><circle cx="34" cy="34" r="22" fill="#ffd34d"/></g><g class="thn"><circle cx="34" cy="34" r="30" fill="#fff" opacity=".07"/><rect width="68" height="68" fill="#f6edcf" mask="url(#thM)"/></g></g></g></svg></label><b id="thT" aria-live="polite"></b><button type="button" id="thAuto">Same as the phone</button></div>`}
function thBind(root){const say=()=>{const d=thIsDark(),own=!!thSaved();root.querySelector("#thIn").checked=d;root.querySelector("#thT").textContent=(d?"Dark mode":"Light mode")+(own?"":" · same as the phone");root.querySelector("#thAuto").hidden=!own};
  const put=v=>{try{v?localStorage.setItem("theme",JSON.stringify(v)):localStorage.removeItem("theme")}catch(e){}thApply();say()};
  root.querySelector("#thIn").addEventListener("change",e=>put(e.target.checked?"dark":"light"));root.querySelector("#thAuto").addEventListener("click",()=>put(""));say()}
