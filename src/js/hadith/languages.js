const HB_LABEL={bukhari:"Ṣaḥīḥ al-Bukhārī",muslim:"Ṣaḥīḥ Muslim",abudawud:"Sunan Abī Dāwūd",tirmidhi:"Jāmiʿ at-Tirmidhī",nasai:"Sunan an-Nasāʾī",ibnmajah:"Sunan Ibn Mājah",malik:"Muwaṭṭaʾ Mālik",adab:"al-Adab al-Mufrad",mundhiri:"at-Targhīb wa-t-Tarhīb",suyuti:"al-Jāmiʿ aṣ-Ṣaghīr",nawawi:"Forty Hadith of an-Nawawī",qudsi:"Forty Hadith Qudsī",dehlawi:"Forty Hadith of Shāh Walīullāh"};
const HB_SHORT={bukhari:"Bukhari",muslim:"Muslim",abudawud:"Abu Dawud",tirmidhi:"Tirmidhi",nasai:"Nasāʾī",ibnmajah:"Ibn Mājah",malik:"Muwaṭṭaʾ",adab:"Adab al-Mufrad",mundhiri:"at-Targhīb",suyuti:"al-Jāmiʿ aṣ-Ṣaghīr",nawawi:"Nawawī 40",qudsi:"Qudsī 40",dehlawi:"Dehlawī 40"};
const HB_URDU=new Set(["bukhari","muslim","abudawud","tirmidhi","nasai","ibnmajah","malik"]);
const HB_SAHIH={bukhari:1,muslim:1};
let HBM=store.get("hadith-bookmarks")||[];
function saveHBM(){store.set("hadith-bookmarks",HBM)}
const hbGet=(b,n)=>HBM.find(x=>x.b===b&&x.n===n);
const HCACHE={};let hTok=0;
async function hFetch(path){const u=[`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/${path}.min.json`,`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/${path}.json`,`https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/${path}.json`];
  let err;for(const x of u){try{const r=await fetch(x,AbortSignal.timeout?{signal:AbortSignal.timeout(20000)}:undefined);if(r.ok)return await r.json();err=new Error("HTTP "+r.status)}catch(e){err=e}}throw err}
/* hadith translations: English and Urdu can both be shown under the Arabic; each can be hidden (setting kept on this phone) */
let HTR=Object.assign({en:true,ur:true},store.get("hadith-tr")||{});
function hTrSet(k,v){HTR[k]=!!v;store.set("hadith-tr",HTR)}
const hUrdu=b=>HB_URDU.has(b)&&HTR.ur;   /* the Urdu file is fetched only when Urdu is shown (and the book has one) */
