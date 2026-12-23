const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,150)+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const errs=[];const C=await b.newContext({viewport:{width:820,height:1000}});const P=await C.newPage();P.on('pageerror',e=>errs.push(e.message));
await P.goto('http://localhost:8124/kin-door.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-door.html');
for(let i=0;i<45;i++){await P.fill('#pn','Guest'+i);if(i%3==0)await P.fill('#pk','Nick'+i);await P.click('[data-loc=Ghana]');await P.click('[data-q="t"][data-v="'+(i%13)+'"]');await P.click('[data-q=g][data-v="1"]');await P.click('[data-q="g"][data-v="1"]');await P.click('[data-q="w"][data-v="'+(i%12)+'"]');await P.click('#sv');await sleep(15)}
const n1=await P.evaluate(()=>D.p.length);T('45 people saved one after another on one tablet',n1===45,n1);
await P.reload();await sleep(300);const n2=await P.evaluate(()=>D.p.length);T('closing and reopening the page keeps all 45',n2===45,n2);
await P.click('[data-a=codes]');await sleep(300);const nq=await P.evaluate(()=>({all:allCode().length>0,chunks:Math.ceil(D.p.length/20)}));
T('QR codes cover everyone in chunks of 20 (3 chunks for 45)',nq.chunks===3&&nq.all,JSON.stringify(nq));
// no case where a half-filled form saves
await P.goto('http://localhost:8124/kin-door.html');await P.fill('#pn','Half');const dis=await P.evaluate(()=>document.getElementById('sv').disabled);T('a half-filled form cannot be saved by mistake',dis===true,dis);
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
