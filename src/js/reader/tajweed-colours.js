/* fill rules the tajweed dataset leaves uncoloured, so the Arabic matches the transliteration */
function enrichSegs(sg){
  const ch=[];sg.forEach(([t,c])=>{for(const x of t)ch.push([x,c])});
  const MARK=/[ً-ٰٟۖ-ۤۧ-ࣰۭ-ࣳ]/;
  const cl=[];ch.forEach((x,k)=>{if(cl.length&&MARK.test(x[0])&&cl[cl.length-1].b!==" ")cl[cl.length-1].i.push(k);else cl.push({b:x[0],i:[k]})});
  cl.forEach(c=>{c.m=c.i.slice(1).map(k=>ch[k][0]).join("");c.free=!ch[c.i[0]][1];
    const m=c.m;c.v=/[ًࣰَٰ]/.test(m)?"a":/[ٌࣱُ]/.test(m)?"u":/[ٍࣲِ]/.test(m)?"i":/[ْۡ]/.test(m)?"s":"";
    c.tan=/[ًٌٍ]/.test(m);c.sp=/\s/.test(c.b)});
  const prevL=j=>{for(let k=j-1;k>=0;k--)if(!cl[k].sp)return cl[k];return null};
  const nextL=(j,skipA)=>{for(let k=j+1;k<cl.length;k++){const c=cl[k];if(c.sp)continue;if(skipA&&/[اى]/.test(c.b)&&!c.v)continue;return c}return null};
  const set=(c,v)=>c.i.forEach(k=>{if(!ch[k][1])ch[k][1]=v});
  const lastL=(()=>{for(let k=cl.length-1;k>=0;k--)if(!cl[k].sp&&/[ء-يٱ-ۓ]/.test(cl[k].b))return k;return -1})();
  const bare=c=>!c.v&&!/[ّ۟۠]/.test(c.m);
  cl.forEach((c,j)=>{
    if(!c.free||c.sp)return;
    const p=prevL(j),long=/ٓ/.test(c.m)&&j!==lastL?"M":"m",bareS=c=>(!c.v||c.v==="s")&&!/[ّ۟۠]/.test(c.m);
    // natural madd
    if(c.b==="ا"&&bare(c)&&p&&/َ/.test(p.m)&&!p.tan)return set(c,long);
    if(c.b==="و"&&bareS(c)&&p&&/ُ/.test(p.m)&&!p.tan)return set(c,long);
    if(/[يىی]/.test(c.b)&&bareS(c)&&p&&/ِ/.test(p.m)&&!p.tan)return set(c,long);
    if(/[ۥۦ]/.test(c.b)||(/[ىی]/.test(c.b)&&/ٰ/.test(c.m)))return set(c,long);
    if(/[ىی]/.test(c.b)&&bareS(c)&&p&&/ٰ/.test(p.m))return set(c,"m");
    if(c.b==="ا"&&bare(c)&&p&&/ً/.test(p.m)){const n=nextL(j);if(!n||/[ۖ-ۜ]/.test(n.b))return set(c,"m");return}
    // heavy letters
    if(/[خصضغطقظ]/.test(c.b))return set(c,"h");
    if(c.b==="ر"){let v=c.v==="a"&&!/[ًࣰَ]/.test(c.m)?"":c.v;
      if(v==="a"||v==="u")return set(c,"h");if(v==="i")return;
      for(let k=j-1;k>=0;k--){const q=cl[k];if(q.sp)continue;if(q.v==="a"||q.v==="u")return set(c,"h");if(q.v==="i")return}return set(c,"h")}
    // lām of the name of Allah
    if(c.b==="ل"&&/ّ/.test(c.m)&&p&&p.b==="ل"){const n=nextL(j);if(n&&n.b==="ه"){
      let v=p.v||"";if(!v)for(let k=cl.indexOf(p)-1;k>=0;k--){const q=cl[k];if(q.sp||/[ٱا]/.test(q.b)&&!q.v)continue;v=q.v;break}
      if(v!=="i"){set(c,"h");if(p.free)set(p,"h")}return}}
    // iẓhār: tanwīn / nūn sākinah before a throat letter, and lām qamariyyah
    if(c.tan||(c.b==="ن"&&c.v==="s")){const n=nextL(j,true);if(n&&/[ءأإؤئهعحغخ]/.test(n.b))return set(c,"z")}
    if(c.b==="م"&&c.v==="s"){const n=nextL(j);if(n&&!/[مب]/.test(n.b))return set(c,"z")}
    if(c.b==="ل"&&c.v==="s"&&p&&/[ٱا]/.test(p.b)&&(!p.v||p.v==="a"))return set(c,"z");
    // doubled (shaddah) letter → merged, as in the transliteration
    if(/ّ/.test(c.m))return set(c,"d");
  });
  const out=[];ch.forEach(([x,c])=>{if(out.length&&out[out.length-1][1]===c)out[out.length-1][0]+=x;else out.push([x,c])});return out;
}
for(const T of [SEGS,IPK])for(const n in T)T[n]=T[n].map(enrichSegs);
