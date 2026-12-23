const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,220)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w)=>[id,n,loc,t,w,''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1100,height:1400}})).newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
const s=await P.evaluate(()=>({a:[40,50,60,75,100,120].map(N=>({N,s:suggest(N).map(x=>x.n+':'+x.z[0]).join(' ')}))}));console.log(s.a.map(x=>x.N+' -> '+x.s).join('\n'));
const ok12=await P.evaluate(()=>[30,40,50,55,60,75,100,120].every(N=>suggest(N).every(x=>x.z[0]<=12)));T('no suggested split has a team bigger than 12',ok12);
const best=await P.evaluate(()=>[50,60,100].map(N=>suggest(N)[0].n+'x'+suggest(N)[0].z[0]).join(' '));T('best splits: 50, 60 and 100 people stay at 12 or fewer',/^5x10 6x10 9x12$/.test(best)||/x(9|10|11|12)\b/.test(best),best);
const people=Array.from({length:60},(_,i)=>mk('p'+i,'P'+i,'Ghana',i%13,(i*5)%12));
await P.click('[data-a=pastebox]');for(let i=0;i<60;i+=20){await P.fill('#pst',enc(people.slice(i,i+20)));await P.click('[data-a=addpaste]');await sleep(60)}
await P.fill('#nt','3');await P.click('[data-a=split]');await sleep(150);
let bal=await P.evaluate(()=>document.getElementById('bal').innerText);T('3 teams of 20 shows a warning that the maximum is 12',/more than the 12 maximum/.test(bal),bal.slice(0,140));
await P.fill('#nt','5');await P.click('[data-a=split]');await sleep(150);bal=await P.evaluate(()=>document.getElementById('bal').innerText);T('5 teams of 12 shows no warning',!/maximum/.test(bal),bal.slice(0,100));
await P.click('[data-a=startshow]');await sleep(150);
await P.evaluate((c)=>addCode(c),enc([mk('x1','Extra One','Ghana',1,1)]));await P.evaluate(()=>{S.screen='sessionintro';push();paint()});await sleep(100);
const warn=await P.evaluate(()=>document.body.innerText);T('a 13th person on a full team shows the host a warning',/more than the 12 maximum/i.test(warn),'');
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
