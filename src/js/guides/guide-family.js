/* the four guides of data/guide-family.js join the others: same page, same cards, same list */
const FAM_Q={ih_11:["The children and the parents",4,11],ih_12:["Husband, wife, and those by the mother",4,12],ih_176:["Brothers and sisters",4,176],ih_8:["A kind word when it is shared out",4,8],ih_7:["Men and women have a share",4,7],ih_10:["The wealth of orphans",4,10],ih_13:["The limits of Allah",4,13,14],
 jz_156:["“To Allah we belong”",2,156,157],jz_185:["Every soul will taste death",3,185],jz_234:["The widow’s waiting time",2,234],
 nk_21:["Tranquillity, love and mercy",30,21],nk_22:["Whom you may not marry",4,22,24],nk_4:["The mahr, given gladly",4,4],nk_19:["Live with them in kindness",4,19],nk_35:["Two people to make peace",4,35],nk_229:["Ṭalāq is twice",2,229],
 nb_49:["He gives daughters, He gives sons",42,49,50],nb_233:["Two full years",2,233]};
for(const k in FAM_Q){const [t,s,a,b=a]=FAM_Q[k];DQ[k]={t:`${SURAHS[s-1][1]} ${s}:${a}${b>a?"–"+b:""}`,title:t,q:[[s,a,b]],ref:`Qurʾān ${s}:${a}${b>a?"–"+b:""}`,show:true}}
for(const G of FAMILY){G.secs.forEach((x,i)=>{x.n=x.id==="left"&&x.em==="ⓘ"?"ⓘ":String(i+1);x.steps=[];if(x.em==="ⓘ")x.em="ℹ️"});
  GD_ALL[G.id]=()=>G;GD_UI[G.id]={s:G.s,ev:G.ev};GD_CARD[G.id]=Object.fromEntries(G.secs.map(x=>[x.id,[x.em,...x.titles]]));
  DSEC.push({id:G.id,tab:9,t:G.t,em:G.em,bg:"linear-gradient(135deg,#0f6b5c,#3fae95)",about:G.intro,items:[...new Set([...G.top,...G.secs.flatMap(x=>x.ev)])]})}
GD_PAGE.push(["Family and life",FAMILY.map(G=>[G.id,G.em,G.t,G.s])]);
