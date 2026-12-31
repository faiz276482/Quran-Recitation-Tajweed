import fs from 'fs';import {createRequire} from 'module';
const BENCH=process.env.BENCH; // folder with node_modules (onnxruntime-web), model/ and ed/
const require=createRequire(BENCH+'/node_modules/x.js');const ort=require('onnxruntime-web');
const M=BENCH+'/model/';
const ver=wt=>fs.readFileSync(wt+'/src/js/search/hadith-search.js','utf8').match(/HSS_V="(\w+)"/)[1];
export function worker(wt){const O=wt+'/src/workers/hadith-search-order.js',src=fs.readFileSync(wt+'/src/workers/hadith-search-worker.js','utf8')+(fs.existsSync(O)?fs.readFileSync(O,'utf8'):'');
  const f=new Function('ort','post','self',src+';return {tokInit,embed,search,setIndex,useIx,kwInit,unknown:typeof hoUnknown=="function"?hoUnknown:null,setSess:s=>{sess=s},setKwm:x=>{useIx("h");KWM=IXS.h.KWM=x}}');
  const W=f(ort,()=>{},{});const d=wt+'/static/data/hadith-emb/'+ver(wt)+'/',b=n=>{const x=fs.readFileSync(d+n);return x.buffer.slice(x.byteOffset,x.byteOffset+x.length)},j=n=>JSON.parse(fs.readFileSync(d+n,'utf8'));
  const ids=j('ids.json'),n=Object.values(ids).reduce((a,x)=>a+x.length,0);
  W.setIndex({ids,n,len:b('len.bin'),kwt:b('kw.txt'),kwb:b('kw.bin'),links:j('links.json'),same:b('same.bin'),chain:b('chain.bin'),sahih:j('sahih.json'),bins:{ar:b('ar.bin'),en:b('en.bin'),ur:b('ur.bin')}});
  W.setKwm(W.kwInit(b('kwm.txt'),b('kwm.bin')));return W}
let C=null;const CF=process.env.EMB||BENCH+'/emb.json';let ready=false,dirty=0;
export async function emb(W,q){if(!C)C=fs.existsSync(CF)?JSON.parse(fs.readFileSync(CF)):{};
  if(!C[q]){if(!ready){W.tokInit(JSON.parse(fs.readFileSync(M+'tokenizer.json','utf8')));ort.env.wasm.numThreads=1;W.setSess(await ort.InferenceSession.create(M+'model.onnx',{executionProviders:['wasm']}));ready=true}
    C[q]=Array.from(await W.embed(q),x=>+x.toFixed(6));dirty++}
  return Float32Array.from(C[q])}
export const saveEmb=()=>dirty&&fs.writeFileSync(CF,JSON.stringify(C));
export function roman(wt){const s=fs.readFileSync(wt+'/src/js/search/roman-urdu.js','utf8');const F=new Function('t',s+';const idx=ruIndex(t);return {idx,conv:q=>ruConvert(q,idx),is:ruIsRoman,best:w=>ruBest(w,idx),read:L=>Object.fromEntries(L.map(w=>[w,RU_FIX[w]?[RU_FIX[w],-1]:ruBest(w,idx)]))'+(s.includes('function ruHints')?',hints:q=>ruHints(q,idx)':'')+'}');return F(fs.readFileSync(wt+'/static/data/hadith-emb/'+ver(wt)+'/ur-words.txt','utf8'))}
let T=null;export function texts(b,n){if(!T){T={};for(const f of fs.readdirSync(BENCH+'/ed')){const m=f.match(/^(ara|eng|urd)-(\w+)\.json$/);if(!m)continue;for(const h of JSON.parse(fs.readFileSync(BENCH+'/ed/'+f)).hadiths){const k=m[2]+':'+(+h.hadithnumber);(T[k]=T[k]||{})[m[1]]=h.text}}}
  if(['adab','mundhiri','suyuti'].includes(b)&&!T[b]){T[b]=1;const L=new URL('../../static/data/hadith-lib/'+b,import.meta.url).pathname,tr=JSON.parse(fs.readFileSync(L+'-tr.json'));for(const h of JSON.parse(fs.readFileSync(L+'.json')).h){const t=tr[h[0]]||[];T[b+':'+h[0]]={ara:h[2],eng:t[0],urd:t[1]}}}
  const x=T[b+':'+n]||{};return [x.ara,x.eng,x.urd]}
export function page(wt){const s=fs.readFileSync(wt+'/src/js/search/hadith-search.js','utf8');const a=s.indexOf('function hssPct('),z=s.indexOf('/* one result as the app');
  return new Function('HSS','QSS_PM','escH',s.slice(a,z)+';return {hssPct,hssNorm,hssLafz'+(s.includes('function hssSort')?',hssOrder,hssSort':'')+(s.includes('function hssTogether')?',hssTogether':'')+'}')({miss:[]},null,x=>x)}
