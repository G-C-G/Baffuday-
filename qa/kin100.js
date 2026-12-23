const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,220)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w,h)=>[id,n,loc,t,w,h||''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const N=100;const people=Array.from({length:N},(_,i)=>mk('p'+i,'Guest'+i,['Ghana','United Kingdom','United States','Canada','Germany','Nigeria'][i%6],i%13,(i*5)%12,i%7==0?'take '+i:''));
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1100,height:1400}})).newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
const t0=Date.now();await P.click('[data-a=pastebox]');for(let i=0;i<N;i+=20){await P.fill('#pst',enc(people.slice(i,i+20)));await P.click('[data-a=addpaste]');await sleep(60)}
const n=await P.evaluate(()=>S.pool.length);T('100 people loaded from 5 chunks',n===100,n);
const sug=await P.evaluate(()=>suggest(100).map(x=>x.n+' teams '+x.z.join('/')));console.log('suggest:',sug.join(' ; '));
for (const nt of [3,6,10]){await P.fill('#nt',String(nt));await P.click('[data-a=split]');await sleep(150);const sz=await P.evaluate(()=>S.draft.map(t=>t.m.length));T(nt+' teams: even sizes (within 1)',Math.max(...sz)-Math.min(...sz)<=1,JSON.stringify(sz))}
const ms=await P.evaluate(()=>{const t0=performance.now();split('sim');return Math.round(performance.now()-t0)});T('grouping 100 similar people takes under 3 seconds',ms<3000,ms+' ms');
await P.fill('#sc','45');await P.fill('#bk','2');await P.click('[data-a=startshow]');await sleep(150);
const st=await P.evaluate(()=>({m:S.mode,t:S.teams.length,pl:S.teams.map((_,i)=>[0,1,2,3,4,5].map(q=>plays(i,q)?1:0).join('')).join(' ')}));console.log('mode',st.m,'teams',st.t,'plays by topic',st.pl);
let g=0,turns=0;while(g++<400){const s=await P.evaluate(()=>S.screen);if(s==='sessionend')break;if(s==='opening'){await P.evaluate(()=>go('sessionintro'));continue}if(s==='turn'){await P.evaluate(()=>{right();endTurn()});turns++;continue}await P.evaluate(()=>adv())}
T('topic 1 plays to its result with 10 teams',await P.evaluate(()=>S.screen)==='sessionend',turns+' turns');
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
