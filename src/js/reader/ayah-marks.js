const STARTS=(()=>{const a=[0];for(let k=0;k<114;k++)a.push(a[k]+SURAHS[k][4]);return a})();
const gid=(s,a)=>STARTS[s-1]+a;
const juzOf=g=>QM.juz.filter(x=>x<=g).length;
const WAQF={"ۘ":["Lāzim","you must stop here"],"ۗ":["Qilā","stopping is better"],"ۖ":["Ṣilā","continuing is better"],"ۚ":["Jāʾiz","you may stop or continue"],"ۛ":["Muʿānaqah","stop at one of the two marks, not both"],"ۙ":["Lā","do not stop here"],"ۜ":["Sakt","pause briefly without taking a breath"]};
function ayahMarks(s,a,text){
  const g=gid(s,a),ri=QM.rub.indexOf(g),j=juzOf(g),nextJ=QM.juz[j]||6237;
  const top=[];if(QM.juz.includes(g))top.push(`Juz ${j} begins`);
  if(ri>=0){const h=Math.ceil((ri+1)/4),q=ri%4;top.push(q===0?`۞ Ḥizb ${h} begins`:`۞ Ḥizb ${h}, ${["","¼","½","¾"][q]}`)}
  const end=[];if(g===nextJ-1)end.push(g===6236?"End of Juz 30 — and of the Quran":`End of Juz ${j}`);
  const notes=[];const seen=new Set();
  /* a small sīn is a pause only between two words (ZWNJ before it); above a ṣād it is about that letter */
  if(/ص\u06DC/.test(text))notes.push(`<b>Small sīn <span class="arw">${"\u25CC\u06DC"}</span> above a ṣād</b>: this word is known with ṣād and with sīn. Ask your teacher how to read it.`);
  for(const ch of text.replace(/ص\u06DC/g,"ص"))if(WAQF[ch]&&!seen.has(ch)){seen.add(ch);notes.push(`<b>Pause mark <span class="arw">${ch}</span> (${WAQF[ch][0]})</b>: ${WAQF[ch][1]}.`)}
  if(QM.sajda.includes(g))notes.unshift(`<b>Sajdah <span class="arw">۩</span></b>: it is sunnah to prostrate after reciting this āyah.`);
  if(ri>=0)notes.push(`<b><span class="arw">۞</span> Rubʿ al-ḥizb</b>: marks the start of a quarter-ḥizb (a common place to begin a reading).`);
  const ruku=QM.rukuEnd.includes(g);
  return {top,end,notes,ruku,sajda:QM.sajda.includes(g),rub:ri>=0,juz:j};
}
function surahJuz(n){const a=juzOf(gid(n,1)),b=juzOf(gid(n,SURAHS[n-1][4]));return a===b?`Juz ${a}`:`Juz ${a}–${b}`}
