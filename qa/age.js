// Age-aware cards: whoever holds the phone only gets cards a person of their age can guess. Run: node qa/age.js (server on :8124)
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));
await A.goto('http://localhost:8124/home.html?test&fresh&x='+Date.now());await sleep(1300);
const R=await A.evaluate(()=>{
  const P=window.__pass,S=P.S(),AG=window.WA_AGE||{};
  const fl=w=>AG[w]||'';
  const run=(deck,tier,roles,age,who,n)=>{window.PASS_ORDER=deck;window.PASS_TIER=tier;window.PASS_ROLES=roles;S.ages={Zuri:'k1',Kwesi:'k2',Nana:'e',Ama:'a'};if(age==='none')S.ages={};
    return P.draw('team-'+age,who,{[who]:['music','tech']},n).map(x=>x[0]);};
  const out={};
  out.have=Object.keys(AG).length;
  for(const [dn,deck,tier,roles] of [['generic',window.PASS_ORDER,window.PASS_TIER,window.PASS_ROLES],['wa',window.WA_ORDER,window.WA_TIER,window.WA_ROLES]]){
    const k1=run(deck,tier,roles,'k1','Zuri',50),k2=run(deck,tier,roles,'k2','Kwesi',50),el=run(deck,tier,roles,'e','Nana',50),ad=run(deck,tier,roles,'a','Ama',50),no=run(deck,tier,roles,'none','Zuri',50);
    out[dn]={k1bad:k1.filter(w=>!fl(w).includes('k')),k2bad:k2.filter(w=>!/[kj]/.test(fl(w))),elbad:el.filter(w=>fl(w).includes('x')),adNonKid:ad.filter(w=>!fl(w).includes('k')).length,noKidBad:no.filter(w=>!fl(w).includes('k')).length,n:[k1.length,k2.length,el.length],uniq:new Set(k1).size,sample:{k1:k1.slice(0,8),el:el.slice(0,8)}};
  }
  // never stalls: a deck with nothing that fits still gives a card
  const only=window.WA_ORDER.filter(x=>fl(x[0]).includes('x')).slice(0,20);
  const stall=run(only,window.WA_TIER,window.WA_ROLES,'e','Nana',5);out.stall=stall;
  return out;});
T('age tags loaded',R.have>500,R.have);
for(const d of ['generic','wa']){const r=R[d];
 T(d+': a 4 to 7 year old only gets cards a small child can guess',r.k1bad.length===0,JSON.stringify(r.k1bad.slice(0,5)));
 T(d+': an 8 to 12 year old never gets adult-only cards',r.k2bad.length===0,JSON.stringify(r.k2bad.slice(0,5)));
 T(d+': someone 60 and over never gets internet / Gen Z cards',r.elbad.length===0,JSON.stringify(r.elbad.slice(0,5)));
 T(d+': teens and adults still get the full deck (not only kid cards)',r.adNonKid>0,r.adNonKid);
 T(d+': no age chosen = old behaviour (not limited to kid cards)',r.noKidBad>0,r.noKidBad);
 T(d+': a full turn of cards each, without repeats',r.n.every(x=>x===50)&&r.uniq>=40,JSON.stringify(r.n)+' uniq '+r.uniq);
 console.log('   k1:',r[d==='wa'?'sample':'sample'].k1.join(', '),'\n   60+:',r.sample.el.join(', '));}
T('a deck with nothing that fits still gives cards (no stall)',R.stall.length===5&&R.stall.every(w=>typeof w==='string'),JSON.stringify(R.stall));
T('no page errors',er.length===0,JSON.stringify(er));
console.log('pass '+ok+' fail '+bad);await b.close()})();
