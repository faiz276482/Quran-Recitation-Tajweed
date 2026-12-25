import fs from 'fs';const [,,wt,f]=process.argv;const s=fs.readFileSync(wt+'/src/js/search/search-page.js','utf8');const m=s.match(/function srLift[^\n]*/);const L=m?new Function(m[0]+';return srLift')():x=>x;
const A={};for(const r of JSON.parse(fs.readFileSync(f))){if(!r.want)continue;const a=A[r.set]=A[r.set]||{n:0,first:0,top3:0,top10:0};a.n++;const i=L(r.g.slice()).findIndex(x=>x.hit);if(i>=0){a.first+=i<1;a.top3+=i<3;a.top10+=i<10}}
console.log(f);console.table(A)
