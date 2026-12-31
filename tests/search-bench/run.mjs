// node run.mjs <worktree> <out> [strict+books]
import fs from 'fs';import {worker,emb,saveEmb,roman,texts,page} from './lib.mjs';
const [,,wt,out,opt]=process.argv,W=worker(wt),R=roman(wt),P=page(wt),S=JSON.parse(fs.readFileSync(process.env.SETS||'sets.json')),res=[];let t=Date.now(),n=0;
for(const [set,q0,want] of S){const q=set.startsWith('RU')&&(!/reported|fresh/.test(set)||R.is(q0))?R.conv(q0):q0,v=await emb(W,q);W.useIx('h');const r=W.search(v,60,null,q,!!opt,!!opt,undefined,W.unknown?R.read(W.unknown(q)):undefined);
  const g=r.res.map(x=>{const X=texts(x.b,x.n),lz=P.hssLafz(q,X);let [p]=P.hssPct(x.s,x.c,r.miss);if(lz&&p<90)p=90;
    return {b:x.b,n:x.n,s:x.s,c:x.c,w:x.w,lz,p,ok:1,...(P.hssOrder?{o:x.o,or:P.hssOrder(q,X)}:{}),hit:want?[x,...x.also].some(y=>y.b===want[0]&&y.n===want[1]):false}});
  res.push({set,q0,q,want,miss:r.miss,g});if(++n%200===0){console.error(n,((Date.now()-t)/1e3)|0);saveEmb()}}
saveEmb();fs.writeFileSync(out,JSON.stringify(res));
const A={};for(const r of res){const a=A[r.set]=A[r.set]||{n:0,t1:0,t3:0,t10:0,ok50:0};a.n++;if(!r.want){a.ok50+=r.g[0].p>=50;continue}const i=r.g.findIndex(x=>x.hit);if(i>=0){a.t1+=i<1;a.t3+=i<3;a.t10+=i<10;a.ok50+=r.g[i].p>=50}}
console.table(A);
